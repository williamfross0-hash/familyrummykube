// Give each card a stable portrait pose within its engraved frame.
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
  function element(name, attributes) {
    const node = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  }
  const library = element('svg', {width:0, height:0, 'aria-hidden':true});
  library.style.position = 'absolute';
  const defs = element('defs', {});
  library.append(defs);
  document.body.append(library);

  // One shared engraving for the set, drawn around the portrait.
  const frame = element('g',{id:'equestrian-oval',fill:'none',transform:'translate(20 17) scale(.8 .83)'});
  const metal = element('linearGradient',{id:'equestrian-gold',x1:'0%',y1:'0%',x2:'85%',y2:'100%'});
  for (const [offset,color] of [[0,'#78502c'],[.24,'#efd49a'],[.48,'#a8793c'],[.72,'#f4dc9d'],[1,'#80512b']]) {
    metal.append(element('stop',{offset,'stop-color':color}));
  }
  for (const [rx,ry,stroke,width] of [[114,121,'#674524',3.2],[114,121,'url(#equestrian-gold)',2],
    [110,117,'#ae834e',.9]]) {
    frame.append(element('ellipse',{cx:100,cy:100,rx,ry,stroke,'stroke-width':width}));
  }
  for (const y of [-21,221]) {
    const ornament = element('g',{transform:'translate(100 '+y+') scale(1 '+(y<0?1:-1)+')',
      stroke:'#946a36','stroke-width':1.15,'stroke-linejoin':'round'});
    for (const direction of [-1,1]) {
      ornament.append(element('path',{transform:'scale('+direction+' 1)',
        d:'M2 0 Q9 -5 16 -3 Q12 1 5 1 M8 -1 Q16 3 23 2',fill:'#dfbf82'}));
    }
    ornament.append(element('path',{d:'M0 -5 L3 0 L0 4 L-3 0 Z',fill:'#f2d598'}));
    frame.append(ornament);
  }
  const recess = element('radialGradient',{id:'equestrian-recess',cx:'.44',cy:'.39',r:'.67'});
  for (const [offset,color] of [[0,'#79806a'],[.77,'#465040'],[.94,'#30382e'],[1,'#1d211b']]) {
    recess.append(element('stop',{offset,'stop-color':color}));
  }
  // Clip the shoulders to the inside of the gold rim. Extend the opening
  // down the muzzle side for low three-quarter poses, mirrored for left views.
  defs.append(metal,frame,recess);
  const openings = new Map();
  const portraitTransform = 'translate(-25 -25) scale(1.25)';
  // Lower tips measured on the unframed, right-facing 200px source portraits.
  // Build head clearance in that same coordinate system, including the shadow.
  const muzzleBottom = [137,116,141,155,147,147,147,136,151,152,127,142,164];
  function openingFor(rank,pose) {
    const quarter = pose === 1 || pose === 3;
    const depth = quarter ? muzzleBottom[ranks.indexOf(rank)] + 5 : 128;
    const side = pose < 2 ? 'left' : pose > 2 ? 'right' : 'front';
    const id = 'horse-opening-'+side+'-'+depth;
    if (openings.has(id)) return id;
    const opening = element('clipPath',{id});
    const headroom = element('path',{d:side === 'front'
      ? 'M-10 -10 H210 V108 H139 V160 H61 V108 H-10 Z'
      : 'M-10 -10 H210 V'+depth+' H131 Q116 '+depth+' 103 109 H-10 Z'});
    const mirror = side === 'left' ? ' translate(200 0) scale(-1 1)' : '';
    headroom.setAttribute('transform',portraitTransform+mirror);
    opening.append(element('ellipse',{cx:100,cy:100,rx:88,ry:97}),headroom);
    defs.append(opening);
    openings.set(id,opening);
    return id;
  }

  const paint = paintFace;
  paintFace = function(card,item) {
    paint(card,item);
    if (item.id !== 'golden-sunflower') return;
    const photo = card.querySelector('img.rank-creature');
    if (!photo) return;
    const art = element('svg',{viewBox:'-20 -30 240 260',class:'rank-creature',role:'img',
      'aria-label':photo.alt});
    const rank = card.dataset.rank;
    const suit = '♣♦♥♠'.indexOf(card.dataset.suit);
    const pose = (ranks.indexOf(rank) + 2*suit) % 5;
    const head = element('svg',{width:200,height:200,overflow:'hidden'});
    const portrait=element('image',{href:'deck-art/horses/'+rank+'-looks.webp?v=clear',x:-800*pose,width:3400,height:200});
    head.append(portrait);
    const throughOpening = element('g',{'clip-path':'url(#'+openingFor(rank,pose)+')'});
    const foreground = element('g',{transform:portraitTransform});
    foreground.style.filter = 'drop-shadow(1px 2px 1.6px #231b1499)';
    foreground.append(head);
    throughOpening.append(foreground);
    art.append(element('ellipse',{cx:100,cy:100,rx:91,ry:100,fill:'url(#equestrian-recess)'}),
      element('use',{href:'#equestrian-oval'}),throughOpening);
    photo.replaceWith(art);
    if(window.FGCurious) {
      art.classList.add('fg-curious-portrait');art.dataset.motion='curious';
      window.FGCurious.track(art,17,false,result=>{
        art.dataset.lookFrame=String(result.frame);portrait.setAttribute('x',-200*result.frame);
        throughOpening.setAttribute('clip-path','url(#'+openingFor(rank,Math.round(result.frame/4))+')');
      });
    }
  };
})();

