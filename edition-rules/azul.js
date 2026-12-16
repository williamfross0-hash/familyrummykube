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
  const hues = ["Azure", "Amber", "Ruby", "Jet", "Ivory"];
  function factories(t) {
    const count = seats() * 2 + 1;
    t.factories = range(count).map(() =>
      range(4)
        .map(() => {
          if (!t.bag.length) t.bag = A.mix(t.discard.splice(0));
          return t.bag.pop();
        })
        .filter((x) => x !== undefined),
    );
    t.factories.push([]);
    t.first = null;
  }
  const cfg = {
    name: "Azul",
    min: 2,
    max: 4,
    help: [
      "Draft all tiles of one color from a factory or the center. Factory leftovers move to the center.",
      "Fill one matching pattern line of capacity one through five. Excess tiles fall to the floor. The first center drafter takes the next opening turn.",
      "Completed lines place one tile on the wall. Score connected tiles horizontally and vertically. A full wall row ends play after scoring, with bonuses for rows, columns and complete colors.",
    ],
    start(g) {
      const t = (g.public = {
        bag: A.mix(range(100).map((i) => i % 5)),
        discard: [],
        totals: fgZeros(),
        boards: range(seats()).map(() => ({
          lines: range(5).map(() => []),
          wall: Array(25).fill(false),
          floor: 0,
        })),
      });
      factories(t);
      g.phase = "Draft tiles";
    },
    moves(g, s, r, out) {
      const t = g.public,
        b = t.boards[s];
      t.factories.forEach((f, i) =>
        [...new Set(f)].forEach((c) => {
          const n = f.filter((v) => v === c).length,
            last = i === t.factories.length - 1;
          for (let row = -1; row < 5; row++) {
            const col = (c + row) % 5,
              line = b.lines[row];
            if (
              row >= 0 &&
              (b.wall[row * 5 + col] ||
                line.length === row + 1 ||
                line.some((v) => v !== c))
            )
              continue;
            add(
              out,
              (last ? "Center" : "Factory " + (i + 1)) +
                " · " +
                hues[c] +
                " ×" +
                n +
                " → " +
                (row < 0 ? "floor" : "line " + (row + 1)),
              () => {
                if (last && t.first === null) {
                  t.first = s;
                  b.floor++;
                }
                const rest = f.filter((v) => v !== c);
                t.factories[i] = last ? rest : [];
                if (!last) t.factories.at(-1).push(...rest);
                const used = row < 0 ? 0 : Math.min(n, row + 1 - line.length);
                if (used) line.push(...Array(used).fill(c));
                b.floor += n - used;
                t.discard.push(...Array(n - used).fill(c));
                if (t.factories.some((f) => f.length)) return next(s);
                t.boards.forEach((p, j) => {
                  p.lines.forEach((l, y) => {
                    if (l.length !== y + 1) return;
                    let x = (l[0] + y) % 5;
                    p.wall[y * 5 + x] = true;
                    let h = 1,
                      v = 1;
                    for (let d of [-1, 1]) {
                      for (
                        let a = x + d;
                        a >= 0 && a < 5 && p.wall[y * 5 + a];
                        a += d
                      )
                        h++;
                      for (
                        let a = y + d;
                        a >= 0 && a < 5 && p.wall[a * 5 + x];
                        a += d
                      )
                        v++;
                    }
                    t.totals[j] += h === 1 ? v : v === 1 ? h : h + v;
                    l.pop();
                    t.discard.push(...l.splice(0));
                  });
                  t.totals[j] = Math.max(
                    0,
                    t.totals[j] -
                      [0, 1, 2, 4, 6, 8, 11, 14][Math.min(7, p.floor)],
                  );
                  p.floor = 0;
                });
                if (
                  t.boards.some((p) =>
                    range(5).some((y) =>
                      p.wall.slice(y * 5, y * 5 + 5).every(Boolean),
                    ),
                  )
                ) {
                  t.boards.forEach((p, j) =>
                    range(5).forEach((i) => {
                      if (range(5).every((y) => p.wall[i * 5 + y]))
                        t.totals[j] += 2;
                      if (range(5).every((y) => p.wall[y * 5 + i]))
                        t.totals[j] += 7;
                      if (range(5).every((y) => p.wall[y * 5 + ((i + y) % 5)]))
                        t.totals[j] += 10;
                    }),
                  );
                  return A.finish(g, t.totals, "Completed mosaic");
                }
                gameState.turnIndex = t.first ?? 0;
                factories(t);
              },
              row < 0
                ? -20
                : 4 * Math.min(n, row + 1 - line.length) -
                    Math.max(0, n - row - 1 + line.length),
              {kind:"azul",factory:i,color:c,row,count:n},
            );
          }
        }),
      );
    },
    display: (t) =>
      t.factories.map(
        (f, i) =>
          (i === t.factories.length - 1 ? "Center" : "Factory " + (i + 1)) +
          " · " +
          f.map((c) => hues[c]).join(" "),
      ),
    cols: 3,
  };

installFamilyEdition("azul",cfg,{hues});
})();
