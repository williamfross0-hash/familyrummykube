const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const requests = [];
const tables = new Map();
let failOnce = true;
const ctx = vm.createContext({
  window:{}, atelier:{}, gameState:{mode:'clue'}, isHost:true,
  registerBoardShop(){return () => [];},
  registerTable(id, rules){tables.set(id,rules);},
  familyTurnGuides:{}, tableGames:tables,
  document:{
    createElement(){return {remove(){}};},
    head:{append(script){
      const file = script.src.split('?')[0];
      requests.push(file);
      queueMicrotask(() => {
        if (failOnce && file.includes('edition-rules')) {
          failOnce = false;
          script.onerror();
          return;
        }
        vm.runInContext(read(file),ctx);
        script.onload();
      });
    }}
  }
});
(async()=>{
  vm.runInContext(read('classics.js'),ctx);
  assert.equal(tables.size,5);
  assert.equal(requests.length,0);
  await assert.rejects(ctx.loadEdition('clue'));
  await Promise.all([ctx.loadEdition('clue'),ctx.loadEdition('clue')]);
  assert.deepEqual(requests,['edition-render.js','edition-rules/clue.js','edition-rules/clue.js']);
  for(const [mode, rules] of tables) {
    assert(rules.name.includes('Family edition'));
    await ctx.loadEdition(mode);
    assert.equal(typeof rules.start,'function');
  }
  console.log('Deferred loading, retry, deduplication and five Family editions passed');
})().catch(error=>{console.error(error);process.exitCode=1;});
