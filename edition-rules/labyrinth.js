(()=>{
  const A = atelier,
    range = (n) => Array.from({ length: n }, (_, i) => i),
    rand = (n) => Math.floor(Math.random() * n);
  const seats = () => gameState.players.length,
    next = (s) => tableNext(s);
  const score = (g, s) =>
    A.finish(
      g,
      range(seats()).map((i) => Number(i === s)),
      gameState.players[s].name + " wins",
    );
  const add = (out, label, fn, weight = 1, target = null) =>
    A.add(out, label, fn, weight + Math.random() * 0.09, target);
  const dirs = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ],
    rotate = (m) => ((m << 1) & 15) | (m >> 3);
  function maze() {
    let spare = [3, 5, 7][rand(3)],
      tiles = range(49).map((_, i) => {
        let x = i % 7,
          y = (i / 7) | 0;
        if (!(x % 2 || y % 2))
          return (
            (x < 6 ? 2 : 0) |
            (x > 0 ? 8 : 0) |
            (y < 6 ? 4 : 0) |
            (y > 0 ? 1 : 0)
          );
        let m = [3, 5, 7][rand(3)];
        for (let j = rand(4); j; j--) m = rotate(m);
        return m;
      });
    return {
      tiles,
      spare,
      pos: [0, 6, 48, 42].slice(0, seats()),
      items: A.mix(
        range(49).filter((i) => (i % 7) % 2 || Math.floor(i / 7) % 2),
      ).slice(0, 3 * seats()),
      found: fgZeros(),
      last: "",
    };
  }
  function reachable(t, start) {
    let q = [start];
    for (let i = 0; i < q.length; i++) {
      const a = q[i],
        x = a % 7,
        y = (a / 7) | 0;
      dirs.forEach(([dx, dy], d) => {
        let X = x + dx,
          Y = y + dy,
          b = 7 * Y + X;
        if (
          X >= 0 &&
          X < 7 &&
          Y >= 0 &&
          Y < 7 &&
          t.tiles[a] & (1 << d) &&
          t.tiles[b] & (1 << (d + 2) % 4) &&
          !q.includes(b)
        )
          q.push(b);
      });
    }
    return q;
  }
  const target = (t, s) =>
    t.found[s] === 3 ? [0, 6, 48, 42][s] : t.items[s * 3 + t.found[s]];
  const cfg = {
    name: "Labyrinth",
    min: 2,
    max: 4,
    help: [
      "Collect your three treasures in order and return to your starting corner. A star marks the active target.",
      "Insert the spare corridor along a movable row or column. Pick its orientation. The immediately preceding push cannot be reversed.",
      "Move through connected corridors to any reachable square. A pawn on an ejected tile wraps to the opposite end. An ejected treasure stays on the spare tile.",
    ],
    start(g) {
      g.public = maze();
      g.phase = "Shift corridors";
    },
    moves(g, s, r, out) {
      const t = g.public;
      if (g.phase === "Explore maze") {
        for (const i of reachable(t, t.pos[s]))
          add(
            out,
            "Move to " + (i + 1),
            () => {
              t.pos[s] = i;
              if (i === target(t, s)) {
                if (t.found[s] === 3) return score(g, s);
                t.found[s]++;
              }
              g.phase = "Shift corridors";
              next(s);
            },
            i === target(t, s) ? 100 : 1,
            {kind:"pawn",from:t.pos[s],to:i},
          );
        return;
      }
      for (const lane of [1, 3, 5])
        for (let d = 0; d < 4; d++) {
          if (t.last === lane + ":" + ((d + 2) % 4)) continue;
          let path = range(7).map((i) => (d % 2 ? lane * 7 + i : i * 7 + lane));
          if (d < 2) path.reverse();
          let m = t.spare;
          const seen = new Set();
          for (let rot = 0; rot < 4; rot++, m = rotate(m)) {
            if (seen.has(m)) continue;
            seen.add(m);
            const tile = m;
            const shift = (v, pawn) => {
              let j = path.indexOf(v);
              return v === -1
                ? path[0]
                : j < 0
                  ? v
                  : j === 6
                    ? pawn
                      ? path[0]
                      : -1
                    : path[j + 1];
            };
            let tiles = t.tiles.slice();
            path.forEach(
              (a, j) => (tiles[a] = j ? t.tiles[path[j - 1]] : tile),
            );
            let pos = t.pos.map((v) => shift(v, true)),
              items = t.items.map((v) => shift(v, false));
            const view = { ...t, tiles, pos, items };
            add(
              out,
              ["Bottom", "Right", "Top", "Left"][d] +
                " " +
                (lane + 1) +
                " · " +
                glyph[tile],
              () => {
                t.spare = t.tiles[path[6]];
                Object.assign(t, { tiles, pos, items, last: lane + ":" + d });
                g.phase = "Explore maze";
              },
              reachable(view, pos[s]).includes(target(view, s)) ? 50 : 2,
              {kind:"spare",lane,d,rot,tile,to:path[0]},
            );
          }
        }
    },
    display: (t, s) =>
      t.tiles.map(
        (m, i) =>
          glyph[m] +
          " " +
          (i + 1) +
          (target(t, s) === i ? " ★" : "") +
          t.pos.map((p, j) => (p === i ? " ●" + (j + 1) : "")).join(""),
      ),
    cols: 7,
  };
  const glyph = [
    "·",
    "╵",
    "╶",
    "└",
    "╷",
    "│",
    "┌",
    "├",
    "╴",
    "┘",
    "─",
    "┴",
    "┐",
    "┤",
    "┬",
    "┼",
  ];

installFamilyEdition("labyrinth",cfg,{glyph,target});
})();
