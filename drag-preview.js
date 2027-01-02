/* Optional previews for already-public Rummy Kube tabletop tiles. */
(() => {
  const RUMMY_MODES = new Set(['classic','twist','tournament','megawrap']);
  const KIND = 'rummy-table';
  const GRID = 4096;
  const FRAME_MS = 40;
  const RELAY_FRAME_MS = 80;
  const HEARTBEAT_MS = 240;
  const TTL_MS = 1000;
  const EASE_MS = 32;
  const adapters = new Map();
  const viewers = new Set();
  const visible = new Map();
  const orders = new Map();
  const senders = new WeakMap();
  const relayTimes = new WeakMap();
  const active = new Map();
  let local = null, serial = 0, relaySerial = 0, expireTimer = 0, viewingConnection = null;
  let lastPosition = -Infinity;
  const changed = () => viewers.forEach(notify => notify());
  const room = () => RUMMY_MODES.has(gameState?.mode) && gameState?.status === 'playing' && !isOfflineMode && !isHostDisconnected
    && !gameState.tableWait && !!gameState.code;
  const integer = (n,max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
  const coord = n => Number.isFinite(n) ? Math.round(Math.max(0,Math.min(1,n))*GRID) : null;
  const member = actor => gameState.players.some(player => player.id === actor && player.connected && !player.isBot);
  const keyFor = ref => ref.join(':');

  function describe(kind,scope,actor,ref) {
    if (!room() || kind !== KIND || typeof scope !== 'string' || scope.length > 200 || !member(actor)) return null;
    const adapter = adapters.get(kind);
    if (!adapter || adapter.scope() !== scope) return null;
    if (ref && !adapter.valid(actor,ref)) return null;
    return adapter;
  }

  function sweep() {
    clearTimeout(expireTimer);
    const now = performance.now();
    let next = Infinity, removed = false;
    for (const [actor, item] of visible) {
      if (now >= item.expires || !describe(item.kind,item.scope,actor,item.ref)) {
        visible.delete(actor);
        removed = true;
      } else next = Math.min(next,item.expires);
    }
    if (next < Infinity) expireTimer=setTimeout(sweep,Math.max(1,next-now));
    if (removed) changed();
  }

  function interpolate(item, now) {
    const f = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.min(1,Math.max(0,(now-item.received)/EASE_MS));
    return [item.fromX+(item.x-item.fromX)*f,item.fromY+(item.y-item.fromY)*f,f<1 && (item.fromX!==item.x || item.fromY!==item.y)];
  }

  function receive(packet) {
    const {p}=packet;
    if (!Array.isArray(p) || (p.length!==4 && p.length!==7)) return;
    const [n, actor, kind, scope, ref, px,py]=p;
    if (p.length===7 && (!Array.isArray(ref) || !integer(px,GRID) || !integer(py,GRID))) return;
    if (actor===myPlayerId || typeof actor !== 'string' || !integer(n,Number.MAX_SAFE_INTEGER) ||
        !describe(kind,scope,actor,p.length===7?ref:null) || n <= (orders.get(actor) ?? -1)) return;
    const previous=visible.get(actor);
    if (p.length===4) {
      orders.set(actor,n);
      if(visible.delete(actor)) changed();
      return;
    }
    orders.set(actor,n);
    const now=performance.now(),x=px/GRID,y=py/GRID;
    const [fromX,fromY]=previous?.key===keyFor(ref) ? interpolate(previous,now) : [x,y];
    visible.set(actor,{kind,scope,ref,key:keyFor(ref),x,y,fromX,fromY,received:now,expires:now+TTL_MS});
    sweep();
    if(previous?.key!==keyFor(ref)||previous.x!==x||previous.y!==y) changed();
  }

  function send(conn, packet) {
    if (!conn?.open) return;
    try { sendPeerMessage(conn,packet); }
    catch (_) { /* A closed connection does not interrupt a local gesture. */ }
  }

  function relay(actor,kind,scope,ref,x,y) {
    const p=[++relaySerial,actor,kind,scope];
    if(ref) p.push(ref,x,y);
    const packet={type:'fgdp_view',p};
    receive(packet);
    for (const player of gameState.players) {
      if (player.id!==actor && player.id!==myPlayerId && player.connected && !player.isBot) {
        const conn=guestConns[player.id];
        if(conn?.relayed && ref){
          const now=performance.now();
          if(now-(relayTimes.get(conn)??-Infinity)<RELAY_FRAME_MS)continue;
          relayTimes.set(conn,now);
        }
        send(conn,packet);
      }
    }
  }

  function ingest(actor,p,record,conn) {
    if(!Array.isArray(p) || (p.length!==3 && p.length!==6))return;
    const [n,kind,scope,ref,x,y]=p;
    if(!integer(n,Number.MAX_SAFE_INTEGER) || n<=record.n || !describe(kind,scope,actor,null)) return;
    if (p.length===3) {
      const old=active.get(actor);
      record.n=n;
      clearTimeout(record.timer);
      record.timer=0;
      record.pending=null;
      if(old?.kind===kind && old.scope===scope){active.delete(actor);relay(actor,kind,scope);}
      return;
    }
    const now=performance.now();
    if(!Array.isArray(ref) || ref.length>48 ||
       !integer(x,GRID) || !integer(y,GRID) || !describe(kind,scope,actor,ref))return;
    const wait=(conn?.relayed ? RELAY_FRAME_MS : FRAME_MS)-5-(now-record.time);
    if(wait>0){
      if(!record.pending || n>record.pending[0])record.pending=p;
      if(!record.timer)record.timer=setTimeout(()=>{
        record.timer=0;
        const latest=record.pending;
        record.pending=null;
        if(latest && (!conn || (conn.open && guestConns[actor]===conn)))ingest(actor,latest,record,conn);
      },wait);
      return;
    }
    if(record.pending && n<record.pending[0])return;
    clearTimeout(record.timer);
    record.timer=0;
    record.pending=null;
    const adapter=adapters.get(kind),key=keyFor(ref);
    if(adapter.exclusive && [...active].some(([id,item])=>id!==actor && item.kind===kind &&
       item.scope===scope && item.key===key && item.expires>now))return;
    record.n=n;
    record.time=now;
    active.set(actor,{kind,scope,key,expires:now+TTL_MS});
    relay(actor,kind,scope,ref,x,y);
  }

  const nativeGuest=handleGuestMessage, hostRecord={n:-1,time:-Infinity};
  handleGuestMessage=function(conn,msg){
    if(msg?.type!=='fgdp')return nativeGuest.apply(this,arguments);
    const actor=conn?._playerId;
    if(!isHost || !actor || guestConns[actor]!==conn || !room())return;
    let record=senders.get(conn);
    if(!record){record={n:-1,time:-Infinity};senders.set(conn,record);}
    ingest(actor,msg.p,record,conn);
  };

  const transport=window.roomTransport;
  if(typeof transport==='function'){
    window.roomTransport=function(raw,host){
      const conn=transport.apply(this,arguments);
      if(!host){
        conn.on('data',msg=>{
          if(isHost || conn!==hostConn || msg?.type!=='fgdp_view')return;
          if(viewingConnection!==conn){
            viewingConnection=conn;
            visible.clear();
            orders.clear();
            changed();
          }
          receive(msg);
        });
        conn.on('close',()=>{
          if(conn===hostConn){visible.clear();orders.clear();sweep();changed();}
        });
      } else {
        conn.on('close',()=>{
          const actor=conn._playerId;
          const previous=active.get(actor);
          if(actor && previous && guestConns[actor]===conn && room()){
            active.delete(actor);
            relay(actor,previous.kind,previous.scope);
          }
        });
      }
      return conn;
    };
  }

  function transmit(item,stop=false) {
    if(!describe(item.kind,item.scope,myPlayerId,stop?null:item.ref))return;
    const p=[++serial,item.kind,item.scope];
    if(!stop)p.push(item.ref,item.x,item.y);
    if(isHost)ingest(myPlayerId,p,hostRecord);
    else send(hostConn,{type:'fgdp',p});
    if(!stop) lastPosition=performance.now();
  }

  function queuePosition(item) {
    if(local!==item || item.pending)return;
    const interval=!isHost && hostConn?.relayed ? RELAY_FRAME_MS : FRAME_MS;
    const wait=interval-(performance.now()-lastPosition);
    if(wait<=0){transmit(item);return;}
    item.pending=setTimeout(()=>{
      item.pending=0;
      queuePosition(item);
    },wait);
  }

  function move(handle,x,y) {
    if (!handle || local!==handle)return;
    if (!describe(handle.kind,handle.scope,myPlayerId,handle.ref)) {end(handle);return;}
    const a=coord(x),b=coord(y);
    if(a===null || b===null)return;
    if(handle.x===a && handle.y===b)return;
    handle.x=a;handle.y=b;
    queuePosition(handle);
  }

  function end(handle=local) {
    if (!handle || local!==handle)return;
    local=null;
    clearTimeout(handle.timer);
    clearTimeout(handle.pending);
    transmit(handle,true);
  }

  function begin(kind,ref,x,y) {
    const scope=adapters.get(kind)?.scope(),a=coord(x),b=coord(y);
    if(a===null || b===null || !describe(kind,scope,myPlayerId,ref))return null;
    end();
    const handle={kind,scope,ref,x:a,y:b,timer:0,pending:0};
    local=handle;
    const heartbeat=()=>{
      if(local!==handle)return;
      if(!describe(kind,scope,myPlayerId,ref)){end(handle);return;}
      queuePosition(handle);
      handle.timer=setTimeout(heartbeat,HEARTBEAT_MS);
    };
    heartbeat();
    return handle;
  }

  window.addEventListener('blur',()=>end());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)end();});
  window.FGDragPreview={
    register(kind,adapter){if(kind===KIND)adapters.set(kind,adapter);},
    subscribe(notify){viewers.add(notify);return ()=>viewers.delete(notify);},
    begin,move,end,
    frames(kind){
      const now=performance.now(),matches=[];
      for(const [actor,item] of visible){
        if(item.kind===kind && now<item.expires && describe(kind,item.scope,actor,item.ref)){
          const [x,y,animating]=interpolate(item,now);
          matches.push({ref:item.ref,x,y,animating});
        }
      }
      return matches;
    }
  };
})();
