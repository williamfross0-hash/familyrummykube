// The same collection ID can be owned independently in each shop category.
const cartoonCollections = [
  {key:'orbit', name:'Orbit Otter Repair Crew', light:'#f9d89f', dark:'#164654', frame:'#ac6339', mark:'✦', motion:'studio-alert'},
  {key:'reef', name:'Bubblegum Reef Express', light:'#ffe3bb', dark:'#174e69', frame:'#be625d', mark:'✉', motion:'studio-pulse'},
  {key:'cloud', name:'Cloudberry Sky Circus', light:'#ffe7cf', dark:'#424e74', frame:'#a37588', mark:'☁', motion:'studio-swoop'},
  {key:'dino', name:'Dinosaur Snack Shack', light:'#ffe7ad', dark:'#294d43', frame:'#b64b39', mark:'★', motion:'studio-nod'},
  {key:'moth', name:'Moonbeam Moth Parade', light:'#ffe6a5', dark:'#442f57', frame:'#875875', mark:'☾', motion:'studio-flutter'}
].map(theme => ({...theme, id:'cartoon-'+theme.key, dir:'cartoon-art/'+theme.key+'/'}));
const cartoonPortraits = {
  orbit:['Wrench captain','Plasma welder','Blueprint engineer','Scanner technician','Crane operator','Shuttle pilot','Drill mechanic','Hull painter','Robot handler','Thruster inspector','Metal cutter','Radio operator','Rover driver'],
  reef:['Octopus with a letter','Sea turtle parcel carrier','Dolphin with an envelope','Pufferfish delivery','Seahorse with a scroll','Manta ray with a lamp','Crab with a parcel','Jellyfish with a mailbag','Shark parcel carrier','Anglerfish on the night route','Nautilus reading a letter','Starfish with an envelope','Otter with a parcel'],
  cloud:['Balloon basket','Airship rider','Jellyfish kite','Crescent moon','Paper star','Pink cloud','Balloon bouquet','Swallow kite','Flower balloon','Ringed planet','Flying fish','Butterfly kite','Sun balloon'],
  dino:['Burger chef','Popcorn cook','Milkshake waiter','Cupcake carrier','Corn dog cook','French fry server','Waffle chef','Snow cone maker','Pancake flipper','Pizza baker','Pretzel seller','Sundae server','Cotton candy cook'],
  moth:['Crescent lantern keeper','Teal pathfinder','Rose petal bearer','Star-hat guide','Cogwheel lamplighter','Frostwing keeper','Clover keeper','Crimson torchbearer','Violet lamplighter','Sunflower keeper','Plum fiddler','Pastel glowkeeper','Midnight lantern scout']
};
const cartoonById = new Map(cartoonCollections.map(theme => [theme.id,theme]));

for (const theme of cartoonCollections) {
  const {id,name,dir} = theme;
  const ranks = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
  const sunrises = ranks.map((_,i) => dir+'back-'+(i+1)+'.webp');
  SHOP_CARD_BACKS.push({id,name,cost:500,sceneCount:ranks.length,sunrises,picture:sunrises[0]});
  const rankArt = Object.fromEntries(ranks.map((rank,i) => [rank,{
    name:cartoonPortraits[theme.key][i]+' · '+name, motion:id, picture:dir+'face-'+(i+1)+'.webp'
  }]));
  SHOP_CARD_FACES.push({id,name,cost:500,rankArt});
  SHOP_THEMES.push({id,name,cost:500,texture:true,
    preview:'linear-gradient(#15212b33,#15212b55),url("'+dir+'table.webp") center / cover no-repeat'});
  SHOP_TILES.push({id,name,cost:300,texture:true,tileMotion:'illustrated',
    preview:'url("'+dir+'tile.webp") center / cover no-repeat'});
}

function paintCartoonBoard(el,id,game) {
  const theme = cartoonById.get(id);
  if (!theme) {
    delete el.dataset.cartoonSet;
    return false;
  }
  const {dir,light,dark,frame,mark} = theme;
  const image = file => 'url("'+dir+file+'.webp")';
  const properties = {
    '--estate-light':light, '--estate-dark':dark, '--go-surface':light,
    '--estate-scene':image('board'), '--estate-squares':image(game==='life'?'life':'spaces'),
    '--chutes-pawns':image('pawns'), '--strategy-atlas':image('strategy'),
    '--die-grain':image('tile'), '--letter-grain':image('tile'), '--pip':'#241a25',
    '--rack-frame':frame, '--disc-frame':frame, '--disc-mark':JSON.stringify(mark),
    '--cartoon-pawn':image('characters')
  };
  el.dataset.cartoonSet = id;
  for (const [key,value] of Object.entries(properties)) el.style.setProperty(key,value);
  return true;
}
