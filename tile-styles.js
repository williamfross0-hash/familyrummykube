(() => {
  const names = {
    ivory:'Willow Porcelain', obsidian:'Ember Caldera', bamboo:'Firefly Bamboo', gold:'Solar Scarab',
    'mint-check':'Topiary Chess Garden', 'dawn-gradient':'Balloon Sunrise', 'porcelain-dots':'Jellyfish Ballet',
    'lemon-pinstripe':'Citrus Blossom', 'lavender-rings':'Violet Star Spiral', 'coral-gingham':'Clownfish Cove',
    'ice-facets':'Glacier Grotto', 'peach-scallop':'Pearl Tide', 'silver-diagonal':'Midnight Streamliner',
    'rose-graph':'Stained Glass Roses'
  };
  for (const item of SHOP_TILES) {
    if (!names[item.id]) continue;
    Object.assign(item,{name:names[item.id],texture:true,sparkle:false,tileMotion:'illustrated',
      preview:"var(--tile-art-"+item.id+",url('tile-art/"+item.id+".svg')) center / 100% 100% no-repeat"});
  }
  const gradients = [
    {id:'honey-ivory', name:'Honey Ivory', preview:'linear-gradient(180deg,#fffaf0 0%,#f7e9cb 62%,#f1dbb7 100%)'},
    {id:'sea-glass', name:'Sea Glass', preview:'radial-gradient(ellipse at 28% 18%,#f3fff9 0%,#d5f2e9 52%,#cce6d9 100%)'},
    {id:'lilac-satin', name:'Lilac Satin', preview:'linear-gradient(125deg,#e5d7f1 0%,#f8f2ff 40%,#ece2f5 62%,#e3d5ef 100%)'}
  ];
  SHOP_TILES.push(...gradients.map(style=>({...style,cost:300,texture:true,tileMotion:'static-gradient'})));
})();
