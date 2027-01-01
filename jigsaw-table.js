/* Native canvas artwork and pointer/keyboard controls. No network or wallet access. */
(function (root) {
  'use strict';

  const E = root.FGJigsawEngine;
  const create = (tag,className,text) => {
    const e=document.createElement(tag);
    if (className) e.className=className;
    if (text) e.textContent=text;
    return e;
  };

  function trace(ctx,piece) {
    ctx.beginPath();
    ctx.moveTo(...piece.start);
    for (const edge of piece.edges) {
      for (const segment of edge) {
        if (segment.line) ctx.lineTo(...segment.line);
        else ctx.bezierCurveTo(...segment.controls[0],...segment.controls[1],...segment.end);
      }
    }
    ctx.closePath();
  }

  function mount(parent, options) {
    const rootEl=create('section','fg-jigsaw');
    const head=create('header','fg-jigsaw-header');
    const controls=create('div','fg-jigsaw-controls');
    const photoLabel=create('strong','fg-jigsaw-photo');
    head.append(photoLabel);
    if (options.canChoose) {
      const nextPhoto=create('button','','Next random photo');
      nextPhoto.type='button';
      nextPhoto.onclick=()=>{
        if (!state || state.finished || root.confirm('Leave this puzzle and choose a different random photo?')) options.choose();
      };
      head.append(nextPhoto);
    }
    const record=create('button','','Finish puzzle');
    record.type='button';record.hidden=true;
    if (options.finish) {record.onclick=options.finish;head.append(record);}
    const status=create('div','fg-jigsaw-status');
    status.setAttribute('role','status');
    const sourcePanel=create('details','fg-jigsaw-credit');
    sourcePanel.append(create('summary','','Photo credit'),create('div',''));
    head.append(status,sourcePanel);
    const canvas=create('canvas','fg-jigsaw-canvas');
    canvas.tabIndex=0;
    canvas.setAttribute('aria-label','Jigsaw pieces. Drag a piece, or select one and use the arrow keys. Enter drops it. Use Pan to move the table.');
    const area=create('div','fg-jigsaw-area');
    area.append(canvas);
    const groupSelect=create('select','fg-jigsaw-pick');
    groupSelect.setAttribute('aria-label','Select a puzzle piece for keyboard movement');
    const ctx=canvas.getContext('2d');
    const hitCtx=document.createElement('canvas').getContext('2d');
    let state=null,scene=null,artwork=null,parts=[],pickPaths=[],paintFrame=null,drag=null,keyboard=null;
    let identity=null,zoom=0.45,offset=[0,0],pan=false,showGuide=false,loading=false,pixelRatio=1;
    let selected=null, sortedGroups=[],groupsById=new Map(),groupsByPiece=new Map(),groupListKey='';
    let width=0,height=0,assetError=false;
    const getView=()=>[offset[0],offset[1]];

    function button(label, fn, accessible=label) {
      const el=create('button','',label);
      el.type='button';
      el.setAttribute('aria-label',accessible);
      el.addEventListener('click',fn);
      controls.append(el);
      return el;
    }
    const panButton=button('Pan',()=>{
      pan=!pan;
      panButton.setAttribute('aria-pressed',String(pan));
      canvas.classList.toggle('is-panning',pan);
    });
    panButton.setAttribute('aria-pressed','false');
    button('−',()=>centerZoom(.8),'Zoom out');
    button('+',()=>centerZoom(1.25),'Zoom in');
    button('Fit',()=>fit(),'Fit all pieces');
    const reference=button('Reference',()=>{
      showGuide=!showGuide;
      reference.setAttribute('aria-pressed',String(showGuide));
      schedulePaint();
    },'Show or hide reference photo');
    reference.setAttribute('aria-pressed','false');
    button('Help',()=>{
      const dialog=create('dialog','fg-jigsaw-help');
      dialog.append(create('h2','','How to play'),create('p','','Drag a piece to its matching neighbor. Let go near the matching edge to join them. Joined pieces move together.'),
        create('p','','Choose Pan to move the table, or use Fit to find all the pieces. Zoom in for detail. For keyboard play, choose a piece, use the arrow keys, and press Enter to drop. Press Escape to cancel.'));
      const close=create('button','','Close');
      close.type='button';close.onclick=()=>dialog.close();
      dialog.append(close);
      dialog.addEventListener('close',()=>dialog.remove(),{once:true});
      rootEl.append(dialog);dialog.showModal();
    });
    controls.append(groupSelect);
    groupSelect.addEventListener('change',()=>{
      const group=groupsByPiece.get(Number(groupSelect.value));
      if (!group || groupSelect.value==='')return;
      selected=group.id; keyboard=null;
      const piece=scene.pieces[Number(groupSelect.value)];
      offset=[width/2-(piece.x+group.dx+scene.cellWidth/2)*zoom,
        height/2-(piece.y+group.dy+scene.cellHeight/2)*zoom];
      canvas.focus();schedulePaint();
    });
    rootEl.append(head,controls,area);
    parent.append(rootEl);

    function dimensions() {
      width=canvas.clientWidth;
      height=canvas.clientHeight;
      pixelRatio=Math.min(2,root.devicePixelRatio||1);
      if (!width || !height)return;
      canvas.width=Math.round(width*pixelRatio);
      canvas.height=Math.round(height*pixelRatio);
      clampView();
      schedulePaint();
    }
    const ro=new ResizeObserver(dimensions);
    ro.observe(canvas);

    function clampView() {
      if (!state)return;
      const guard=25;
      offset=offset.map((axis,i)=>{
        const windowSize=i===0?width:height;
        const world=state.extent[i]*zoom;
        return world<=windowSize-12 ? (windowSize-world)/2
          : Math.min(guard,Math.max(windowSize-world-guard,axis));
      });
    }

    function fit() {
      if (!state || !width || !height)return;
      zoom=Math.min((width-18)/state.extent[0],(height-18)/state.extent[1],1.2);
      offset=[(width-state.extent[0]*zoom)/2,(height-state.extent[1]*zoom)/2];
      schedulePaint();
    }

    function centerZoom(factor) {
      if (!state)return;
      zoomAt(factor,width/2,height/2);
    }

    function zoomAt(factor,x,y) {
      const floor=Math.min((width-18)/state.extent[0],(height-18)/state.extent[1],.9);
      const next=Math.min(4,Math.max(floor,zoom*factor));
      const ratio=next/zoom;
      offset=[x-(x-offset[0])*ratio,y-(y-offset[1])*ratio];
      zoom=next;
      clampView();
      schedulePaint();
    }

    function schedulePaint() {
      if (paintFrame!==null)return;
      paintFrame=requestAnimationFrame(()=>{
        paintFrame=null;
        paint();
      });
    }

    function buildBitmaps() {
      const pad=scene.pad;
      parts=scene.pieces.map(p=>{
        const buffer=document.createElement('canvas');
        buffer.width=Math.ceil(scene.cellWidth+2*pad+1);
        buffer.height=Math.ceil(scene.cellHeight+2*pad+1);
        const c=buffer.getContext('2d');
        c.translate(pad-p.x,pad-p.y);
        c.save();
        trace(c,p);
        c.clip();
        c.drawImage(artwork,0,0,scene.width,scene.height);
        c.restore();
        c.lineWidth=.9;
        c.strokeStyle='rgba(245,232,196,.60)';
        c.stroke();
        return buffer;
      });
      pickPaths=scene.pieces.map(piece=>{
        const p=new Path2D();
        p.moveTo(...piece.start);
        for (const edge of piece.edges) for (const part of edge) {
          if (part.line) p.lineTo(...part.line);
          else p.bezierCurveTo(...part.controls[0],...part.controls[1],...part.end);
        }
        p.closePath();
        return p;
      });
    }

    function drawGroup(group,dx,dy,highlight,viewport) {
      if (!group || !parts.length)return;
      if (highlight) {
        ctx.save();
        ctx.translate(dx,dy);
        ctx.lineWidth=2/zoom;
        ctx.strokeStyle='#ffde87';
        for (const id of group.pieces)ctx.stroke(pickPaths[id]);
        ctx.restore();
      }
      for (const id of group.pieces) {
        const part=parts[id],p=scene.pieces[id];
        const left=p.x+dx-scene.pad,top=p.y+dy-scene.pad;
        if (viewport && (left>viewport.right || top>viewport.bottom ||
            left+part.width<viewport.left || top+part.height<viewport.top)) continue;
        ctx.drawImage(part,left,top);
      }
    }

    function paint() {
      ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
      ctx.clearRect(0,0,width,height);
      if (!state || !artwork || loading || assetError) {
        ctx.font='16px system-ui';ctx.fillStyle='#f0ead7';ctx.textAlign='center';
        ctx.fillText(assetError?'Photo could not load. Reopen the table to retry.':
          loading?'Loading photo and 250 pieces…':'The host can choose a puzzle photo.',width/2,height/2);
        return;
      }
      if (state.finished) {
        const f=Math.min((width-28)/scene.width,(height-28)/scene.height);
        const w=scene.width*f,h=scene.height*f;
        ctx.drawImage(artwork,(width-w)/2,(height-h)/2,w,h);
        return;
      }
      ctx.translate(...offset);
      ctx.scale(zoom,zoom);
      if (showGuide) {
        ctx.save();ctx.globalAlpha=.25;
        ctx.drawImage(artwork,(state.extent[0]-scene.width)/2,(state.extent[1]-scene.height)/2,scene.width,scene.height);
        ctx.restore();
      }
      // Keep drawing order and full-resolution bitmaps. Extra backing pixels
      // at the edges preserve image filtering where a tile enters the viewport.
      const bleed=2/(zoom*pixelRatio);
      const viewport={
        left:-offset[0]/zoom-bleed,top:-offset[1]/zoom-bleed,
        right:(width-offset[0])/zoom+bleed,bottom:(height-offset[1])/zoom+bleed
      };
      const active=drag?.group ? drag : keyboard;
      for (const group of sortedGroups) {
        if (group.id === active?.group.id)continue;
        drawGroup(group,group.dx,group.dy,group.id===selected,viewport);
      }
      if (active)drawGroup(active.group,active.dx,active.dy,true,viewport);
    }

    function load(next) {
      const identityAtStart=identity;
      const photo=options.photos.find(item=>item.id===next.photo);
      artwork=null;parts=[];pickPaths=[];loading=true;assetError=false;
      const image=new Image();
      image.onload=()=>{
        if (identity!==identityAtStart)return;
        if (image.naturalWidth!==next.width || image.naturalHeight!==next.height) {
          loading=false;assetError=true;schedulePaint();return;
        }
        artwork=image;buildBitmaps();loading=false;dimensions();fit();
      };
      image.onerror=()=>{
        if (identity===identityAtStart){loading=false;assetError=true;schedulePaint();}
      };
      if (!photo) {loading=false;assetError=true;schedulePaint();return;}
      image.src=photo.file;

      const text=create('span','',photo.author+' · ');
      const source=create('a','','Original photo');source.href=photo.sourceUrl;
      const license=create('a','',photo.license);license.href=photo.licenseUrl;
      for (const link of [source,license]) {link.target='_blank';link.rel='noopener noreferrer';}
      sourcePanel.querySelector('div').replaceChildren(text,source,document.createTextNode(' · '),license,
        document.createTextNode(' · '+photo.changes));
    }

    function update(next) {
      state=next;
      const nextIdentity=next ? [next.photo,next.seed,next.width,next.height].join('/') : null;
      if (identity!==nextIdentity) {
        identity=nextIdentity;
        selected=null;drag=null;keyboard=null;
        if (next) {
          scene=E.geometry(next.width,next.height,next.seed);
          photoLabel.textContent=options.photos.find(photo=>photo.id===next.photo)?.title||'Jigsaw puzzle';
          load(next);
        }
      }
      sortedGroups=(next?.groups||[]).slice().sort((a,b)=>a.z-b.z);
      groupsById=new Map(sortedGroups.map(group=>[group.id,group]));
      groupsByPiece=new Map(sortedGroups.flatMap(group=>group.pieces.map(id=>[id,group])));
      for (const active of [drag,keyboard]) {
        if (active?.group && groupsById.get(active.group.id)?.revision!==active.group.revision) {
          if (active===drag)drag=null;
          else keyboard=null;
        }
      }
      const firstLabel='Choose a piece';
      const ids=sortedGroups.map(group=>group.id).sort((a,b)=>a-b);
      const key=ids.join(',');
      if (key!==groupListKey) {
        groupListKey=key;
        groupSelect.replaceChildren(new Option(firstLabel,''),
          ...ids.map(id=>new Option('Piece '+(id+1),String(id))));
      }
      record.hidden=!options.finish||!next?.finished;
      const message=next ? next.finished ? 'Puzzle complete · all 250 pieces joined'
        : (E.COUNT-next.groups.length)+' of '+(E.COUNT-1)+' joins · '+next.groups.length+' groups'
        : 'Waiting for a puzzle photo';
      if (status.textContent!==message)status.textContent=message;
      schedulePaint();
    }

    function coords(event) {
      const rect=canvas.getBoundingClientRect();
      const px=event.clientX-rect.left,py=event.clientY-rect.top;
      return [px,py,(px-offset[0])/zoom,(py-offset[1])/zoom];
    }
    function hit(x,y) {
      for (let j=sortedGroups.length-1;j>=0;j--) {
        const group=sortedGroups[j];
        for (const id of group.pieces) {
          const p=scene.pieces[id],lx=x-group.dx,ly=y-group.dy,m=scene.pad;
          if (lx<p.x-m||ly<p.y-m||lx>p.x+scene.cellWidth+m||ly>p.y+scene.cellHeight+m)continue;
          if (hitCtx.isPointInPath(pickPaths[id],lx,ly))return group;
        }
      }
      return null;
    }
    function finish(active) {
      const [dx,dy]=E.bounded(active.group,scene,state.extent,active.dx,active.dy);
      if (dx!==active.group.dx || dy!==active.group.dy) {
        options.drop({type:'drop',id:active.group.id,revision:active.group.revision,dx,dy});
      }
    }
    canvas.addEventListener('pointerdown',event=>{
      if (!artwork || !state || state.finished || drag || event.button!==0) return;
      let [px,py,x,y]=coords(event);
      const group=pan?null:hit(x,y);
      keyboard=null;
      if (group) {
        selected=group.id;
        drag={pointer:event.pointerId,group,x,y,dx:group.dx,dy:group.dy};
      } else drag={pointer:event.pointerId,px,py,offset:getView()};
      canvas.setPointerCapture(event.pointerId);
      canvas.focus();
      schedulePaint();
    });
    canvas.addEventListener('pointermove',event=>{
      if (drag?.pointer!==event.pointerId)return;
      const [px,py,x,y]=coords(event);
      if (drag.group) {
        [drag.dx,drag.dy]=E.bounded(drag.group,scene,state.extent,
          drag.group.dx+x-drag.x,drag.group.dy+y-drag.y);
      } else {
        offset=[drag.offset[0]+px-drag.px,drag.offset[1]+py-drag.py];
        clampView();
      }
      schedulePaint();
    });
    canvas.addEventListener('pointerup',event=>{
      const active=drag;
      if (active?.pointer!==event.pointerId)return;
      drag=null;
      if (active.group)finish(active);
      schedulePaint();
    });
    for(const name of ['pointercancel','lostpointercapture']) canvas.addEventListener(name,event=>{
      if(drag?.pointer===event.pointerId){drag=null;schedulePaint();}
    });
    canvas.addEventListener('wheel',event=>{
      if (!state)return;
      event.preventDefault();
      const [px,py]=coords(event);
      zoomAt(event.deltaY>0?.85:1.18,px,py);
    },{passive:false});
    canvas.addEventListener('keydown',event=>{
      if (!state || state.finished || !artwork)return;
      if (event.key==='Escape') {keyboard=null;drag=null;schedulePaint();return;}
      if (event.key==='Enter' && keyboard) {const active=keyboard;keyboard=null;finish(active);schedulePaint();return;}
      const moves={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
      const direction=moves[event.key];
      if (!direction)return;
      event.preventDefault();
      const group=groupsById.get(selected);
      if (!group) {
        offset=[offset[0]-direction[0]*30,offset[1]-direction[1]*30];
        clampView();schedulePaint();return;
      }
      if (!keyboard)keyboard={group,dx:group.dx,dy:group.dy};
      const step=event.shiftKey?10:2;
      [keyboard.dx,keyboard.dy]=E.bounded(group,scene,state.extent,
        keyboard.dx+direction[0]*step,keyboard.dy+direction[1]*step);
      schedulePaint();
    });
    dimensions();
    return {element:rootEl,update,destroy(){ro.disconnect();if(paintFrame!==null)cancelAnimationFrame(paintFrame);rootEl.remove();}};
  }

  root.FGJigsawTable={mount};
})(globalThis);
