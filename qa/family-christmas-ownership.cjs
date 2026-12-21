const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {test} = require('node:test');
const src = fs.readFileSync(path.join(__dirname,'../featured-decks.js'),'utf8');
const tools = fs.readFileSync(path.join(__dirname,'../family-tools.js'),'utf8');
const clone = value => JSON.parse(JSON.stringify(value));
const id = 'christmas-2010';
const defaults = {coins:700000, ownedCardBacks:['crosshatch'], equippedCardBack:'crosshatch', ownedCardFaces:['classic'], equippedCardFace:'classic'};
function harness(stored) {
  let persisted = clone(stored ?? defaults), writes = 0, rows = [], toasts = [];
  const c = {
    wallet:clone(persisted), SHOP_CARD_FACES:[], SHOP_CARD_BACKS:[
      {id:'crosshatch',cost:0},{id:'unowned',cost:2500},{id:'owned',cost:2500}],
    matchMedia:()=>({matches:false,addEventListener(){}}),
    document:{documentElement:{style:{setProperty(){}}},querySelector:()=>({append(){}})},
    window:{confirm:()=>true, dispatchEvent(){}}, Event:class Event{},
    cardBackArt:()=>'', paintFace(){},
    // Stub the unavailable encrypted core API; test production extension code against it.
    migrateCreatureFaces(saved) {return {...clone(defaults), ...saved};},
    loadWallet(){return c.migrateCreatureFaces(clone(persisted));},
    saveWallet(){persisted=clone(c.wallet);writes++;},
    renderShopModal(){rows=c.SHOP_CARD_BACKS.map(b=>({id:b.id,owned:c.wallet.ownedCardBacks.includes(b.id),price:b.cost}));},
    applyCosmetics(){},gameState:null,showToast(msg){toasts.push(msg);},structuredClone:clone,
    $:()=>({append(){}}),make:()=>({}), button:(_label,action)=>{c.reset=action;return {style:{}};}
  };
  vm.createContext(c);vm.runInContext(src,c);
  return {c,stored:()=>clone(persisted),writes:()=>writes,rows:()=>rows,
    restore(wallet){persisted=clone(wallet);c.wallet=c.loadWallet();},
    installReset(){
      // Invoke the real reset function, which is private to the family-tools IIFE.
      const begin=tools.indexOf('  function installReset(profile, history) {');
      const end=tools.indexOf('  function installTableHistory()',begin);
      assert.ok(begin>=0 && end>begin);
      vm.runInContext(tools.slice(begin,end),c);
      const history={postcards:['old'],rounds:['keep']};
      c.installReset({resetCollection(walletJSON,updatedHistory){
          persisted=JSON.parse(walletJSON);writes++;
          assert.deepEqual(clone(updatedHistory),{postcards:[],rounds:['keep']});
        },async flush(){}},history);
    },
    toasts:()=>toasts
  };
}
test('existing unowned profile: grant saved once; coins, ledger and equipped remain unchanged',()=>{
  const initial={...defaults,coins:42,equippedCardBack:'owned',ownedCardBacks:['crosshatch','owned'],statement:[{reason:'Existing',amount:9}]};
  const h=harness(initial);assert.equal(h.writes(),1);
  assert.deepEqual(h.stored(),{...initial,ownedCardBacks:['crosshatch','owned',id]});
  assert.equal(h.c.SHOP_CARD_BACKS.find(b=>b.id===id).cost,0);
  const reopened=harness(h.stored());assert.equal(reopened.writes(),0);
  assert.equal(reopened.c.wallet.ownedCardBacks.filter(x=>x===id).length,1);
});
test('existing owner: no new save, no forced equip or refund/debit',()=>{
  const h=harness({...defaults,ownedCardBacks:['crosshatch',id],equippedCardBack:id,coins:17});
  assert.equal(h.writes(),0);assert.equal(h.c.wallet.equippedCardBack,id);assert.equal(h.c.wallet.coins,17);
});
test('new and guest wallets start with both default backs; migration is idempotent',()=>{
  const h=harness();
  assert.deepEqual(clone(h.c.wallet.ownedCardBacks),['crosshatch',id]);
  const migrated=h.c.migrateCreatureFaces({coins:1});
  assert.deepEqual(clone(migrated.ownedCardBacks),['crosshatch',id]);
  assert.deepEqual(clone(h.c.migrateCreatureFaces(migrated).ownedCardBacks),['crosshatch',id]);
  assert.equal(migrated.equippedCardBack,'crosshatch');
});
test('restoring a legacy wallet cannot revoke entitlement; retains equip and balance',()=>{
  const h=harness();h.restore({...defaults,ownedCardBacks:['crosshatch','owned'],equippedCardBack:'owned',coins:33});
  assert.deepEqual(clone(h.c.wallet.ownedCardBacks),['crosshatch','owned',id]);
  assert.equal(h.c.wallet.equippedCardBack,'owned');assert.equal(h.c.wallet.coins,33);
});
test('real reset function persists Family Christmas, resets purchases, retains receipts',async()=>{
  const h=harness({...defaults,coins:19,ownedCardBacks:['crosshatch','owned'],equippedCardBack:'owned',
    awardReceipts:['once'],giftReceipts:[{id:'gift',from:'friend',key:'Deck/owned',accepted:true,opened:false}]});
  h.installReset();await h.c.reset();
  const saved=h.stored();
  assert.deepEqual(saved.ownedCardBacks,['crosshatch',id]);assert.equal(saved.coins,700000);
  assert.deepEqual(saved.awardReceipts,['once']);assert.equal(saved.giftReceipts[0].opened,true);
  assert.equal(h.c.wallet.equippedCardBack,'crosshatch');assert.equal(h.toasts()[0],'Reset saved. Your new balance is 700,000 Family Coins.');
});
test('shop row ownership and cost permit equip without purchase debit; owned first',()=>{
  const h=harness({...defaults,coins:0,ownedCardBacks:['crosshatch','owned']});
  h.c.renderShopModal();
  assert.deepEqual(h.rows().slice(0,3).map(r=>r.id),['crosshatch','owned',id]);
  const row=h.rows().find(r=>r.id===id);
  assert.deepEqual(row,{id,owned:true,price:0});
  // Simulated core action: owned path equips, never purchases.
  if(!row.owned){h.c.wallet.coins-=row.price;h.c.wallet.ownedCardBacks.push(id);}
  h.c.wallet.equippedCardBack=id;h.c.saveWallet();
  assert.equal(h.stored().coins,0);assert.equal(h.stored().equippedCardBack,id);
  assert.equal(h.stored().ownedCardBacks.filter(x=>x===id).length,1);
});
test('existing A Journey transfer is retained independently of free grant',()=>{
  const h=harness({...defaults,ownedCardFaces:['classic','good-pictures'],equippedCardFace:'good-pictures'});
  assert.deepEqual(h.stored().ownedCardBacks,['crosshatch','a-journey',id]);
  assert.equal(h.stored().equippedCardBack,'a-journey');assert.equal(h.stored().equippedCardFace,'classic');
});
