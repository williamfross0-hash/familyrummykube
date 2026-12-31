/* Pure host-state operations shared by the browser and future room adapter. */
(function (root, make) {
  const engine = make();
  if (typeof module === 'object' && module.exports) module.exports = engine;
  else root.FGJigsawEngine = engine;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const COLUMNS = 25;
  const ROWS = 10;
  const COUNT = COLUMNS * ROWS;

  function randomGenerator(seed) {
    let state = (seed >>> 0) || 0xd3a2646c;
    return function () {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    };
  }

  function point(a, b, tangent, normal) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    return [a[0] + dx * tangent - dy * normal, a[1] + dy * tangent + dx * normal];
  }

  function makeEdge(a, b, direction, offCenter, amplitude) {
    if (!direction) return [{line: b}];
    const bump = direction * amplitude;
    const x = t => t + offCenter;
    const at = (u, v) => point(a, b, x(u), v);
    return [
      {line: at(.29, 0)},
      {controls: [at(.38, 0), at(.40, -.19 * bump)], end: at(.395, .17 * bump)},
      {controls: [at(.39, .59 * bump), at(.27, .49 * bump)], end: at(.35, .87 * bump)},
      {controls: [at(.404, 1.14 * bump), at(.57, 1.17 * bump)], end: at(.633, .90 * bump)},
      {controls: [at(.72, .52 * bump), at(.611, .53 * bump)], end: at(.609, .16 * bump)},
      {controls: [at(.606, -.17 * bump), at(.63, 0)], end: at(.71, 0)},
      {line: b},
    ];
  }

  function reverseEdge(start, edge) {
    const result = [];
    let from = start;
    for (const part of edge) {
      result.push(part.line ? {line: from} : {controls: [...part.controls].reverse(), end: from});
      from = part.line || part.end;
    }
    return result.reverse();
  }

  function geometry(width, height, seed) {
    if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) ||
        width < 25 || height < 10 || width > 20000 || height > 20000) {
      throw new RangeError('Invalid image dimensions.');
    }
    const rand = randomGenerator(seed);
    const w = width / COLUMNS, h = height / ROWS, unit = Math.min(w, h);
    const node = (x, y) => [x * w, y * h];
    const horizontal = new Map(), vertical = new Map();
    const edge = (a, b, interior, length) => makeEdge(a, b,
      interior ? (rand() < .5 ? -1 : 1) : 0, (rand() - .5) * .12,
      (.21 + rand() * .11) * unit / length);
    for (let y = 0; y <= ROWS; y++) {
      for (let x = 0; x < COLUMNS; x++) {
        horizontal.set(y * COLUMNS + x, edge(node(x, y), node(x + 1, y), y > 0 && y < ROWS, w));
      }
    }
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x <= COLUMNS; x++) {
        vertical.set(y * (COLUMNS + 1) + x, edge(node(x, y), node(x, y + 1), x > 0 && x < COLUMNS, h));
      }
    }
    function build(id) {
      const x = id % COLUMNS, y = Math.floor(id / COLUMNS);
      const start = node(x, y);
      const edges = [
        horizontal.get(y * COLUMNS + x),
        vertical.get(y * (COLUMNS + 1) + x + 1),
        reverseEdge(node(x, y + 1), horizontal.get((y + 1) * COLUMNS + x)),
        reverseEdge(start, vertical.get(y * (COLUMNS + 1) + x)),
      ];
      const neighbors = [];
      if (x > 0) neighbors.push(id - 1);
      if (x + 1 < COLUMNS) neighbors.push(id + 1);
      if (y > 0) neighbors.push(id - COLUMNS);
      if (y + 1 < ROWS) neighbors.push(id + COLUMNS);
      return {id, x: start[0], y: start[1], start, edges, neighbors};
    }
    return {width,height,cellWidth:w,cellHeight:h,unit,pad:Math.ceil(unit * .42) + 2,
      pieces:Array.from({length:COUNT},(_, id) => build(id))};
  }

  // Keep the drawn IDs as well as the queue, so catalog changes cannot return
  // a picture that was already played in the current cycle.
  function nextPhoto(ids, previous, seed) {
    const catalog = [...new Set(ids)];
    if (!catalog.length) throw new RangeError('No puzzle photos are available.');
    const allowed = new Set(catalog);
    let used = new Set((previous?.used || []).filter(id => allowed.has(id)));
    let pending = [...new Set((previous?.pending || []).filter(id => allowed.has(id) && !used.has(id)))];
    const known = new Set([...used,...pending]);
    for (const id of catalog) if (!known.has(id)) pending.push(id);
    if (!pending.length) {
      used = new Set();
      pending = catalog.slice();
    }
    const rand = randomGenerator(seed);
    // Draw from the remaining pool. At the cycle boundary, skip the
    // preceding photo without removing it from the new cycle.
    let choice = Math.floor(rand() * pending.length);
    if (pending.length > 1 && pending[choice] === previous?.last && used.size === 0) {
      choice = (choice + 1 + Math.floor(rand() * (pending.length-1))) % pending.length;
    }
    const [photo] = pending.splice(choice,1);
    used.add(photo);
    return {photo,cycle:{used:[...used],pending,last:photo}};
  }

  function create(photo, width, height, seed) {
    const g = geometry(width, height, seed);
    const rand = randomGenerator((seed ^ 0x9a3f2175) >>> 0);
    const common = Array.from({length:COUNT},(_, id) => id);
    for (let i = common.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [common[i], common[j]] = [common[j], common[i]];
    }
    const spacingX = g.cellWidth + 2 * g.pad + 16;
    const spacingY = g.cellHeight + 2 * g.pad + 16;
    const groups = common.map((slot,id) => {
      const p = g.pieces[id];
      return {id, dx:Math.round(slot % COLUMNS * spacingX + g.pad + 2 + rand() * 12 - p.x),
        dy:Math.round(Math.floor(slot / COLUMNS) * spacingY + g.pad + 2 + rand() * 12 - p.y),
        pieces:[id], revision:0, z:id};
    });
    return {photo,width,height,seed:seed >>> 0,
      extent:[Math.ceil(COLUMNS * spacingX),Math.ceil(ROWS * spacingY)],
      sequence:COUNT, finished:false, groups};
  }

  function legalRange(group, scene, extent) {
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for (const id of group.pieces) {
      const part=scene.pieces[id];
      minX=Math.min(minX,part.x); minY=Math.min(minY,part.y);
      maxX=Math.max(maxX,part.x+scene.cellWidth); maxY=Math.max(maxY,part.y+scene.cellHeight);
    }
    return [Math.ceil(scene.pad-minX),Math.floor(extent[0]-scene.pad-maxX),
      Math.ceil(scene.pad-minY),Math.floor(extent[1]-scene.pad-maxY)];
  }

  function bounded(group, scene, extent, dx, dy) {
    const [minX,maxX,minY,maxY]=legalRange(group,scene,extent);
    return [Math.min(maxX,Math.max(minX,Math.round(dx))),
      Math.min(maxY,Math.max(minY,Math.round(dy)))];
  }

  function applyDrop(state, scene, action) {
    if (!action || action.type !== 'drop' || state.finished ||
        !Number.isSafeInteger(action.id) || !Number.isSafeInteger(action.revision) ||
        !Number.isFinite(action.dx) || !Number.isFinite(action.dy)) return {ok:false,state};
    const current = state.groups.find(group => group.id === action.id);
    if (!current || current.revision !== action.revision) return {ok:false,state};

    const [dx,dy] = bounded(current,scene,state.extent,action.dx,action.dy);
    const adjacent = new Set(current.pieces.flatMap(id => scene.pieces[id].neighbors));
    const threshold = scene.unit * .23;
    let nearest = null;
    let nearestDistance = Infinity;
    for (const group of state.groups) {
      if (group.id === current.id || !group.pieces.some(id => adjacent.has(id))) continue;
      const distance = Math.hypot(group.dx-dx,group.dy-dy);
      if (distance <= threshold && (distance < nearestDistance ||
          (distance === nearestDistance && group.id < nearest.id))) {
        nearest=group; nearestDistance=distance;
      }
    }

    const sequence = state.sequence + 1;
    let next = {...current,dx,dy,z:sequence,revision:sequence};
    const retired = new Set([current.id]);
    if (nearest) {
      retired.add(nearest.id);
      next={id:nearest.id,dx:nearest.dx,dy:nearest.dy,z:sequence,revision:sequence,
        pieces:[...nearest.pieces,...current.pieces].sort((a,b)=>a-b)};
      // Any further groups must already be at this exact aligned translation.
      let changed = true;
      while (changed) {
        changed=false;
        const around = new Set(next.pieces.flatMap(id => scene.pieces[id].neighbors));
        for (const candidate of state.groups) {
          if (retired.has(candidate.id) || candidate.dx!==next.dx || candidate.dy!==next.dy ||
              !candidate.pieces.some(id=>around.has(id))) continue;
          retired.add(candidate.id);
          next.pieces.push(...candidate.pieces);
          changed=true;
        }
      }
      next.pieces.sort((a,b)=>a-b);
    }
    const groups = state.groups.filter(group => !retired.has(group.id));
    groups.push(next);
    return {ok:true,joined:retired.size-1,state:{...state,sequence,groups,finished:next.pieces.length===COUNT}};
  }

  return {COUNT,COLUMNS,ROWS,geometry,create,applyDrop,bounded,nextPhoto};
});
