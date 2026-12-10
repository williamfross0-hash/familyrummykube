(() => {
  const surfaces = [
    ['malachite', 'Malachite Inlay', '#103c31'],
    ['crane-lacquer', 'Golden Crane Lacquer', '#291b1d'],
    ['lapis-mosaic', 'Lapis Rosette Mosaic', '#18384a'],
    ['florentine-leather', 'Florentine Leather', '#402333'],
    ['celestial-chart', 'Midnight Astrolabe', '#15283b']
  ];
  for (const [id, name, base] of surfaces) {
    SHOP_THEMES.push({
      id, name, cost:500, texture:true,
      preview:"linear-gradient(#090e175c,#090e176b),url('table-art/"+id+".webp') center / cover no-repeat "+base
    });
  }
})();
