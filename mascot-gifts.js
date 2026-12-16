// Compact, seat-side React positioning shared by ordinary speech and gifts.
function reactionPlacement(rect,w=innerWidth,h=innerHeight,seat=null){
  const bound=(v,min,max)=>Math.max(min,Math.min(max,v));
  const seatSize=rect?.width||48,size=Math.min(seat?seatSize:48,Math.max(12,seatSize*.78),w-8,h-8);
  const x=rect?rect.left+rect.width/2:w/2,y=rect?rect.top+rect.height/2:h*.55;
  const gap=4,half=size/2;
  let cx=x,cy=y;
  if(rect){
    // Prefer the free side of the last mascot, then a vertical neighbor.
    if(seat && rect.left-gap-size>=seat.left+2)cx=rect.left-gap-half;
    else if(rect.right+gap+size<=w-4)cx=rect.right+gap+half;
    else if(rect.bottom+gap+size<=h-4)cy=rect.bottom+gap+half;
    else if(rect.top-gap-size>=4)cy=rect.top-gap-half;
    else cx=rect.left-gap-half;
  }
  cx=bound(cx,half+4,w-half-4);cy=bound(cy,half+4,h-half-4);
  return {x,y,cx,cy,size,seatSize,bound};
}
function positionReactionBubble(balloon,{cx,cy,size,bound}){
  const w=balloon.offsetWidth,h=balloon.offsetHeight;
  const left=bound(cx-w/2,4,innerWidth-w-4);
  const above=cy-size/2-h-8,below=above<4;
  balloon.style.left=left+'px';
  balloon.style.top=bound(below?cy+size/2+8:above,4,innerHeight-h-4)+'px';
  balloon.style.bottom='auto';balloon.style.transform='none';
  balloon.style.setProperty('--reaction-tail-x',bound(cx-left,12,w-12)+'px');
  balloon.classList.toggle('bubble-below',below);
}
// A small seat-side gift. The normal reaction queue owns and removes its layer.
function handGiftVisit({layer,visitor,balloon},portrait,still,phrase,placement){
  const anchor=portrait?.classList.contains('studio-pet')?portrait.lastElementChild:portrait;
  const {x,y,cx,cy,size,seatSize,bound}=placement||reactionPlacement(anchor?.getBoundingClientRect());
  const length=Math.hypot(cx-x,cy-y)||1,ux=(cx-x)/length,uy=(cy-y)/length;
  const fx=bound(cx+ux*size*.65,size/2,innerWidth-size/2),fy=bound(cy+uy*size*.65,size/2,innerHeight-size/2);
  const glassSize=Math.min(32,Math.max(12,seatSize*.6));
  const handX=cx-ux*size*.3,handY=cy-uy*size*.3;
  const receiveX=bound(x+ux*seatSize*.24,glassSize/2,innerWidth-glassSize/2);
  const receiveY=bound(y+uy*seatSize*.24,glassSize/2,innerHeight-glassSize/2);
  const pose=(px,py,r=0)=>'translate('+px+'px,'+py+'px) translate(-50%,-50%) rotate('+r+'deg)';
  const rest=pose(cx,cy);
  layer.classList.add('compact-reaction');
  visitor.style.width=size+'px';visitor.style.transform=rest;
  const stillVisit=still||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gift=document.createElement('span');
  const roses=phrase==='HUG';
  gift.className=roses?'gift-roses':'gift-cocktail';
  gift.setAttribute('role','img');
  gift.setAttribute('aria-label',roses?'Bouquet of red roses tied with a ribbon':'Beach cocktail with a paper umbrella and lime');
  Object.assign(gift.style,{position:'absolute',left:'0',top:'0',width:glassSize+'px',height:glassSize+'px',
    filter:'drop-shadow(0 2px 3px #0007)',pointerEvents:'none',transform:pose(receiveX,receiveY)});
  layer.insertBefore(gift,balloon);
  positionReactionBubble(balloon,{cx,cy,size,bound});
  balloon.animate([{opacity:0},{opacity:0}],{duration:pokeImpactMs,fill:'backwards'});
  if(stillVisit){
    gift.animate([{opacity:0},{opacity:0}],{duration:pokeImpactMs,fill:'backwards'});
    return;
  }
  visitor.animate([{opacity:0,transform:pose(fx,fy)},{offset:.33,opacity:1,transform:rest},
    {offset:.67,transform:rest},{offset:.87,transform:pose(cx-ux*size*.12,cy-uy*size*.12,-ux*9)},{transform:rest}],{duration:pokeImpactMs});
  gift.animate([{opacity:0,transform:pose(fx-ux*size*.3,fy-uy*size*.3)},
    {offset:.33,opacity:1,transform:pose(handX,handY)},{offset:.66,transform:pose(handX,handY)},
    {offset:.86,transform:pose((handX+receiveX)/2,(handY+receiveY)/2-size*.15,ux*6)},
    {transform:pose(receiveX,receiveY)}],{duration:pokeImpactMs,easing:'ease-in-out'});
}
