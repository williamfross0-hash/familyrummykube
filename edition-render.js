function installFamilyEdition(id,cfg,{hues,glyph,target,track,goods,roads,vertices,land}){
const A=atelier,range=n=>Array.from({length:n},(_,i)=>i), title=cfg.name;let shownRoll="";
const {current,skin}=editionLooks.get(id);
  function boardMap(panel, id, t, seat) {
    const board = A.el(panel, "div", "", "classic-map map-" + id);
    function square(x, y, text, color, detail) {
      const cell = A.el(board, "div", "", "classic-space");
      cell.style.gridArea = y + " / " + x;
      cell.style.backgroundColor = color;
      cell.textContent = text;
      cell.title = detail || text;
      return cell;
    }
    const colors = ["#f2bd81", "#77a4c5", "#bd8698", "#abc580"];
    function pawn(cell, s, mode) {
      const token = A.el(cell, "i", String(s + 1));
      token.style.backgroundColor = colors[s % 4];
      token.style.backgroundImage =
        'url("classics-art/' +
        mode +
        "-piece-" +
        panel.dataset.finish +
        '.webp")';
      token.title = gameState.players[s].name;
    }
    if (id === "sorry") {
      const path = range(60).map((i) =>
        i < 15
          ? [i + 1, 1]
          : i < 30
            ? [16, i - 14]
            : i < 45
              ? [46 - i, 16]
              : [1, 61 - i],
      );
      const cells = path.map(([x, y], i) =>
        square(x, y, String(i + 1), colors[Math.floor(i / 15)]),
      );
      t.pawns.forEach((row, s) => {
        row.forEach((v) => {
          if (v >= 0 && v < 59) pawn(cells[track(s, v)], s, id);
        });
        const [x, y] = [
          [4, 4],
          [13, 4],
          [13, 13],
          [4, 13],
        ][s];
        const base = square(x, y, "P" + (s + 1), "#f8ebd8");
        base.style.gridColumnEnd = "span 2";
        base.title =
          "Start " +
          row.filter((v) => v === -1).length +
          " · Home " +
          row.filter((v) => v === 64).length;
      });
    } else if (id === "catan") {
      board.classList.add("island");
      const coords = vertices.map((k) => k.split(",").map(Number));
      function pin(x, y, text, cls) {
        const n = A.el(board, "span", text, cls);
        n.style.left = 50 + x / 10 + "%";
        n.style.top = 50 + y / 10 + "%";
        return n;
      }
      land.forEach((v, i) => {
        let x = 0,
          y = 0;
        v.forEach((k) => {
          x += coords[k][0] / 6;
          y += coords[k][1] / 6;
        });
        const hex = pin(
          x,
          y,
          (goods[t.terrain[i]] || "Desert") + " " + (t.dice[i] || ""),
          "island-hex",
        );
        hex.style.backgroundColor = [
          "#90422f",
          "#386342",
          "#778b4a",
          "#997337",
          "#586773",
          "#947955",
        ][t.terrain[i] < 0 ? 5 : t.terrain[i]];
        hex.title = "Hex " + (i + 1);
        if (t.robber === i) hex.textContent += " ◆";
      });
      Object.entries(t.paths).forEach(([i, s]) => {
        let [a, b] = roads[i].map((v) => coords[v]);
        let n = pin((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, "", "island-road");
        n.style.background = colors[s];
        n.style.transform =
          "translate(-50%,-50%) rotate(" +
          Math.atan2(b[1] - a[1], b[0] - a[0]) +
          "rad)";
      });
      coords.forEach(([x, y], i) => {
        const home = t.homes[i];
        let n = pin(x, y, String(i + 1), "island-site");
        if (home) {
          n.style.background = colors[home[0]];
          pawn(n, home[0], id);
          n.title = (home[1] === 2 ? "City" : "Settlement") + " " + (i + 1);
        }
      });
    } else if (id === "azul") {
      const b = t.boards[seat];
      for (let y = 0; y < 5; y++)
        for (let x = 0; x < 5; x++) {
          const color = (5 + x - y) % 5;
          const cell = square(
            x + 1,
            y + 1,
            hues[color][0],
            ["#719dcc", "#dbaf5c", "#d78379", "#70777e", "#ebe5c9"][color],
            hues[color],
          );
          if (b.wall[y * 5 + x]) {
            cell.style.backgroundImage =
              'url("classics-art/azul-piece-' +
              panel.dataset.finish +
              '.webp")';
            cell.classList.add("laid");
          } else cell.style.opacity = ".63";
        }
    } else board.remove();
  }

    function show(el, t, s = 0) {
      const grid = A.el(el, "div", "", "classic-grid");
      grid.style.setProperty("--classic-cols", cfg.cols);
      grid.dataset.mode = id;
      cfg.display(t, s).forEach((label, i) => {
        const cell = A.el(grid, "span", label);
        const occupied =
          id === "labyrinth"
            ? t.pos.includes(i) || target(t, s) === i
            : id === "clue"
              ? t.pos.includes(i)
              : true;
        if (id === "labyrinth") {
          cell.classList.add("maze-tile");
          const mask = t.tiles[i];
          cell.style.setProperty(
            "--maze-n",
            mask & 1 ? "#d5af6c" : "transparent",
          );
          cell.style.setProperty(
            "--maze-e",
            mask & 2 ? "#d5af6c" : "transparent",
          );
          cell.style.setProperty(
            "--maze-s",
            mask & 4 ? "#d5af6c" : "transparent",
          );
          cell.style.setProperty(
            "--maze-w",
            mask & 8 ? "#d5af6c" : "transparent",
          );
        }
        if (occupied) {
          const image = document.createElement("img");
          image.alt = "";
          image.src =
            "classics-art/" + id + "-piece-" + el.dataset.finish + ".webp";
          cell.prepend(image);
        }
      });
      return grid;
    }
Object.assign(tableGames.get(id),{
      start(g) {
        g.stock = [];
        g.score = fgZeros();
        gameState.turnIndex = 0;
        cfg.start(g);
      },
      privateView: cfg.privateView,
      moves: cfg.moves,
      render(root, me, v) {
        const t = v.table,
          s = gameState.players.indexOf(me),
          active = gameState.turnIndex,
          theme = current(),
          panel = cardPanel(root, title);
        skin(panel, theme);
        panel.classList.add("classic-panel");
        A.el(panel, "strong", gameState.players[active].name + " · " + v.phase);
        A.el(panel, "small", theme[1]);
        boardMap(panel, id, t, s);
        if (id !== "catan") show(panel, t, active);
        if (t.totals)
          A.text(
            panel,
            t.totals
              .map((n, i) => gameState.players[i].name + " " + n)
              .join(" · "),
          );
        if (v.note) A.text(panel, v.note);
        if (id === "labyrinth")
          A.text(
            panel,
            "Spare tile " +
              glyph[t.spare] +
              " · Goal " +
              (target(t, active) < 0
                ? "on the spare tile"
                : target(t, active) + 1) +
              " · Treasure " +
              t.found[active] +
              "/3",
          );
        if (v.evidence)
          A.text(panel, "Your evidence · " + v.evidence.join(", "));
        if (v.notes)
          A.text(panel, "Ruled out · " + [...new Set(v.notes)].join(", "));
        if (t.hands)
          A.text(
            panel,
            "Roads · " +
              Object.entries(t.paths)
                .map(
                  ([i, j]) =>
                    "P" + (j + 1) + " " + roads[i].map((v) => v + 1).join("–"),
                )
                .join(" / "),
          );
        if (t.hands)
          A.text(
            panel,
            "Resources · " +
              goods.map((n, i) => n + " " + t.hands[s][i]).join(" / "),
          );
        if (t.roll) {
          A.text(panel, "Dice · " + t.roll.join(" + "));
          const key = v.id + "/" + t.rollNumber;
          if (key !== shownRoll) {
            shownRoll = key;
            FGDice.overlay(panel, t.roll, [false, false], "#f8ead0", "#24352b");
          }
        }
        if (t.boards) {
          const b = t.boards[s];
          A.text(panel, "Your floor · " + b.floor);
          A.text(
            panel,
            b.lines
              .map(
                (l, i) =>
                  "Line " +
                  (i + 1) +
                  " · " +
                  (hues[l[0]] || "Empty") +
                  " " +
                  l.length +
                  "/" +
                  (i + 1),
              )
              .join(" / "),
          );
          A.text(
            panel,
            "Wall · " +
              range(5)
                .map((i) =>
                  b.wall
                    .slice(5 * i, 5 * i + 5)
                    .map((v, x) => (v ? hues[(x - i + 5) % 5][0] : "·"))
                    .join(" "),
                )
                .join(" / "),
          );
        }
        if (v.choices.length) {
          const form = A.el(panel, "div", "", "classic-actions"),
            sel = A.el(form, "select");
          sel.setAttribute("aria-label", v.phase);
          v.choices.forEach((c, i) => sel.add(new Option(c.label, i)));
          const btn = A.el(form, "button", "Play", "castle-action");
          btn.onclick = () =>
            sendAction({
              type: "familyMove",
              round: v.id,
              turn: v.turn,
              choice: Number(sel.value),
            });
        }
        $("turn-status-text").textContent =
          gameState.players[active].name + " · " + v.phase;
      },
});
editionReady.add(id);
}
