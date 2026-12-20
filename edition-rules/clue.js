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
  const people = ["Scarlet", "Mustard", "White", "Green", "Peacock", "Plum"],
    objects = ["Candlestick", "Dagger", "Pipe", "Revolver", "Rope", "Wrench"],
    rooms = [
      "Kitchen",
      "Ballroom",
      "Conservatory",
      "Dining room",
      "Hall",
      "Billiard room",
      "Library",
      "Lounge",
      "Study",
    ];
  const types = [people, objects, rooms];
  const cfg = {
    name: "Clue",
    min: 3,
    max: 6,
    help: [
      "Solve the hidden suspect, object and room. Each detective receives private evidence cards.",
      "Move to an adjoining room on the three-by-three mansion plan or take a corner passage. Suggest a suspect and object in that room. The first opponent with matching evidence privately shows one card.",
      "Accuse from any room. A wrong accusation eliminates your turns. Your cards still answer suggestions.",
    ],
    start(g) {
      g.solution = types.map((list) => list[rand(list.length)]);
      g.hands = range(seats()).map(() => []);
      g.notes = g.hands.map(() => []);
      A.mix(types.flat().filter((c) => !g.solution.includes(c))).forEach(
        (c, i) => g.hands[i % seats()].push(c),
      );
      g.public = { pos: range(seats()).map((i) => i), out: [], guess: [] };
      g.phase = "Explore";
    },
    privateView: (g, s) => ({ evidence: g.hands[s], notes: g.notes[s] }),
    moves(g, s, r, out) {
      const t = g.public,
        pass = () => {
          let i = s;
          do {
            i = (i + 1) % seats();
          } while (t.out.includes(i));
          g.phase = "Explore";
          gameState.turnIndex = i;
        };
      if (g.phase === "Explore") {
        const at = t.pos[s];
        rooms.forEach((room, i) => {
          if (
            Math.abs((i % 3) - (at % 3)) +
              Math.abs(((i / 3) | 0) - ((at / 3) | 0)) <=
              1 ||
            ([0, 2, 6, 8].includes(at) && i === 8 - at)
          )
            add(
              out,
              room,
              () => {
                t.pos[s] = i;
                t.guess = [];
                g.phase = "Suggest suspect";
              },
              g.notes[s].includes(room) || g.hands[s].includes(room) ? 1 : 4,
              {kind:"pawn",from:at,to:i},
            );
        });
        add(
          out,
          "Make accusation",
          () => {
            t.guess = [];
            g.phase = "Accuse suspect";
          },
          types.every(
            (a) =>
              a.filter(
                (c) => !g.hands[s].includes(c) && !g.notes[s].includes(c),
              ).length === 1,
          )
            ? 100
            : -8,
        );
        return;
      }
      const accuse = g.phase.startsWith("Accuse"),
        k = t.guess.length;
      types[k].forEach((c) =>
        add(
          out,
          c,
          () => {
            t.guess.push(c);
            if (!accuse && k === 1) t.guess.push(rooms[t.pos[s]]);
            if (t.guess.length < 3) {
              g.phase =
                (accuse ? "Accuse " : "Suggest ") +
                ["suspect", "object", "room"][k + 1];
              return;
            }
            if (accuse) {
              if (t.guess.every((v, i) => v === g.solution[i]))
                return score(g, s);
              t.out.push(s);
              if (t.out.length === seats() - 1)
                return score(
                  g,
                  range(seats()).find((i) => !t.out.includes(i)),
                );
            } else {
              let card;
              for (let j = 1; j < seats() && !card; j++)
                card = A.mix(
                  g.hands[(s + j) % seats()].filter((x) => t.guess.includes(x)),
                )[0];
              if (card && !g.notes[s].includes(card)) g.notes[s].push(card);
              if (!card && t.guess.every((x) => !g.hands[s].includes(x))) {
                g.notes[s].push(
                  ...types
                    .flat()
                    .filter(
                      (x) => !t.guess.includes(x) && !g.notes[s].includes(x),
                    ),
                );
              }
              g.note =
                gameState.players[s].name +
                " suggested " +
                t.guess.join(" · ") +
                (card ? " · evidence shown" : " · no evidence shown");
            }
            pass();
          },
          g.hands[s].includes(c) || g.notes[s].includes(c) ? 0 : 8,
        ),
      );
    },
    rooms, people, objects,
    display: (t) =>
      rooms.map(
        (v, i) =>
          v +
          " " +
          t.pos.map((p, j) => (p === i ? "●" + (j + 1) : "")).join(""),
      ),
    cols: 3,
  };

installFamilyEdition("clue",cfg,{});
})();
