// Coordinates mark an existing light source in the square painting.
(() => {
  const scenes = [
    ['Light over the Waters','clubs/A',[62,31]],
    ['The Garden of Eden','clubs/3'],
    ['The Covenant Rainbow','clubs/6',[49,10]],
    ['Jacob’s Dream','clubs/10',[73,20]],
    ['Crossing the Red Sea','clubs/K',[65,20]],
    ['The Walls of Jericho','diamonds/4'],
    ['David’s Harp','diamonds/8'],
    ['Daniel in the Lions’ Den','diamonds/Q',[64,11]],
    ['Gabriel Visits Mary','hearts/A',[31,19]],
    ['Baptism in the Jordan','hearts/7',[70,12]],
    ['Walking on Water','hearts/K'],
    ['The Last Supper','spades/8',[36,12]],
    ['Pentecost','spades/K',[49,13]]
  ].map(([name,path,light]) => ({name,url:'deck-art/scripture/'+path+'.webp',light}));
  const deck = {id:'biblical-scenes', name:'Biblical Scenes', cost:600, picture:scenes[0].url};
  SHOP_CARD_BACKS.push(deck);
  function illustrate(card, id) {
    const {name, url, light} = scenes[id];
    const scene = document.createElement('span');
    scene.className = 'scripture-scene';
    const img = new Image();
    img.alt = name;
    img.src = url;
    scene.style.backgroundImage='linear-gradient(#271c14a8,#271c1494),url("'+url+'")';
    const painting=document.createElement('span');
    painting.className='scripture-painting';
    painting.append(img);
    scene.append(painting);
    scene.setAttribute('aria-hidden','true');
    card.prepend(scene);
    if (light) {
      painting.classList.add('has-light');
      painting.style.setProperty('--light-origin',light[0]+'% '+light[1]+'%');
      // The shared gate handles viewport, modal and document visibility for
      // this same scene in the shop, table preview and equipped card backs.
      window.FGFrameMotion?.observeVisibility(painting,()=>{});
    }
  }

  deck.paintScene = illustrate;
  deck.sceneCount = scenes.length;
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
