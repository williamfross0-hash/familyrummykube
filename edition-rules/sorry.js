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
  const track = (s, p) => (s * 15 + p) % 60;
  function landing(t, s, k, p) {
    if (
      p < 0 ||
      p > 64 ||
      t.pawns[s].some((v, i) => i !== k && v === p && p !== 64)
    )
      return null;
    let a = t.pawns.map((r) => r.slice()),
      swept = [];
    if (p < 59) {
      let spot = track(s, p);
      swept = [spot];
      if (((spot / 15) | 0) !== s && [1, 9].includes(spot % 15)) {
        let n = spot % 15 === 1 ? 3 : 4;
        for (let j = 1; j <= n; j++) swept.push((spot + j) % 60);
        p += n;
      }
      a.forEach((row, j) =>
        row.forEach((v, i) => {
          if (
            v >= 0 &&
            v < 59 &&
            !(s === j && i === k) &&
            swept.includes(track(j, v))
          )
            row[i] = -1;
        }),
      );
    }
    a[s][k] = p;
    return a;
  }
  const cfg = {
    name: "Sorry!",
    min: 2,
    max: 4,
    help: [
      "Race four pawns from Start to Home. Draw cards on your turn. One or two can launch a pawn. Two gives another draw.",
      "Move forward by the card value. Four moves backward, ten can back up one, seven can be split, and eleven can swap places. Sorry! replaces an opposing pawn with one from Start.",
      "This Family track uses five private approach spaces and requires an exact landing at Home. Landing on another color’s slide sweeps pawns back to Start.",
    ],
    start(g) {
      g.public = {
        pawns: range(seats()).map(() => Array(4).fill(-1)),
        card: 0,
      };
      g.phase = "Draw a card";
      g.deck = [];
    },
    moves(g, s, r, out) {
      const t = g.public;
      if (g.phase === "Draw a card") {
        add(out, "Draw card", () => {
          if (!g.deck.length)
            g.deck = A.mix([
              1,
              ...range(4).flatMap(() => [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13]),
            ]);
          t.card = g.deck.pop();
          g.phase = t.card === 13 ? "Sorry!" : "Card " + t.card;
        });
        return;
      }
      const finish = (a) => {
        t.pawns = a;
        if (a[s].every((v) => v === 64)) return score(g, s);
        g.phase = "Draw a card";
        if (t.card !== 2) next(s);
      };
      let count = 0;
      const offer = (label, a, k) => {
        if (!a) return;
        count++;
        add(out, label, () => finish(a), a[s][k] + (a[s][k] === 64 ? 100 : 0), {kind:"sorry",pawn:k,from:t.pawns[s][k],to:a[s][k],split:label.includes("split ")});
      };
      t.pawns[s].forEach((p, k) => {
        if (p === 64) return;
        const label = "Pawn " + (k + 1) + " · ";
        if (p === -1) {
          if ([1, 2].includes(t.card))
            offer(label + "leave Start", landing(t, s, k, 0), k);
        } else if (t.card !== 13) {
          for (const n of t.card === 4
            ? [-4]
            : t.card === 10
              ? [10, -1]
              : [t.card]) {
            let end = p + n;
            if (end < 0) end += 60;
            offer(label + "move " + n, landing(t, s, k, end), k);
          }
          if (t.card === 7)
            for (let n = 1; n < 7; n++) {
              let a = landing(t, s, k, p + n);
              if (a)
                a[s].forEach((v, j) => {
                  if (j !== k && v >= 0 && v < 64)
                    offer(
                      label +
                        "split " +
                        n +
                        " + " +
                        (7 - n) +
                        " with " +
                        (j + 1),
                      landing({ ...t, pawns: a }, s, j, v + 7 - n),
                      k,
                    );
                });
            }
        }
        if ((t.card === 13 && p === -1) || (t.card === 11 && p >= 0 && p < 59))
          t.pawns.forEach((row, j) => {
            if (j === s) return;
            row.forEach((v, i) => {
              if (v < 0 || v >= 59) return;
              const end = (track(j, v) - 15 * s + 60) % 60;
              if (end >= 59) return;
              let a = t.pawns.map((r) => r.slice());
              a[j][i] = p < 0 ? -1 : (track(s, p) - 15 * j + 60) % 60;
              a[s][k] = end;
              offer(
                label +
                  (p < 0 ? "bump " : "swap with ") +
                  (j + 1) +
                  "/" +
                  (i + 1),
                a,
                k,
              );
            });
          });
      });
      if (!count) add(out, "Pass", () => finish(t.pawns));
    },
    display: (t) =>
      t.pawns.flatMap((row, s) =>
        row.map(
          (v, k) =>
            "P" +
            (s + 1) +
            " · " +
            (k + 1) +
            " · " +
            (v < 0
              ? "Start"
              : v === 64
                ? "Home"
                : v >= 59
                  ? "Safety " + (v - 58)
                  : "Track " + (1 + track(s, v))),
        ),
      ),
    cols: 4,
  };

installFamilyEdition("sorry",cfg,{track});
})();
