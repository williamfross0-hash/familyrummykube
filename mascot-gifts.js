// A seat-side reaction. The normal reaction queue owns and removes its layer.
function handGiftVisit({layer,visitor,balloon},portrait,still,phrase){
  const anchor=portrait?.classList.contains('studio-pet')?portrait.lastElementChild:portrait;
  const rect=anchor?.getBoundingClientRect();
  const size=rect?.width||64;
  const x=rect?rect.left+rect.width/2:innerWidth/2;
  const y=rect?rect.top+rect.height/2:innerHeight*.55;
  const side=x+size*1.65<=innerWidth?1:-1;
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
  const beside=clamp(x+side*size*1.12,size/2,innerWidth-size/2);
  const from=clamp(beside+side*size*.65,size/2,innerWidth-size/2);
  const glassSize=Math.max(36,size*.84), hand=beside-side*size*.30;
  const receive=clamp(x+side*size*.24,glassSize/2,innerWidth-glassSize/2);
  const pose=(px,py,r=0)=>'translate('+px+'px,'+py+'px) translate(-50%,-50%) rotate('+r+'deg)';
  const rest=pose(beside,y);
  visitor.style.width=size+'px';visitor.style.transform=rest;
  const stillVisit=still||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gift=document.createElement('span');
  const roses=phrase==='HUG';
  gift.className=roses?'gift-roses':'gift-cocktail';
  gift.setAttribute('role','img');
  gift.setAttribute('aria-label',roses?'Bouquet of red roses tied with a ribbon':'Beach cocktail with a paper umbrella and lime');
  Object.assign(gift.style,{position:'absolute',left:'0',top:'0',width:glassSize+'px',height:glassSize+'px',
    filter:'drop-shadow(0 2px 3px #0007)',pointerEvents:'none',transform:pose(receive,y-size*.12)});
  layer.insertBefore(gift,balloon);
  balloon.style.left=clamp((beside+x)/2-balloon.offsetWidth/2,4,innerWidth-balloon.offsetWidth-4)+'px';
  const above=y-size*.75-balloon.offsetHeight;
  balloon.style.top=clamp(above>=4?above:y+size*.63,4,innerHeight-balloon.offsetHeight-4)+'px';
  // Underlying styles are the held pose, reached at impact and cleared at reset.
  balloon.animate([{opacity:0},{opacity:0}],{duration:pokeImpactMs,fill:'backwards'});
  if(stillVisit){
    gift.animate([{opacity:0},{opacity:0}],{duration:pokeImpactMs,fill:'backwards'});
    return;
  }
  visitor.animate([{opacity:0,transform:pose(from,y)},{offset:.33,opacity:1,transform:rest},
    {offset:.67,transform:rest},{offset:.87,transform:pose(beside-side*size*.12,y,-side*9)},{transform:rest}],{duration:pokeImpactMs});
  gift.animate([{opacity:0,transform:pose(from-side*size*.30,y-size*.14)},
    {offset:.33,opacity:1,transform:pose(hand,y-size*.14)},{offset:.66,transform:pose(hand,y-size*.14)},
    {offset:.86,transform:pose((hand+receive)/2,y-size*.31,side*6)},
    {transform:pose(receive,y-size*.12)}],{duration:pokeImpactMs,easing:'ease-in-out'});
}
