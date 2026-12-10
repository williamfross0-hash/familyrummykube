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

  function poseFilter(rank, suit) {
    const index = ranks.indexOf(rank) + 13 * '♣♦♥♠'.indexOf(suit);
    if (filters.has(index)) return filters.get(index);
    const id = 'horse-pose-' + index;
    const filter = element('filter', {id, filterUnits:'userSpaceOnUse', x:0, y:0,
      width:200, height:200, 'color-interpolation-filters':'sRGB'});
    const phase = ((index * 19 + 3) % 52) / 52;
    const course = index % 2 ? -1 : 1;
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
    // The Arabian and Fjord muzzles are closer to the portrait edge.
    const turn = rank === '2' || rank === '7' ? 44 : 53;
    addPose('turn','SourceGraphic',[0,0,turn,turn,17,17,-turn,-turn,0].map(v=>v*course),
      8.4 + (index*17%53)/10, phase);
    addPose('nod','turn',[0,0,-28,-28,8,8,45,45,0],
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
    const art = element('svg',{viewBox:'0 0 200 200',class:'rank-creature',role:'img',
      'aria-label':photo.alt});
    const head = element('image',{href:photo.getAttribute('src'),width:200,height:200});
    head.classList.add('horse-head');
    head.setAttribute('filter','url(#'+poseFilter(card.dataset.rank,card.dataset.suit)+')');
    art.append(head);
    photo.replaceWith(art);
  };
})();
