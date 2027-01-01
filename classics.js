const editionReady=new Set(),editionLooks=new Map(),editionLoads=new Map();
const familyEditions={
  "clue": {
    "name": "Clue \u00b7 Family edition",
    "min": 3,
    "max": 6,
    "description": "Move directly between nine rooms or use corner passages. The game chooses a matching evidence card automatically.",
    "rules": [
      "Solve the hidden suspect, object and room. Each detective receives private evidence cards.",
      "Move to an adjoining room on the three-by-three mansion plan or take a corner passage. Suggest a suspect and object in that room. The first opponent with matching evidence privately shows one card.",
      "Accuse from any room. A wrong accusation eliminates your turns. Your cards still answer suggestions."
    ]
  },
  "azul": {
    "name": "Azul \u00b7 Family edition",
    "min": 2,
    "max": 4,
    "description": "The host automatically scores completed lines and applies floor penalties. Equal final scores share victory.",
    "rules": [
      "Draft all tiles of one color from a factory or the center. Factory leftovers move to the center.",
      "Fill one matching pattern line of capacity one through five. Excess tiles fall to the floor. The first center drafter takes the next opening turn.",
      "Completed lines place one tile on the wall. Score connected tiles horizontally and vertically. A full wall row ends play after scoring, with bonuses for rows, columns and complete colors."
    ]
  },
  "labyrinth": {
    "name": "Labyrinth \u00b7 Family edition",
    "min": 2,
    "max": 4,
    "description": "Each explorer collects three treasures in order, then returns to their starting corner.",
    "rules": [
      "Collect your three treasures in order and return to your starting corner. A star marks the active target.",
      "Insert the spare corridor along a movable row or column. Pick its orientation. The immediately preceding push cannot be reversed.",
      "Move through connected corridors to any reachable square. A pawn on an ejected tile wraps to the opposite end. An ejected treasure stays on the spare tile."
    ]
  },
  "sorry": {
    "name": "Sorry! \u00b7 Family edition",
    "min": 2,
    "max": 4,
    "description": "Use the Family track with five private approach spaces. Land exactly on Home.",
    "rules": [
      "Race four pawns from Start to Home. Draw cards on your turn. One or two can launch a pawn. Two gives another draw.",
      "Move forward by the card value. Four moves backward, ten can back up one, seven can be split, and eleven can swap places. Sorry! replaces an opposing pawn with one from Start.",
      "This Family track uses five private approach spaces and requires an exact landing at Home. Landing on another color\u2019s slide sweeps pawns back to Start."
    ]
  },
  "catan": {
    "name": "Catan \u00b7 Family edition",
    "min": 3,
    "max": 4,
    "description": "Trade with the bank at 4:1. Inventories are public. Only settlements and cities count toward ten points. Seven discards randomly.",
    "rules": [
      "Family island edition. Place two starting settlements and adjoining roads in snake order. Your second settlement collects resources from adjacent land. Junctions are numbered on the island.",
      "Roll two dice. Adjacent settlements produce one resource and cities produce two. A seven moves the robber and steals one resource from a neighboring opponent. Hands over seven discard half at random.",
      "Build roads with brick and timber. Settlements also cost wool and grain. Cities cost two grain and three ore. Trade four matching resources for one at the bank. First to ten settlement and city points wins. This edition uses open resource inventories and bank trading."
    ]
  }
};

function editionScript(path){
 return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=path+(path==='edition-render.js'?'?v=alphabetical1-clue-art1-physical-sorry596-azul597':path==='edition-rules/clue.js'?'?v=clue-art1':path==='edition-rules/catan.js'?'?v=turn-handoff1-physical':'?v=drag2');script.onload=resolve;script.onerror=()=>{script.remove();reject(new Error('Could not load table'))};document.head.append(script)});
}
function loadEdition(id){
 if(!familyEditions[id]||editionReady.has(id))return Promise.resolve();
 if(!editionLoads.has(id)){
 const p=(typeof installFamilyEdition==='function'?Promise.resolve():loadEditionRenderer()).then(()=>editionScript('edition-rules/'+id+'.js')).then(()=>{if(!editionReady.has(id))throw Error('Table unavailable')}).catch(e=>{editionLoads.delete(id);throw e});
 editionLoads.set(id,p);
 }
 return editionLoads.get(id);
}
let rendererLoad;
function loadEditionRenderer(){return rendererLoad||=editionScript('edition-render.js').catch(e=>{rendererLoad=null;throw e})}
const pendingStarts=new WeakSet();
function deferEditionStart(room){
 if(!room||!familyEditions[room.mode]||editionReady.has(room.mode))return false;
 if(!pendingStarts.has(room)){const mode=room.mode;pendingStarts.add(room);loadEdition(mode).then(()=>{if(isHost&&room===gameState&&room.mode===mode)startNewRound()}).catch(()=>showToast('Table could not load. Select Start to retry.','warn')).finally(()=>pendingStarts.delete(room))}
 return true;
}
(()=>{const A=atelier;
  const finishes = [
    ["basic", "House Edition"],
    ["finish1", "Walnut Gallery"],
    ["finish2", "Pharaoh’s Treasury"],
    ["finish3", "Venetian Glass"],
    ["finish4", "Nordic Silver"],
    ["finish5", "Kyoto Lacquer"],
    ["finish6", "Lunar Observatory"],
    ["finish7", "Coral Lagoon"],
    ["finish8", "Alpine Lodge"],
    ["finish9", "Marble Palace"],
    ["finish10", "Emerald Canopy"],
  ];
for(const [id,cfg] of Object.entries(familyEditions)){
    const title=cfg.name;
    const themes=finishes.map(([key,name])=>[key,name,"#ffdfaa","#58432d"]);
    const skin = (el, t) => {
      const i = t[0] === "basic" ? 0 : Number(t[0].slice(6)) - 1;
      el.dataset.finish = i;
      el.toggleAttribute("data-house-edition", t[0] === "basic");
      el.dataset.editionMode=id;
      if(id==="clue"){
        el.dataset.clueTheme=t[0];
        el.style.setProperty("--clue-detectives",'url("classics-art/clue-detectives-'+(t[0]==="basic"?"original":t[0])+'.webp")');
      }
      el.style.setProperty(
        "--estate-scene",
        t[0] === "basic"
          ? 'url("classics-art/'+(id==="clue"?"clue-rooms-original":id+"-house")+'.webp")'
          : ('url("'+(el.classList.contains('board-offer')?'edition-thumbs/':'classics-art/')) + id + "-" + i + '.webp")',
      );
      el.style.setProperty("--estate-dark", "#735b38");
      el.style.setProperty("--estate-light", "#fff2cb");
    };
    function preview(el, t) {
      const box = A.el(el, "div", "", "classic-display");
      skin(box, t);
      if(id==="clue")box.classList.add("clue-shop-board");
      else {
        const piece = A.el(box, "img");
        piece.src = "classics-art/" + id + "-piece-" + box.dataset.finish + ".webp";
        piece.alt = "";
      }
      box.setAttribute("role", "img");
      box.setAttribute("aria-label", t[1] + " " + title + " table and pieces");
    }
    const current = registerBoardShop({
      mode: id,
      title: title + " sets",
      themes,
      ownedKey: id + "Sets",
      selectedKey: id + "Theme",
      cost: 300000,
      skin,
      preview,
      previewCount:id==="clue"?6:1,
      token(el,t,i) {
        if(id==="clue"){
          if(i>=6)return;
          const figure=A.el(el,"div","","clue-pawn");
          figure.style.setProperty("--clue-piece-x",i%3*50+"%");
          figure.style.setProperty("--clue-piece-y",Math.floor(i/3)*100+"%");
          figure.style.setProperty("--clue-detectives",'url("classics-art/clue-detectives-'+(t[0]==="basic"?"original":t[0])+'.webp")');
          figure.setAttribute("role","img");figure.setAttribute("aria-label","Detective "+(i+1));
          return;
        }
        if(i!==0)return;
        const img=A.el(el,'img');img.src='classics-art/'+id+'-piece-'+(t[0]==='basic'?0:Number(t[0].slice(6))-1)+'.webp';img.alt='Matching game piece';
      },
    });

editionLooks.set(id,{current,skin});
familyTurnGuides[id]=cfg.rules;
registerTable(id,{...cfg,deck:0,moves(){},help:[['Family edition',cfg.description],...cfg.rules.map((text,i)=>[['Start','Play','Finish'][i],text])],render(root){
 const retry=cardElement(root,'button','Loading table…','castle-action');const open=()=>loadEdition(id).then(()=>{if(gameState?.mode===id)renderCurrentScreen()}).catch(()=>{retry.textContent='Retry loading table';retry.onclick=open});open()
}});
}
})();

window.familyEditionNote=id=>familyEditions[id]?.description||'';
