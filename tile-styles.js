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
})();
