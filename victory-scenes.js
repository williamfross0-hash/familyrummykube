// Canvas artwork is drawn in CSS pixels so the award stays centered in either orientation.
(() => {
  const tau = Math.PI * 2;
  const scenes = [
    {title:'Midnight Jubilee',sky:['#100d3f','#55216b','#ff727d'],ink:'#171536',accent:'#ff728b',icon:'cup'},
    {title:'Aurora Crown',sky:['#061c39','#104d69','#5ce5cc'],ink:'#0c2940',accent:'#69ffdc',icon:'crown'},
    {title:'Carnival of Gold',sky:['#4e154b','#ce466c','#ffba66'],ink:'#4b1847',accent:'#ffae43',icon:'star'},
    {title:'Blossom Festival',sky:['#34244e','#aa5b83','#ffd0ad'],ink:'#3a2045',accent:'#ffb2ce',icon:'flower'},
    {title:'Sunlit Regatta',sky:['#194982','#ed8581','#ffe998'],ink:'#113653',accent:'#66e6ef',icon:'sail'},
    {title:'Balloon Bonanza',sky:['#669ee0','#ffbfa9','#ffe8b7'],ink:'#472649',accent:'#ffac66',icon:'balloon'},
    {title:'Moonlit Reef',sky:['#153766','#087485','#132b55'],ink:'#103449',accent:'#80f9ee',icon:'shell'},
    {title:'Starlight Orbit',sky:['#141034','#372355','#865489'],ink:'#252045',accent:'#dfbcff',icon:'comet'},
    {title:'Jazz Night Encore',sky:['#251540','#602557','#b54767'],ink:'#381d3e',accent:'#ffda74',icon:'music'},
    {title:'Butterfly Conservatory',sky:['#81d8cd','#a1d8ae','#377563'],ink:'#194438',accent:'#ffca81',icon:'butterfly'},
    {title:'Summit at First Light',sky:['#29375f','#efa995','#fff1bd'],ink:'#283653',accent:'#efb67a',icon:'summit'},
    {title:'Firefly Lantern',sky:['#061c20','#184445','#31564a'],ink:'#123b36',accent:'#c4ee82',icon:'lantern'}
  ];
  const colors=['#ffcf50','#ff688d','#5affdb','#7aaeff','#cf86ff','#fff3c6'];
  const noise=i=>{const n=Math.sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n);};
  const wrap=(n,d)=>(n%d+d)%d;
  function gradient(c,x,y,u,v,stops){
    const g=c.createLinearGradient(x,y,u,v);
    stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));
    return g;
  }
  function circle(c,x,y,r,fill){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function polygon(c,points,fill){
    c.fillStyle=fill;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
  }
  function stroke(c,points,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
  }
  function sparkle(c,x,y,r,color){
    polygon(c,[[x,y-r],[x+r*.2,y-r*.18],[x+r,y],[x+r*.2,y+r*.18],[x,y+r],[x-r*.2,y+r*.18],[x-r,y],[x-r*.2,y-r*.18]],color);
  }
  function water(c,w,h,t,y,tint){
    c.fillStyle=gradient(c,0,y,0,h,[tint,'#0d1932']);c.fillRect(0,y,w,h-y);
    for(let i=0;i<90;i++){
      const depth=noise(i+200),x=wrap(noise(i+600)*w+Math.sin(t+i)*7,w);
      c.globalAlpha=.12+.35*noise(i+90);
      c.fillStyle=i%3?'#ffc9a4':'#9feaff';
      c.fillRect(x,y+depth*(h-y),2+depth*17,1+depth);
    }
    c.globalAlpha=1;
  }
  function fireworks(c,w,h,t,skyline=true){
    if(skyline){
    water(c,w,h,t,h*.85,'#683665');
    for(let i=0;i<44;i++){
      const x=i*w/43,bw=w/40,top=h*(.84-noise(i+7)*.13);
      c.fillStyle='#241d45';c.fillRect(x,top,bw,h*.85-top);
      for(let j=0;j<4;j++)c.fillStyle=j%2?'#ffa789':'#fde6ab',c.fillRect(x+bw*.26,top+5+j*7,2,2);
    }
    }
    for(let i=0;i<7;i++){
      const loop=t*.51+i*.271,age=wrap(loop,1),seed=Math.floor(loop)+i*31;
      const x=w*(.08+.84*noise(seed)),y=h*(.09+.37*noise(seed+24));
      const r=Math.min(w,h)*(.09+.09*noise(seed+71)),color=colors[i%colors.length];
      if(age<.22){const p=age/.22;stroke(c,[[x,h*.84+(y-h*.84)*p+12],[x,h*.84+(y-h*.84)*p]],'#ffe7ae',2);continue;}
      const p=(age-.22)/.78,travel=r*(1-Math.pow(1-p,2));
      c.globalAlpha=1-p;
      for(let j=0;j<36;j++){
        const a=j*tau/36,dx=Math.cos(a)*travel,dy=Math.sin(a)*travel;
        const tip=[x+dx,y+dy+p*p*r*.45];
        stroke(c,[[tip[0]-dx*.15,tip[1]-dy*.15],tip],j%4?color:'#fff9cb',2);
        circle(c,...tip,1.5,'#ffffdf');
      }
      c.globalAlpha=1;
    }
  }
  function aurora(c,w,h,t){
    for(let i=0;i<108;i++){
      const x=i*w/107,curve=Math.sin(i*.072+t*.45)*.1+Math.sin(i*.17-t*.34)*.04;
      const bottom=h*(.36+curve),top=bottom-h*(.17+.09*Math.cos(i*.09+t));
      c.fillStyle=gradient(c,0,top,0,bottom,['#86a8ff00',i%5?'#5bffd938':'#ccaaff54','#75ffe27a']);
      c.fillRect(x,top,w/107+1,bottom-top);
    }
    for(let layer=0;layer<3;layer++){
      const pts=[[0,h],[0,h*.7]];
      for(let i=0;i<=18;i++)pts.push([w*i/18,h*(.59+layer*.1-.16*noise(i+layer*31))]);
      polygon(c,[...pts,[w,h]],['#435777','#27475a','#12323f'][layer]);
    }
    for(let i=0;i<70;i++)sparkle(c,noise(i+2)*w,noise(i+77)*h*.55,1.3+2*Math.pow(Math.cos(t+i),2),'#dafff5');
  }
  function carnival(c,w,h,t){
    const r=Math.min(w*.23,h*.31),x=w*.17,y=h*.75;
    c.save();c.translate(x,y);
    stroke(c,[[-r*.55,h*.3],[0,0],[r*.55,h*.3]],'#54233f',6);
    c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle='#ffdb82';c.lineWidth=3;c.stroke();
    for(let i=0;i<16;i++){
      const a=i*tau/16+t*.2,px=r*Math.cos(a),py=r*Math.sin(a);
      stroke(c,[[0,0],[px,py]],'#9c5063',2);circle(c,px,py,3,'#fff0ab');
      if(i%2===0){c.fillStyle=colors[i%5];c.fillRect(px-7,py+3,14,8);}
    }
    c.restore();
    for(let i=0;i<12;i++){
      const x=i*w/11,y=h*(.08+.09*Math.sin(i*Math.PI/11));
      stroke(c,[[x-w/11,y-4],[x,y]],'#f9d690',2);
      polygon(c,[[x,y],[x+w*.035,y+4],[x+w*.015,y+h*.07]],colors[i%5]);
    }
    for(let i=0;i<58;i++){
      const y=wrap(noise(i+9)*h+t*(27+noise(i)*48),h+30)-15;
      c.save();c.translate(noise(i+71)*w+9*Math.sin(t+i),y);c.rotate(i+t*1.8);
      c.fillStyle=colors[i%6];c.fillRect(-2,-4,3+Math.abs(Math.sin(t+i))*4,8);c.restore();
    }
  }
  function blossom(c,w,h,t){
    circle(c,w*.8,h*.23,h*.105,'#ffe8ba');
    // Branches frame the lanterns and open toward the central award.
    function branch(x,y,len,a,depth){
      const end=[x+len*Math.cos(a),y+len*Math.sin(a)];
      stroke(c,[[x,y],end],'#502e48',depth*1.8);
      if(depth>1){branch(...end,len*.75,a-.36,depth-1);branch(...end,len*.69,a+.42,depth-1);}
      else for(let k=0;k<5;k++)circle(c,end[0]+Math.cos(k)*4,end[1]+Math.sin(k)*4,3,'#ffe2e4');
    }
    branch(-8,h*.07,w*.13,.3,5);branch(w+8,h*.04,w*.12,2.7,5);
    for(let i=0;i<9;i++){
      const x=w*(i+.55)/9,y=h*.07+Math.sin(i*2)*h*.035;
      stroke(c,[[x,0],[x,y]],'#664052',1);
      c.save();c.translate(x,y+8);c.scale(.85,1);circle(c,0,0,10,'#f06b76');c.fillStyle='#ffdc90';c.fillRect(-5,-9,10,2);c.fillRect(-4,9,8,2);c.restore();
    }
    for(let i=0;i<64;i++){
      const y=wrap(noise(i+65)*h+t*(18+25*noise(i)),h+20)-10;
      const x=wrap(noise(i+19)*w+t*13+17*Math.sin(t+i),w);
      c.save();c.translate(x,y);c.rotate(t+i);c.scale(.55+Math.abs(Math.cos(i+t))*.4,1);
      c.beginPath();c.ellipse(0,0,3,6,0,0,tau);c.fillStyle=i%3?'#ffcad9':'#ffeaea';c.fill();c.restore();
    }
  }
  function regatta(c,w,h,t){
    const sunX=w*.76,sunY=h*.57;
    const glow=c.createRadialGradient(sunX,sunY,2,sunX,sunY,h*.41);
    glow.addColorStop(0,'#fff5ac');glow.addColorStop(1,'#ffce8600');c.fillStyle=glow;c.fillRect(0,0,w,h);
    circle(c,sunX,sunY,h*.10,'#ffefb6');water(c,w,h,t,h*.63,'#529eae');
    for(let i=0;i<6;i++){
      const size=Math.min(w,h)*(.055+.012*i),x=wrap(w*noise(i+35)+t*(5+i),w+size)-size*.5;
      const y=h*(.68+i*.052)+2*Math.sin(t*1.5+i);
      polygon(c,[[x,y-size],[x,y-2],[x-size*.57,y-2]],i%2?'#fff0bc':'#ff8188');
      polygon(c,[[x+2,y-size*.8],[x+2,y-2],[x+size*.45,y-2]],i%2?'#ed7972':'#6ce2db');
      polygon(c,[[x-size*.67,y],[x+size*.56,y],[x+size*.35,y+5],[x-size*.48,y+5]],'#193952');
    }
    for(let i=0;i<22;i++)sparkle(c,noise(i+51)*w,h*(.66+.33*noise(i+4)),1+3*Math.pow(Math.cos(i+t*1.4),4),'#fff1ad');
  }
  function balloons(c,w,h,t){
    // Scalloped cloud banks frame patterned balloon envelopes.
    for(let band=0;band<2;band++){
      for(let i=0;i<18;i++){
        const x=wrap(i*w/14+t*(3+band),w*1.2)-w*.1;
        circle(c,x,h*(.97-band*.08),h*(.10+.05*noise(i+band*50)),band?'#ffd6b4':'#e8a5ae');
      }
    }
    for(let i=0;i<12;i++){
      const size=Math.min(w,h)*(.025+.05*noise(i+12));
      const x=w*((i+.5)/12)+size*.24*Math.sin(t*.35+i);
      const y=wrap(noise(i+74)*h-t*(4+size*.14),h+size*4)-size*2;
      c.save();c.translate(x,y);c.scale(size,size);
      c.beginPath();c.moveTo(0,-1.15);c.bezierCurveTo(1.3,-1.15,1.13,.08,.25,.86);
      c.lineTo(-.25,.86);c.bezierCurveTo(-1.13,.08,-1.3,-1.15,0,-1.15);c.closePath();
      c.fillStyle=colors[i%5];c.fill();
      c.save();c.clip();c.beginPath();c.moveTo(-.04,-1.15);c.bezierCurveTo(-.69,-.74,-.54,.32,-.11,.89);
      c.lineTo(.11,.89);c.bezierCurveTo(.56,.32,.61,-.74,.04,-1.15);c.fillStyle='#fff3c2';c.fill();
      c.fillStyle='#ffffff66';c.fillRect(-1,.14,2,.1);c.restore();
      stroke(c,[[-.24,.87],[-.15,1.18],[.15,1.18],[.24,.87]],'#70475b',.035);
      c.fillStyle='#86513f';c.fillRect(-.17,1.13,.34,.23);c.restore();
    }
  }
  function reef(c,w,h,t){
    for(let i=0;i<7;i++){
      const x=w*i/6+Math.sin(t*.23+i)*w*.025;
      polygon(c,[[x,0],[x+w*.045,0],[x-w*.12,h],[x-w*.23,h]],'#90f8ef10');
    }
    for(let i=0;i<25;i++){
      const x=w*i/24,base=h*(.08+.12*noise(i));
      for(let j=0;j<3;j++){
        const dx=(j-1)*base*.22+Math.sin(t+i)*4;
        c.beginPath();c.moveTo(x,h);c.bezierCurveTo(x+dx,h-base*.4,x-dx,h-base*.7,x+dx,h-base*(1+j*.09));
        c.lineCap='round';c.lineWidth=3+base*.045;c.strokeStyle=['#d764a1','#4cb5a7','#a181ce'][i%3];c.stroke();
      }
    }
    for(let i=0;i<12;i++){
      const x=w*(i+.5)/12+12*Math.sin(t*.6+i),y=wrap(noise(i+45)*h-t*(5+i*.8),h+80)-35;
      const r=Math.min(w,h)*(.018+.030*noise(i+9)),pulse=1+.08*Math.sin(t*2.2+i);
      c.save();c.translate(x,y);c.scale(pulse,1/pulse);
      for(let j=-2;j<=2;j++){
        c.beginPath();c.moveTo(j*r*.34,0);c.bezierCurveTo(j*r*.34+r*.65*Math.sin(t*2+i),r*.55,j*r*.34-r*.55,r*1.1,j*r*.34+r*.3*Math.sin(t*2+j),r*1.65);
        c.strokeStyle=['#b9f5ff','#ffb6f1','#ffe0a3'][i%3];c.lineWidth=1.3;c.stroke();
      }
      c.beginPath();c.arc(0,0,r,Math.PI,tau);c.quadraticCurveTo(0,r*.31,-r,0);
      c.fillStyle=gradient(c,0,-r,0,r*.15,['#fff5f2',colors[i%5],colors[i%5]+'66']);c.fill();c.restore();
    }
  }
  function orbit(c,w,h,t){
    for(let i=0;i<90;i++)sparkle(c,noise(i+1)*w,noise(i+126)*h,1+1.8*Math.cos(i+t*.7)**2,'#fff2dc');
    const x=w*.79,y=h*.3,r=Math.min(w,h)*.14;
    c.save();c.translate(x,y);c.rotate(-.34);
    const ring=()=>{c.beginPath();c.ellipse(0,0,r*1.85,r*.39,0,0,Math.PI*2);c.strokeStyle='#dbacc2';c.lineWidth=r*.12;c.stroke();};
    ring();circle(c,0,0,r,gradient(c,-r,-r,r,r,['#ffe4b5','#e59991','#7a528c','#353066']));
    c.save();c.beginPath();c.rect(-2*r,0,r*4,r);c.clip();ring();c.restore();c.restore();
    for(let i=0;i<7;i++){
      const p=wrap(t*.20+i*.173,1),sx=w*(noise(i+19)*1.2+.13-p*.55),sy=h*(noise(i+51)*.5-.1+p*.52);
      const length=Math.min(w,h)*.10;
      stroke(c,[[sx+length,sy-length*.69],[sx,sy]],gradient(c,sx+length,sy-length*.69,sx,sy,['#d7ccff00','#fff4c8']),2.5);
      sparkle(c,sx,sy,3.8,'#ffefb3');
    }
    for(let i=0;i<2;i++){
      const pts=[[0,h]];
      for(let j=0;j<=24;j++)pts.push([w*j/24,h*(.82+.09*i-.08*noise(j+i*37))]);
      polygon(c,[...pts,[w,h]],i?'#171731':'#46305c');
    }
  }
  function jazz(c,w,h,t){
    for(let i=0;i<6;i++){
      const x=w*(i+.4)/6,landing=x+Math.sin(t*.75+i)*w*.19;
      polygon(c,[[x,0],[landing+w*.10,h*.9],[landing-w*.10,h*.9]],colors[i]+'26');
      circle(c,x,1,5,'#ffefc1');
    }
    for(let i=0;i<32;i++){
      const top=h*(.87-.13*(.5+.5*Math.sin(i*.7+t*2.6))*(.55+.45*Math.sin(i*.2+t)**2));
      c.fillStyle=gradient(c,0,top,0,h,[colors[i%5]+'c0','#231838']);c.fillRect(i*w/32,top,w/32-2,h-top);
    }
    for(let i=0;i<18;i++){
      const x=w*(i+.5)/18+8*Math.sin(t+i),y=wrap(noise(i+10)*h-t*(13+i*.6),h+40)-20;
      c.save();c.translate(x,y);c.rotate(Math.sin(t*.8+i)*.25);c.fillStyle=colors[i%6];
      c.beginPath();c.ellipse(0,0,6,3.8,-.35,0,tau);c.fill();
      stroke(c,[[5,0],[5,-17],[13,-13]],colors[i%6],2);c.restore();
    }
    for(let i=0;i<42;i++){
      const x=i*w/41,y=h*.96+.7*Math.sin(t*4+i);
      circle(c,x,y,3,i%2?'#ffd786':'#ff9ca3');
    }
  }
  function glasshouse(c,w,h,t){
    const roof=h*.22;
    for(let i=0;i<=8;i++){
      const x=w*i/8;stroke(c,[[x,h],[x,roof],[w*.5+(x-w*.5)*.76,0]],'#b2f0ce54',2);
    }
    stroke(c,[[0,roof],[w,roof]],'#cbf9d376',3);
    for(let i=0;i<36;i++){
      const x=w*i/35,y=h*(.85+.13*noise(i)),r=8+11*noise(i+11);
      stroke(c,[[x,h],[x,y]],'#236e5b',2);
      for(let k=0;k<5;k++)circle(c,x+Math.cos(k*tau/5)*r*.57,y+Math.sin(k*tau/5)*r*.57,r*.46,colors[i%5]);
      circle(c,x,y,r*.31,'#ffdb65');
    }
    for(let i=0;i<19;i++){
      const x=wrap(noise(i+2)*w+t*(i%2?13:-11),w+50)-25,y=h*(.13+.60*noise(i+72)) + Math.sin(t*.95+i)*h*.05;
      const size=Math.min(w,h)*(.014+.018*noise(i+17)),flap=.25+.75*Math.abs(Math.cos(t*4.2+i));
      c.save();c.translate(x,y);c.rotate(.24*Math.sin(i+t));c.scale(size*flap,size);
      for(const side of [-1,1]){
        c.save();c.scale(side,1);c.beginPath();c.moveTo(0,0);
        c.bezierCurveTo(.65,-1.36,1.65,-1.35,1.16,-.22);c.quadraticCurveTo(1.31,.87,.65,.72);c.closePath();
        c.fillStyle=colors[i%5];c.fill();c.strokeStyle='#472c48';c.lineWidth=.09;c.stroke();
        circle(c,.88,-.54,.17,'#fff2ba');circle(c,.71,.31,.13,'#52345b');c.restore();
      }
      stroke(c,[[0,-.66],[0,.66]],'#372736',.16);c.restore();
    }
  }
  function summit(c,w,h,t){
    circle(c,w*.76,h*(.38-.12*Math.min(t/6,1)),Math.min(w,h)*.085,'#fff1cb');
    for(let layer=0;layer<3;layer++){
      const step=w/5,base=h*(.63+.15*layer);
      for(let j=-1;j<6;j++){
        const x=step*(j+.55*layer),peak=base-h*(.17+.19*noise(31*j+layer));
        polygon(c,[[x-step,base],[x,peak],[x+step,base]],['#9e8291','#66657e','#384961'][layer]);
        polygon(c,[[x,peak],[x+step,base],[x+step*.23,base]],['#bca1a0','#827687','#506079'][layer]);
        polygon(c,[[x-step*.32,peak+(base-peak)*.32],[x,peak],[x+step*.25,peak+(base-peak)*.25],[x+step*.08,peak+(base-peak)*.16],[x,peak+(base-peak)*.24],[x-step*.09,peak+(base-peak)*.14]],'#ffe7d1');
      }
      c.fillStyle=['#9e8291','#66657e','#384961'][layer];c.fillRect(0,base,w,h-base);
    }
    for(let i=0;i<28;i++)circle(c,wrap(noise(i)*w+13*t,w),wrap(noise(i+80)*h+8*t,h),1+noise(i+9),'#fff7df');
  }
  function lanternGrove(c,w,h,t){
    for(let i=0;i<26;i++){
      const x=noise(i)*w,base=h*(.8+.2*noise(i+2)),size=h*(.2+.42*noise(i+80));
      const shade=i%2?'#123638':'#0b292d';
      c.fillStyle=shade;c.fillRect(x-size*.018,base-size*.5,size*.036,h-base+size*.5);
      for(let j=0;j<3;j++){
        const y=base-size+j*size*.2,r=size*(.12+.044*j);
        polygon(c,[[x,y],[x-r,y+size*.45],[x+r,y+size*.45]],shade);
      }
    }
    for(let i=0;i<36;i++){
      const x=noise(i+17)*w+Math.sin(t*.65+i)*w*.027,y=noise(i+32)*h+Math.cos(t*.7+i)*h*.025;
      const r=2+5*(1+Math.sin(t*1.8+i))/2;
      circle(c,x,y,r,'#ddff7529');circle(c,x,y,r*.45,'#ffffa0');
    }
  }
  const artwork=[fireworks,aurora,carnival,blossom,regatta,balloons,reef,orbit,jazz,glasshouse,summit,lanternGrove];
  const icons={
    summit:'M-24 18 L-6 -12 L0 -4 L9 -21 L25 18 Z M-11 -2 L-6 -12 L-1 -3 M4 -10 L9 -21 L16 -7 L10 -11 L7 -7',
    lantern:'M-13 -12 L-8 -17 Q-8 -27 0 -27 Q8 -27 8 -17 L13 -12 Z M-12 -8 H12 L9 16 H-9 Z M-3 -4 L-5 9 H5 L2 -3 L0 1 Z M-13 19 H13 V22 H-13 Z',
    balloon:'M-4 10 C-26 -8 -14 -22 0 -22 C16 -22 26 -8 4 10 Z M-4 12 L-3 17 H3 L4 12 M-4 18 H4 V22 H-4 Z',
    shell:'M-4 18 C-13 11 -26 1 -20 -6 Q-21 -14 -13 -13 Q-11 -21 -5 -16 Q0 -25 5 -16 Q14 -21 15 -12 Q24 -12 20 -5 Q26 2 5 18 Z M0 14 L-13 -8 M0 14 L-5 -13 M1 14 L7 -13 M2 14 L15 -7',
    comet:'M-9 -6 L-5 -16 L-1 -6 L9 -5 L1 1 L4 11 L-5 5 L-14 11 L-11 1 L-19 -5 Z M4 3 L21 16 L8 10 M-1 9 L16 22 L3 15',
    music:'M-11 -11 L15 -18 V8 C15 17 1 19 2 11 Q3 5 11 6 V-11 L-7 -6 V14 C-7 23 -22 23 -21 16 Q-19 10 -11 11 Z',
    butterfly:'M0 0 C-22 -32 -30 -7 -12 1 C-25 20 -8 24 0 6 C10 25 25 18 13 1 C31 -10 20 -30 0 0 Z M0 -4 V13',
    cup:'M-14 -13 H14 L12 0 Q10 11 3 12 V18 H10 V21 H-10 V18 H-3 V12 Q-11 9 -12 0 Z M-14 -9 H-20 Q-19 1 -11 2 M14 -9 H20 Q19 1 11 2',
    crown:'M-21 -9 L-11 -2 L-6 -15 L1 -4 L10 -17 L12 -3 L21 -10 L16 12 H-16 Z M-15 17 H15',
    star:'M0 -21 L6 -7 L21 -6 L10 5 L13 20 L0 12 L-13 20 L-10 5 L-21 -6 L-6 -7 Z',
    sail:'M-1 -21 V12 H-19 Z M3 -15 L18 11 H3 Z M-22 15 H22 L14 22 H-13 Z'
  };
  function award(c,w,h,t,s){
    const unit=Math.min(w/530,h/470,1.7),rise=Math.max(0,1-t/.65);
    c.save();c.translate(w/2,h*.49+rise*rise*30);c.scale(unit,unit);
    const halo=c.createRadialGradient(0,0,10,0,0,166);
    halo.addColorStop(0,s.accent+'99');halo.addColorStop(1,s.accent+'00');c.fillStyle=halo;c.fillRect(-170,-170,340,340);
    const gold=gradient(c,-80,-80,65,85,['#fff3a6','#e5a93d','#fff0ac','#ad6829','#ffe395']);
    // Engraved scalloped edge, inner rings and dotted beading.
    polygon(c,Array.from({length:144},(_,i)=>{const a=i*tau/144,r=87+2.7*Math.cos(a*36);return [Math.cos(a)*r,Math.sin(a)*r];}),gold);
    circle(c,0,0,81,s.ink);circle(c,0,0,77,gold);circle(c,0,0,74,s.ink);
    for(let i=0;i<72;i++)circle(c,70*Math.cos(i*tau/72),70*Math.sin(i*tau/72),.95,'#ffe7ac');
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      c.strokeStyle='#f7d987';c.lineWidth=1.7;c.beginPath();c.moveTo(20,69);c.quadraticCurveTo(106,51,102,-32);c.stroke();
      for(let i=0;i<9;i++){
        const a=.24+i*.159,x=23+82*Math.sin(a),y=68-102*(1-Math.cos(a));
        c.save();c.translate(x,y);c.rotate(-a*.94);c.fillStyle=gold;c.beginPath();c.ellipse(0,-5,3,10,-.4,0,tau);c.fill();c.beginPath();c.ellipse(5,1,9,3,-.45,0,tau);c.fill();c.restore();
      }c.restore();
    }
    c.save();c.translate(0,-23);c.scale(1.25,1.25);c.fillStyle=gold;c.strokeStyle='#fff0bb';c.lineWidth=1.4;
    if(s.icon==='flower'){for(let i=0;i<8;i++){c.rotate(tau/8);c.beginPath();c.ellipse(0,-12,5.7,10,0,0,tau);c.fill();}circle(c,0,0,5,'#ffb474');}
    else {const path=new Path2D(icons[s.icon]);c.fill(path);c.stroke(path);}c.restore();
    polygon(c,[[-162,5],[-105,7],[-105,48],[-162,47],[-148,26]],s.ink);
    polygon(c,[[162,5],[105,7],[105,48],[162,47],[148,26]],s.ink);
    c.fillStyle=gradient(c,0,-1,0,44,[s.accent,'#fff3c6',s.accent]);c.fillRect(-136,-1,272,46);
    c.fillStyle=s.ink;c.fillRect(-134,2,268,40);
    c.textAlign='center';c.fillStyle='#fff0bc';c.font='bold 36px Georgia, serif';c.fillText('WINNER!!!',0,34);
    sparkle(c,-115,22,5,s.accent);sparkle(c,115,22,5,s.accent);
    c.font='bold 18px Georgia, serif';
    const labelWidth=c.measureText(s.title).width+32;
    c.fillStyle=s.ink;c.fillRect(-labelWidth/2,91,labelWidth,28);c.fillStyle='#fff2cf';c.fillText(s.title,0,111);
    for(let i=0;i<6;i++){const a=i*tau/6+t*.13; sparkle(c,Math.cos(a)*95,Math.sin(a)*85,1+4*(1+Math.sin(t*2+i))/2,'#fff3c6');}
    c.restore();
  }
  function frame(canvas,index,t){
    const c=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h || !c)return;
    const ratio=Math.min(devicePixelRatio||1,1.5,1920/Math.max(w,h));
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    const s=scenes[index];c.fillStyle=gradient(c,0,0,0,h,s.sky);c.fillRect(0,0,w,h);
    artwork[index](c,w,h,t);award(c,w,h,t,s);
  }
  window.drawBirthdayFireworks=(ctx,w,h,t)=>fireworks(ctx,w,h,t,false);
  let closeActive;
  celebrateGameWin=function(){
    const key='victory-scene-next';
    const saved=window.familyProfile?.read(key);
    const index=Number.isInteger(saved)&&saved>=0&&saved<scenes.length?saved:Math.floor(Math.random()*scenes.length);
    window.familyProfile?.write(key,(index+1)%scenes.length);
    const medalKey='victory-medal-'+scenes[index].title;
    if(!window.familyProfile?.read(medalKey)) {
      window.familyProfile?.write(medalKey,{game:GAME_MODES[gameState.mode]?.name || gameState.mode,earned:new Date().toISOString()});
    }
    if(!window.beginBirthdayAward?.(()=>playScene(index)))playScene(index);
  };
  function playScene(index,parent=document.body){
    closeActive?.();
    const layer=document.createElement('div'),canvas=document.createElement('canvas');
    layer.className='win-layer';layer.setAttribute('role','status');layer.setAttribute('aria-label','Winner! '+scenes[index].title);
    canvas.setAttribute('aria-hidden','true');canvas.style.cssText='display:block;width:100%;height:100%';
    layer.append(canvas);parent.append(layer);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)'),start=performance.now();
    let raf=0;
    function draw(now){
      const t=(now-start)/1000;
      frame(canvas,index,reduced.matches?2.25:t);
      if(!reduced.matches){
        layer.style.opacity=String(Math.min(1,Math.max(0,(7-t)/.55)));
        raf=requestAnimationFrame(draw);
      }else layer.style.opacity='1';
    }
    function reset(){cancelAnimationFrame(raf);draw(performance.now());}
    const timer=setTimeout(close,7000);
    function close(){
      clearTimeout(timer);cancelAnimationFrame(raf);window.removeEventListener('resize',reset);
      reduced.removeEventListener('change',reset);layer.remove();closeActive=null;
    }
    closeActive=close;window.addEventListener('resize',reset);reduced.addEventListener('change',reset);
    draw(start);playVictoryTrumpet();
  }
  const book=document.createElement('dialog');
  book.className='scrapbook';book.setAttribute('aria-labelledby','scrapbook-title');
  book.innerHTML='<header><h2 id="scrapbook-title">Winner’s scrapbook</h2><button type="button">Close</button></header><p class="medal-count"></p><div class="medal-grid"></div>';
  document.body.append(book);
  book.querySelector('button').onclick=()=>book.close();
  book.addEventListener('close',()=>{if(book.querySelector('.win-layer'))closeActive?.();});
  function openBook(){
    const grid=book.querySelector('.medal-grid');
    grid.replaceChildren();book.showModal();
    let count=0;
    scenes.forEach((scene,index)=>{
      const record=window.familyProfile?.read('victory-medal-'+scene.title);
      const card=document.createElement('article');grid.append(card);
      if(record){
        count++;
        const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
        card.append(canvas);frame(canvas,index,2.25);
      }else{
        const lock=document.createElement('span');lock.className='medal-locked';lock.textContent='◇';
        lock.setAttribute('aria-hidden','true');card.append(lock);
      }
      const title=document.createElement('h3');title.textContent=scene.title;card.append(title);
      const detail=document.createElement('small');card.append(detail);
      if(record){
        detail.textContent=record.game+' · '+new Date(record.earned).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
        const replay=document.createElement('button');replay.type='button';replay.textContent='Replay';
        replay.setAttribute('aria-label','Replay '+scene.title);
        replay.onclick=()=>playScene(index,book);card.append(replay);
      }else detail.textContent='Earn this scene by winning games.';
    });
    book.querySelector('.medal-count').textContent=count+' of '+scenes.length+' medals collected';
  }
  for(const id of ['btn-show-rules-home','btn-show-rules-lobby']){
    const b=document.createElement('button');b.type='button';b.className='social-button';b.textContent='Scrapbook';b.onclick=openBook;$(id).before(b);
  }
})();
