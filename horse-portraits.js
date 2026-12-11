// Pose the head and upper neck independently of the shoulders.
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
  const filters = new Map();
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

  // One shared engraving for the set, drawn outside the moving artwork.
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
  const opening = element('clipPath',{id:'horse-opening'});
  opening.append(element('ellipse',{cx:100,cy:100,rx:89,ry:98}),
    element('rect',{x:-18,y:-30,width:236,height:132}));
  const lowerRim = element('clipPath',{id:'horse-lower-rim'});
  lowerRim.append(element('rect',{x:0,y:102,width:200,height:110}));
  defs.append(metal,frame,recess,opening,lowerRim);

  function poseFilter(rank, suit) {
    const index = ranks.indexOf(rank) + 13 * '♣♦♥♠'.indexOf(suit);
    if (filters.has(index)) return filters.get(index);
    const id = 'horse-pose-' + index;
    const filter = element('filter', {id, filterUnits:'userSpaceOnUse', x:0, y:0,
      width:200, height:200, 'color-interpolation-filters':'sRGB'});
    const phase = ((index * 19 + 3) % 52) / 52;
    function addPose(name, input, values, duration, offset) {
      const map = element('feImage', {href:'deck-art/horses/'+rank+'-'+name+'.png',
        x:0,y:0,width:200,height:200,preserveAspectRatio:'none',result:name+'-field'});
      const warp = element('feDisplacementMap', {in:input,in2:name+'-field',
        xChannelSelector:'R',yChannelSelector:'G',scale:0,result:name});
      const times = '0;.08;.18;.37;.47;.62;.72;.88;1';
      warp.append(element('animate', {attributeName:'scale',values:values.join(';'),keyTimes:times,
        calcMode:'spline',keySplines:Array(8).fill('.42 0 .35 1').join(';'),
        dur:duration+'s',begin:-(offset*duration)+'s',repeatCount:'indefinite'}));
      filter.append(map,warp);
    }
    addPose('nod','SourceGraphic',[0,0,-28,-28,8,8,45,45,0],
      6.3 + (index*13%37)/10, (phase+.31)%1);
    defs.append(filter);
    filters.set(index,id);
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
    const index = ranks.indexOf(rank) + 13*'♣♦♥♠'.indexOf(card.dataset.suit);
    const duration = 9 + (index*17%53)/10;
    const head = element('g',{class:'horse-head',filter:'url(#'+poseFilter(rank,card.dataset.suit)+')'});
    const crop = element('svg',{width:200,height:200,overflow:'hidden'});
    const poses = element('image',{class:'horse-looks',href:'deck-art/horses/'+rank+'-looks.webp?v=clear',
      width:3400,height:200});
    poses.style.setProperty('--look-time',duration+'s');
    poses.style.setProperty('--look-offset',-(performance.now()/1000 + duration*((index*19+3)%52)/52)%duration+'s');
    poses.style.setProperty('--look-order',index%2 ? 'reverse' : 'normal');
    crop.append(poses);
    head.append(crop);
    const throughOpening = element('g',{'clip-path':'url(#horse-opening)'});
    const foreground = element('g',{transform:'translate(-25 -25) scale(1.25)'});
    foreground.style.filter = 'drop-shadow(1px 2px 1.6px #231b1499)';
    foreground.append(head);
    throughOpening.append(foreground);
    const lip = element('g',{'clip-path':'url(#horse-lower-rim)'});
    lip.append(element('use',{href:'#equestrian-oval'}));
    art.append(element('ellipse',{cx:100,cy:100,rx:91,ry:100,fill:'url(#equestrian-recess)'}),
      element('use',{href:'#equestrian-oval'}),throughOpening,lip);
    photo.replaceWith(art);
  };
})();
