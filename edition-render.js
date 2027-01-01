function installFamilyEdition(id,cfg,{hues,glyph,target,track,goods,roads,vertices,land}){
const A=atelier,range=n=>Array.from({length:n},(_,i)=>i), title=cfg.name;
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
      const parent=mode==="sorry" ? (cell.querySelector(".classic-pawns") || A.el(cell,"div","","classic-pawns")) : cell;
      const token = A.el(parent, "i", String(s + 1));
      token.style.backgroundColor = colors[s % 4];
      token.style.backgroundImage =
        'url("classics-art/' +
        mode +
        "-piece-" +
        panel.dataset.finish +
        '.webp")';
      token.title = gameState.players[s].name;
      return token;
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
      cells.forEach((cell,i)=>cell.dataset.edTrack=i);
      t.pawns.forEach((row, s) => {
        row.forEach((v,k) => {
          if (v >= 0 && v < 59) {pawn(cells[track(s, v)], s, id).dataset.edPawn=s+":"+k;}
        });
        const [x, y] = [
          [4, 4],
          [13, 4],
          [13, 13],
          [4, 13],
        ][s];
        const base = square(x, y, "P" + (s + 1), "#f8ebd8");
        base.style.gridColumnEnd = "span 2";
        if(s===seat){
          base.dataset.edOwn="-1";
          row.forEach((v,k)=>{if(v===-1){const b=A.el(base,"button",String(k+1),"ed-token");b.dataset.edPawn=s+":"+k;}});
          for(let v=59;v<=64;v++){
            const dest=square(5+(v-59),8,v===64?"Home":String(v-58),"#e7d5a5");
            dest.dataset.edOwn=v;
            row.forEach((pos,k)=>{if(pos===v){const b=A.el(dest,"button",String(k+1),"ed-token");b.dataset.edPawn=s+":"+k;}});
          }
        }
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
        hex.title = "Hex " + (i + 1); hex.dataset.edHex=i;
        if (t.robber === i) hex.textContent += " ◆";
      });
      roads.forEach((pair,i)=>{
        if(Object.prototype.hasOwnProperty.call(t.paths,i))return;
        const [a,b]=pair.map(v=>coords[v]);const n=pin((a[0]+b[0])/2,(a[1]+b[1])/2,"","island-road ed-empty-road");
        n.dataset.edRoad=i;n.title="Road "+(i+1);
        n.style.transform="translate(-50%,-50%) rotate("+Math.atan2(b[1]-a[1],b[0]-a[0])+"rad)";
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
        let n = pin(x, y, String(i + 1), "island-site");n.dataset.edSite=i;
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
    return board;
  }

    function cluePawn(el,seat){
      const figure=A.el(el,"div","","clue-pawn");
      figure.style.setProperty("--clue-piece-x",seat%3*50+"%");
      figure.style.setProperty("--clue-piece-y",Math.floor(seat/3)*100+"%");
      figure.setAttribute("role","img");
      figure.setAttribute("aria-label",gameState.players[seat].name+" detective");
      figure.title=gameState.players[seat].name;
      return figure;
    }
    function clueEvidence(panel,cards,notes){
      const group=A.el(panel,"div","","clue-evidence");
      A.el(group,"h4","Your evidence");
      const hand=A.el(group,"div","","clue-evidence-hand");
      cards.forEach(name=>{
        const card=A.el(hand,"div","","clue-evidence-card");
        const category=cfg.people.includes(name)?"Suspect":cfg.objects.includes(name)?"Object":"Room";
        A.el(card,"small",category);
        A.el(card,"strong",name);
      });
      if(notes?.length){
        const found=A.el(group,"div","","clue-deductions");
        A.el(found,"h4","Ruled out");
        const list=A.el(found,"div","","clue-deduction-list");
        [...new Set(notes)].forEach(note=>A.el(list,"span",note));
      }
    }
    function show(el, t, s = 0) {
      const grid = A.el(el, "div", "", "classic-grid");
      grid.style.setProperty("--classic-cols", cfg.cols);
      grid.dataset.mode = id;
      if(id==="clue"){
        cfg.rooms.forEach((name,i)=>{
          const cell=A.el(grid,"span","","clue-room");cell.dataset.edCell=i;
          // The generated artwork has slightly unequal row boundaries. Crop
          // each room to its actual interior rather than showing a neighbor.
          const edgeX=[0,418,837,1254],edgeY=[0,394,817,1254],col=i%3,row=Math.floor(i/3);
          for(const [axis,edges,n] of [["x",edgeX,col],["y",edgeY,row]]){
            const start=edges[n]+2,length=edges[n+1]-edges[n]-4;
            cell.style.setProperty("--clue-room-"+axis,start/(1254-length)*100+"%");
            cell.style.setProperty("--clue-room-size-"+axis,1254/length*100+"%");
          }
          const occupants=t.pos.flatMap((p,j)=>p===i?[j]:[]);
          cell.setAttribute("aria-label",name+(occupants.length?" · "+occupants.map(j=>gameState.players[j].name).join(", "):""));
          A.el(cell,"strong",name,"clue-room-label");
          const figures=A.el(cell,"div","","clue-pawns");
          occupants.forEach(j=>cluePawn(figures,j));
        });
        return grid;
      }
      cfg.display(t, s).forEach((label, i) => {
        const cell = A.el(grid, "span", label);cell.dataset.edCell=i;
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
// Bind real board coordinates to generated host-validated choices. Ambiguous
// drops (e.g. robber victim or a split pawn move) keep their explicit selector.
function direct(panel,t,s,v){
  const handled=new Set(),groups=new Map(),find=(k,x)=>panel.querySelector('[data-ed-'+k+'="'+x+'"]');
  const tray=A.el(panel,"div","","ed-tray"),tokens=new Map();
  function token(key,label){if(!tokens.has(key)){const n=A.el(tray,"button",label,"castle-action ed-token");n.type="button";tokens.set(key,n);}return tokens.get(key);}
  if(id==="azul"){
    t.factories.forEach((f,i)=>{
      const box=A.el(tray,"div","","ed-factory");
      A.el(box,"small",i===t.factories.length-1?"Center":"Factory "+(i+1));
      [...new Set(f)].forEach(c=>{const n=A.el(box,"button",hues[c]+" ×"+f.filter(a=>a===c).length,"ed-token");n.dataset.edFactory=i+":"+c;});
    });
    const rows=A.el(panel,"div","","ed-tray");
    t.boards[s].lines.forEach((l,r)=>{const n=A.el(rows,"button","Line "+(r+1)+" · "+(hues[l[0]]||"Empty")+" "+l.length+"/"+(r+1),"ed-token");n.dataset.edLine=r;});
    const floor=A.el(rows,"button","Floor · "+t.boards[s].floor,"ed-token");floor.dataset.edLine=-1;
    if(!document.getElementById("azul-phone-style")){const css=document.createElement("style");css.id="azul-phone-style";css.textContent=`.az-nav{display:none}
@media(max-width:650px),(max-height:550px) and (orientation:landscape){
#screen-game#screen-game[data-piece-type=azul] #card-hand-dock:has(.az-nav){
 .fg-board-table{grid-template-rows:minmax(0,1fr) 325px!important}
 .fg-rail-tools{display:grid!important;grid-template-columns:100%;grid-template-rows:auto 90px 44px 90px;gap:3px!important;padding:3px!important;align-content:center!important}
 .fg-rail-tools>strong,.fg-rail-tools>small,.fg-rail-tools>p,.ed-factory>small,.ed-factory:not([data-active]){display:none!important}
 .fg-rail-tools>h3{margin:0!important;font-size:12px!important}
 .az-nav,.ed-factory[data-active],.ed-tray:last-child{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px!important}
 .ed-tray,.ed-factory{padding:0!important;margin:0!important;border:0!important;width:100%!important}
 .ed-tray:has(.ed-factory){display:block!important}
 .ed-tray:last-child{grid-template-columns:repeat(3,minmax(0,1fr))}
 :is(.az-nav,.ed-tray) button{box-sizing:border-box!important;min-width:0!important;width:100%!important;font: bold 11px/12px system-ui!important;white-space:normal!important;padding:0!important;height:44px!important}
 .az-nav button{background:#183957;color:white;border:1px solid #9bbbcf;border-radius:6px}
 .az-nav button:disabled{opacity:.5}
 .az-nav [aria-pressed=true]{background:#ffe391;color:#132b45}
 @media(max-height:550px) and (orientation:landscape){
 grid-column:1/-1!important;grid-row:2/-1!important;height:100%!important;max-height:100%!important;
 .fg-board-table{grid-template-columns:104px minmax(0,1fr) 435px!important;grid-template-rows:100%!important}
 .fg-seats-right{grid-column:3!important;grid-row:1!important}
 .fg-rail-tools{grid-template-columns:235px 1fr;grid-template-rows:auto 90px 44px}
 .fg-rail-tools>h3{grid-column:1/-1}
 .ed-tray:last-child{grid-column:2;grid-row:2/4;grid-template-columns:repeat(2,minmax(0,1fr))}
 }
}
}
`;document.head.append(css);}
    const nav=document.createElement("div");
    nav.className="az-nav";nav.setAttribute("role","group");nav.setAttribute("aria-label","Choose a factory or center");
    tray.before(nav);
    const boxes=Array.from(tray.children);
    function showFactory(i){
      if(nav.querySelector("[aria-pressed]"))clear();
      boxes.forEach((box,j)=>{
        box.toggleAttribute("data-active",i===j);
        nav.children[j].setAttribute("aria-pressed",String(i===j));
      });
    }
    boxes.forEach((box,i)=>{
      const label=box.firstChild.textContent,btn=A.el(nav,"button",label.replace("Factory ","F")+" · "+t.factories[i].length);
      btn.type="button";btn.disabled=!t.factories[i].length;
      btn.setAttribute("aria-label",label+": "+(Array.from(box.querySelectorAll("button"),b=>b.textContent).join(", ")||"Empty"));
      btn.onclick=()=>showFactory(i);
    });
    showFactory(t.factories.findIndex(f=>f.length));

  }
  function sorryDest(x){return x>=0&&x<59?find("track",track(s,x)):find("own",x);}
  v.choices.forEach((c,i)=>{
    const m=c.target;if(!m)return;let from,to;
    if(m.kind==="pawn"){from=find("cell",m.from);to=find("cell",m.to);}
    if(m.kind==="spare"){from=token("spare"+m.tile,"Spare "+glyph[m.tile]);to=find("cell",m.to);}
    if(m.kind==="sorry"&&!m.split){from=find("pawn",s+":"+m.pawn);to=sorryDest(m.to);}
    if(m.kind==="azul"){from=find("factory",m.factory+":"+m.color);to=find("line",m.row);}
    if(m.kind==="robber"){from=find("hex",t.robber);to=find("hex",m.to);}
    if(["city","settlement","road"].includes(m.kind)){from=token(m.kind,m.kind[0].toUpperCase()+m.kind.slice(1));to=find(m.kind==="road"?"road":"site",m.to);}
    if(!from||!to||from===to)return;
    if(!groups.has(from))groups.set(from,new Map());
    const map=groups.get(from);if(!map.has(to))map.set(to,[]);map.get(to).push(i);
  });
  let selected=null;
  const submit=i=>sendAction({type:"familyMove",round:v.id,turn:v.turn,choice:i});
  function clear(){groups.forEach((map,src)=>{src.removeAttribute("data-fg-selected");map.forEach((_,n)=>n.classList.remove("ed-ready"));});selected=null;}
  function select(src){if(selected===src){clear();return;}clear();selected=src;src.dataset.fgSelected="";groups.get(src).forEach((ix,n)=>{if(ix.length===1)n.classList.add("ed-ready");});}
  const targets=new Set();
  groups.forEach((map,src)=>{
    map.forEach((ix,to)=>{if(ix.length===1){handled.add(ix[0]);targets.add(to);}});
    if(![...map.values()].some(ix=>ix.length===1))return;
    FGDrag.bind(src,el=>{for(const [to,ix] of map)if(ix.length===1&&el&&to.contains(el))return to;return null;},to=>submit(map.get(to)[0]),()=>[src],id==="azul"?clear:null);
    src.tabIndex=0;src.setAttribute("role","button");
    src.addEventListener("click",e=>{e.stopPropagation();const ix=groups.get(selected)?.get(src);if(ix?.length===1){submit(ix[0]);return;}
      // A backward four can slide back onto its own track square. The
      // pawn covers that target on touch screens. Use the same offered move.
      if(id==="sorry"&&selected===src&&t.card===4){
        const same=map.get(src.closest("[data-ed-track]"));
        if(same?.length===1){submit(same[0]);return;}
      }
      select(src);});
    src.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();src.click();}});
  });
  targets.forEach(to=>{
    to.tabIndex=0;to.setAttribute("role","button");
    if(groups.has(to))return;
    to.addEventListener("click",()=>{const ix=groups.get(selected)?.get(to);if(ix?.length===1)submit(ix[0]);});
    to.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();to.click();}});
  });
  if(!tray.childElementCount)tray.remove();
  return handled;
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
        if(id!=="clue")A.el(panel, "strong", gameState.players[active].name + " · " + v.phase);
        A.el(panel, "small", theme[1]);
        let tableBoard=boardMap(panel, id, t, s);
        if (["clue","labyrinth"].includes(id)) tableBoard=show(panel, t, active);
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
        if(id==="clue"&&v.evidence)clueEvidence(panel,v.evidence,v.notes);
        else {
          if(v.evidence)A.text(panel,"Your evidence · "+v.evidence.join(", "));
          if(v.notes)A.text(panel,"Ruled out · "+[...new Set(v.notes)].join(", "));
        }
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
        let diceLocked=false;
        if (id==='catan'&&t.roll) {
          A.text(panel, "Dice · " + t.roll.join(" + "));
          const lane=A.el(panel,'div','','catan-physical-dice');lane.style.cssText='display:flex;justify-content:center;gap:.2rem';
          const slots=t.roll.map(()=>{const slot=A.el(lane,'span');slot.style.cssText='width:2.4rem;max-width:45%;aspect-ratio:1';return slot;});
          diceLocked=FGDice.mount('catan',v.id,t.rollNumber,slots,t.roll,[],"#f8ead0","#24352b");
        }
        if (t.boards && id!=="azul") {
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
        const handled=direct(panel,t,s,diceLocked?{...v,choices:[]}:v);
        if (!diceLocked&&v.choices.some((_,i)=>!handled.has(i))) {
          const form = A.el(panel, "div", "", "classic-actions"),
            sel = A.el(form, "select");
          sel.setAttribute("aria-label", v.phase);
          v.choices.forEach((c, i) => {if(!handled.has(i))sel.add(new Option(c.label, i));});
          FGMenuOrder.select(sel,o=>!/^\p{L}/u.test(o.label));
          const btn = A.el(form, "button", "Play", "castle-action");
          btn.onclick = () =>
            sendAction({
              type: "familyMove",
              round: v.id,
              turn: v.turn,
              choice: Number(sel.value),
            });
        }
        if(tableBoard?.isConnected){
          const stage=A.el(panel,"div","","classic-board-stage");
          const tools=A.el(panel,"div","","classic-rail-controls");
          for(const child of Array.from(panel.children)){
            if(child!==stage&&child!==tools&&child!==tableBoard)tools.append(child);
          }
          FGBoardTable.surround(stage,tableBoard,gameState.players,s,active,(heading,i)=>{
            if(id==="clue")cluePawn(heading,i);
            else {const img=A.el(heading,"img");img.src="classics-art/"+id+"-piece-"+panel.dataset.finish+".webp";img.alt="";}
          },null,null,{detail:i=>t.totals?String(t.totals[i])+" points":id==="sorry"?t.pawns[i].filter(v=>v===64).length+" home":id==="labyrinth"?t.found[i]+"/3 treasures":id==="clue"?cfg.rooms[t.pos[i]]:""});
          const status=A.el(tools,'strong',gameState.players[active].name+' · '+v.phase);tools.prepend(status);
          FGBoardTable.tools(stage,tools);
        }
        $("turn-status-text").textContent =
          gameState.players[active].name + " · " + v.phase;
      },
});
editionReady.add(id);
}
