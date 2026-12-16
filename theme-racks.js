// Racks belong to the purchased tile design. No separate item, cost,
// wallet field, or gameplay/network change is required.
(() => {
  // Furniture finish, highlight, shadow and narrow decorative trim chosen
  // individually for the whole catalog. Artwork is a matching inlay.
  const designs = {
    'ivory': ['Stained oak with porcelain inlay','#8f5327','#c89159','#3a190e','#b9d1e6','wood'],
    'obsidian': ['Volcanic basalt and copper','#382328','#a04d30','#140d14','#ed9256','stone'],
    'bamboo': ['Honey bamboo and jade','#72602c','#caba6e','#263e20','#a6dc92','wood'],
    'gold': ['Gilded bronze and lapis','#755221','#dabe68','#30240f','#ead391','metal'],
    'mint-check': ['Garden teak with sage enamel','#526b46','#b9c68a','#1e352a','#d7d7a0','wood'],
    'dawn-gradient': ['Rosewood and sunrise enamel','#915551','#e9c299','#482b55','#ffd0a0','enamel'],
    'porcelain-dots': ['Deep-sea glass with pearl trim','#284f72','#9ed5e5','#142b48','#cce8ed','glass'],
    'lemon-pinstripe': ['Citrus wood and yellow lacquer','#81722d','#e2ce72','#454221','#f2e6a1','wood'],
    'lavender-rings': ['Amethyst lacquer with silver trim','#5b427e','#bfa4e2','#211c45','#dfd5f1','enamel'],
    'coral-gingham': ['Coral reef enamel with ivory trim','#a45c4b','#f1ac86','#59352f','#ffe0bb','enamel'],
    'ice-facets': ['Glacier crystal and frosted silver','#4b7190','#bde6f1','#233e5c','#edfaff','glass'],
    'peach-scallop': ['Pearlescent rose shell','#986b68','#e6cbbb','#4d404c','#fff0d9','glass'],
    'silver-diagonal': ['Brushed steel with blue trim','#4e5965','#b4c5d3','#242c3a','#9dc7dc','metal'],
    'rose-graph': ['Rosewood and stained-glass trim','#744557','#d28a9e','#391e37','#f2c681','wood'],
    'honey-ivory': ['Honey-stained oak and ivory','#88572c','#debc78','#50301b','#fff1d0','wood'],
    'sea-glass': ['Sea-glass teal and driftwood','#417c76','#9ad4c5','#224851','#caf1d8','glass'],
    'lilac-satin': ['Lilac satin and pale silver','#75618c','#ccb9e1','#47365d','#ece1fc','enamel'],
    'studio-frog': ['Pond oak with moss and brass','#596b39','#aabb6a','#283d32','#d6c780','wood'],
    'studio-lost': ['Antique walnut with brass buttons','#7c4e39','#cda780','#39271f','#ceab68','wood'],
    'studio-opal': ['Polished mineral with opal trim','#524d79','#b1b3c9','#27233e','#adf1dc','stone'],
    'studio-toast': ['Maple and warm bakery enamel','#a66f39','#ecba71','#5a3526','#f5db9e','wood'],
    'studio-post': ['Cherry wood and brass letter trim','#8a4c3d','#d29869','#462d26','#f3d8af','wood'],
    'cartoon-orbit': ['Spacecraft alloy and amber trim','#345c66','#78b0bf','#203747','#f2bc75','metal'],
    'cartoon-reef': ['Aqua enamel and peach trim','#347582','#9edbde','#21485a','#ffc0a8','enamel'],
    'cartoon-cloud': ['Cloud-blue lacquer and blush trim','#6374a4','#c6b9e0','#3a4269','#ffe2ce','enamel'],
    'cartoon-dino': ['Forest lacquer and amber trim','#527750','#b8ce7e','#2b4938','#f8bd6d','enamel'],
    'cartoon-moth': ['Moonlit plum enamel and gold trim','#665078','#b7a0c6','#322844','#ffdc9b','enamel']
  };
  function artFor(item) {
    // Catalog previews are trusted local artwork, not peer-supplied CSS.
    // Remove the tile-only size/position; the inlay has its own sizing.
    const value=String(item.preview||'').split(/\s+center\s*\//)[0].trim();
    return /^(?:url\(|var\(|(?:linear|radial|conic|repeating-linear|repeating-radial|repeating-conic)-gradient\()/i.test(value)?value:'none';
  }
  function designFor(item) {
    return designs[item.id] || [item.name+' coordinated finish','#655044','#b9a38b','#312924','#ded3ba','wood'];
  }
  window.paintTileRackDesign = function(el,item) {
    if(!el||!item)return;
    const [name,base,light,dark,trim,material]=designFor(item);
    el.dataset.rackTheme=item.id;
    el.dataset.rackMaterial=material;
    el.dataset.rackFinish=name;
    for(const [key,value] of Object.entries({base,light,dark,trim,art:artFor(item)}))
      el.style.setProperty('--rack-'+key,value);
  };
  function update() {
    const item=SHOP_TILES.find(t=>t.id===wallet.equippedTiles)||SHOP_TILES[0];
    if(!item)return;
    window.paintTileRackDesign($('rack-area'),item);
  }
  const apply=applyCosmetics;
  applyCosmetics=function(...args){const result=apply.apply(this,args);update();return result;};
  const render=renderGameTable;
  renderGameTable=function(...args){const result=render.apply(this,args);update();return result;};
  update();
})();
