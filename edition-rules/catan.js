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
  const goods = ["Brick", "Timber", "Wool", "Grain", "Ore"],
    land = [],
    vertices = [],
    roads = [];
  for (let q = -2; q <= 2; q++)
    for (let r = -2; r <= 2; r++)
      if (Math.abs(q + r) <= 2) {
        let x = Math.sqrt(3) * (q + r / 2),
          y = 1.5 * r;
        const corners = range(6).map((i) => {
          const a = ((60 * i - 30) * Math.PI) / 180,
            key = [
              Math.round(100 * (x + Math.cos(a))),
              Math.round(100 * (y + Math.sin(a))),
            ].join(",");
          if (!vertices.includes(key)) vertices.push(key);
          return vertices.indexOf(key);
        });
        land.push(corners);
        corners.forEach((v, i) => {
          let pair = [v, corners[(i + 1) % 6]].sort((a, b) => a - b);
          if (!roads.some((e) => String(e) === String(pair))) roads.push(pair);
        });
      }
  function estate() {
    let terrain = A.mix([
      0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, -1,
    ]);
    let nums = A.mix([
      2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12,
    ]);
    return {
      terrain,
      dice: terrain.map((v) => (v < 0 ? 0 : nums.pop())),
      robber: terrain.indexOf(-1),
      homes: {},
      paths: {},
      totals: fgZeros(),
      hands: range(seats()).map(() => Array(5).fill(0)),
      setup: 0,
      last: -1,
    };
  }
  const cfg = {
    name: "Catan",
    min: 3,
    max: 4,
    help: [
      "Family island edition. Place two starting settlements and adjoining roads in snake order. Your second settlement collects resources from adjacent land. Junctions are numbered on the island.",
      "Roll two dice. Adjacent settlements produce one resource and cities produce two. A seven moves the robber and steals one resource from a neighboring opponent. Hands over seven discard half at random.",
      "Build roads with brick and timber. Settlements also cost wool and grain. Cities cost two grain and three ore. Trade four matching resources for one at the bank. First to ten settlement and city points wins. This edition uses open resource inventories and bank trading.",
    ],
    start(g) {
      g.public = estate();
      g.phase = "Found settlement";
    },
    moves(g, s, r, out) {
      const t = g.public,
        h = t.hands[s],
        setup = t.setup < 2 * seats();
      const own = (v) => t.homes[v]?.[0] === s;
      function build(label, cost, fn, weight, target) {
        if (cost.every((n, i) => n <= h[i]))
          add(
            out,
            label,
            () => {
              cost.forEach((n, i) => (h[i] -= n));
              fn();
              if (t.totals[s] >= 10) score(g, s);
            },
            weight, target,
          );
      }
      if (g.phase === "Roll") {
        add(out, "Roll dice", () => {
          const a = 1 + rand(6),
            b = 1 + rand(6);
          t.rollActor = s;
          t.rollPhase = g.phase;
          t.roll = [a, b];
          t.rollNumber = (t.rollNumber || 0) + 1;
          FGDice.stamp(t);
          g.phase = "Build or trade";
          if (a + b === 7) {
            t.hands.forEach((hand) => {
              let pool = A.mix(hand.flatMap((n, i) => Array(n).fill(i)));
              if (pool.length > 7)
                pool.slice(0, pool.length >> 1).forEach((i) => hand[i]--);
            });
            g.phase = "Move robber";
            return;
          }
          land.forEach((corners, i) => {
            if (i !== t.robber && t.dice[i] === a + b)
              corners.forEach((v) => {
                let home = t.homes[v];
                if (home) t.hands[home[0]][t.terrain[i]] += home[1];
              });
          });
        });
        return;
      }
      if (g.phase === "Move robber") {
        land.forEach((corners, i) => {
          if (i === t.robber) return;
          let targets = [
            ...new Set(
              corners
                .map((v) => t.homes[v]?.[0])
                .filter(
                  (j) => j != null && j !== s && t.hands[j].some(Boolean),
                ),
            ),
          ];
          for (let j of targets.length ? targets : [null])
            add(
              out,
              "Block hex " +
                (i + 1) +
                (j == null ? "" : " · steal from P" + (j + 1)),
              () => {
                t.robber = i;
                if (j != null) {
                  const choice = A.mix(
                    t.hands[j].flatMap((n, i) => Array(n).fill(i)),
                  )[0];
                  t.hands[j][choice]--;
                  h[choice]++;
                }
                g.phase = "Build or trade";
              },
              targets.length + 1,
              {kind:"robber",to:i,victim:j},
            );
        });
        return;
      }
      if (g.phase !== "Starting road")
        vertices.forEach((_, v) => {
          const near = roads
            .map((e, i) => (e.includes(v) ? i : -1))
            .filter((i) => i >= 0);
          if (own(v) && !setup && t.homes[v][1] === 1)
            build(
              "City at " + (v + 1),
              [0, 0, 0, 2, 3],
              () => {
                t.homes[v][1] = 2;
                t.totals[s]++;
              },
              70, {kind:"city",to:v},
            );
          if (
            t.homes[v] ||
            near.some((i) => roads[i].some((j) => t.homes[j])) ||
            (!setup && !near.some((i) => t.paths[i] === s))
          )
            return;
          build(
            "Settle junction " + (v + 1),
            setup ? [] : [1, 1, 1, 1, 0],
            () => {
              t.homes[v] = [s, 1];
              t.totals[s]++;
              t.last = v;
              if (setup) {
                g.phase = "Starting road";
                if (t.setup >= seats())
                  land.forEach((e, i) => {
                    if (e.includes(v) && t.terrain[i] >= 0) h[t.terrain[i]]++;
                  });
              }
            },
            50 + land.filter((e) => e.includes(v)).length, {kind:"settlement",to:v},
          );
        });
      if (!setup || g.phase === "Starting road")
        roads.forEach((e, i) => {
          if (
            i in t.paths ||
            !(setup
              ? e.includes(t.last)
              : e.some(
                  (v) =>
                    own(v) ||
                    (!t.homes[v] &&
                      roads.some(
                        (edge, j) => edge.includes(v) && t.paths[j] === s,
                      )),
                ))
          )
            return;
          build(
            "Road " + e.map((v) => v + 1).join("–"),
            setup ? [] : [1, 1, 0, 0, 0],
            () => {
              t.paths[i] = s;
              if (setup) {
                t.setup++;
                gameState.turnIndex =
                  t.setup < seats()
                    ? t.setup
                    : Math.max(0, 2 * seats() - 1 - t.setup);
                g.phase = t.setup === 2 * seats() ? "Roll" : "Found settlement";
              }
            },
            5, {kind:"road",to:i},
          );
        });
      if (!setup) {
        h.forEach((n, i) => {
          if (n >= 4)
            goods.forEach((name, j) => {
              if (j !== i)
                add(
                  out,
                  "Trade 4 " + goods[i] + " for " + name,
                  () => {
                    h[i] -= 4;
                    h[j]++;
                  },
                  h[j] === 0 ? 8 : -5,
                );
            });
        });
        add(
          out,
          "End turn",
          () => {
            g.phase = "Roll";
            next(s);
          },
          1,
        );
      }
    },
    display: (t) =>
      land.map(
        (corners, i) =>
          i +
          1 +
          " · " +
          (goods[t.terrain[i]] || "Desert") +
          " " +
          (t.dice[i] || "") +
          (t.robber === i ? " ◆" : "") +
          " · " +
          corners
            .map((v) => v + 1 + (t.homes[v] ? "●" + (t.homes[v][0] + 1) : ""))
            .join(" "),
      ),
    cols: 4,
  };

installFamilyEdition("catan",cfg,{goods,roads,vertices,land});
})();
