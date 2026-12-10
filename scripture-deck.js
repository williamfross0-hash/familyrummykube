// Each scene specifies a moving region in the painting and a complementary atmospheric effect.
// Coordinates are percentages of the square illustration, measured from its top left.
(() => {
  const suits = {
    '♣': ['clubs', [
      ['Light over the Waters','water','rays',52,77], ['Sun and Moon','sky','stars',54,23],
      ['The Garden of Eden','leaves','pollen',70,32], ['Building the Ark','work','dust',55,54],
      ['The Returning Dove','flight','water',55,38], ['The Covenant Rainbow','sky','rain',56,30],
      ['Abraham Counts the Stars','sky','stars',53,20], ['Three Visitors','cloth','pollen',56,55],
      ['Rebekah at the Well','water','water',51,69], ['Jacob’s Dream','sky','rays',53,35],
      ['Joseph’s Robe','cloth','dust',53,59], ['The Burning Bush','flame','embers',50,48],
      ['Crossing the Red Sea','water','spray',78,50]
    ]],
    '♦': ['diamonds', [
      ['Manna in the Wilderness','sky','manna',51,40], ['The Stone Tablets','cloth','cloud',52,57],
      ['The Pillar of Cloud','sky','cloud',54,29], ['The Walls of Jericho','quake','debris',56,50],
      ['Gideon’s Torch','flame','embers',56,40], ['Ruth Gleans Barley','leaves','grain',53,71],
      ['Samuel Hears the Call','flame','lamplight',47,51], ['David’s Harp','work','pollen',50,57],
      ['David and Goliath','work','dust',36,60], ['Solomon Dedicates the Temple','cloth','incense',53,53],
      ['Ravens Feed Elijah','flight','water',60,34], ['Daniel in the Lions’ Den','breath','lamplight',57,70],
      ['Jonah and the Vine','leaves','leaves',54,29]
    ]],
    '♥': ['hearts', [
      ['Gabriel Visits Mary','flight','rays',36,40], ['Mary Visits Elizabeth','cloth','pollen',51,51],
      ['The Nativity','breath','lamplight',51,65], ['Angels and Shepherds','flight','stars',53,27],
      ['The Magi Follow the Star','sky','stars',60,20], ['Simeon in the Temple','cloth','incense',54,54],
      ['Baptism in the Jordan','water','spray',54,74], ['Calling the Fishermen','water','water',52,70],
      ['The Wedding at Cana','work','water',50,68], ['Sermon on the Mount','cloth','pollen',55,52],
      ['Jesus Calms the Storm','water','rain',52,70], ['Loaves and Fish','work','grain',51,60],
      ['Walking on Water','water','spray',53,74]
    ]],
    '♠': ['spades', [
      ['The Good Samaritan','breath','dust',49,63], ['The Prodigal Son','cloth','pollen',53,53],
      ['The Sower','work','grain',50,52], ['The Lost Sheep','breath','leaves',55,48],
      ['Zacchaeus in the Sycamore','leaves','leaves',53,35], ['The Entry into Jerusalem','leaves','leaves',53,30],
      ['Jesus Washes the Disciples’ Feet','water','water',51,72], ['The Last Supper','flame','lamplight',53,57],
      ['Gethsemane','leaves','stars',55,32], ['Golgotha','sky','cloud',52,26],
      ['The Empty Tomb','cloth','rays',56,48], ['The Road to Emmaus','work','lamplight',52,64],
      ['Pentecost','flame','embers',53,34]
    ]]
  };
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
  const scenes = Object.values(suits).flatMap(([group, entries]) => entries.map((entry, index) => ({
    entry, url:'deck-art/scripture/'+group+'/'+ranks[index]+'.webp'
  })));
  const deck = {id:'biblical-scenes', name:'Biblical Scenes', cost:600, picture:scenes[0].url};
  SHOP_CARD_BACKS.push(deck);
  function illustrate(card, id) {
    const {entry:[name, movement, effect, x, y], url} = scenes[id];
    const scene = document.createElement('span');
    scene.className = 'scripture-scene';
    scene.dataset.movement = movement;
    scene.style.setProperty('--focus', x+'% '+y+'%');
    const seed = id+1;
    scene.style.setProperty('--tempo', (3.4+seed%8*.29)+'s');
    scene.style.setProperty('--phase', (-seed*.37)+'s');
    const img = new Image();
    img.alt = name;
    img.src = url;
    scene.style.backgroundImage='linear-gradient(#271c14a8,#271c1494),url("'+url+'")';
    const painting=document.createElement('span');
    painting.className='scripture-painting';
    painting.append(img);
    scene.append(painting);
    const detail=img.cloneNode(); detail.alt=''; detail.className='scripture-detail'; painting.append(detail);
    const atmosphere=document.createElement('span');
    atmosphere.className='scripture-air'; atmosphere.dataset.effect=effect;
    for(let i=0;i<7;i++) {
      const p=document.createElement('i');
      p.style.setProperty('--x', ((i*37+seed*7)%91+3)+'%');
      p.style.setProperty('--y', ((i*17+seed*3)%73+8)+'%');
      p.style.setProperty('--delay', -(i*.61+seed*.32)+'s');
      p.style.setProperty('--speed', (1.8+((seed+i*7)%13)*.23)+'s');
      atmosphere.append(p);
    }
    painting.append(atmosphere);
    scene.setAttribute('aria-hidden','true');
    card.prepend(scene);
  }

  // Deal decorative scenes independently of the game state. A complete cycle uses all 52.
  let order = [];
  function nextScene() {
    if (!order.length) {
      order = scenes.map((_, i) => i);
      for (let i=order.length-1; i>0; i--) {
        const j=Math.floor(Math.random()*(i+1));
        [order[i],order[j]]=[order[j],order[i]];
      }
    }
    return order.pop();
  }
  const selector = '.table-seat-card,.table-pile-back,.counted-deck:not(.empty),.castle-card.back';
  let observer;
  function mount(card) {
    if (!card.querySelector(':scope > .scripture-scene')) illustrate(card,nextScene());
  }
  function refresh(node) {
    if (node.nodeType !== 1) return;
    if (node.matches(selector)) mount(node);
    node.querySelectorAll(selector).forEach(mount);
  }
  const priorUpdate = updateSunriseBacks;
  updateSunriseBacks = function(back) {
    priorUpdate(back);
    if (back.id !== deck.id) {
      if (observer) {
        observer.disconnect(); observer=null;
        document.querySelectorAll('.scripture-scene').forEach(el=>{
          if (!el.parentElement.matches('.card-back-swatch')) el.remove();
        });
      }
      return;
    }
    if (observer) return;
    refresh(document.body);
    observer=new MutationObserver(records=>{
      for (const record of records) {
        const el=record.target;
        if (record.type==='attributes') {
          if (el.matches(selector)) mount(el);
          else if (!el.matches('.card-back-swatch')) el.querySelector(':scope > .scripture-scene')?.remove();
        } else {
          if (el.matches(selector)) mount(el);
          record.addedNodes.forEach(refresh);
        }
      }
    });
    observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  };
  const priorShop=renderShopModal;
  renderShopModal=function() {
    priorShop();
    const cards=document.getElementById('shop-cardbacks-grid')?.children || [];
    for (const card of cards) {
      if (card.querySelector('.font-bold')?.textContent===deck.name) {
        const swatch=card.querySelector('.card-back-swatch');
        if (swatch) illustrate(swatch,0);
        break;
      }
    }
  };
})();
