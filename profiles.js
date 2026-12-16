// Each PeerJS offer carries a fresh, per-connection secret. Only the topic
// digest reaches Realtime. Game packets are authenticated and ordered.
function createGameTransport(client, raw, host) {
  const secret = raw.metadata?.roomKey;
  if (!/^[a-f0-9]{64}$/.test(secret || '')) return raw;
  const handlers = new Map();
  const owner = raw.provider;
  let channel, key, timer, pulse, mode = 'pending';
  let sent = 0, received = 0, lastSeen = Date.now(), lastPing = 0;
  let incoming = Promise.resolve(), outgoing = Promise.resolve();
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const emit = (event, value) => handlers.get(event)?.forEach(fn => fn(value));
  const connection = {
    peer: raw.peer,
    get open() { return mode === 'direct' || mode === 'relay'; },
    get relayed() { return mode === 'relay'; },
    get peerConnection() { return raw.peerConnection; },
    on(event, fn) {
      if (!handlers.has(event)) handlers.set(event, []);
      handlers.get(event).push(fn);
      return this;
    },
    send(data) {
      if (mode === 'direct') return raw.send(data);
      if (mode === 'relay') queue('data', data);
    },
    close() {
      if (mode === 'closed') return;
      const closing = mode === 'relay';
      mode = 'closed';
      clearTimeout(timer);
      clearInterval(pulse);
      if (closing) queue('bye');
      outgoing.finally(unsubscribe);
      raw.close();
      emit('close');
    }
  };
  function unsubscribe() {
    if (channel) client.removeChannel(channel).catch(() => {});
    channel = null;
  }
  function direct() {
    if (mode !== 'pending') return;
    mode = 'direct';
    clearTimeout(timer);
    clearInterval(pulse);
    unsubscribe();
    emit('open');
  }
  raw.on('open', () => { if (!host) direct(); });
  raw.on('data', data => {
    if (host) direct();
    if (mode === 'direct') emit('data', data);
  });
  function lost() {
    if (mode === 'direct' || owner?.destroyed) connection.close();
  }
  raw.on('error', lost);
  raw.on('close', lost);
  function queue(type, data) {
    const bytes = encoder.encode(JSON.stringify({host, n: ++sent, type, data}));
    outgoing = outgoing.then(async () => {
      if (!channel || (mode === 'closed' && type !== 'bye')) return;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes);
      const packet = new Uint8Array(12 + encrypted.byteLength);
      packet.set(iv);
      packet.set(new Uint8Array(encrypted),12);
      let binary = '';
      for (let i=0;i<packet.length;i+=8192) binary += String.fromCharCode(...packet.subarray(i,i+8192));
      if (!channel) return;
      const status = await channel.send({type:'broadcast',event:'packet',payload:{body:btoa(binary)}});
      if (status !== 'ok' && mode === 'relay') connection.close();
    }).catch(() => connection.close());
  }
  async function receive(body) {
    if (typeof body !== 'string' || body.length > 300000) return;
    const bytes = Uint8Array.from(atob(body), c => c.charCodeAt(0));
    const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12));
    const msg = JSON.parse(decoder.decode(plain));
    if (msg.host === host || msg.n <= received || mode === 'closed' || mode === 'direct') return;
    if (mode === 'relay' && msg.n !== received + 1) return connection.close();
    received = msg.n;
    lastSeen = Date.now();
    if (msg.type === 'bye') return connection.close();
    if (mode === 'pending') {
      if (msg.type !== (host ? 'data' : 'ready')) return;
      mode = 'relay';
      emit('open');
    }
    if (msg.type === 'data') emit('data', msg.data);
  }
  async function subscribe() {
    const digest = async purpose => new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(purpose + secret)));
    const topic = Array.from(await digest('room:'), n => n.toString(16).padStart(2,'0')).join('');
    key = await crypto.subtle.importKey('raw',await digest('data:'),'AES-GCM',false,['encrypt','decrypt']);
    if (mode !== 'pending' || owner?.destroyed) return;
    channel = client.channel('game-' + topic,{config:{broadcast:{ack:true}}});
    channel.on('broadcast',{event:'packet'},({payload}) => {
      incoming = incoming.then(() => receive(payload?.body)).catch(() => {});
    }).subscribe(status => {
      if (status !== 'SUBSCRIBED' || !channel) return;
      if (host && mode === 'pending') queue('ready');
      clearInterval(pulse);
      pulse = setInterval(() => {
        if (owner?.destroyed || Date.now()-lastSeen > 50000) return connection.close();
        if (mode === 'pending' && host) queue('ready');
        if (mode === 'relay' && Date.now()-lastPing > 10000) {
          lastPing = Date.now();
          queue('ping');
        }
      },2000);
    });
  }
  timer = setTimeout(() => subscribe().catch(unsubscribe),5000);
  const expiry = setTimeout(() => { if (mode === 'pending') connection.close(); },45000);
  connection.on('close', () => clearTimeout(expiry));
  return connection;
}

/* Runs after the family access code unlocks the game. */
async function openFamilyProfile(page, rememberDevice, entry, showLoading) {
  const api = 'https://wyusejjbbtlbpvqtjjvw.supabase.co';
  const key = 'sb_publishable_W7_gFMvBEG6Z9ORmxdYFwQ__CDe3zFd';
  // Bound individual HTTP operations, preserving the SDK's own cancellation signal.
  // A stalled profile request must not leave the startup screen spinning indefinitely.
  const timedFetch=async (input,init={})=>{
    const controller=new AbortController();
    const upstream=init.signal||(input instanceof Request?input.signal:null);
    const cancel=()=>controller.abort(upstream?.reason);
    if(upstream?.aborted)cancel();else upstream?.addEventListener('abort',cancel,{once:true});
    const timeout=setTimeout(()=>controller.abort(),15000);
    try{return await fetch(input,{...init,signal:controller.signal});}
    finally{clearTimeout(timeout);upstream?.removeEventListener('abort',cancel);}
  };
  const client = window.supabase.createClient(api,key,{global:{fetch:timedFetch},auth:{storageKey:'family-games-login',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  const busyText=text=>{const loading=document.querySelector('#loading');if(loading)loading.textContent=text;};
  const transient=e=>e&&(e.name==='AbortError'||e.name==='AuthRetryableFetchError'||e.status===0||e.status>=500||
    /fetch|network|timeout|aborted/i.test(e.message||''));
  async function retryRead(operation){
    for(let attempt=0;attempt<2;attempt++){
      try{
        const result=await operation();
        if(result.error&&transient(result.error)&&!attempt)throw result.error;
        return result;
      }catch(e){
        if(attempt||!transient(e))throw e;
        await new Promise(resolve=>setTimeout(resolve,600));
      }
    }
  }
  async function readSession(){
    let timer;
    try{
      return await Promise.race([client.auth.getSession(),new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('Opening your saved sign-in timed out. Please reload the page and try again.')),18000);
      })]);
    }finally{clearTimeout(timer);}
  }
  entry.innerHTML = `
    <h2>Keep your coins and purchases</h2>
    <p>Choose an address you’ll remember. A made-up one works. I won’t send you an email or ask for a verification code.</p>
    <p>Use the same address on each device to get your coins, purchases, and favorite designs back. This browser remembers you until you sign out or clear its site data.</p>
    <p>Choose an address just for you. Anyone who knows it and can open the family game can use your coins. I don’t use your profile to track your browsing.</p>
    <form><label>Profile address<input type="email" required autocomplete="off" autocapitalize="none" spellcheck="false"></label>
    <button>Open my profile</button></form><p role="status" aria-live="polite"></p>`;
  const form = entry.querySelector('form'), email = form.querySelector('input');
  const submit = form.querySelector('button'), status = entry.querySelector('[role=status]');
  async function openAddress(address) {
    // Separate the database login from the address the player types. The address is the player's shared secret.
    async function digest(label) {
      const input = new TextEncoder().encode('family-games-profile-v1/' + label + '/' + address);
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', input));
      return Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('');
    }
    const credentials = {
      email: (await digest('login')).slice(0, 48) + '@profiles.invalid',
      password: await digest('access')
    };
    let result = await retryRead(()=>client.auth.signInWithPassword(credentials));
    if (result.error?.code === 'invalid_credentials' || (result.error?.status === 400 && result.error.message === 'Invalid login credentials')) {
      result = await client.auth.signUp(credentials);
      if (result.error?.code === 'user_already_exists')
        result = await retryRead(()=>client.auth.signInWithPassword(credentials));
    }
    if (result.error) throw result.error;
    if (!result.data.session) throw Error('Could not open your profile. Please try again.');
    return result.data.session;
  }
  async function launch(session) {
    const id=session.user.id;
    const table=()=>client.from('family_game_profiles');
    busyText('Loading your saved coins and purchases…');
    // Returning players need only a read. Creating a missing row is idempotent.
    const read=()=>retryRead(()=>table().select('profile,revision').eq('user_id',id).maybeSingle());
    let result=await read();
    if(result.error)throw result.error;
    if(!result.data){
      const created=await retryRead(()=>table().upsert({user_id:id},{onConflict:'user_id',ignoreDuplicates:true}));
      if(created.error)throw created.error;
      result=await read();
      if(result.error)throw result.error;
      if(!result.data)throw Error('Your profile is not available yet. Please try again.');
    }
    // Remembering a device is a convenience, not a prerequisite to open its saved profile.
    Promise.resolve().then(rememberDevice).catch(()=>{});
    const row=result.data;
    let revision=row.revision, data={...row.profile}, chain=Promise.resolve(), failed=false;
    function writeFields(changes){
        if(failed || Object.entries(changes).every(([k,v])=>data[k]===v))return;
        Object.assign(data,changes);
        const next={...data};
        chain=chain.then(async()=>{
          if(failed)return;
          const saved=await table().update({profile:next,revision:revision+1,updated_at:new Date().toISOString()}).eq('user_id',id).eq('revision',revision).select('revision').maybeSingle();
          if(saved.error || !saved.data)throw Error('Save interrupted');
          revision=saved.data.revision;
        }).catch(()=>{failed=true;const d=document.createElement('dialog');d.innerHTML='<p>Your latest change could not be saved. Reopen the game to load your last saved profile before continuing.</p><button>Reopen game</button>';document.body.append(d);d.oncancel=e=>e.preventDefault();d.querySelector('button').onclick=()=>location.reload();d.showModal();});
    }
    window.familyProfile={
      id,
      read(k){return data[k]??null;},
      write(k,v){writeFields({[k]:v});},
      writeFields,
      resetCollection(walletJSON, history) {
        const changes = { ftr_wallet_v1: walletJSON, tableHistoryV1: history, 'victory-scene-next': null };
        for (const field of Object.keys(data)) {
          if (field.startsWith('victory-medal-')) changes[field] = null;
        }
        writeFields(changes);
      },
      async flush(){await chain;if(failed)throw Error('Profile save interrupted');},
      async signOut(){await chain;const {error}=await client.auth.signOut({scope:'local'});if(!error)location.reload();}
    };
    const keys="['ftr_wallet_v1','ftr_player_name'].includes(key)";
    page=page.replace('function storageGet(key) {','function storageGet(key) { if ('+keys+') return window.familyProfile.read(key); if(key==="ftr_player_id")return window.familyProfile.id;')
      .replace('function storageSet(key, val) {','function storageSet(key, val) { if ('+keys+') return window.familyProfile.write(key,val); if(key==="ftr_player_id")return;')
      .replace("const raw = $('input-import-profile').value.trim();","return showToast('Online profiles are saved automatically.', 'info');")
      .replace("const savedName = storageGet('ftr_player_name');","const panel=document.querySelector('[data-shop-section=profile]');panel.textContent='Your coins, purchases, and optional birthdate are saved to your Family Games profile. Use the same profile address on another device to get them back.';const out=document.createElement('button');out.textContent='Sign out of this device';out.onclick=window.familyProfile.signOut;panel.append(out);const savedName=storageGet('ftr_player_name');");
    window.roomTransport = (raw, host) => createGameTransport(client, raw, host);
    page = page.replace('pointer-events-auto px-4 py-2.5 rounded-xl border shadow-xl', 'pointer-events-none px-4 py-2.5 rounded-xl border shadow-xl')
      .replace('new Peer(undefined, getPeerConfig())', "new Peer('guest-' + crypto.randomUUID(), getPeerConfig())")
      .replace("const conn = peer.connect('ftr-' + code, { reliable: true, serialization: 'json' });", `const roomKey = (crypto.randomUUID() + crypto.randomUUID()).replaceAll('-', '');
        const conn = window.roomTransport(peer.connect('ftr-' + code, {
          reliable: true, serialization: 'json', metadata: {roomKey}
        }), false);`)
      .replace('if (window.acceptPrivateChat(conn)) return;', '$& conn = window.roomTransport(conn, true);')
      .replace('if (!handshakeComplete) return;', 'if (!handshakeComplete || conn.relayed) return;')
      .replace('if (myToken === joinAttemptToken && !handshakeComplete) {', 'if (myToken === joinAttemptToken && !handshakeComplete && !conn.open) {')
      .replace('}, 30000);\n        }\n      };', '}, 40000);\n        }\n      };')
      .replace('let sawRelayCandidate = false;', 'let sawRelayCandidate = false, receivedAnswer = false;')
      .replace('conn._iceMonitored = true;', `conn._iceMonitored = true;
          conn.peerConnection.addEventListener('signalingstatechange', () => {
            if (conn.peerConnection?.remoteDescription) receivedAnswer = true;
          });`)
      .replace('The connection service did not respond. Please try again.', "No usable route to the host was established. Check the room code and network.")
      .replace('room "${code}". ${relayNote}', 'room "${code}". ${receivedAnswer ? "The host answered, but network negotiation failed. Try another network." : relayNote}')
      .replace('handshakeComplete = true;', `handshakeComplete = true;
              if (conn.relayed) showToast('Connected through an encrypted relay. Voice requires a direct or TURN connection.', 'info');`);
    busyText('Starting Family Games…');
    document.open();document.write(page);document.close();
  }
  async function start(){
    submit.disabled=true;
    try{
      busyText('Checking your saved sign-in…');
      const {data,error}=await readSession();
      if(error)throw error;
      if(data.session)await launch(data.session);
      else showLoading(false);
    }catch(e){showLoading(false);status.textContent=e.message;email.required=false;submit.textContent="Try again";}
    finally{submit.disabled=false;}
  }
  form.onsubmit=async e=>{
    e.preventDefault();submit.disabled=true;status.textContent='';busyText('Opening your profile…');showLoading(true);
    try{
      const current=await readSession();
      if(current.error)throw current.error;
      if(current.data.session){await launch(current.data.session);return;}
      const address=email.value.trim().toLowerCase();
      if(!address){email.required=true;throw Error('Enter your profile address to continue.');}
      await launch(await openAddress(address));
    }catch(err){showLoading(false);status.textContent=(transient(err)?'The profile service did not respond. Please try again.':err.message);submit.textContent='Try again';}
    finally{submit.disabled=false;}
  };
  await start();
}
