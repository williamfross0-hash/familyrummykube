const assert = require('node:assert/strict');
const crypto = require('node:crypto').webcrypto;
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {setTimeout: delay} = require('node:timers/promises');
const room = {code:'TEST', players:['host','first','second'].map(id=>({id})), privateHand:['evidence']};
const sent = [];
const connections = Object.fromEntries(room.players.slice(1).map(({id})=>[id,{open:true,_playerId:id}]));
const values = new Map();
const ctx = vm.createContext({
  window:{addEventListener(){}}, crypto, btoa, atob, TextEncoder, TextDecoder,
  structuredClone, gameState:room, currentRoomCode:room.code, myPlayerId:'host',
  peer:{}, isHost:true, isOfflineMode:false, guestConns:connections,
  storageGet:key=>values.get(key),storageSet:(key,value)=>values.set(key,value),
  sanitizeStateForPlayer:id=>({viewer:id}), turnSnapshot:{turn:2},
  sendPeerMessage:(conn,msg)=>sent.push([conn._playerId,msg]),
  handleGuestMessage(){}, leaveRoom(){}, showToast:console.error
});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../room-recovery.js'),'utf8'),ctx);
(async()=>{
  ctx.window.roomRecovery.publish();
  for(let wait=0;sent.length<2 && wait<100;wait++)await delay(10);
  assert.equal(sent.length,2);
  const [[first,cipher],[second,witness]] = sent;
  assert(cipher.cipher && !cipher.pad && witness.pad && !witness.cipher);
  assert.equal(witness.id,cipher.id);
  const key = await crypto.subtle.importKey('raw',Buffer.from(witness.pad,'base64'),'AES-GCM',false,['decrypt']);
  const snapshot = await crypto.subtle.decrypt({name:'AES-GCM',iv:Buffer.from(cipher.iv,'base64')},key,Buffer.from(cipher.cipher,'base64'));
  assert.deepEqual(JSON.parse(new TextDecoder().decode(snapshot)).g.privateHand,room.privateHand);
  const ack = {type:'room_backup_ack',id:cipher.id};
  ctx.handleGuestMessage(connections[first],ack);
  ctx.handleGuestMessage(connections[first],ack);
  assert.equal(sent.length,2);
  ctx.handleGuestMessage(connections[second],ack);
  for(const [id,msg] of sent.slice(2)) {
    assert.equal(msg.type,'state');
    assert.deepEqual(msg.state,{viewer:id});
    assert.equal(msg.recoveryId,cipher.id);
  }
  assert.equal(sent.length,4);
  console.log('Split room backup, seat privacy, duplicate ACK and committed state passed');
})().catch(error=>{console.error(error);process.exitCode=1;});
