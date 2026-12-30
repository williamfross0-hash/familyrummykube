/* Original-art articulated motion. Each rank has its own joint locations.
   Only named anatomy or props move; card frame/ink and the rest of the
   source painting are fixed. The shared mesh is drawn without crossfades. */
(()=>{
'use strict';
const ranks='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// joint: centre x,y, radius x,y, pivot x,y, maximum rotation radians, period sec
const j=(...a)=>a;
const rigs={
 orbit:[
  [j(.79,.43,.22,.30,.73,.55,.16,4.1),'gleam',.79,.28], // wrench
  [j(.77,.48,.24,.22,.62,.57,.10,3.3),'flame',.87,.32],
  [j(.76,.52,.24,.25,.56,.59,.12,4.7),'gleam',.79,.49],
  [j(.72,.52,.25,.25,.57,.64,.07,4.2),'scan',.74,.48],
  [j(.84,.60,.20,.28,.83,.30,.12,4.9),'gleam',.85,.72],
  [j(.72,.35,.20,.19,.61,.43,.13,3.9),'flame',.16,.66],
  [j(.79,.41,.30,.18,.59,.50,.07,2.8),'gleam',.91,.33],
  [j(.73,.48,.23,.20,.57,.57,.12,4.0),'spray',.91,.23],
  [j(.46,.56,.22,.20,.33,.49,.13,4.2),'glow',.77,.61],
  [j(.76,.29,.30,.20,.50,.37,.07,4.6),'gleam',.86,.29],
  [j(.60,.59,.24,.22,.48,.50,.07,2.7),'sparks',.74,.66],
  [j(.23,.24,.24,.24,.35,.40,.17,5.0),'gleam',.23,.22],
  [j(.66,.26,.19,.27,.56,.43,.18,3.7),'glow',.79,.64]
 ],
 reef:[
  [j(.83,.67,.20,.32,.65,.55,.23,3.2),null,0,0,j(.23,.56,.24,.20,.40,.51,.17,3.6)],
  [j(.45,.76,.28,.26,.45,.58,.22,3.6),null,0,0,j(.80,.66,.20,.24,.65,.51,-.20,3.6)],
  [j(.45,.78,.24,.28,.42,.56,.21,2.9),null,0,0,j(.60,.63,.14,.18,.52,.48,.14,2.9)],
  [j(.18,.48,.19,.23,.32,.50,.25,2.4),null,0,0,j(.86,.26,.15,.22,.71,.38,.17,2.4)],
  [j(.48,.82,.25,.20,.48,.60,.21,3.9),'bubbles',.73,.22,j(.23,.45,.20,.25,.37,.38,.15,2.2)],
  [j(.18,.34,.22,.27,.41,.49,.19,3.2),null,0,0,j(.86,.31,.22,.25,.57,.49,-.20,3.2)],
  [j(.21,.43,.20,.23,.35,.57,.25,2.9),null,0,0,j(.79,.70,.23,.24,.64,.59,-.20,3.1)],
  [j(.38,.79,.29,.24,.47,.49,.23,4.1),null,0,0,j(.74,.76,.22,.28,.60,.47,-.21,4.5)],
  [j(.57,.83,.24,.25,.44,.64,.25,2.7),null,0,0,j(.80,.63,.17,.18,.60,.50,.17,2.7)],
  [j(.18,.47,.24,.24,.36,.55,.26,2.9),'glow',.82,.18,j(.71,.83,.20,.19,.59,.63,.17,3.1)],
  [j(.55,.81,.27,.20,.50,.55,.21,3.8),null,0,0,j(.79,.78,.18,.20,.63,.55,-.19,3.6)],
  [j(.17,.46,.28,.19,.46,.48,.20,4.1),null,0,0,j(.79,.71,.24,.19,.58,.52,-.14,4.5)],
  [j(.77,.75,.23,.19,.62,.61,.22,3.3),'bubbles',.74,.20,j(.25,.32,.16,.14,.34,.40,.07,4.0)]
 ],
 cloud:[
  [j(.37,.74,.25,.26,.43,.47,.15,4.4),null,0,0,j(.70,.25,.25,.30,.62,.51,.08,5.3)],
  [j(.36,.74,.25,.24,.43,.47,.16,4.6),null,0,0,j(.82,.22,.18,.19,.75,.23,.19,1.5)],
  [j(.64,.35,.27,.28,.68,.14,.21,4.3),null,0,0,j(.39,.78,.20,.19,.45,.52,.13,4.8)],
  [j(.76,.31,.20,.24,.62,.16,.12,5.0),null,0,0,j(.41,.78,.21,.19,.44,.54,.15,4.3)],
  [j(.66,.26,.23,.27,.61,.51,.09,4.9),null,0,0,j(.32,.78,.24,.20,.44,.53,.15,4.5)],
  [j(.62,.40,.22,.26,.61,.22,.18,4.7),null,0,0,j(.33,.80,.25,.18,.42,.54,.14,4.3)],
  [j(.65,.24,.27,.28,.53,.54,.10,4.9),null,0,0,j(.35,.78,.21,.20,.45,.54,.14,4.4)],
  [j(.74,.25,.27,.26,.62,.22,.16,3.3),null,0,0,j(.27,.54,.24,.18,.45,.57,.19,4.6)],
  [j(.61,.24,.24,.28,.60,.53,.10,4.9),null,0,0,j(.36,.78,.23,.20,.46,.56,.15,4.4)],
  [j(.70,.30,.26,.25,.57,.52,.09,4.3),null,0,0,j(.25,.65,.20,.28,.43,.53,.15,4.7)],
  [j(.76,.29,.24,.24,.58,.22,.19,3.8),null,0,0,j(.37,.79,.20,.18,.41,.56,.16,4.3)],
  [j(.72,.20,.27,.24,.63,.25,.17,3.1),null,0,0,j(.35,.82,.22,.17,.44,.56,.14,4.3)],
  [j(.66,.26,.22,.27,.61,.54,.09,4.9),null,0,0,j(.27,.65,.26,.25,.42,.50,.17,4.7)]
 ],
 dino:[
  [j(.22,.44,.22,.26,.42,.54,.19,3.6),'steam',.80,.19],
  [j(.71,.52,.23,.18,.46,.54,.17,3.4),'popcorn',.75,.47],
  [j(.79,.29,.21,.26,.61,.50,.10,4.1),null,0,0,j(.23,.48,.25,.29,.43,.47,.16,3.8)],
  [j(.80,.49,.22,.20,.64,.59,.09,4.0),null,0,0,j(.18,.58,.24,.32,.36,.56,.12,3.8)],
  [j(.78,.48,.23,.23,.58,.58,.12,3.6),null,0,0,j(.18,.67,.23,.25,.37,.57,.16,3.7)],
  [j(.79,.43,.20,.25,.62,.51,.14,3.8),null,0,0,j(.17,.49,.22,.20,.40,.51,.17,3.6)],
  [j(.73,.62,.26,.24,.54,.59,.09,3.8),'steam',.86,.39],
  [j(.80,.40,.19,.26,.61,.54,.13,3.4),null,0,0,j(.19,.59,.22,.25,.36,.61,.14,3.7)],
  [j(.76,.45,.25,.27,.59,.59,.22,2.8),'pancake',.80,.19],
  [j(.77,.49,.27,.23,.58,.61,.12,3.8),'steam',.77,.30],
  [j(.77,.50,.25,.25,.55,.57,.13,3.7),null,0,0,j(.20,.61,.23,.24,.44,.57,.16,3.8)],
  [j(.77,.36,.23,.25,.59,.53,.10,4.2),null,0,0,j(.38,.27,.23,.24,.47,.46,.14,3.8)],
  [j(.77,.27,.23,.28,.62,.46,.15,3.7),null,0,0,j(.39,.80,.24,.19,.47,.60,.16,3.4)]
 ],
 moth:Array.from({length:13},(_,i)=>[
  j(.27,.49,.29,.37,.59,.49,.20,2.8+(i%4)*.23),
  'glow',.84,.55+(i%3)*.01,
  j(.81,.54,.19,.33,.74,.36,.12,4.2+(i%5)*.21)
 ]),
 ocean:[
  [j(.46,.82,.38,.19,.57,.63,.18,4.1),null,0,0,j(.79,.36,.14,.31,.70,.57,.09,4.7)],
  [j(.80,.78,.25,.23,.59,.68,.18,4.4),null,0,0,j(.22,.31,.25,.29,.43,.35,.10,5.1)],
  [j(.77,.75,.25,.25,.54,.76,.22,3.8),null,0,0,j(.71,.21,.21,.22,.55,.36,.13,4.4)],
  [j(.52,.83,.30,.20,.67,.67,.17,4.5),null,0,0,j(.68,.35,.20,.22,.51,.46,.10,3.5)],
  [j(.70,.77,.28,.28,.49,.50,.24,4.8),null,0,0,j(.20,.61,.25,.28,.45,.50,-.23,4.3)],
  [j(.67,.51,.19,.20,.54,.46,.27,2.5),null,0,0,j(.43,.80,.19,.20,.48,.60,.17,4.8)],
  [j(.51,.81,.27,.30,.63,.45,.22,3.5),null,0,0,j(.86,.55,.18,.25,.71,.38,-.19,3.5)],
  [j(.30,.69,.22,.19,.39,.49,.22,3.6),'water',.32,.72,j(.63,.44,.17,.19,.60,.29,.13,3.0)],
  [j(.34,.77,.29,.27,.51,.46,.24,4.4),null,0,0,j(.61,.77,.21,.24,.56,.47,-.23,4.7)],
  [j(.27,.53,.29,.32,.61,.52,.16,2.8),null,0,0,j(.54,.22,.25,.22,.59,.50,.14,3.0)],
  [j(.26,.28,.25,.25,.40,.55,.22,3.4),null,0,0,j(.76,.28,.25,.25,.59,.55,-.22,3.6)],
  [j(.81,.60,.24,.28,.57,.48,.20,3.4),null,0,0,j(.57,.20,.37,.21,.57,.41,.12,4.5)],
  [null,'gleam',.51,.68]
 ],
 koi:[
  [j(.57,.78,.24,.25,.62,.49,.27,3.4),null,0,0,j(.75,.33,.20,.14,.54,.32,.12,2.7)],
  [j(.34,.22,.28,.24,.66,.39,.27,3.6),null,0,0,j(.83,.56,.16,.18,.64,.53,.13,2.8)],
  [j(.36,.19,.30,.20,.69,.43,.27,3.5),null,0,0,j(.72,.73,.24,.18,.54,.59,.15,2.9)],
  [j(.38,.81,.24,.21,.28,.52,.27,3.6),null,0,0,j(.35,.21,.22,.15,.52,.34,.13,2.8)],
  [j(.66,.77,.27,.25,.67,.43,.27,3.8),null,0,0,j(.70,.25,.21,.17,.48,.32,.12,2.8)],
  [j(.44,.22,.36,.24,.30,.50,.27,3.5),null,0,0,j(.23,.77,.20,.18,.36,.61,.13,2.8)],
  [j(.40,.80,.32,.25,.37,.50,.27,3.8),null,0,0,j(.70,.48,.26,.17,.52,.43,.14,2.8)],
  [j(.82,.58,.18,.33,.66,.30,.27,3.6),null,0,0,j(.28,.46,.19,.17,.43,.32,.13,2.7)],
  [j(.39,.81,.28,.23,.26,.50,.27,3.8),null,0,0,j(.24,.33,.19,.17,.42,.33,.13,2.8)],
  [j(.33,.79,.27,.24,.18,.52,.27,3.5),null,0,0,j(.55,.36,.17,.19,.46,.30,.13,2.8)],
  [j(.24,.34,.22,.30,.39,.19,.27,3.7),null,0,0,j(.80,.46,.19,.18,.66,.48,.13,2.8)],
  [j(.72,.20,.25,.24,.36,.33,.27,3.5),null,0,0,j(.21,.52,.18,.22,.40,.51,.13,2.8)],
  [j(.35,.80,.31,.24,.36,.50,.27,3.7),null,0,0,j(.38,.17,.24,.15,.58,.32,.13,2.8)]
 ]
};
// Studio portraits, 65 individually reviewed illustrations.
Object.assign(rigs,{
 frog:[
  [j(.24,.20,.24,.25,.35,.43,.24,2.1),null,0,0,j(.80,.29,.23,.22,.61,.45,-.17,2.1)],
  [j(.55,.30,.24,.35,.40,.47,.21,2.8),null,0,0,j(.78,.28,.17,.16,.66,.43,.10,2.8)],
  [j(.57,.57,.21,.19,.40,.49,.13,2.4),null,0,0,j(.30,.36,.19,.18,.37,.48,.08,3.7)],
  [j(.46,.53,.33,.15,.34,.54,.18,2.9),null,0,0,j(.69,.25,.15,.16,.61,.39,-.09,2.8)],
  [j(.31,.41,.25,.16,.45,.53,.13,2.6),null,0,0,j(.43,.47,.14,.12,.54,.48,.14,2.0)],
  [j(.50,.52,.20,.20,.70,.60,.21,2.7),null,0,0,j(.53,.68,.18,.14,.68,.70,-.14,2.2)],
  [j(.25,.28,.22,.25,.38,.48,.29,1.7),null,0,0,j(.76,.28,.21,.25,.62,.49,-.28,1.7)],
  [j(.23,.40,.25,.26,.40,.55,.24,2.9),null,0,0,j(.78,.38,.26,.25,.60,.55,-.24,2.9)],
  [j(.62,.42,.21,.20,.47,.49,.14,2.5),null,0,0,j(.32,.23,.19,.20,.38,.42,.08,4.0)],
  [j(.52,.59,.19,.17,.39,.51,.14,2.6),null,0,0,j(.63,.39,.18,.17,.49,.42,-.12,2.5)],
  [j(.80,.53,.21,.23,.55,.53,.12,3.0),null,0,0,j(.27,.57,.17,.17,.42,.54,-.13,2.1)],
  [j(.60,.27,.25,.20,.43,.43,.13,2.7),null,0,0,j(.37,.39,.14,.18,.46,.52,-.09,2.3)],
  [j(.49,.55,.19,.13,.29,.51,.19,1.8),null,0,0,j(.29,.31,.20,.20,.30,.47,.09,3.4)]
 ],
 lost:[
 [j(.80,.46,.17,.22,.69,.55,.19,3.9),null,0,0,j(.19,.63,.19,.21,.43,.50,.13,4.2)],
 [j(.27,.39,.19,.20,.39,.52,.20,3.8),null,0,0,j(.79,.63,.13,.17,.67,.52,-.12,4.3)],
 [j(.74,.38,.22,.27,.49,.52,.24,3.5),null,0,0,j(.30,.68,.25,.21,.49,.55,-.18,4.1)],
 [j(.74,.62,.25,.23,.52,.62,.11,4.7),null,0,0,j(.29,.59,.16,.16,.44,.53,.12,3.5)],
 [j(.73,.78,.18,.16,.63,.66,.16,3.4),null,0,0,j(.39,.86,.18,.12,.43,.72,-.17,3.4)],
 [j(.89,.44,.14,.21,.79,.58,.27,3.3),null,0,0,j(.25,.36,.16,.21,.38,.33,.14,4.3)],
 [j(.69,.69,.24,.28,.49,.56,.23,3.7),null,0,0,j(.37,.36,.19,.26,.52,.46,-.15,4.1)],
 [j(.86,.32,.20,.22,.68,.51,.17,3.8),null,0,0,j(.69,.81,.20,.16,.54,.65,.22,3.3)],
 [j(.25,.29,.28,.32,.52,.49,.24,2.7),null,0,0,j(.80,.62,.18,.23,.75,.41,.14,3.9)],
 [j(.47,.66,.19,.22,.34,.53,.16,2.7),null,0,0,j(.71,.67,.20,.23,.71,.52,-.17,2.7)],
 [j(.79,.71,.19,.20,.65,.52,.15,3.7),null,0,0,j(.25,.65,.14,.18,.36,.52,.12,4.1)],
 [j(.87,.39,.16,.25,.75,.53,.20,3.2),null,0,0,j(.23,.71,.20,.22,.41,.56,-.14,3.9)],
 [j(.24,.23,.23,.29,.43,.44,.19,3.1),null,0,0,j(.72,.23,.23,.29,.54,.44,-.16,3.7)]
 ],
 opal:Array.from({length:13},(_,i)=>[null,'gleam',[[.46,.46],[.51,.46],[.67,.22],[.42,.41],[.48,.29],[.50,.51],[.53,.30],[.60,.27],[.52,.23],[.56,.28],[.50,.44],[.59,.30],[.50,.23]][i][0],[[.46,.46],[.51,.46],[.67,.22],[.42,.41],[.48,.29],[.50,.51],[.53,.30],[.60,.27],[.52,.23],[.56,.28],[.50,.44],[.59,.30],[.50,.23]][i][1]]),
 toast:[
 [j(.26,.31,.21,.20,.39,.52,.19,3.8),null,0,0,j(.81,.68,.16,.18,.70,.54,-.09,4.3)],
 [j(.22,.44,.18,.25,.35,.58,.18,3.7),null,0,0,j(.79,.43,.19,.26,.65,.56,-.17,4.1)],
 [j(.45,.58,.24,.21,.38,.48,.12,3.9),null,0,0,j(.69,.57,.19,.20,.66,.48,-.09,4.1)],
 [j(.76,.23,.24,.25,.62,.46,.28,2.6),null,0,0,j(.72,.78,.22,.19,.51,.65,.18,3.2)],
 [j(.19,.60,.20,.19,.34,.53,.16,3.6),null,0,0,j(.81,.62,.16,.18,.66,.54,-.13,4.1)],
 [j(.20,.43,.21,.28,.35,.57,.20,3.1),null,0,0,j(.82,.62,.17,.17,.68,.55,.10,4.0)],
 [j(.76,.80,.24,.19,.57,.66,.22,2.9),null,0,0,j(.19,.61,.17,.18,.34,.53,.15,3.5)],
 [j(.85,.35,.16,.23,.69,.53,.20,3.5),null,0,0,j(.25,.61,.18,.17,.40,.53,.12,4.0)],
 [j(.22,.35,.23,.26,.36,.53,.22,3.3),null,0,0,j(.76,.67,.16,.17,.64,.54,.11,3.9)],
 [j(.76,.35,.17,.24,.65,.53,.18,3.6),'steam',.67,.13],
 [j(.43,.58,.21,.17,.29,.51,.23,1.8),null,0,0,j(.79,.46,.18,.19,.67,.45,-.10,2.4)],
 [j(.22,.69,.15,.16,.34,.52,.15,3.6),null,0,0,j(.77,.69,.16,.16,.67,.52,-.13,4.1)],
 [j(.77,.58,.22,.23,.54,.48,.17,3.2),'glow',.14,.59,j(.52,.71,.17,.18,.47,.53,-.11,3.6)]
 ],
 post:[
 [j(.72,.21,.17,.25,.67,.50,.17,4.0),null,0,0,j(.25,.71,.25,.18,.40,.65,.08,5.1)],
 [j(.27,.36,.21,.27,.45,.66,.13,4.3),null,0,0,j(.72,.36,.21,.27,.60,.66,-.11,4.6)],
 [j(.80,.25,.18,.22,.74,.45,.10,4.7),null,0,0],
 [j(.46,.25,.28,.29,.60,.52,.27,2.2),null,0,0,j(.22,.47,.27,.20,.58,.53,-.21,2.2)],
 [j(.48,.42,.20,.19,.49,.48,.12,4.4),null,0,0,j(.71,.72,.19,.22,.52,.49,.14,4.6)],
 [j(.73,.46,.23,.35,.60,.65,.11,4.5),'gleam',.77,.31],
 [null,'gleam',.57,.43],
 [j(.49,.16,.28,.20,.53,.31,.10,5.2),'gleam',.23,.65],
 [null,'water',.66,.68],
 [j(.72,.62,.24,.22,.48,.47,.17,4.3),null,0,0,j(.24,.59,.23,.18,.48,.47,-.16,4.5)],
 [j(.76,.32,.18,.25,.71,.52,.15,4.5),'gleam',.71,.60],
 [j(.25,.25,.28,.35,.52,.53,.29,2.3),null,0,0,j(.36,.76,.24,.18,.53,.56,-.15,2.3)],
 [null,'steam',.70,.10,null,'glow',.65,.65]
 ]
});
// Floral, mechanical and lantern illustrations: flower/leaf tips,
 // pendants and mechanical moving elements, not the entire decorative frame.
Object.assign(rigs,{
 garden:Array.from({length:13},(_,i)=>[
 j(.19,.72,.17,.22,.38,.52,.12,5.3+(i%3)*.6),null,0,0,
 j(.79,.70,.18,.22,.63,.51,-.12,5.7+(i%4)*.4)
 ]),
 lantern:Array.from({length:13},(_,i)=>[
 j(i===4?.76:.52,.87,.15,.20,i===4?.76:.52,.70,.17,4.6+(i%3)*.45),
 'glow',.52,.43,j(.77,.76,.14,.22,.72,.58,-.10,4.9+(i%5)*.3)
 ]),
 clockwork:[
 [j(.47,.62,.40,.21,.50,.51,.09,3.6),'gleam',.51,.40],
 [j(.51,.43,.39,.40,.51,.43,.13,5.2),null,0,0],
 [j(.24,.57,.23,.27,.30,.28,.15,3.7),null,0,0,j(.76,.57,.23,.27,.70,.28,-.15,3.7)],
 [j(.57,.09,.23,.11,.46,.10,.15,4.3),null,0,0],
 [j(.51,.52,.24,.18,.50,.37,.10,4.3),'glow',.51,.62],
 [j(.65,.37,.21,.25,.52,.48,.25,1.8),null,0,0,j(.39,.53,.18,.17,.44,.44,-.21,1.8)],
 [j(.50,.34,.42,.23,.50,.53,.12,3.2),null,0,0],
 [j(.31,.22,.18,.20,.46,.39,.18,3.8),null,0,0,j(.73,.75,.12,.20,.65,.59,.12,3.2)],
 [j(.83,.44,.17,.18,.72,.54,.22,3.7),null,0,0],
 [j(.45,.63,.34,.25,.54,.12,.14,3.0),null,0,0],
 [j(.39,.52,.17,.25,.37,.51,.17,3.7),null,0,0,j(.65,.52,.17,.25,.65,.51,-.17,3.7)],
 [j(.83,.57,.16,.14,.73,.53,.22,2.6),null,0,0],
 [j(.53,.37,.27,.20,.51,.62,.10,3.3),null,0,0]
 ]
});
// Full scenic backs: narrow interior joint regions keep the background
// and all four printed edges stationary. Coordinates are authored per scene.
Object.assign(rigs,{
 'frog-back':[
 [j(.24,.47,.16,.13,.40,.50,.15,2.5),'glow',.64,.18,j(.71,.41,.13,.23,.57,.54,-.13,2.5)],
 [j(.37,.49,.18,.13,.27,.49,.15,2.9),null,0,0,j(.75,.36,.13,.14,.65,.41,-.09,2.8)],
 [j(.64,.72,.15,.13,.51,.69,.14,2.7),'gleam',.76,.23],
 [j(.39,.48,.27,.10,.27,.48,.12,2.9),null,0,0,j(.68,.31,.10,.14,.60,.43,.09,2.5)],
 [j(.27,.46,.24,.11,.39,.51,.12,3.3),'gleam',.45,.46],
 [j(.60,.50,.15,.15,.75,.58,.15,2.8),null,0,0,j(.62,.40,.12,.12,.75,.50,-.10,2.3)],
 [j(.25,.47,.17,.16,.36,.49,.22,1.9),null,0,0,j(.80,.43,.14,.19,.65,.49,-.21,1.9)],
 [j(.22,.30,.14,.23,.38,.47,.16,2.7),null,0,0,j(.83,.28,.14,.22,.65,.46,-.16,2.7)],
 [j(.63,.55,.14,.16,.47,.50,.13,2.8),null,0,0],
 [j(.42,.65,.13,.18,.35,.59,.12,2.9),null,0,0],
 [j(.80,.63,.15,.20,.54,.60,.12,3.0),null,0,0,j(.26,.63,.14,.14,.40,.60,-.11,2.5)],
 [j(.57,.37,.16,.15,.44,.48,.13,2.7),'gleam',.81,.26],
 [j(.52,.58,.17,.10,.37,.57,.15,2.0),null,0,0]
 ],
 'toast-back':[
 [j(.29,.51,.15,.15,.40,.43,.15,3.7),null,0,0],
 [j(.24,.45,.14,.15,.37,.50,.13,3.4),null,0,0,j(.82,.46,.12,.13,.67,.50,-.13,3.8)],
 [j(.39,.66,.19,.20,.49,.58,.15,3.2),null,0,0,j(.67,.76,.17,.16,.62,.64,-.16,3.2)],
 [j(.31,.24,.18,.18,.40,.40,.15,3.0),null,0,0,j(.68,.73,.20,.15,.57,.65,.12,3.2)],
 [j(.27,.59,.14,.14,.39,.50,.14,4.2),null,0,0],
 [j(.73,.49,.19,.14,.57,.54,.16,2.9),'steam',.76,.71],
 [j(.38,.68,.19,.16,.45,.52,.18,3.0),null,0,0,j(.77,.62,.15,.17,.62,.48,-.14,3.3)],
 [j(.39,.44,.15,.12,.50,.53,.10,3.4),null,0,0],
 [j(.50,.71,.20,.14,.38,.60,.11,3.7),'water',.67,.83],
 [j(.52,.75,.17,.16,.49,.62,.17,3.5),null,0,0,j(.75,.61,.12,.17,.64,.55,.12,3.5)],
 [j(.44,.57,.15,.11,.30,.54,.2,1.9),null,0,0,j(.80,.41,.12,.12,.70,.48,-.10,2.8)],
 [j(.60,.76,.20,.17,.57,.65,.15,3.2),null,0,0,j(.27,.58,.15,.17,.40,.48,-.15,3.6)],
 [j(.43,.66,.17,.15,.47,.55,.13,3.5),'glow',.16,.58]
 ],
 'post-back':[
 [j(.24,.18,.18,.17,.25,.35,.12,5.5),null,0,0,j(.77,.25,.18,.19,.72,.46,-.09,5.9)],
 [j(.22,.34,.17,.21,.36,.55,.11,5.6),null,0,0],
 [j(.57,.72,.12,.18,.53,.56,.15,3.8),null,0,0],
 [j(.43,.21,.25,.24,.62,.37,.19,2.6),null,0,0,j(.28,.38,.20,.15,.58,.38,-.15,2.6)],
 [j(.22,.32,.16,.22,.34,.55,.09,5.6),null,0,0],
 [j(.65,.77,.15,.10,.52,.72,.13,3.8),'glow',.85,.57],
 [j(.54,.24,.22,.17,.52,.27,.10,4.7),null,0,0,j(.21,.80,.17,.15,.27,.95,.10,5.1)],
 [null,'snow',.45,.2],
 [j(.29,.75,.16,.18,.42,.62,.10,4.7),'water',.65,.42],
 [j(.34,.67,.15,.12,.47,.70,.12,4.1),null,0,0],
 [j(.71,.52,.15,.17,.59,.64,.12,3.4),'glow',.17,.15],
 [j(.33,.21,.24,.25,.53,.46,.22,2.6),null,0,0,j(.42,.49,.20,.17,.57,.43,-.17,2.6)],
 [j(.44,.73,.15,.12,.54,.77,.10,4.5),'glow',.87,.35]
 ]
});
rigs.ornament=Array.from({length:13},(_,i)=>[null,'reflect',.5,.5]);
const setOf=id=>id.endsWith('-ornaments')?'ornament':id==='ocean'?'ocean':id==='scarlet-poppy'?'koi':id==='garden'?'garden':id==='blue-iris'?'clockwork':id==='blush-peony'?'lantern':id.startsWith('cartoon-')?id.slice(8):id.startsWith('studio-')?id.slice(7):null;
const size=256, grid=30;
const engine=document.createElement('canvas');engine.width=engine.height=size;
let gl=null;try{gl=engine.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:true})}catch(_){}
let program,position,texCoord,buf,uvBuf,indexBuf,indices,base,work;
if(gl){
 const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 try{
 program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 p;attribute vec2 uv;varying vec2 v;void main(){v=uv;gl_Position=vec4(p,0.,1.);}'));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D im;varying vec2 v;void main(){gl_FragColor=texture2D(im,v);}'));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);position=gl.getAttribLocation(program,'p');texCoord=gl.getAttribLocation(program,'uv');
 base=new Float32Array((grid+1)*(grid+1)*2);work=new Float32Array(base.length);
 for(let y=0,n=0;y<=grid;y++)for(let x=0;x<=grid;x++){base[n++]=x/grid;base[n++]=y/grid}
 indices=[];for(let y=0;y<grid;y++)for(let x=0;x<grid;x++){const n=y*(grid+1)+x;indices.push(n,n+1,n+grid+1,n+1,n+grid+2,n+grid+1)}
 indices=new Uint16Array(indices);buf=gl.createBuffer();uvBuf=gl.createBuffer();indexBuf=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,uvBuf);gl.bufferData(gl.ARRAY_BUFFER,base,gl.STATIC_DRAW);gl.enableVertexAttribArray(texCoord);gl.vertexAttribPointer(texCoord,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,work,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuf);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.disable(gl.BLEND);gl.viewport(0,0,size,size);gl.clearColor(0,0,0,0);
 }catch(e){console.warn('Living set mesh initialization failed',e);gl=null}
}
const assets=new Map(),atlasSources=new Map(),active=new Map();let ticker=0,last=0;
function getAsset(url,back=false){
 if(assets.has(url))return assets.get(url);
 const im=new Image(),entry={im,url,ready:false,texture:null};assets.set(url,entry);
 im.onload=()=>{const sq=document.createElement('canvas');sq.width=sq.height=size;const factor=size/Math.max(im.naturalWidth,im.naturalHeight),w=back?size:im.naturalWidth*factor,h=back?size:im.naturalHeight*factor;sq.getContext('2d').drawImage(im,(size-w)/2,(size-h)/2,w,h);entry.square=sq;entry.ready=true;if(gl){try{entry.texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,entry.texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,entry.square)}catch(e){entry.texture=null;console.warn('Living set texture unavailable',url,e)}}};
 const atlas=url.match(/^(.*deck-art\/collections\/[^#]+\.svg(?:\?[^#]*)?)#(r\d+)$/);
 if(atlas){
  if(!atlasSources.has(atlas[1]))atlasSources.set(atlas[1],fetch(atlas[1]).then(r=>{if(!r.ok)throw Error(r.status);return r.text()}).then(s=>new DOMParser().parseFromString(s,'image/svg+xml')));
  atlasSources.get(atlas[1]).then(doc=>{const node=doc.getElementById(atlas[2])?.querySelector('image');im.src=node?.getAttribute('href')||url}).catch(()=>{im.src=url});
 }else im.src=url;
 return entry;
}
const wave=(t,period,phase)=>Math.sin(t*2*Math.PI/period+phase+.14*Math.sin(t*.71+phase));
// Single continuous connected mesh. Rotation is strongest in the named limb;
// the flexible joint fades into the unmoved torso, not a second image layer.
function joint(x,y,a,t,phase,amount){
 if(!a)return [x,y];
 const [cx,cy,rx,ry,px,py,angle,period]=a;
 const d=Math.hypot((x-cx)/rx,(y-cy)/ry);
 if(d>=1.32)return [x,y];
 const q=Math.max(0,Math.min(1,(1.32-d)/.95)),w=q*q*(3-2*q),r=.65*w*(amount===undefined?angle*wave(t,period,phase):amount);
 const dx=x-px,dy=y-py,c=Math.cos(r),s=Math.sin(r);
 return [px+c*dx-s*dy,py+s*dx+c*dy];
}
// Full action beats, authored as anticipation -> exertion -> result -> reset.
// Channels are main joint, supporting joint, travel x/y, body lean. Motion
// curves have continuous tangents; intermediate poses do not stop abruptly.
const beats={
 work:[[0,0,0,0,0,0],[.12,-.55,-.28,-.23,.14,-.25],[.30,1,.72,.52,-.23,.45],[.44,-.42,.35,.18,.05,-.16],[.59,1,.63,.52,-.20,.45],[.76,.18,.24,.30,-.10,.15],[1,0,0,0,0,0]],
 offer:[[0,0,0,0,0,0],[.17,-.52,-.28,-.32,.12,-.30],[.45,1,.82,1,-.38,.5],[.62,.83,.65,1,-.28,.38],[.83,-.27,-.12,.2,.07,-.17],[1,0,0,0,0,0]],
 pull:[[0,0,0,0,0,0],[.18,.8,.52,.55,.16,.44],[.40,-1,-.76,-.75,-.12,-.5],[.58,-.55,-.60,-.64,-.18,-.35],[.8,.4,.28,.14,.08,.18],[1,0,0,0,0,0]],
 lift:[[0,0,0,0,0,0],[.17,-.57,-.48,-.2,.30,-.25],[.42,1,.95,.65,-.65,.44],[.58,.9,.63,.62,-.46,.33],[.82,-.4,-.28,.16,.20,-.15],[1,0,0,0,0,0]],
 play:[[0,0,0,0,0,0],[.12,-.68,.32,-.36,.12,-.26],[.27,.95,-.75,.26,-.14,.32],[.42,-.82,.67,-.20,.04,-.25],[.57,1,-.77,.44,-.2,.38],[.73,-.48,.45,-.12,.08,-.16],[.86,.32,-.2,.16,-.07,.1],[1,0,0,0,0,0]],
 step:[[0,0,0,0,0,0],[.16,-.63,.45,-.28,.24,-.28],[.35,.92,-.82,.52,-.55,.28],[.53,-.72,.92,1,-.08,.25],[.69,.82,-.71,.62,-.36,-.18],[.87,-.4,.28,.17,.10,.12],[1,0,0,0,0,0]],
 turn:[[0,0,0,0,0,0],[.20,-.7,-.32,-.32,0,-.40],[.45,1,.84,.46,-.10,.58],[.62,.8,.64,.34,-.16,.45],[.84,-.22,-.18,-.08,0,-.15],[1,0,0,0,0,0]],
 sway:[[0,0,0,0,0,0],[.21,-.72,.48,0,0,0],[.47,1,-.80,0,0,0],[.72,-.54,.43,0,0,0],[1,0,0,0,0,0]],
 mechanism:[[0,0,0,0,0,0],[.16,-.65,.3,0,0,0],[.39,1,-.75,0,0,0],[.60,.8,-.6,0,0,0],[.81,-.32,.24,0,0,0],[1,0,0,0,0,0]],
 // Aquatic and winged subjects use coordinated strokes rather than walking.
 swim:[[0,0,0,0,0,0],[.14,1,-.78,.4,-.35,.35],[.28,-1,.82,.8,-.65,.14],[.43,1,-.78,1,-.15,-.35],[.57,-1,.82,.68,.48,-.42],[.71,1,-.78,.2,.6,.10],[.86,-1,.82,-.35,.26,.38],[1,0,0,0,0,0]],
 flutter:[[0,0,0,0,0,0],[.12,1,-.85,.20,-.65,.18],[.25,-.88,.83,.48,-1,.3],[.38,1,-.85,.75,-.55,.05],[.50,-.88,.83,.64,-.05,-.24],[.63,1,-.85,.24,-.60,-.25],[.76,-.88,.83,-.34,-.30,.14],[.88,.65,-.58,-.16,-.13,.12],[1,0,0,0,0,0]],
 material:[[0,0,0,0,0,0],[.4,1,0,0,0,0],[.65,.22,0,0,0,0],[1,0,0,0,0,0]]
};
const actionSets={
 orbit:['pull','work','offer','work','lift','turn','work','work','offer','lift','work','turn','step'],
 reef:['offer','swim','swim','offer','offer','swim','offer','swim','swim','swim','offer','offer','offer'],
 cloud:['sway','sway','flutter','sway','sway','sway','sway','flutter','sway','sway','flutter','flutter','sway'],
 dino:['offer','work','offer','offer','work','offer','work','work','lift','work','offer','offer','work'],
 moth:['flutter','flutter','flutter','flutter','flutter','flutter','flutter','flutter','flutter','flutter','play','flutter','flutter'],
 ocean:['swim','swim','swim','swim','swim','swim','swim','swim','swim','swim','swim','swim','material'],
 koi:Array(13).fill('swim'),
 frog:['play','play','play','play','play','play','play','play','play','play','play','play','play'],
 lost:['offer','step','lift','turn','step','pull','work','step','offer','pull','work','work','offer'],
 opal:Array(13).fill('material'),
 toast:['step','offer','step','pull','step','work','step','offer','work','offer','play','offer','step'],
 post:['mechanism','sway','mechanism','flutter','pull','work','flutter','mechanism','material','pull','work','flutter','material'],
 garden:Array(13).fill('sway'),lantern:Array(13).fill('sway'),clockwork:Array(13).fill('mechanism'),
 'frog-back':Array(13).fill('play'),'toast-back':['step','offer','step','pull','step','work','step','offer','work','offer','play','offer','step'],
 'post-back':['mechanism','sway','mechanism','flutter','pull','work','flutter','material','material','pull','work','flutter','material'],
 ornament:Array(13).fill('material')
};
function curve(points,u,col){
 let i=0;while(i<points.length-2&&u>points[i+1][0])i++;
 const a=points[i],b=points[i+1],h=b[0]-a[0],v=(u-a[0])/h,m=(b[col]-a[col])/h;
 const p=points[i-1],n=points[i+2];
 // Monotone harmonic tangent. Do not overshoot a joint's designed range.
 const tangent=(x,y)=>x*y>0?2*x*y/(x+y):0;
 const m0=p?tangent((a[col]-p[col])/(a[0]-p[0]),m):0;
 const m1=n?tangent(m,(n[col]-b[col])/(n[0]-b[0])):0;
 return (2*v*v*v-3*v*v+1)*a[col]+(v*v*v-2*v*v+v)*h*m0+(-2*v*v*v+3*v*v)*b[col]+(v*v*v-v*v)*h*m1;
}
const travelling=new Set(['orbit','reef','dino','moth','ocean','koi','frog','lost','toast']);
function choreography(kind,index,t,phase=0){
 const action=actionSets[kind]?.[index]||'work',pts=beats[action];
 const speed=action==='play'?3.15:action==='swim'||action==='flutter'?3.4:action==='sway'?4.8:3.9;
 const period=speed+(index%5)*.12,offset=(phase*.41)%period,u=((t+offset)%period+period)%period/period;
 const travel=travelling.has(kind)&&action!=='material';
 const direction=index%2===0?1:-1;
 const swimming=action==='swim'||action==='flutter';
 const bump=travel?(swimming?.095:action==='offer'||action==='step'?.085:.048):0;
 const a=curve(pts,u,1),b=curve(pts,u,2);
 return {action,u,period,a,b,dx:curve(pts,u,3)*bump*direction,dy:curve(pts,u,4)*(travel?(swimming?.075:.048):0),
  lean:curve(pts,u,5)*(travel?.105:0)*direction,
  energy:Math.max(0,Math.min(1,(Math.abs(a)+Math.abs(b))*.65)),
  // Full useful action, not constant effect; fire/sparks peak on the work beat.
  stage:u<.16?'prepare':u<.42?'act':u<.72?'result':'recover'};
}
function sourceTransform(x,y,a,b,pose,t,phase,back){
 const v1=a?a[6]*pose.a*1.15:0,v2=b?b[6]*pose.b*1.15:0;
 let q=joint(x,y,a,t,phase,v1);q=joint(q[0],q[1],b,t,phase+.65,v2);
 if(back){const edge=Math.min(x,y,1-x,1-y),d=Math.max(0,Math.min(1,edge/.15)),w=d*d*(3-2*d);return [x+(q[0]-x)*w,y+(q[1]-y)*w]}
 // Rigid weight shift/lean around the planted feet, accompanied by joint
 // movement. The canvas/card frame stays fixed.
 const cx=.5,cy=.78,dx=q[0]-cx,dy=q[1]-cy,c=pose.cos??Math.cos(pose.lean),s=pose.sin??Math.sin(pose.lean);
 return [cx+c*dx-s*dy+pose.dx,cy+s*dx+c*dy+pose.dy];
}
function inverseAction(x,y,a,b,pose,t,phase,back){
 let sx=x,sy=y;
 for(let n=0;n<4;n++){const q=sourceTransform(sx,sy,a,b,pose,t,phase,back);sx+=x-q[0];sy+=y-q[1]}
 return [sx,sy];
}

function drawMesh(entry,rig,t,phase,back,pose){
 const a=rig[0],b=rig[4];
 for(let k=0;k<base.length;k+=2){
  const [x,y]=sourceTransform(base[k],base[k+1],a,b,pose,t,phase,back);
  work[k]=(x-.5)*(back?2:1.56);work[k+1]=(.5-y)*(back?2:1.56);
 }
 gl.bindTexture(gl.TEXTURE_2D,entry.texture);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,work);
 gl.clear(gl.COLOR_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
}
// Software inverse mesh: keep joint articulation available on browsers that
// disable WebGL. Sample a continuous inverse grid, then bilinearly resample
// the original art. No static fallback, crossfade, or whole-image slide.
const softwareGrid=16;
const cpuCanvas=document.createElement('canvas');
let cpuCtx=null, cpuFrame=null, cpuN=0;
try{cpuCtx=cpuCanvas.getContext('2d')}catch(_){}
const inverseX=new Float32Array((softwareGrid+1)**2),inverseY=new Float32Array(inverseX.length);
function inversePoint(x,y,a,b,t,phase){
 let sx=x,sy=y;
 for(let n=0;n<3;n++){
  let q=joint(sx,sy,a,t,phase);q=joint(q[0],q[1],b,t,phase+.65);
  sx+=x-q[0];sy+=y-q[1];
 }
 return [sx,sy];
}
function drawSoftware(entry,rig,t,phase,back,target,pose){
 if(!cpuCtx)return false;
 if(!entry.pixels){try{entry.pixels=entry.square.getContext('2d').getImageData(0,0,size,size).data}catch(_){return false}}
 const n=Math.max(64,Math.min(192,Math.round((target.clientWidth||144)/32)*32));
 if(n!==cpuN){cpuN=n;cpuCanvas.width=cpuCanvas.height=n;cpuFrame=cpuCtx.createImageData(n,n)}
 const a=rig[0],b=rig[4],g=softwareGrid,scale=back?1:.78;
 for(let gy=0,i=0;gy<=g;gy++)for(let gx=0;gx<=g;gx++,i++){
  const x=(gx/g-.5)/scale+.5,y=(gy/g-.5)/scale+.5;
  const q=pose?inverseAction(x,y,a,b,pose,t,phase,back):inversePoint(x,y,a,b,t,phase);
  inverseX[i]=q[0];inverseY[i]=q[1];
 }
 const src=entry.pixels,out=cpuFrame.data,side=size-1;
 for(let py=0,j=0;py<n;py++){
  const dy=py*g/(n-1),iy=Math.min(g-1,Math.floor(dy)),v=dy-iy;
  for(let px=0;px<n;px++,j+=4){
   const dx=px*g/(n-1),ix=Math.min(g-1,Math.floor(dx)),u=dx-ix,k=iy*(g+1)+ix,l=k+g+1;
   const sx=((inverseX[k]*(1-u)+inverseX[k+1]*u)*(1-v)+(inverseX[l]*(1-u)+inverseX[l+1]*u)*v)*side;
   const sy=((inverseY[k]*(1-u)+inverseY[k+1]*u)*(1-v)+(inverseY[l]*(1-u)+inverseY[l+1]*u)*v)*side;
   if(sx<0||sy<0||sx>side||sy>side){out[j]=out[j+1]=out[j+2]=out[j+3]=0;continue}
   const x0=Math.floor(sx),y0=Math.floor(sy),x1=Math.min(side,x0+1),y1=Math.min(side,y0+1),f=sx-x0,h=sy-y0;
   const i00=(y0*size+x0)*4,i10=(y0*size+x1)*4,i01=(y1*size+x0)*4,i11=(y1*size+x1)*4;
   const w00=(1-f)*(1-h)*src[i00+3],w10=f*(1-h)*src[i10+3],w01=(1-f)*h*src[i01+3],w11=f*h*src[i11+3],alpha=w00+w10+w01+w11;
   out[j+3]=alpha;
   for(let c=0;c<3;c++)out[j+c]=alpha>0?(src[i00+c]*w00+src[i10+c]*w10+src[i01+c]*w01+src[i11+c]*w11)/alpha:0;
  }
 }
 cpuCtx.putImageData(cpuFrame,0,0);
 return true;
}
function effect(c,rig,t,p,back=false,pose=null){
 const kind=rig[1];if(!kind)return;
 const origin=pose?sourceTransform(rig[2],rig[3],rig[0],rig[4],pose,t,p,back):[rig[2],rig[3]];
 const x=(back?origin[0]:.11+.78*origin[0])*c.canvas.width,y=(back?origin[1]:.11+.78*origin[1])*c.canvas.height;
 const strength=.5+.5*wave(t,3.7,p);
 c.save();
 function glow(xx,yy,r,alpha,col){const g=c.createRadialGradient(xx,yy,0,xx,yy,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(xx-r,yy-r,r*2,r*2)}
 if(kind==='reflect'){
   const q=(t/5.7+p*.13)%1,xx=-.25*c.canvas.width+q*1.5*c.canvas.width;
   c.globalCompositeOperation='source-atop';
   const g=c.createLinearGradient(xx-19,0,xx+19,c.canvas.height*.35);
   g.addColorStop(0,'transparent');g.addColorStop(.5,'rgba(255,250,224,.30)');g.addColorStop(1,'transparent');
   c.fillStyle=g;c.globalAlpha=Math.sin(q*Math.PI);c.fillRect(0,0,c.canvas.width,c.canvas.height);
 }else if(kind==='glow'||kind==='gleam'){
   glow(x,y,kind==='glow'?18:8,.14+.36*strength,kind==='glow'?'#fff3ab':'#fffde9');
 }else if(kind==='scan'){
   c.globalAlpha=.32;c.strokeStyle='#8fffe2';c.lineWidth=1.5;c.beginPath();const yy=y-10+(t*.29%1)*20;c.moveTo(x-13,yy);c.lineTo(x+13,yy);c.stroke();
 }else if(kind==='snow'){
   for(let n=0;n<20;n++){const q=(t*.09+n*.137)%1,xx=(n*.413%1)*c.canvas.width+Math.sin(q*4+n)*4,yy=q*c.canvas.height;c.globalAlpha=Math.sin(Math.PI*q)*.7;c.fillStyle='#fff';c.beginPath();c.arc(xx,yy,1+(n%3)*.45,0,Math.PI*2);c.fill()}
 }else if(kind==='steam'||kind==='bubbles'||kind==='water'){
   for(let n=0;n<3;n++){const q=(t*.23+n/3+p*.1)%1,xx=x+Math.sin(q*4.5+n)*5,yy=y-q*23;
    c.globalAlpha=Math.sin(Math.PI*q)*.54;c.lineWidth=1.2;c.strokeStyle=kind==='steam'?'#fff1cd':'#b1f0ff';
    c.beginPath();if(kind==='steam'){c.moveTo(xx,yy+4);c.bezierCurveTo(xx-6,yy,xx+6,yy-6,xx,yy-10)}else c.arc(xx,yy,2+2*q,0,Math.PI*2);c.stroke();
   }
 }else if(kind==='flame'||kind==='spray'||kind==='sparks'||kind==='popcorn'||kind==='pancake'){
   const direction=rig[2]<.3?-1:1;
   const count=kind==='sparks'?7:kind==='pancake'?1:4;
   for(let n=0;n<count;n++){
    const q=(t*(kind==='sparks'?1.3:.74)+n/count+p*.05)%1,alpha=Math.sin(q*Math.PI);
    const xx=x+direction*q*(kind==='flame'||kind==='spray'?13:7)*Math.sin(1+n*.7),yy=y-q*(kind==='sparks'?13:kind==='popcorn'?15:8);
    c.globalAlpha=alpha*(kind==='sparks'?.9:.53)*(pose?pose.energy:1);
    c.fillStyle=kind==='flame'||kind==='spray'?'#8cfafb':'#ffdb74';c.beginPath();
    c.ellipse(xx,yy,kind==='pancake'?3:1.3,kind==='pancake'?1.5:1.2,n,0,Math.PI*2);c.fill();
   }
 }
 c.restore();
}
// Each authored atlas contains 24 individually drawn full-body poses.
// 6 columns x 4 rows, 256px cells; no interpolation or pose blending.
const poseAtlases={
 'orbit:0':['orbit-frames.webp','wrench-pull-step-offer'],
 'orbit:1':['welder-frames.webp','torch-lower-weld-raise'],
 'reef:0':['reef-frames.webp','curl-reach-present-parcel'],
 'dino:0':['dino-frames.webp','step-present-burger'],
 'dino:8':['pancake-frames.webp','crouch-flip-catch-present'],
 'frog:0':['frog-frames.webp','downbeat-sweep-cue'],
 'moth:0':['moth-frames.webp','crouch-flutter-lift-lantern']
};
// Cached frame animation eliminates per-display-frame software deformation.
// On first use, build a reusable 24fps frame bank in small time slices;
// thereafter the visible card only selects frames, with no runtime blending.
// Banks are shared across suits/instances for the same rank artwork and size.
const banks=new Map(),BANK_CAP=140*1024*1024;
let bankBytes=0,buildCursor=0;
function bankFor(a,canvas,pose){
 const side=Math.max(64,Math.min(192,Math.round((canvas.clientWidth||128)/32)*32));
 const count=Math.max(72,Math.min(132,Math.round(pose.period*24))),key=a.entry.url+'|'+a.kind+'|'+a.index+'|'+side+'|'+a.back;
 let bank=banks.get(key);
 if(!bank){
  const atlas=document.createElement('canvas'),cols=8,rows=Math.ceil(count/cols);
  atlas.width=cols*side;atlas.height=rows*side;
  const ctx=atlas.getContext('2d');if(!ctx)return null;
  const order=[],seen=new Set();
  for(const step of [8,4,2,1])for(let i=0;i<count;i+=step)if(!seen.has(i)){seen.add(i);order.push(i)}
  bank={key,atlas,ctx,side,count,cols,period:pose.period,order,cursor:0,ready:new Uint8Array(count),entry:a.entry,rig:a.rig,kind:a.kind,index:a.index,back:a.back,bytes:atlas.width*atlas.height*4,lastUsed:performance.now()};
  banks.set(key,bank);bankBytes+=bank.bytes;
 }
 bank.lastUsed=performance.now();
 return bank;
}
function bankFrame(bank,index){
 if(!bank||!bank.cursor)return -1;
 if(bank.ready[index])return index;
 for(let d=1;d<bank.count;d++){
  const p=(index-d+bank.count)%bank.count,n=(index+d)%bank.count;
  if(bank.ready[p])return p;if(bank.ready[n])return n;
 }
 return -1;
}
function buildOne(bank){
 const i=bank.order[bank.cursor];if(i===undefined)return false;
 const t=i/bank.count*bank.period,pose=choreography(bank.kind,bank.index,t,0);
 pose.cos=Math.cos(pose.lean);pose.sin=Math.sin(pose.lean);
 let img;
 if(gl&&bank.entry.texture){drawMesh(bank.entry,bank.rig,t,0,bank.back,pose);img=engine}
 else if(drawSoftware(bank.entry,bank.rig,t,0,bank.back,{clientWidth:bank.side},pose)){img=cpuCanvas}
 else return false;
 bank.ctx.drawImage(img,(i%bank.cols)*bank.side,Math.floor(i/bank.cols)*bank.side,bank.side,bank.side);
 bank.ready[i]=1;bank.cursor++;return true;
}
function prepareBanks(work){
 if(!work.length)return;
 const start=performance.now();let built=0,fail=0;
 while(performance.now()-start<6&&built<16&&fail<work.length){
  const b=work[buildCursor++%work.length];
  if(b.cursor>=b.count){fail++;continue}
  if(buildOne(b)){built++;fail=0}else fail++;
 }
 if(bankBytes>BANK_CAP){
  const used=new Set(work),now=performance.now();
  const idle=[...banks.values()].filter(b=>!used.has(b)&&now-b.lastUsed>1000).sort((a,b)=>a.lastUsed-b.lastUsed);
  for(const b of idle){if(bankBytes<=BANK_CAP)break;banks.delete(b.key);bankBytes-=b.bytes;b.atlas.width=b.atlas.height=0}
 }
}

const actionAtlasCache=new Map();
function getActionAtlas(kind,index){
 const config=poseAtlases[kind+':'+index];if(!config)return null;
 if(actionAtlasCache.has(config[0]))return actionAtlasCache.get(config[0]);
 const entry={image:new Image(),name:config[1],ready:false};
 actionAtlasCache.set(config[0],entry);
 entry.image.onload=()=>{entry.ready=entry.image.naturalWidth===1536&&entry.image.naturalHeight===1024};
 entry.image.src='living-actions/'+config[0];
 return entry;
}
// One strict viewport gate for animated artwork, route carriers and canvas tracks.
const visibilityTracks=new Map();
function topModal(){
 try {const modals=document.querySelectorAll?.('dialog:modal');if(modals?.length)return modals[modals.length-1];}
 catch{}
 const modals=document.querySelectorAll?.('dialog[open]');return modals?.[modals.length-1]||null;
}
function refreshVisibility(){
 const modal=topModal();
 for(const [el,t] of visibilityTracks){
  if(!el.isConnected){
   // A synchronously constructed row can still be detached when another
   // connected track refreshes the shared registry. Don't drop a first mount
   // until its construction turn settles.
   if(t.pendingInsert)continue;
   visibilityObserver?.unobserve(el);visibilityResizeObserver?.unobserve(el);visibilityTracks.delete(el);el.dataset.motionVisible='false';t.callback(false,true);continue;
  }
  t.pendingInsert=false;
  // IntersectionObserver can report a zero-area target as intersecting.
  // A collapsed layout is not visible artwork, even if it touches the viewport.
  let visible=!!(t.intersects&&!document.hidden&&!el.closest?.('[hidden],[inert]')&&(!modal||modal.contains(el)));
  if(visible){const rect=el.getBoundingClientRect?.();visible=!rect||(rect.width>0&&rect.height>0);}
  if(t.visible!==visible){t.visible=visible;el.dataset.motionVisible=String(visible);t.callback(visible);}
 }
}
const visibilityObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 for(const e of entries){const t=visibilityTracks.get(e.target);if(t)t.intersects=e.isIntersecting&&e.intersectionRatio>0;}
 refreshVisibility();
},{rootMargin:'0px',threshold:0}):null;
// Restore playback when a collapsed element gains size, even if its
// intersection ratio stays unchanged.
const visibilityResizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(refreshVisibility):null;
function observeVisibility(el,callback){
 const t={callback,intersects:!visibilityObserver,visible:undefined,pendingInsert:!el.isConnected};
 visibilityTracks.set(el,t);visibilityObserver?.observe(el);visibilityResizeObserver?.observe(el);
 // Mounts are allowed before insertion; IO/MutationObserver will settle them.
 if(el.isConnected)refreshVisibility();
 else{
  t.visible=false;el.dataset.motionVisible='false';callback(false);
  Promise.resolve().then(()=>{
   if(visibilityTracks.get(el)!==t||!t.pendingInsert)return;
   t.pendingInsert=false;refreshVisibility();
  });
 }
 return ()=>{visibilityObserver?.unobserve(el);visibilityResizeObserver?.unobserve(el);visibilityTracks.delete(el);};
}
document.addEventListener?.('visibilitychange',refreshVisibility);
if(typeof MutationObserver==='function'&&document.documentElement){
 let pending=false;
 new MutationObserver(()=>{if(!pending){pending=true;queueMicrotask(()=>{pending=false;refreshVisibility();});}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','inert']});
}
function wake(){if(!ticker&&[...active.values()].some(a=>a.visible&&(!reduced.matches||!a.still)))ticker=requestAnimationFrame(tick);}
reduced.addEventListener?.('change',()=>{for(const a of active.values())a.still=false;wake();});

function tick(now){
 ticker=0;
 // Modal previews completely obscure the shop/list behind them. A normal
 // intersection observer cannot detect that occlusion, so pause those
 // canvases explicitly; only the actual top dialog consumes render budget.
 const allowed=(canvas,a)=>a.visible&&a.entry.ready&&!document.hidden;
 let visibleCount=0;
 for(const [canvas,a] of active){if(!canvas.isConnected){active.delete(canvas);continue}if(allowed(canvas,a))visibleCount++;else a.lastRendered=0}
 if(now-last>=(visibleCount>14?30:14)){last=now;const frameWork=new Set();
  for(const [canvas,a] of active){
   if(!allowed(canvas,a))continue;
   if(reduced.matches&&a.still)continue;
   const t=(now-a.start)/1000/(canvas.closest('#shop-cardfaces-grid')?1.65:1),pose=choreography(a.kind,a.index,t,a.phase);
   pose.cos=Math.cos(pose.lean);pose.sin=Math.sin(pose.lean);
   const ctx=a.ctx;ctx.clearRect(0,0,canvas.width,canvas.height);
   const atlas=a.atlas,hasAtlas=!reduced.matches&&atlas?.ready&&!a.back;
   if(!reduced.matches&&a.kind==='ornament'){
    // A physical suspended ornament swings as a rigid object around a fixed
    // top pivot, without morphing the original material or changing the card.
    const theta=.16*Math.sin(t*2*Math.PI/(3.8+a.index*.07)+a.phase)*(.82+.18*Math.cos(t*.54+a.phase));
    ctx.save();ctx.translate(canvas.width*.5,canvas.height*.11);ctx.rotate(theta);ctx.drawImage(a.entry.square,-canvas.width*.39,0,canvas.width*.78,canvas.height*.78);ctx.restore();
    canvas.dataset.livingFrame='pendulum';
   }else if(hasAtlas){
    const elapsed=((t+a.phase*.12)%2.4+2.4)%2.4;
    const frame=Math.min(23,Math.floor(elapsed*20));
    ctx.drawImage(atlas.image,(frame%6)*256,Math.floor(frame/6)*256,256,256,0,0,canvas.width,canvas.height);
    canvas.dataset.livingFrame='authored-frames';
    canvas.dataset.livingPose=String(frame);
   }
   else if(!reduced.matches&&(a.rig[0]||a.rig[4])){
    const bank=bankFor(a,canvas,pose),index=bank?Math.floor(pose.u*bank.count)%bank.count:0;
    if(bank)frameWork.add(bank);
    const frame=bankFrame(bank,index);
    if(frame>=0&&bank.cursor===bank.count){ctx.drawImage(bank.atlas,(frame%bank.cols)*bank.side,Math.floor(frame/bank.cols)*bank.side,bank.side,bank.side,0,0,canvas.width,canvas.height);canvas.dataset.livingFrame=bank.cursor===bank.count?'provisional-mesh-frames':'building-frames';canvas.dataset.livingPose=String(frame);canvas.dataset.livingFramesReady=bank.cursor+'/'+bank.count}
    else{if(a.back)ctx.drawImage(a.entry.square,0,0,canvas.width,canvas.height);else ctx.drawImage(a.entry.square,27,27,size-54,size-54);canvas.dataset.livingFrame='building-frames';if(bank)canvas.dataset.livingFramesReady=bank.cursor+'/'+bank.count}
   }
   else {if(a.back)ctx.drawImage(a.entry.square,0,0,canvas.width,canvas.height);else ctx.drawImage(a.entry.square,14,14,size-28,size-28);canvas.dataset.livingFrame=reduced.matches?'still':'effect'}
   if(!reduced.matches){
    if(!hasAtlas){effect(ctx,a.rig,t,a.phase,a.back,pose);if(a.rig[5])effect(ctx,[null,a.rig[5],a.rig[6],a.rig[7]],t,a.phase+1,a.back)}
    canvas.dataset.livingTime=t.toFixed(3);canvas.dataset.livingAction=hasAtlas?atlas.name:a.kind==='ornament'?'pendulum-reflection':pose.action;const progress=hasAtlas?(Number(canvas.dataset.livingPose)/24):pose.u;canvas.dataset.livingStage=progress<.16?'prepare':progress<.42?'act':progress<.72?'result':'recover';canvas.dataset.livingProgress=progress.toFixed(3);
   }
   if(!reduced.matches){
    if(a.lastRendered){const gap=now-a.lastRendered;a.cadenceTotal=(a.cadenceTotal||0)+gap;a.cadenceMax=Math.max(a.cadenceMax||0,gap);a.cadenceCount=(a.cadenceCount||0)+1;
     if(a.cadenceCount>=15){canvas.dataset.livingFps=(1000*a.cadenceCount/a.cadenceTotal).toFixed(1);canvas.dataset.livingMaxGap=a.cadenceMax.toFixed(1);a.cadenceTotal=a.cadenceCount=a.cadenceMax=0}
    }
    a.lastRendered=now;
   }else a.lastRendered=0;
   a.still=reduced.matches;
  }
  // Never pre-render while a reduced-motion preference is active.
  if(!reduced.matches)prepareBanks([...frameWork]);
 }
 wake();
}
// Native animated WebP: browser decodes independently authored frames,
// without canvas deformation, optical flow, crossfade, or per-frame JS work.
const nativeSequences={
 'orbit:0':['orbit','wrench-pull-step-offer'],
 'orbit:1':['welder','torch-lower-weld-raise'],
 'reef:0':['reef','curl-reach-present-parcel'],
 'dino:0':['dino','step-present-burger'],
 'dino:8':['pancake','crouch-flip-catch-present'],
 'frog:0':['frog','downbeat-sweep-cue'],
 'moth:0':['moth','crouch-flutter-lift-lantern'],
 'orbit:12':['orbitK','drive-stop-wave'],
 'reef:12':['reefK','swim-reach-deliver'],
 'cloud:12':['cloudK','pull-balloon-float'],
 'dino:12':['dinoK','step-offer-cotton-candy'],
 'moth:12':['mothK','lift-lantern-flutter'],
 'frog:12':['frogK','play-piano-flourish'],
 'lost:12':['lostK','stand-pick-up-spool-return'],
 'toast:12':['toastK','pull-reins-wave'],
 'orbit:2':['orbit-3','unroll-consult-roll-blueprint'],
 'orbit:3':['orbit-4','raise-scan-lower'],
 'orbit:4':['orbit-5','raise-cargo-lower-crane'],
 'orbit:5':['orbit-6','steer-shuttle-stabilize'],
 'orbit:8':['orbit-9','crouch-lift-present-return-robot'],
 'orbit:9':['orbit-10','inspect-thruster-recover'],
 'frog:11':['frog-12','lift-play-trumpet-lower']
};
// Rank-specific independently authored flipbooks, selected only when published.
function rankSequence(kind,index,img){
 const key=kind+'-'+(index+1);
 if(nativeInfo[key])return [key,(img.alt||kind+' rank '+(index+1))+' — authored action'];
 return nativeSequences[kind+':'+index];
}
// Exact decoder timing from the animated WebP frame headers.
const nativeInfo=/*NATIVE_MANIFEST*/{"bird-10":{"game":[12,600],"thumb":[12,960]},"bird-2":{"game":[12,600],"thumb":[12,960]},"bird-3":{"game":[12,600],"thumb":[12,960]},"bird-4":{"game":[12,600],"thumb":[12,960]},"bird-5":{"game":[12,600],"thumb":[12,960]},"bird-6":{"game":[12,600],"thumb":[12,960]},"bird-7":{"game":[12,600],"thumb":[12,960]},"bird-8":{"game":[12,600],"thumb":[12,960]},"bird-9":{"game":[12,600],"thumb":[12,960]},"bird-A":{"game":[12,600],"thumb":[12,960]},"bird-J":{"game":[12,600],"thumb":[12,960]},"bird-K":{"game":[24,1200],"thumb":[24,1920]},"bird-Q":{"game":[12,600],"thumb":[12,960]},"butterfly-10":{"game":[72,4320],"thumb":[72,7128]},"butterfly-2":{"game":[72,4320],"thumb":[72,7128]},"butterfly-3":{"game":[72,4320],"thumb":[72,7128]},"butterfly-4":{"game":[72,4320],"thumb":[72,7128]},"butterfly-5":{"game":[72,4320],"thumb":[72,7128]},"butterfly-6":{"game":[72,4320],"thumb":[72,7128]},"butterfly-7":{"game":[72,4320],"thumb":[72,7128]},"butterfly-8":{"game":[72,4320],"thumb":[72,7128]},"butterfly-9":{"game":[72,4320],"thumb":[72,7128]},"butterfly-A":{"game":[72,4320],"thumb":[72,7128]},"butterfly-J":{"game":[72,4320],"thumb":[72,7128]},"butterfly-K":{"game":[72,4320],"thumb":[72,7128]},"butterfly-Q":{"game":[72,4320],"thumb":[72,7128]},"clockwork-1":{"game":[48,3840],"thumb":[48,6336]},"clockwork-10":{"game":[24,1560],"thumb":[24,2574]},"clockwork-11":{"game":[48,3840],"thumb":[48,6336]},"clockwork-12":{"game":[48,3120],"thumb":[48,5136]},"clockwork-13":{"game":[48,3840],"thumb":[48,6336]},"clockwork-2":{"game":[48,3840],"thumb":[48,6336]},"clockwork-3":{"game":[48,3840],"thumb":[48,6336]},"clockwork-4":{"game":[48,3840],"thumb":[48,6336]},"clockwork-5":{"game":[24,1560],"thumb":[24,2574]},"clockwork-6":{"game":[24,1080],"thumb":[24,1782]},"clockwork-7":{"game":[33,3120],"thumb":[33,5136]},"clockwork-8":{"game":[48,3840],"thumb":[48,6336]},"clockwork-9":{"game":[24,1560],"thumb":[24,2574]},"cloud-1":{"game":[16,1760],"thumb":[16,2912]},"cloud-10":{"game":[16,1520],"thumb":[16,2512]},"cloud-11":{"game":[24,1580],"thumb":[24,2560]},"cloud-12":{"game":[25,1600],"thumb":[25,2650]},"cloud-2":{"game":[16,1520],"thumb":[16,2512]},"cloud-3":{"game":[16,1760],"thumb":[16,2912]},"cloud-4":{"game":[16,1760],"thumb":[16,2912]},"cloud-5":{"game":[16,1440],"thumb":[16,2368]},"cloud-6":{"game":[25,1200],"thumb":[25,1975]},"cloud-7":{"game":[25,1600],"thumb":[25,2650]},"cloud-8":{"game":[16,1440],"thumb":[16,2368]},"cloud-9":{"game":[25,1600],"thumb":[25,2650]},"cloudK":{"game":[24,1700],"thumb":[24,2760]},"dino":{"game":[24,1680],"thumb":[24,2580]},"dino-10":{"game":[24,1580],"thumb":[24,2560]},"dino-11":{"game":[16,1520],"thumb":[16,2512]},"dino-12":{"game":[16,1520],"thumb":[16,2512]},"dino-2":{"game":[24,1580],"thumb":[24,2560]},"dino-3":{"game":[24,1580],"thumb":[24,2560]},"dino-4":{"game":[24,1580],"thumb":[24,2560]},"dino-5":{"game":[24,1580],"thumb":[24,2560]},"dino-6":{"game":[24,1580],"thumb":[24,2560]},"dino-7":{"game":[24,1580],"thumb":[24,2560]},"dino-8":{"game":[24,1580],"thumb":[24,2560]},"dinoK":{"game":[24,1700],"thumb":[24,2760]},"frog":{"game":[24,1680],"thumb":[24,2580]},"frog-10":{"game":[24,1580],"thumb":[24,2560]},"frog-11":{"game":[24,1580],"thumb":[24,2560]},"frog-12":{"game":[48,2780],"thumb":[48,4480]},"frog-2":{"game":[24,1580],"thumb":[24,2560]},"frog-3":{"game":[24,1580],"thumb":[24,2560]},"frog-4":{"game":[16,1760],"thumb":[16,2912]},"frog-5":{"game":[16,1600],"thumb":[16,2640]},"frog-6":{"game":[26,1430],"thumb":[26,2300]},"frog-7":{"game":[26,1430],"thumb":[26,2300]},"frog-8":{"game":[16,1420],"thumb":[16,2400]},"frog-9":{"game":[16,1600],"thumb":[16,2720]},"frog-back-1":{"game":[16,1600],"thumb":[16,2640]},"frog-back-10":{"game":[16,1760],"thumb":[16,2912]},"frog-back-11":{"game":[16,1760],"thumb":[16,2912]},"frog-back-12":{"game":[16,1760],"thumb":[16,2912]},"frog-back-13":{"game":[16,1760],"thumb":[16,2912]},"frog-back-2":{"game":[16,1760],"thumb":[16,2912]},"frog-back-3":{"game":[16,1760],"thumb":[16,2912]},"frog-back-4":{"game":[16,1760],"thumb":[16,2912]},"frog-back-5":{"game":[16,1760],"thumb":[16,2912]},"frog-back-6":{"game":[16,1760],"thumb":[16,2912]},"frog-back-7":{"game":[15,1500],"thumb":[15,2475]},"frog-back-8":{"game":[16,1600],"thumb":[16,2640]},"frog-back-9":{"game":[15,2025],"thumb":[15,3345]},"frogK":{"game":[24,1700],"thumb":[24,2760]},"garden-1":{"game":[16,2000],"thumb":[16,3296]},"garden-10":{"game":[16,1760],"thumb":[16,2912]},"garden-11":{"game":[16,1760],"thumb":[16,2912]},"garden-12":{"game":[16,1600],"thumb":[16,2640]},"garden-13":{"game":[16,1760],"thumb":[16,2912]},"garden-2":{"game":[16,1920],"thumb":[16,3168]},"garden-3":{"game":[16,1920],"thumb":[16,3168]},"garden-4":{"game":[16,1920],"thumb":[16,3168]},"garden-5":{"game":[16,1680],"thumb":[16,2768]},"garden-6":{"game":[16,1760],"thumb":[16,2912]},"garden-7":{"game":[16,1920],"thumb":[16,3168]},"garden-8":{"game":[16,1760],"thumb":[16,2912]},"garden-9":{"game":[16,2000],"thumb":[16,3296]},"holiday-easter-clubs-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-clubs-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-clubs-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-clubs-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-clubs-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-clubs-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-clubs-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-clubs-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-clubs-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-clubs-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-clubs-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-clubs-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-clubs-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-diamonds-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-diamonds-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-diamonds-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-diamonds-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-diamonds-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-diamonds-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-diamonds-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-diamonds-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-diamonds-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-diamonds-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-diamonds-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-diamonds-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-diamonds-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-hearts-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-hearts-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-hearts-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-hearts-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-hearts-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-hearts-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-hearts-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-hearts-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-hearts-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-hearts-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-hearts-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-hearts-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-hearts-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-spades-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-spades-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-spades-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-spades-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-spades-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-spades-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-spades-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-spades-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-spades-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-spades-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-spades-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-spades-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-easter-spades-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-clubs-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-clubs-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-clubs-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-clubs-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-clubs-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-clubs-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-clubs-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-clubs-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-clubs-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-clubs-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-clubs-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-clubs-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-clubs-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-diamonds-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-diamonds-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-diamonds-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-diamonds-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-diamonds-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-diamonds-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-diamonds-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-diamonds-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-diamonds-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-diamonds-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-diamonds-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-diamonds-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-diamonds-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-hearts-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-hearts-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-hearts-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-hearts-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-hearts-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-hearts-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-hearts-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-hearts-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-hearts-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-hearts-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-hearts-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-hearts-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-hearts-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-spades-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-spades-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-spades-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-spades-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-spades-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-spades-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-spades-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-spades-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-spades-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-spades-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-spades-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-spades-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-halloween-spades-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-clubs-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-clubs-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-clubs-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-clubs-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-clubs-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-clubs-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-clubs-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-clubs-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-clubs-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-clubs-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-clubs-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-clubs-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-clubs-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-diamonds-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-diamonds-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-diamonds-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-diamonds-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-diamonds-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-diamonds-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-diamonds-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-diamonds-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-diamonds-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-diamonds-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-diamonds-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-diamonds-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-diamonds-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-hearts-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-hearts-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-hearts-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-hearts-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-hearts-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-hearts-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-hearts-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-hearts-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-hearts-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-hearts-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-hearts-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-hearts-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-hearts-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-spades-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-spades-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-spades-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-spades-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-spades-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-spades-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-spades-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-spades-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-spades-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-spades-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-spades-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-spades-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-independence-spades-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-clubs-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-clubs-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-clubs-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-clubs-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-clubs-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-clubs-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-clubs-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-clubs-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-clubs-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-clubs-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-clubs-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-clubs-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-clubs-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-diamonds-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-diamonds-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-diamonds-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-diamonds-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-diamonds-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-diamonds-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-diamonds-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-diamonds-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-diamonds-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-diamonds-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-diamonds-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-diamonds-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-diamonds-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-hearts-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-hearts-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-hearts-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-hearts-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-hearts-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-hearts-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-hearts-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-hearts-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-hearts-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-hearts-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-hearts-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-hearts-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-hearts-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-spades-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-spades-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-spades-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-spades-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-spades-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-spades-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-spades-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-spades-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-spades-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-spades-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-spades-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-spades-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-labor-spades-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-clubs-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-clubs-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-clubs-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-clubs-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-clubs-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-clubs-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-clubs-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-clubs-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-clubs-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-clubs-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-clubs-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-clubs-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-clubs-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-diamonds-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-diamonds-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-diamonds-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-diamonds-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-diamonds-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-diamonds-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-diamonds-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-diamonds-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-diamonds-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-diamonds-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-diamonds-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-diamonds-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-diamonds-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-hearts-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-hearts-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-hearts-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-hearts-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-hearts-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-hearts-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-hearts-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-hearts-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-hearts-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-hearts-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-hearts-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-hearts-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-hearts-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-spades-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-spades-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-spades-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-spades-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-spades-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-spades-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-spades-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-spades-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-spades-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-spades-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-spades-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-spades-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-memorial-spades-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-clubs-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-clubs-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-clubs-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-clubs-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-clubs-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-clubs-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-clubs-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-clubs-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-clubs-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-clubs-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-clubs-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-clubs-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-clubs-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-diamonds-1":{"game":[36,2880],"thumb":[36,4860]},"holiday-new-year-diamonds-10":{"game":[36,2880],"thumb":[36,4860]},"holiday-new-year-diamonds-11":{"game":[36,2880],"thumb":[36,4860]},"holiday-new-year-diamonds-12":{"game":[36,2880],"thumb":[36,4860]},"holiday-new-year-diamonds-13":{"game":[36,2880],"thumb":[36,4860]},"holiday-new-year-diamonds-2":{"game":[36,2880],"thumb":[36,4860]},"holiday-new-year-diamonds-3":{"game":[36,2880],"thumb":[36,4860]},"holiday-new-year-diamonds-4":{"game":[36,2880],"thumb":[36,4860]},"holiday-new-year-diamonds-5":{"game":[36,2880],"thumb":[36,4860]},"holiday-new-year-diamonds-6":{"game":[36,2880],"thumb":[36,4860]},"holiday-new-year-diamonds-7":{"game":[60,60000],"thumb":[60,99000]},"holiday-new-year-diamonds-8":{"game":[36,2880],"thumb":[36,4860]},"holiday-new-year-diamonds-9":{"game":[36,2880],"thumb":[36,4860]},"holiday-new-year-hearts-1":{"game":[60,60000],"thumb":[60,99000]},"holiday-new-year-hearts-10":{"game":[60,60000],"thumb":[60,99000]},"holiday-new-year-hearts-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-hearts-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-hearts-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-hearts-2":{"game":[60,60000],"thumb":[60,99000]},"holiday-new-year-hearts-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-hearts-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-hearts-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-hearts-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-hearts-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-hearts-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-hearts-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-spades-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-spades-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-spades-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-spades-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-spades-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-spades-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-spades-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-spades-4":{"game":[60,60000],"thumb":[60,99000]},"holiday-new-year-spades-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-spades-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-spades-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-spades-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-new-year-spades-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-clubs-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-clubs-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-clubs-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-clubs-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-clubs-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-clubs-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-clubs-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-clubs-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-clubs-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-clubs-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-clubs-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-clubs-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-clubs-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-diamonds-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-diamonds-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-diamonds-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-diamonds-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-diamonds-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-diamonds-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-diamonds-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-diamonds-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-diamonds-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-diamonds-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-diamonds-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-diamonds-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-diamonds-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-hearts-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-hearts-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-hearts-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-hearts-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-hearts-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-hearts-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-hearts-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-hearts-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-hearts-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-hearts-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-hearts-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-hearts-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-hearts-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-spades-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-spades-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-spades-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-spades-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-spades-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-spades-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-spades-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-spades-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-spades-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-spades-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-spades-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-spades-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-st-patrick-spades-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-clubs-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-clubs-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-clubs-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-clubs-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-clubs-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-clubs-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-clubs-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-clubs-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-clubs-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-clubs-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-clubs-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-clubs-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-clubs-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-diamonds-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-diamonds-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-diamonds-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-diamonds-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-diamonds-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-diamonds-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-diamonds-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-diamonds-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-diamonds-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-diamonds-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-diamonds-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-diamonds-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-diamonds-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-hearts-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-hearts-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-hearts-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-hearts-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-hearts-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-hearts-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-hearts-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-hearts-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-hearts-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-hearts-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-hearts-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-hearts-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-hearts-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-spades-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-spades-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-spades-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-spades-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-spades-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-spades-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-spades-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-spades-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-spades-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-spades-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-spades-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-spades-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-thanksgiving-spades-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-clubs-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-clubs-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-clubs-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-clubs-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-clubs-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-clubs-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-clubs-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-clubs-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-clubs-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-clubs-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-clubs-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-clubs-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-clubs-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-diamonds-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-diamonds-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-diamonds-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-diamonds-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-diamonds-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-diamonds-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-diamonds-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-diamonds-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-diamonds-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-diamonds-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-diamonds-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-diamonds-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-diamonds-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-hearts-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-hearts-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-hearts-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-hearts-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-hearts-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-hearts-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-hearts-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-hearts-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-hearts-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-hearts-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-hearts-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-hearts-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-hearts-9":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-spades-1":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-spades-10":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-spades-11":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-spades-12":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-spades-13":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-spades-2":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-spades-3":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-spades-4":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-spades-5":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-spades-6":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-spades-7":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-spades-8":{"game":[36,2520],"thumb":[36,4176]},"holiday-valentine-spades-9":{"game":[36,2520],"thumb":[36,4176]},"insect-10":{"game":[12,600],"thumb":[12,960]},"insect-2":{"game":[12,960],"thumb":[12,1560]},"insect-3":{"game":[12,600],"thumb":[12,960]},"insect-4":{"game":[12,960],"thumb":[12,1560]},"insect-5":{"game":[12,960],"thumb":[12,1560]},"insect-6":{"game":[12,600],"thumb":[12,960]},"insect-7":{"game":[16,640],"thumb":[16,1056]},"insect-8":{"game":[12,960],"thumb":[12,1560]},"insect-9":{"game":[12,960],"thumb":[12,1560]},"insect-A":{"game":[16,800],"thumb":[16,1312]},"insect-J":{"game":[16,640],"thumb":[16,1056]},"insect-K":{"game":[24,1200],"thumb":[24,1920]},"insect-Q":{"game":[12,960],"thumb":[12,1560]},"koi-1":{"game":[15,1140],"thumb":[15,1875]},"koi-10":{"game":[15,1140],"thumb":[15,1875]},"koi-11":{"game":[15,1140],"thumb":[15,1875]},"koi-12":{"game":[15,1140],"thumb":[15,1875]},"koi-13":{"game":[15,1140],"thumb":[15,1875]},"koi-2":{"game":[15,1140],"thumb":[15,1875]},"koi-3":{"game":[15,1140],"thumb":[15,1875]},"koi-4":{"game":[14,1140],"thumb":[14,1875]},"koi-5":{"game":[15,1140],"thumb":[15,1875]},"koi-6":{"game":[15,1140],"thumb":[15,1875]},"koi-7":{"game":[15,1140],"thumb":[15,1875]},"koi-8":{"game":[15,1140],"thumb":[15,1875]},"koi-9":{"game":[15,1140],"thumb":[15,1875]},"lantern-1":{"game":[16,1760],"thumb":[16,2912]},"lantern-10":{"game":[16,1760],"thumb":[16,2912]},"lantern-11":{"game":[16,1760],"thumb":[16,2912]},"lantern-12":{"game":[16,1760],"thumb":[16,2912]},"lantern-13":{"game":[16,1840],"thumb":[16,3040]},"lantern-2":{"game":[16,1920],"thumb":[16,3168]},"lantern-3":{"game":[16,1920],"thumb":[16,3168]},"lantern-4":{"game":[16,1760],"thumb":[16,2912]},"lantern-5":{"game":[16,1600],"thumb":[16,2640]},"lantern-6":{"game":[16,1920],"thumb":[16,3168]},"lantern-7":{"game":[16,1920],"thumb":[16,3168]},"lantern-8":{"game":[16,1760],"thumb":[16,2912]},"lantern-9":{"game":[16,1760],"thumb":[16,2912]},"lost-1":{"game":[24,1580],"thumb":[24,2560]},"lost-10":{"game":[20,1380],"thumb":[20,2240]},"lost-11":{"game":[24,1580],"thumb":[24,2560]},"lost-12":{"game":[24,1580],"thumb":[24,2560]},"lost-2":{"game":[24,1580],"thumb":[24,2560]},"lost-3":{"game":[24,1580],"thumb":[24,2560]},"lost-4":{"game":[24,1580],"thumb":[24,2560]},"lost-8":{"game":[24,1580],"thumb":[24,2560]},"lost-9":{"game":[24,2112],"thumb":[24,3480]},"lostK":{"game":[46,2800],"thumb":[46,4520]},"moth":{"game":[24,1680],"thumb":[24,2580]},"moth-10":{"game":[16,1504],"thumb":[16,2480]},"moth-11":{"game":[16,1504],"thumb":[16,2480]},"moth-12":{"game":[16,1504],"thumb":[16,2480]},"moth-2":{"game":[24,1580],"thumb":[24,2560]},"moth-3":{"game":[24,1580],"thumb":[24,2560]},"moth-4":{"game":[25,1600],"thumb":[25,2650]},"moth-5":{"game":[16,1520],"thumb":[16,2512]},"moth-6":{"game":[16,1520],"thumb":[16,2512]},"moth-7":{"game":[25,1600],"thumb":[25,2650]},"moth-8":{"game":[25,1600],"thumb":[25,2650]},"moth-9":{"game":[16,1504],"thumb":[16,2480]},"mothK":{"game":[24,1700],"thumb":[24,2760]},"ocean-1":{"game":[16,1380],"thumb":[16,2277]},"ocean-10":{"game":[16,1600],"thumb":[16,2640]},"ocean-11":{"game":[24,1680],"thumb":[24,2784]},"ocean-12":{"game":[24,1920],"thumb":[24,3168]},"ocean-13":{"game":[48,2040],"thumb":[48,3366]},"ocean-2":{"game":[16,1600],"thumb":[16,2640]},"ocean-3":{"game":[24,2160],"thumb":[24,3552]},"ocean-4":{"game":[24,1800],"thumb":[24,2976]},"ocean-5":{"game":[24,1080],"thumb":[24,1782]},"ocean-6":{"game":[24,2400],"thumb":[24,3960]},"ocean-7":{"game":[24,1580],"thumb":[24,2560]},"ocean-8":{"game":[16,1584],"thumb":[16,2608]},"ocean-9":{"game":[16,2160],"thumb":[16,3568]},"opal-1":{"game":[16,1760],"thumb":[16,2912]},"opal-10":{"game":[16,1760],"thumb":[16,2912]},"opal-11":{"game":[16,1760],"thumb":[16,2912]},"opal-12":{"game":[16,1760],"thumb":[16,2912]},"opal-13":{"game":[16,1840],"thumb":[16,3040]},"opal-2":{"game":[16,1600],"thumb":[16,2640]},"opal-3":{"game":[16,1760],"thumb":[16,2912]},"opal-4":{"game":[16,1760],"thumb":[16,2912]},"opal-5":{"game":[16,1760],"thumb":[16,2912]},"opal-6":{"game":[16,1536],"thumb":[16,2528]},"opal-7":{"game":[14,1260],"thumb":[14,2072]},"opal-8":{"game":[16,1520],"thumb":[16,2512]},"opal-9":{"game":[16,1760],"thumb":[16,2912]},"orbit":{"game":[24,1680],"thumb":[24,2580]},"orbit-10":{"game":[24,1580],"thumb":[24,2560]},"orbit-11":{"game":[24,1580],"thumb":[24,2560]},"orbit-12":{"game":[24,1580],"thumb":[24,2560]},"orbit-3":{"game":[24,1580],"thumb":[24,2560]},"orbit-4":{"game":[24,1580],"thumb":[24,2560]},"orbit-5":{"game":[24,1580],"thumb":[24,2560]},"orbit-6":{"game":[24,1580],"thumb":[24,2560]},"orbit-7":{"game":[24,1580],"thumb":[24,2560]},"orbit-8":{"game":[24,1580],"thumb":[24,2560]},"orbit-9":{"game":[24,1580],"thumb":[24,2560]},"orbitK":{"game":[24,1700],"thumb":[24,2760]},"ornament-clubs-1":{"game":[36,2520],"thumb":[36,4176]},"ornament-clubs-10":{"game":[32,2560],"thumb":[32,4224]},"ornament-clubs-11":{"game":[36,2520],"thumb":[36,4176]},"ornament-clubs-12":{"game":[24,2040],"thumb":[24,3360]},"ornament-clubs-13":{"game":[36,2520],"thumb":[36,4176]},"ornament-clubs-2":{"game":[36,2520],"thumb":[36,4176]},"ornament-clubs-3":{"game":[36,2520],"thumb":[36,4176]},"ornament-clubs-4":{"game":[36,2520],"thumb":[36,4176]},"ornament-clubs-5":{"game":[32,2560],"thumb":[32,4224]},"ornament-clubs-6":{"game":[36,2520],"thumb":[36,4176]},"ornament-clubs-7":{"game":[36,2520],"thumb":[36,4176]},"ornament-clubs-8":{"game":[32,2560],"thumb":[32,4224]},"ornament-clubs-9":{"game":[36,2520],"thumb":[36,4176]},"ornament-diamonds-1":{"game":[40,2880],"thumb":[40,4800]},"ornament-diamonds-10":{"game":[32,2560],"thumb":[32,4224]},"ornament-diamonds-11":{"game":[40,2880],"thumb":[40,4800]},"ornament-diamonds-12":{"game":[24,2040],"thumb":[24,3360]},"ornament-diamonds-13":{"game":[32,2560],"thumb":[32,4224]},"ornament-diamonds-2":{"game":[24,2040],"thumb":[24,3360]},"ornament-diamonds-3":{"game":[32,2560],"thumb":[32,4224]},"ornament-diamonds-4":{"game":[40,2880],"thumb":[40,4800]},"ornament-diamonds-5":{"game":[32,2560],"thumb":[32,4224]},"ornament-diamonds-6":{"game":[32,2560],"thumb":[32,4224]},"ornament-diamonds-7":{"game":[32,2560],"thumb":[32,4224]},"ornament-diamonds-8":{"game":[16,1280],"thumb":[16,2112]},"ornament-diamonds-9":{"game":[32,2560],"thumb":[32,4224]},"ornament-hearts-1":{"game":[36,2520],"thumb":[36,4176]},"ornament-hearts-10":{"game":[32,2560],"thumb":[32,4224]},"ornament-hearts-11":{"game":[24,2040],"thumb":[24,3360]},"ornament-hearts-12":{"game":[24,2040],"thumb":[24,3360]},"ornament-hearts-13":{"game":[36,2520],"thumb":[36,4176]},"ornament-hearts-2":{"game":[36,2520],"thumb":[36,4176]},"ornament-hearts-3":{"game":[36,2520],"thumb":[36,4176]},"ornament-hearts-4":{"game":[32,2560],"thumb":[32,4224]},"ornament-hearts-5":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-6":{"game":[24,2040],"thumb":[24,3360]},"ornament-hearts-7":{"game":[32,2560],"thumb":[32,4224]},"ornament-hearts-8":{"game":[16,1280],"thumb":[16,2112]},"ornament-hearts-9":{"game":[36,2520],"thumb":[36,4176]},"ornament-spades-1":{"game":[36,2520],"thumb":[36,4176]},"ornament-spades-10":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-11":{"game":[36,2520],"thumb":[36,4176]},"ornament-spades-12":{"game":[36,2520],"thumb":[36,4176]},"ornament-spades-13":{"game":[36,2520],"thumb":[36,4176]},"ornament-spades-2":{"game":[60,60000],"thumb":[60,99000]},"ornament-spades-3":{"game":[32,2560],"thumb":[32,4224]},"ornament-spades-4":{"game":[32,2560],"thumb":[32,4224]},"ornament-spades-5":{"game":[32,2560],"thumb":[32,4224]},"ornament-spades-6":{"game":[36,2520],"thumb":[36,4176]},"ornament-spades-7":{"game":[36,2520],"thumb":[36,4176]},"ornament-spades-8":{"game":[36,2520],"thumb":[36,4176]},"ornament-spades-9":{"game":[16,1440],"thumb":[16,2384]},"pancake":{"game":[24,1680],"thumb":[24,2580]},"post-1":{"game":[24,1080],"thumb":[24,1782]},"post-10":{"game":[31,3840],"thumb":[31,6336]},"post-11":{"game":[24,1580],"thumb":[24,2560]},"post-12":{"game":[24,1580],"thumb":[24,2560]},"post-13":{"game":[12,1440],"thumb":[12,2376]},"post-2":{"game":[24,1080],"thumb":[24,1782]},"post-3":{"game":[16,1600],"thumb":[16,2640]},"post-4":{"game":[24,960],"thumb":[24,1584]},"post-5":{"game":[42,3840],"thumb":[42,6336]},"post-6":{"game":[16,1600],"thumb":[16,2640]},"post-7":{"game":[48,3840],"thumb":[48,6336]},"post-9":{"game":[16,1760],"thumb":[16,2912]},"post-back-1":{"game":[16,1920],"thumb":[16,3168]},"post-back-10":{"game":[16,1760],"thumb":[16,2912]},"post-back-11":{"game":[13,1430],"thumb":[13,2366]},"post-back-13":{"game":[13,1430],"thumb":[13,2366]},"post-back-2":{"game":[16,1760],"thumb":[16,2912]},"post-back-5":{"game":[13,1755],"thumb":[13,2899]},"post-back-6":{"game":[16,1840],"thumb":[16,3040]},"post-back-7":{"game":[15,1500],"thumb":[15,2475]},"post-back-9":{"game":[16,1920],"thumb":[16,3168]},"reef":{"game":[24,1680],"thumb":[24,2580]},"reef-10":{"game":[16,1600],"thumb":[16,2640]},"reef-11":{"game":[16,2000],"thumb":[16,3296]},"reef-12":{"game":[16,1760],"thumb":[16,2912]},"reef-2":{"game":[11,1210],"thumb":[11,2002]},"reef-3":{"game":[24,1800],"thumb":[24,2976]},"reef-4":{"game":[16,1600],"thumb":[16,2640]},"reef-5":{"game":[24,1580],"thumb":[24,2560]},"reef-6":{"game":[24,1580],"thumb":[24,2560]},"reef-7":{"game":[24,1580],"thumb":[24,2560]},"reef-8":{"game":[16,1760],"thumb":[16,2912]},"reef-9":{"game":[16,1600],"thumb":[16,2640]},"reefK":{"game":[24,1700],"thumb":[24,2760]},"toast-1":{"game":[24,1580],"thumb":[24,2560]},"toast-10":{"game":[16,1600],"thumb":[16,2640]},"toast-11":{"game":[16,1360],"thumb":[16,2240]},"toast-12":{"game":[16,1600],"thumb":[16,2640]},"toast-2":{"game":[24,1580],"thumb":[24,2560]},"toast-3":{"game":[24,1580],"thumb":[24,2560]},"toast-4":{"game":[24,1580],"thumb":[24,2560]},"toast-5":{"game":[24,1580],"thumb":[24,2560]},"toast-6":{"game":[24,1580],"thumb":[24,2560]},"toast-7":{"game":[16,1680],"thumb":[16,2768]},"toast-9":{"game":[9,1305],"thumb":[9,1935]},"toast-back-1":{"game":[16,1600],"thumb":[16,2640]},"toast-back-10":{"game":[13,1625],"thumb":[13,2678]},"toast-back-11":{"game":[16,1520],"thumb":[16,2512]},"toast-back-13":{"game":[48,4800],"thumb":[48,7920]},"toast-back-2":{"game":[16,1760],"thumb":[16,2912]},"toast-back-5":{"game":[48,4800],"thumb":[48,7920]},"toast-back-6":{"game":[12,1380],"thumb":[12,2280]},"toast-back-8":{"game":[16,2080],"thumb":[16,3424]},"toast-back-9":{"game":[16,1840],"thumb":[16,3040]},"toastK":{"game":[24,1700],"thumb":[24,2760]},"welder":{"game":[24,1680],"thumb":[24,2580]}};
const koiTempoUpdates=new WeakMap();
function setTempo(img,mode){
 const previousMode=img.dataset.livingTempo;
 const name=img.dataset.frameAsset,info=nativeInfo[name]?.[mode];if(!info)return false;
 const url='living-actions/native/'+(/^(?:frog-6|frog-7)$/.test(name)?'frog-repairs-rig166/':'')+name+'-'+mode+'.webp'+(name==='holiday-labor-clubs-3'?'?v=rig123-labor-glove':name==='toast-back-13'?'?v=rig125-toast13-gaze':name==='toast-back-5'?'?v=rig123-toast-gaze':/^(?:holiday-st-patrick-hearts-12|ornament-hearts-5|ornament-spades-10)$/.test(name)?'?v=rig122-face-reflections':/^holiday-memorial-clubs-2$/.test(name)?'?v=rig92-holiday-repairs':/^holiday-thanksgiving-/.test(name)?'?v=rig74-holiday':/^holiday-halloween-/.test(name)?'?v=rig73-holiday':/^holiday-labor-/.test(name)?'?v=rig72-holiday':/^holiday-independence-/.test(name)?'?v=rig71-holiday':/^holiday-memorial-/.test(name)?'?v=rig70-holiday':/^holiday-easter-/.test(name)?'?v=rig69-holiday':/^holiday-st-patrick-/.test(name)?'?v=rig68-holiday':/^holiday-valentine-/.test(name)?'?v=rig67-holiday':/^holiday-new-year-/.test(name)?'?v=rig66-holiday':/^reef-[89]$/.test(name)?'?v=rig66-repairs':/^ornament-(?:clubs-(?:3|4|6|9)|hearts-(?:1|2|3|9|13)|spades-(?:7|11|13)|diamonds-(?:1|2|4|11|12))$/.test(name)?'?v=rig65-batch2':/^(ocean-[89]|ornament-(?:spades-(?:1|6|8|12)|hearts-(?:4|6|11)))$/.test(name)?'?v=rig65-repairs':/^(insect-J|frog-back-9|toast-9|ornament-(?:hearts-(?:7|10)|clubs-(?:1|2|7|11|13)|diamonds-(?:3|6|10|13)))$/.test(name)?'?v=rig64-repairs':/^(reef-[24]|insect-[A7]|ocean-2|toast-7|ornament-(?:hearts-12|clubs-(?:5|8|10|12)|diamonds-[59]))$/.test(name)?'?v=rig63-repairs':/^(ornament-(?:spades-(?:3|4|5|9)|diamonds-7)|bird-(?:3|4|9|10|K))$/.test(name)?'?v=rig62-repairs':/^(ocean-12|ornament-hearts-8|ornament-spades-2|frog-[23]|moth-(2|4|7|10)|lost-9)$/.test(name)?'?v=rig61-repairs':/^koi-[678]$/.test(name)?'?v=rig62-repairs':/^koi-(9|12)$/.test(name)?'?v=rig61-repairs':/^koi-[45]$/.test(name)?'?v=rig60-koi':/^(orbit-9|lost-(4|10))$/.test(name)?'?v=rig60-first':(/^(ocean-1|reef-3|orbit-[56]|lost-3|opal-(2|10)|ornament-diamonds-8)$/.test(name)?'?v=rig59-repairs':(((/^garden-(1|2|3|4|5|6|7|8|9|10|11|12|13)$/.test(name)||/^post-(3|6|9|13)$/.test(name))||((/^lantern-(1|2|3|4|5|6|7|8|9|10|11|12|13)$/.test(name)))||/^toast-(10|11|12)$/.test(name)||/^opal-(1|2|3|4|5|6|7|8|9|10|11|12|13)$/.test(name)||/^frog-(4|5|8|9)$/.test(name)||/^post-(4|5|7|10)$/.test(name)||/^ocean-(3|4|6|9|10|11|12)$/.test(name)||/^reef-(3|8|9|10|11|12)$/.test(name)||/^cloud-(1|2|3|4|5|6|7|8|9|10|12)$/.test(name)||/^dino-(11|12)$/.test(name)||/^moth-(4|5|6|7|8|9|10|11|12)$/.test(name)||/^koi-(1|2|3|4|5|10|11|13)$/.test(name))||/^(frog|toast|post)-back-\d+$/.test(name)||name.startsWith('butterfly-')||/^clockwork-(1|2|3|4|7|8|11|12|13)$/.test(name)?'?v=rig49':'')));
 img.dataset.livingTempo=mode;img.dataset.frameCount=String(info[0]);img.dataset.cycleMs=String(info[1]);
 img.dataset.nativeUrl=url;
 // Ranks 6/7 pause on the exact authored first pose for the chosen resolution.
 if(/^(?:frog-6|frog-7)$/.test(name))img.dataset.nativeStill='living-actions/native/frog-repairs-rig166/'+name+'-'+mode+'-still.webp';
 renderNative(img);
 if(mode!==previousMode)koiTempoUpdates.get(img)?.(mode);
 return true;
}
function renderNative(img){
 const enabled=img.dataset.motionVisible==='true'&&!document.hidden&&!reduced.matches&&img.dataset.nativeFailed!=='true';
 const src=enabled?img.dataset.nativeUrl:img.dataset.nativeStill;
 img.dataset.livingFrame=img.dataset.nativeFailed==='true'?'native-load-failed':reduced.matches?'still':enabled?'authored-native':'paused-offscreen';
 if(src&&img.getAttribute('src')!==src)img.src=src;
}
function mountNative(img,name,action,options={}){
 if(!nativeInfo[name])return false;
 const original=img.getAttribute('src')||img.src;
 img.dataset.nativeStill=options.still||(name==='toast-back-13'?'deck-art/studio/toast/b13.webp':name==='toast-back-5'?'deck-art/studio/toast/b5.webp':null)||(/^reef-[89]$/.test(name)?'living-actions/stills/'+name+'.webp?v=rig66-repairs':null)||(/^(ocean-[89])$/.test(name)?'living-actions/stills/'+name+'.webp?v=rig65-repairs':null)||(/^(frog-back-9|toast-9)$/.test(name)?'living-actions/stills/'+name+'.webp?v=rig64-repairs':null)||(/^(reef-[24]|ocean-2|toast-7)$/.test(name)?'living-actions/stills/'+name+'.webp?v=rig63-repairs':null)||(/^(ocean-12|moth-(4|7|10)|lost-9)$/.test(name)?'living-actions/stills/'+name+'.webp?v=rig61-repairs':null)||(/^(ocean-1|reef-3)$/.test(name)?'living-actions/stills/'+name+'.webp?v=rig59-repairs':null)||(options.back?'living-actions/stills/'+name+'.webp':null)||((((/^garden-(1|2|3|4|5|6|7|8|9|10|11|12|13)$/.test(name)||/^post-(3|6|9|13)$/.test(name))||((/^lantern-(1|2|3|4|5|6|7|8|9|10|11|12|13)$/.test(name)))||/^toast-(10|11|12)$/.test(name)||/^opal-(1|2|3|4|5|6|7|8|9|10|11|12|13)$/.test(name)||/^frog-(4|5|8|9)$/.test(name)||/^post-(4|5|7|10)$/.test(name)||/^ocean-(3|4|6|9|10|11|12)$/.test(name)||/^reef-(3|8|9|10|11|12)$/.test(name)||/^cloud-(1|2|3|4|5|6|7|8|9|10|12)$/.test(name)||/^dino-(11|12)$/.test(name)||/^moth-(4|5|6|7|8|9|10|11|12)$/.test(name)||/^koi-(4|5)$/.test(name))||/^clockwork-(1|2|3|4|7|8|11|12|13)$/.test(name))?'living-actions/stills/'+name+'.webp':original);delete img.dataset.nativeFailed;img.dataset.motionVisible='false';
 img.dataset.livingFrame='authored-native';img.dataset.livingAction=action;
 img.dataset.motion='authored-native';img.dataset.frameAsset=name;
 img.style.animation='none';img.style.objectFit=options.back?'cover':'contain';
 // Complete authored forward loops can run in either spatial direction.
 // Mirroring the artwork once preserves chronological frame order and anatomy;
 // do not reverse the decoder or mirror rank/suit markings or stationary portraits.
 if (name.startsWith('butterfly-')){
  const counterclockwise=Math.random()<.5;
  img.dataset.motionDirection=counterclockwise?'mirrored':'original';
  img.style.scale=counterclockwise?'-1 1':'1 1';
 }
 img.addEventListener('error',()=>{
  if(img.getAttribute('src')===img.dataset.nativeUrl){img.dataset.nativeFailed='true';renderNative(img);}
 });
 setTempo(img,(img.closest('#shop-cardfaces-grid')||img.closest('#shop-cardbacks-grid'))?'thumb':'game');
 observeVisibility(img,()=>renderNative(img));
 return true;
}
reduced.addEventListener?.('change',()=>{
 for(const img of document.querySelectorAll('img[data-native-url]')){
  setTempo(img,img.dataset.livingTempo);
 }
 for(const a of flyingActive.values())a.update();
});

// Reusable koi actor clips have a natural RIGHT-facing head, independently
// drawn tailbeats and a separate static botanical layer. The carrier supplies
// physical forward travel, not the fish's articulation. Cross-card migration
// is deliberately deferred until the complete first-pass review.
const koiActorName=name=>/^koi-(?:[1-9]|1[0-3])$/.test(name);
function koiRoute(width,height,clockwise,phase=0){
 const r=.275*Math.min(width,height),steps=96,dir=clockwise?1:-1;
 return Array.from({length:steps+1},(_,i)=>{
  const t=phase+dir*2*Math.PI*i/steps,heading=t+dir*Math.PI/2;
  const x=r*Math.cos(t),y=r*Math.sin(t),angle=heading*180/Math.PI;
  return {offset:i/steps,x,y,angle,transform:'translate('+x+'px,'+y+'px) rotate('+angle+'deg)'};
 });
}
function mountKoiActor(img,name){
 if(!koiActorName(name)||!nativeInfo[name]||!img.parentNode)return false;
 const parent=img.parentNode,box=document.createElement('span'),lotus=document.createElement('img');
 // Thumbnail flipbooks have more transparent padding than gameplay. Give
 // them a larger square while keeping the actual opaque fish/lotus apart.
 let compact=!!img.closest('#shop-cardfaces-grid');
 const actorSize=compact?56:49,actorInset=(100-actorSize)/2+'%';
 box.className=img.className+' fg-koi-scene';
 const presentation=img.getAttribute('style');if(presentation)box.setAttribute('style',presentation);
 Object.assign(box.style,{display:'block',position:'relative',width:'96%',height:'auto',aspectRatio:'1 / 1',maxWidth:'100%',flexShrink:'0',pointerEvents:'none',margin:'auto',animation:'none'});
 lotus.className='fg-koi-lotus';lotus.alt='';lotus.setAttribute('aria-hidden','true');lotus.src='living-actions/stills/'+name+'-lotus.webp'+(/^koi-[678]$/.test(name)?'?v=rig62-repairs':/^koi-(9|12)$/.test(name)?'?v=rig61-repairs':/^koi-[45]$/.test(name)?'?v=rig60-koi':'?v=rig49');
 Object.assign(lotus.style,{position:'absolute',left:'36%',top:'36%',width:'28%',height:'28%',objectFit:'contain',pointerEvents:'none',animation:'none'});
 const clockwise=Math.random()<.5,phase=Math.random()*2*Math.PI;
 parent.replaceChild(box,img);box.append(lotus,img);
 img.className='fg-koi-actor';img.removeAttribute('style');
 Object.assign(img.style,{position:'absolute',left:actorInset,top:actorInset,width:actorSize+'%',height:actorSize+'%',maxWidth:'none',transformOrigin:'50% 50%',pointerEvents:'none'});
 img.dataset.livingSet='koi';img.dataset.livingRank=name.slice(4);img.dataset.motionDirection=clockwise?'clockwise':'counterclockwise';
 mountNative(img,name,'forward-swim-independent-tailbeat',{still:'living-actions/stills/'+name+'.webp'+(/^koi-[678]$/.test(name)?'?v=rig62-repairs':/^koi-(9|12)$/.test(name)?'?v=rig61-repairs':/^koi-[45]$/.test(name)?'?v=rig60-koi':'')});
 let duration=3420*(compact?1.65:1);
 let route=null,visible=false,progress=0,resize;
 function update(){
  if(!box.isConnected)return;
  if(route){if(route.currentTime!==null)progress=(Number(route.currentTime)%duration)/duration;route.cancel();route=null;}
  // Paint may happen before insertion into the shop grid. Synchronize size,
  // pose tempo and route tempo when actual ancestry settles; retain route phase.
  const nextCompact=!!img.closest('#shop-cardfaces-grid');
  if(nextCompact!==compact){
   compact=nextCompact;duration=3420*(compact?1.65:1);
   const side=compact?56:49,inset=(100-side)/2+'%';
   Object.assign(img.style,{left:inset,top:inset,width:side+'%',height:side+'%'});
  }
  const mode=compact?'thumb':'game';
  if(img.dataset.livingTempo!==mode)setTempo(img,mode);
  const rect=box.getBoundingClientRect(),frames=koiRoute(rect.width,rect.height,clockwise,phase);
  if(!rect.width||!rect.height)return;
  img.dataset.routeDuration=String(duration);
  if(reduced.matches){img.style.transform=frames[0].transform;return;}
  route=img.animate(frames.map(({offset,transform})=>({offset,transform})),{duration,iterations:Infinity,easing:'linear'});
  route.pause();route.currentTime=progress*duration;if(visible)route.play();
 }
 function onPreference(){update();}
 koiTempoUpdates.set(img,mode=>{if((mode==='thumb')!==compact)update();});
 resize=typeof ResizeObserver==='function'?new ResizeObserver(update):null;
 resize?.observe(box);
 reduced.addEventListener?.('change',onPreference);
 observeVisibility(box,(v,removed)=>{
  visible=v;
  if(removed){route?.cancel();resize?.disconnect();reduced.removeEventListener?.('change',onPreference);koiTempoUpdates.delete(img);return;}
  // A disconnected initial paint is not removal. Keep the resize observer
  // until the box is actually dropped from visibility tracking.
  if(!box.isConnected)return;
  if(v&&(!route||((!!img.closest('#shop-cardfaces-grid'))!==compact)))update();
  if(route){if(v&&!reduced.matches)route.play();else route.pause();}
 });
 update();return true;
}
// Portrait back actors use transparent, independently authored wingbeats over
// fixed 5:7 scene plates. Windward travel is left-to-right only. The wrap is
// entirely outside the clipped portrait, never a visible teleport or reversal.
const flyingBackConfig=Object.freeze({
 'post-back-3':{game:[16,1040],thumb:[16,1712],travel:6500},
 'toast-back-3':{game:[16,1040],thumb:[16,1712],travel:2450,scale:.77,groundY:.91,anchor:.884},
 'toast-back-12':{game:[16,1200],thumb:[16,1984],travel:2250,scale:.76,groundY:.90,anchor:.891},
 'post-back-4':{game:[16,992],thumb:[16,1648],scale:.74,travel:5200},
 'post-back-12':{game:[16,864],thumb:[16,1424],scale:.77,travel:5600}
});
const flyingBackName=name=>Object.prototype.hasOwnProperty.call(flyingBackConfig,name);
const toastGroundName=name=>/^toast-back-(3|12)$/.test(name);
// Ground route uses independently posed rear-three-quarter bike sprite, moving
// along the existing cobbled lane from the near lower-left to the right-hand
// bend. Constant forward depth motion yields perspective reduction; no rotation
// or mirrored/reversed anatomy. Only the fixed original right-hand building
// and flowers are reapplied as an occluder; no opacity animation or actor mask.
const bicycleBackName=name=>name==='post-back-3';
const bicycleOcclusion=[[250,0],[207,0],[207,162],[204,178],[201,186],[195,197],[193,203],[202,212],[250,222]];
function bicycleBackRoute(width,height,progress){
 if(!(width>0&&height>0))return null;
 const p=Math.max(0,Math.min(1,progress)),depth=1+7*p,u=(1-1/depth)/(1-1/8);
 const size=width*.8/depth,rootX=width*(-126+351*u)/250,rootY=height*(338-141*u)/350;
 return {x:rootX-size*107/256,y:rootY-size*239/256,size,rootX,rootY};
}
function paintBicycleOcclusion(ctx,bg,width,height){
 ctx.save();ctx.beginPath();
 bicycleOcclusion.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x*width/250,y*height/350));
 ctx.closePath();ctx.clip();ctx.drawImage(bg,0,0,width,height);ctx.restore();
}

// Fixed terrain, full authored gallop/run pose cycles, forward-only translation.
// Entire square and its ground shadow clear the viewport before cycling.
function toastGroundRoute(name,width,height,progress){
 const c=flyingBackConfig[name];if(!c||!(width>0&&height>0))return null;
 const p=Math.max(0,Math.min(1,progress)),size=Math.min(width*c.scale,height*c.groundY/c.anchor,height*(1-c.groundY)/(1-c.anchor)),gap=width*.015;
 const x=-size-gap+(width+size+gap*2)*p,rootY=height*c.groundY;
 return {x,y:rootY-size*c.anchor,size,rootX:x+size*.5,rootY};
}
function paintToastGroundShadow(ctx,r,width,height){
 ctx.save();ctx.globalAlpha=.16;ctx.fillStyle='#311a11';ctx.beginPath();ctx.ellipse(r.rootX,r.rootY+height*.006,r.size*.18,r.size*.021,0,0,2*Math.PI);ctx.fill();ctx.restore();
}
function flyingBackRoute(name,width,height,progress){
 if(bicycleBackName(name))return bicycleBackRoute(width,height,progress);
 if(toastGroundName(name))return toastGroundRoute(name,width,height,progress);
 const c=flyingBackConfig[name];if(!c||!(width>0&&height>0))return null;
 const size=Math.min(width*c.scale,height*.55),p=Math.max(0,Math.min(1,progress)),gap=width*.015;
 const x=-size-gap+(width+size+gap*2)*p;
 // Actor body travels right; a slight natural rise over the entire pass.
 // Every possible square remains safely inside the sky vertically.
 const y=height*(.300-.012*p)-size/2;
 return {x,y,size};
}
const flyingCache=new Map(),flyingActive=new Map();
let flyingTicker=0;
function loadFlyingBack(name,mode){
 const key=name+'-'+mode;if(flyingCache.has(key))return flyingCache.get(key);
 const p=(async()=>{
  const root='living-actions/'+(toastGroundName(name)||bicycleBackName(name)?'ground/':'flying/')+name+'-',suffix='-'+mode+'.webp?v='+(bicycleBackName(name)?'rig50-bike':toastGroundName(name)?'rig50-ground':'rig49-flight');
  const load=url=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('flying back artwork unavailable'));im.src=url;});
  const [bg,atlas]=await Promise.all([load(root+'background'+suffix),load(root+'actor-atlas'+suffix)]);
  const expected=mode==='game'?[250,350,256]:[100,140,112];
  if(bg.naturalWidth!==expected[0]||bg.naturalHeight!==expected[1]||atlas.naturalWidth!==expected[2]*4||atlas.naturalHeight!==expected[2]*4)throw Error('flying back asset dimension mismatch');
  const [count,cycle]=flyingBackConfig[name][mode];return {bg,atlas,cell:expected[2],count,cycle};
 })();
 flyingCache.set(key,p);return p;
}
function wakeFlying(){
 if(!flyingTicker&&!document.hidden&&!reduced.matches&&[...flyingActive.values()].some(a=>a.visible&&a.assets))flyingTicker=requestAnimationFrame(tickFlying);
}
function tickFlying(now){
 flyingTicker=0;
 for(const [box,a] of flyingActive){
  if(!box.isConnected){flyingActive.delete(box);continue;}
  if(document.hidden||reduced.matches||!a.visible||!a.assets){a.last=0;continue;}
  if(a.last)a.elapsed+=Math.max(0,now-a.last);a.last=now;
  const {ctx,assets,canvas,name,mode}=a,c=flyingBackConfig[name],travel=c.travel*(mode==='thumb'?1.65:1),p=((a.elapsed/travel)+(bicycleBackName(name) ? .10 : .5))%1;
  const r=flyingBackRoute(name,canvas.width,canvas.height,p),t=a.elapsed%assets.cycle;
  const f=Math.min(assets.count-1,Math.floor(t/assets.cycle*assets.count));
  ctx.drawImage(assets.bg,0,0,canvas.width,canvas.height);if(toastGroundName(name))paintToastGroundShadow(ctx,r,canvas.width,canvas.height);ctx.drawImage(assets.atlas,(f%4)*assets.cell,Math.floor(f/4)*assets.cell,assets.cell,assets.cell,r.x,r.y,r.size,r.size);
  if(bicycleBackName(name))paintBicycleOcclusion(ctx,assets.bg,canvas.width,canvas.height);
  box.dataset.livingFrame=bicycleBackName(name)?'authored-cycling-actor':toastGroundName(name)?'authored-ground-actor':'authored-flying-actor';box.dataset.livingPose=String(f);box.dataset.routeProgress=p.toFixed(4);box.dataset.routeX=r.x.toFixed(2);box.dataset.routeDuration=String(travel);
  canvas.style.visibility='visible';a.poster.style.visibility='hidden';
 }
 wakeFlying();
}
function mountFlyingBack(img,name){
 if(!flyingBackName(name)||!img.parentNode)return false;
 const box=document.createElement('span'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx){img.style.animation='none';return true;}
 box.className=img.className+' fg-flying-back';const style=img.getAttribute('style');if(style)box.setAttribute('style',style);
 Object.assign(box.style,{display:'block',position:box.style.position||'relative',width:box.style.width||'100%',height:box.style.height||'100%',overflow:'hidden',pointerEvents:'none',animation:'none'});
 box.dataset.motion=bicycleBackName(name)?'authored-cycling-actor':toastGroundName(name)?'authored-ground-actor':'authored-flying-actor';box.dataset.livingSet=toastGroundName(name)?'toast-back':'post-back';box.dataset.backScene=name.split('-').pop();box.dataset.frameAsset=name;
 box.dataset.motionDirection=bicycleBackName(name)?'forward-away':'right';box.dataset.livingFrame='still';
 img.replaceWith(box);box.append(img,canvas);
 img.className='fg-flying-poster';Object.assign(img.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'cover',pointerEvents:'none',zIndex:'0',visibility:'visible',animation:'none'});
 canvas.className='fg-flying-actor-canvas';canvas.setAttribute('aria-hidden','true');
 Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'cover',pointerEvents:'none',zIndex:'1',visibility:'hidden'});
 let mode=null,token=0;
 const a={name,canvas,poster:img,ctx,visible:false,elapsed:0,last:0,assets:null,mode:null,failed:false};flyingActive.set(box,a);
 function showPoster(){canvas.style.visibility='hidden';img.style.visibility='visible';}
 function update(){
  if(!box.isConnected){flyingActive.delete(box);return;}
  if(reduced.matches){showPoster();box.dataset.livingFrame='still';a.last=0;return;}
  if(!a.visible||document.hidden){a.last=0;box.dataset.livingFrame='paused-offscreen';return;}
  const next=box.closest('#shop-cardbacks-grid')?'thumb':'game';
  if(next!==mode){
   const before=mode;mode=next;a.mode=next;a.assets=null;a.last=0;a.failed=false;
   if(before)a.elapsed*=next==='thumb'?1.65:1/1.65;
   const compact=next==='thumb';canvas.width=compact?100:250;canvas.height=compact?140:350;
   box.dataset.livingTempo=next;box.dataset.frameCount=String(flyingBackConfig[name][next][0]);box.dataset.cycleMs=String(flyingBackConfig[name][next][1]);showPoster();
   const id=++token;
   loadFlyingBack(name,next).then(assets=>{if(id!==token||!box.isConnected)return;a.assets=assets;wakeFlying();}).catch(()=>{if(id!==token||!box.isConnected)return;a.failed=true;showPoster();box.dataset.livingFrame='flying-load-failed';});
  }
  if(a.failed){showPoster();box.dataset.livingFrame='flying-load-failed';}else wakeFlying();
 }
 a.update=update;
 observeVisibility(box,v=>{a.visible=v;if(!box.isConnected){flyingActive.delete(box);return;}flyingActive.set(box,a);update();});
 return true;
}

window.FGFrameMotion={mount:mountNative,mountKoiActor,koiRoute,mountFlyingBack,flyingBackRoute,flyingBackConfig,toastGroundRoute,bicycleBackRoute,bicycleOcclusion,setTempo,nativeSequences,nativeInfo,observeVisibility,refreshVisibility};
const holidayNativeActions=Object.freeze({"holiday-st-patrick-hearts-12":"fixed-heart-glazed-enamel-and-local-gold-trim-reflections","holiday-memorial-clubs-2":"fixed-ribbon-medal-local-metal-reflection-no-overlap-exposure","holiday-new-year-clubs-1":"individual-mask-pendants-and-gem-facets","holiday-new-year-clubs-2":"hat-sequin-traveling-reflections","holiday-new-year-clubs-3":"gold-party-hat-tinsel-and-silver-facets","holiday-new-year-clubs-4":"metal-party-horn-reflections-along-foil","holiday-new-year-clubs-5":"party-popper-isolated-confetti-flutter","holiday-new-year-clubs-6":"crystal-coupe-rising-effervescence-and-cut-glass-reflections","holiday-new-year-clubs-7":"pocket-watch-rim-and-gold-facet-glints","holiday-new-year-clubs-8":"headpiece-individual-bead-pendants-and-crystal-glints","holiday-new-year-clubs-9":"art-deco-noisemaker-gold-and-enamel-facets","holiday-new-year-clubs-10":"metallic-streamer-ribbon-reflection-travel","holiday-new-year-clubs-11":"satin-bow-and-brooch-surface-reflections","holiday-new-year-clubs-12":"disco-ball-individual-mirror-tile-reflections","holiday-new-year-clubs-13":"champagne-bucket-ice-and-gold-reflections","holiday-new-year-hearts-1":"fixed-body-clock-second-hand","holiday-new-year-hearts-2":"fixed-body-pocketwatch-second-hand","holiday-new-year-hearts-3":"fixed-body-falling-hourglass-grains","holiday-new-year-hearts-4":"fixed-body-calendar-metallic-glints","holiday-new-year-hearts-5":"fixed-body-independent-bell-clappers","holiday-new-year-hearts-6":"fixed-body-disco-facet-glints","holiday-new-year-hearts-7":"fixed-frame-rotating-gear-wheels","holiday-new-year-hearts-8":"fixed-body-rising-champagne-bubbles","holiday-new-year-hearts-9":"fixed-body-outward-firework-trail-sparks","holiday-new-year-hearts-10":"fixed-body-clock-second-hand","holiday-new-year-hearts-11":"fixed-body-armillary-metal-glints","holiday-new-year-hearts-12":"fixed-body-independent-slot-reels","holiday-new-year-hearts-13":"fixed-body-ice-crystal-glints","holiday-new-year-spades-1":"Staggered specular passages across separate snowflake diamond spokes and crystal facets","holiday-new-year-spades-2":"Individually rising champagne bubbles and coupe rim/stem reflections","holiday-new-year-spades-3":"Articulated hanging star sways on its stationary chain eye; restrained crescent facet twinkles","holiday-new-year-spades-4":"Sixty actual seconds ticks of a new fine brass needle while the original hour/minute hands remain fixed","holiday-new-year-spades-5":"Traveling localized exhaust pulses and staggered existing ember highlights, rocket fixed","holiday-new-year-spades-6":"Burning-center response and staggered radial spark-lane emissions, stick and bow fixed","holiday-new-year-spades-7":"Internal lantern flame intensity, width and lean vary locally with warm moving glass reflections, casing fixed","holiday-new-year-spades-8":"Staggered individual mirror-tile reflections traverse disco ball facets, ring and body fixed","holiday-new-year-spades-9":"Sequential localized shooting-star crystalline head and comet-trail facet reflections","holiday-new-year-spades-10":"Independent specular passages across open compass lid, jewel and compass dial facets","holiday-new-year-spades-11":"Independent metallic top-hat trim and central jewel reflections; hat and plume fixed","holiday-new-year-spades-12":"Traveling gold horn bell, decorative tubing and shiny ribbon reflections, silhouette fixed","holiday-new-year-spades-13":"Three separately staged firework radial illuminations within fixed glass globe plus subtle base facets","holiday-new-year-diamonds-1":"fixed-object-ice-and-metal-reflections","holiday-new-year-diamonds-2":"fixed-object-effervescent-rising-bubbles","holiday-new-year-diamonds-3":"fixed-object-grape-facet-reflections","holiday-new-year-diamonds-5":"fixed-object-gilded-star-glints","holiday-new-year-diamonds-6":"fixed-object-gold-enamel-reflections","holiday-new-year-diamonds-8":"fixed-handle-sparkler-particle-light","holiday-new-year-diamonds-9":"fixed-object-feather-iridescence","holiday-new-year-diamonds-10":"fixed-body-independent-crystal-pendants","holiday-new-year-diamonds-11":"fixed-bowl-liquid-ripple-reflections","holiday-new-year-diamonds-13":"fixed-object-sequenced-mirror-facet-glints","holiday-new-year-diamonds-4":"fixed-object-pomegranate-aril-reflections","holiday-new-year-diamonds-12":"fixed-wreath-independent-star-pendant","holiday-new-year-diamonds-7":"fixed-face-independent-seconds-hand","holiday-valentine-clubs-1":"independent-gold-clapper-sway-and-satin-sheen","holiday-valentine-clubs-2":"embroidered-raised-lace-and-floral-thread-light-travel","holiday-valentine-clubs-3":"individual-faceted-jewels-and-pearl-reflections","holiday-valentine-clubs-4":"gilt-porcelain-heart-rim-reflection-travel-painted-bird-stationary","holiday-valentine-clubs-5":"satin-gift-bow-ribbon-and-gilt-emboss-reflections","holiday-valentine-clubs-6":"gold-filigree-foliage-and-velvet-heart-edge-reflections","holiday-valentine-clubs-7":"glazed-porcelain-wing-and-rose-relief-light-travel","holiday-valentine-clubs-8":"mother-of-pearl-lily-relief-and-gilt-edge-reflections","holiday-valentine-clubs-9":"hinged-gold-locket-cover-rock-and-gold-rim-reflections-portrait-fixed","holiday-valentine-clubs-10":"separate-satin-bow-tail-sway-and-rose-petal-sheen","holiday-valentine-clubs-11":"pink-heart-facet-and-diamond-reflection-cascade","holiday-valentine-clubs-12":"heart-charm-sway-satin-bow-and-porcelain-glaze","holiday-valentine-clubs-13":"chocolate-drizzle-and-fondant-heart-specular-travel","holiday-valentine-diamonds-1":"fixed-porcelain-swans-gilded-feather-reflections","holiday-valentine-diamonds-2":"fixed-heart-box-porcelain-and-gold-rim-reflections","holiday-valentine-diamonds-3":"fixed-bow-independent-pearl-pendant-swing","holiday-valentine-diamonds-4":"fixed-lavender-heart-gold-rim-reflections","holiday-valentine-diamonds-5":"fixed-glass-dome-moving-window-reflection","holiday-valentine-diamonds-6":"fixed-balloon-gilded-hearts-and-satin-panel-reflections","holiday-valentine-diamonds-7":"fixed-dove-relief-gold-rim-and-enamel-reflections","holiday-valentine-diamonds-8":"fixed-floral-relief-local-petal-sheen","holiday-valentine-diamonds-9":"fixed-silver-heart-engraved-metal-reflections","holiday-valentine-diamonds-10":"fixed-floral-basket-woven-gold-reflections","holiday-valentine-diamonds-11":"fixed-jeweled-heart-independent-pearl-pendant-swing","holiday-valentine-diamonds-12":"fixed-pansy-heart-gold-rim-reflections","holiday-valentine-diamonds-13":"fixed-ring-box-heart-diamond-and-gold-reflections","holiday-valentine-hearts-1":"fixed-lace-heart-satin-bow-shifting-sheen","holiday-valentine-hearts-2":"fixed-filigree-heart-travelling-gold-and-pearl-reflections","holiday-valentine-hearts-3":"fixed-porcelain-heart-gilded-rim-and-glaze-reflections","holiday-valentine-hearts-4":"fixed-lovebirds-alternating-blinks-and-feather-sheen","holiday-valentine-hearts-5":"fixed-bouquet-independently-swaying-ribbon-tails","holiday-valentine-hearts-6":"fixed-chocolate-heart-assorted-chocolate-and-ribbon-reflections","holiday-valentine-hearts-7":"fixed-heart-lock-travelling-shackle-and-filigree-reflections","holiday-valentine-hearts-8":"fixed-envelope-wax-seal-gloss-travels-around-embossed-heart","holiday-valentine-hearts-9":"fixed-teacup-tea-surface-ripples","holiday-valentine-hearts-10":"fixed-cameo-pendant-travelling-pearl-luster","holiday-valentine-hearts-11":"fixed-violet-heart-petal-and-gilt-luster","holiday-valentine-hearts-12":"fixed-perfume-atomizer-swinging-tassel","holiday-valentine-hearts-13":"fixed-floral-wreath-gilt-bow-and-enamel-flowers-luster","holiday-valentine-spades-1":"Staggered specular highlights on separate border pearls, followed by embroidered rose-thread sheen","holiday-valentine-spades-2":"Red bow free end gently flexes while localized satin and heart-jewel reflections shift; teddy remains fixed","holiday-valentine-spades-3":"Sequential gold-lattice facets and individual quilted satin sheen passages; heart outline remains fixed","holiday-valentine-spades-4":"Independent distal pink ribbon tails flex in opposite phased motion, with soft tulip-petal reflections","holiday-valentine-spades-5":"Sequential gold filigree reflections and central pearl glint, stationary pendant","holiday-valentine-spades-6":"Separate pink and blue ribbon-end flexes and restrained porcelain/heart glaze reflections, both figurines fixed","holiday-valentine-spades-7":"Sequential lace edging and localized embroidered Cupid-applique sheen, geometry remains fixed","holiday-valentine-spades-8":"Independently sequenced crystal facets around the stationary heart pendant, then ruby central facet","holiday-valentine-spades-9":"Independent gold ribbon-tail flexes and locally shifting cream rose-petal sheen","holiday-valentine-spades-10":"Independently animated existing small red heart confetti within stationary snow globe and its rim/base reflections","holiday-valentine-spades-11":"Sequential dew-like specular points on separate stationary rose petals","holiday-valentine-spades-12":"Independent confection glaze and gilded rim reflections around stationary assortment","holiday-valentine-spades-13":"Sequential specular pulses across existing harp strings and gilded harp frame; cherub remains stationary","holiday-st-patrick-clubs-1":"alternating-clover-enamel-and-woven-celtic-gold-reflections","holiday-st-patrick-clubs-2":"individual-green-clover-facet-and-pearl-lustre-travel","holiday-st-patrick-clubs-3":"foam-head-and-dripping-foam-lobe-rise-settle-plus-gilt-handle-shine","holiday-st-patrick-clubs-4":"embossed-harp-relief-and-coin-edge-reflections","holiday-st-patrick-clubs-5":"separate-clover-leaves-and-bow-tail-sway-plus-wicker-handle-light","holiday-st-patrick-clubs-6":"independent-tartan-ribbon-tail-sway-and-clover-centre-glint","holiday-st-patrick-clubs-7":"gentle-dog-eye-blink-and-neckerchief-point-sway","holiday-st-patrick-clubs-8":"individual-clover-and-gold-buckle-reflections-plus-boot-leather-lustre","holiday-st-patrick-clubs-9":"separate-clover-enamel-and-mother-of-pearl-lustre-travel","holiday-st-patrick-clubs-10":"gold-coin-shimmer-in-cauldron-and-hand-rock-on-handle","holiday-st-patrick-clubs-11":"individual-emerald-and-diamond-reflection-cascade","holiday-st-patrick-clubs-12":"harp-finger-pluck-and-local-string-shiver-plus-gilded-frame-sheen","holiday-st-patrick-clubs-13":"local-coastal-water-swell-and-foam-travel-with-land-and-rim-fixed","holiday-st-patrick-diamonds-1":"fixed-leprechaun-local-bowtie-flex-and-buckle-shimmer","holiday-st-patrick-diamonds-2":"fixed-celtic-clover-travelling-gold-rim-reflections","holiday-st-patrick-diamonds-3":"fixed-fiddler-local-violin-bow-stroke-and-varnish-reflection","holiday-st-patrick-diamonds-4":"fixed-porcelain-heart-travelling-gilded-rim-sheen","holiday-st-patrick-diamonds-5":"fixed-celtic-brooch-silver-knotwork-reflections-green-gem-glints","holiday-st-patrick-diamonds-6":"fixed-hat-local-feather-flex-and-buckle-reflections","holiday-st-patrick-diamonds-7":"fixed-jewelled-clover-sequenced-emerald-and-crystal-glints","holiday-st-patrick-diamonds-8":"fixed-celtic-book-gold-fitting-reflections","holiday-st-patrick-diamonds-9":"fixed-tankard-engraved-brass-and-silver-reflection-cycle","holiday-st-patrick-diamonds-10":"fixed-rainbow-coloured-gem-facet-reflections","holiday-st-patrick-diamonds-11":"fixed-gold-coin-rim-and-profile-relief-reflections","holiday-st-patrick-diamonds-12":"fixed-stone-church-arch-and-masonry-light-sweep","holiday-st-patrick-diamonds-13":"fixed-wreath-independent-lower-ribbon-tail-flex","holiday-st-patrick-hearts-1":"fixed-shamrock-independent-jade-leaf-luster-and-diamond-facets","holiday-st-patrick-hearts-2":"fixed-triquetra-travelling-gold-braid-and-enamel-luster","holiday-st-patrick-hearts-3":"fixed-harp-anchored-independent-string-vibration-and-gilding","holiday-st-patrick-hearts-4":"fixed-hat-anchored-feather-flex-and-buckle-gloss","holiday-st-patrick-hearts-5":"fixed-cauldron-individual-gold-coin-glints-and-jade-glaze","holiday-st-patrick-hearts-6":"fixed-Celtic-cross-independent-knot-and-central-gem-glints","holiday-st-patrick-hearts-7":"fixed-Claddagh-crown-ruby-and-green-heart-facet-luster","holiday-st-patrick-hearts-8":"fixed-Celtic-shamrock-following-gold-braid-reflections","holiday-st-patrick-hearts-9":"fixed-cottage-independent-warming-window-and-door-panes","holiday-st-patrick-hearts-10":"fixed-Irish-shoes-alternating-lace-and-enamel-gloss","holiday-st-patrick-hearts-11":"fixed-sheep-blink-and-golden-collar-luster","holiday-st-patrick-hearts-13":"fixed-Irish-cameo-independent-hair-ornament-and-gilded-rim-reflections","holiday-st-patrick-spades-1":"Independent gilded dragon horn, wing rib, curled tail, and emerald scale reflections; distal wing membrane flexes gently","holiday-st-patrick-spades-2":"Two localized concentric tea-surface ripple passages and shifting glazed porcelain rim and saucer reflections; cup remains fixed","holiday-st-patrick-spades-3":"Irish flag free edge bends and unfurls in a localized waving cycle while flagpole and stone castle remain fixed","holiday-st-patrick-spades-4":"Distal shamrock leaf lobes sway independently above stationary hat; buckle receives an alternating metal reflection","holiday-st-patrick-spades-5":"Fine existing harp-string vibration varies by string with anchored string ends; gilded harp frame reflections follow","holiday-st-patrick-spades-6":"Sequential individual gold knot edging and pale inlaid facets reflect independently, stationary three-lobed keepsake","holiday-st-patrick-spades-7":"Individual green enamel leaves and gold branch/rim reflections progress around stationary Celtic tree pendant","holiday-st-patrick-spades-8":"Localized water-crest movement under stationary gold fish with sequential gilded scale reflections","holiday-st-patrick-spades-9":"Traveling reflections across discrete gold lattice edges and foot details of stationary inlaid egg","holiday-st-patrick-spades-10":"Distal purple thistle crown tips flex gently in a localized field; gold thistle bracts catch independent reflections","holiday-st-patrick-spades-11":"Alternating transillumination across separate green and amber panes of the stationary leaded shamrock window","holiday-st-patrick-spades-12":"Lighthouse lantern panes brighten in a local sweep while different existing ocean wave crests flex and reflect; tower stationary","holiday-st-patrick-spades-13":"Sequential gold Celtic knot intersections and heart bezel facets reflect independently; emerald heart remains fixed","holiday-easter-hearts-1":"fixed-rose-egg-sequential-gilded-scroll-and-rose-enamel-luster","holiday-easter-hearts-2":"fixed-rabbit-natural-eyelid-blink-and-blue-satin-bow-reflections","holiday-easter-hearts-3":"fixed-pansy-basket-alternating-stamen-and-petal-glaze-and-wicker-glints","holiday-easter-hearts-4":"fixed-hatching-chick-natural-eyelid-blink-and-painted-shell-reflections","holiday-easter-hearts-5":"fixed-white-lilies-individual-stamen-and-petal-porcelain-luster","holiday-easter-hearts-6":"fixed-Easter-bonnet-satin-ribbon-fold-and-straw-weave-reflections","holiday-easter-hearts-7":"fixed-church-landscape-egg-sequential-warm-window-illumination-and-gilt","holiday-easter-hearts-8":"fixed-lamb-natural-eyelid-blink-and-brass-bell-and-satin-reflections","holiday-easter-hearts-9":"fixed-bluebird-egg-local-eyelid-blink-and-gilt-floral-reflections","holiday-easter-hearts-10":"fixed-pastel-egg-basket-independent-egg-and-wicker-and-bow-reflections","holiday-easter-hearts-11":"fixed-daffodil-bunch-individual-trumpet-glaze-and-leaf-luster","holiday-easter-hearts-12":"fixed-floral-crown-chick-natural-eyelid-blink-and-burnished-flower-and-wing-reflections","holiday-easter-hearts-13":"fixed-lily-of-valley-egg-sequential-floral-porcelain-and-gold-vine-reflections","holiday-easter-diamonds-1":"fixed-porcelain-hen-local-eye-blink-and-gold-relief-reflection","holiday-easter-diamonds-2":"fixed-rabbit-medallion-local-blink-and-gilded-rim-shimmer","holiday-easter-diamonds-3":"fixed-lily-porcelain-bloom-and-satin-bow-sheen","holiday-easter-diamonds-4":"fixed-bunny-figurine-local-blink-and-basket-glints","holiday-easter-diamonds-5":"fixed-windmill-independent-authored-four-sail-rotation","holiday-easter-diamonds-6":"fixed-bell-authored-independent-clapper-swing-and-metal-reflection","holiday-easter-diamonds-7":"fixed-chick-local-eye-blink-and-gilded-shell-shimmer","holiday-easter-diamonds-8":"fixed-egg-basket-gloss-and-woven-gold-reflections","holiday-easter-diamonds-9":"fixed-bonnet-satin-lace-and-floral-relief-sheen","holiday-easter-diamonds-10":"fixed-lamb-medallion-two-eye-blink-and-gilded-rim-reflection","holiday-easter-diamonds-11":"fixed-tulip-medallion-gold-rim-and-porcelain-petal-reflections","holiday-easter-diamonds-12":"fixed-flower-basket-satin-bow-and-woven-gold-shimmer","holiday-easter-diamonds-13":"fixed-butterfly-gold-brooch-facet-reflections-and-jewel-glints","holiday-easter-spades-1":"Basket stays fixed; separately anchored satin ribbon tails flutter gently while eggs and woven handle pick up sequential reflections.","holiday-easter-spades-2":"Morning glory blossoms and distal green leaves respond individually to a light breeze with fixed stems and coordinated petal reflections.","holiday-easter-spades-3":"Fixed bell shell; independent gold clapper swings beneath the bell opening, distal pink ribbon tails flutter, gilded rim catches reflections.","holiday-easter-spades-4":"Lamb eyelids close and reopen independently with a gentle ear twitch; flower garland catches local reflections, body fixed.","holiday-easter-spades-5":"Localized moving glints track individual gilded relief edges and the white lily petal relief on a stationary blue egg.","holiday-easter-spades-6":"Both separate stationary keepsakes stay in place as individual gold edges, pearl-like blossom facets, and raised bow surfaces catch traveling light.","holiday-easter-spades-7":"Stationary gilded egg; reflections run over its rim and the raised illustrated chicks without distorting the painted figures.","holiday-easter-spades-8":"Sequential glints trace the stationary gilded egg border and independently illuminate the violet crocus relief.","holiday-easter-spades-9":"Perched chick blinks and flexes a few breast and wing feathers; blossom branch tips gently move while perch remains fixed.","holiday-easter-spades-10":"Lily-of-the-valley bells nod individually and satin ribbon ends flutter from their fixed center; basket and handle stay still.","holiday-easter-spades-11":"Rabbit eye blinks independently and the distal ear tip makes a small twitch while the decorated ceramic body stays fixed.","holiday-easter-spades-12":"Stationary ornamental egg; individual gilded edges and violet pansy relief facets glisten in sequence.","holiday-easter-spades-13":"Separate tulip blossoms sway from anchored stems, with independently moving distal ribbon ends and shifting petal glints.","holiday-easter-clubs-1":"crocus-petal-enamel-lustre-and-gilded-edging-reflection-on-separate-blooms","holiday-easter-clubs-2":"bonnet-blue-satin-ribbon-lustre-and-lace-pearls-reflections","holiday-easter-clubs-3":"pink-egg-glaze-and-white-lily-relief-gold-filigree-reflections","holiday-easter-clubs-4":"porcelain-rabbit-natural-eye-blink-and-rose-glaze-lustre","holiday-easter-clubs-5":"individual-cross-gem-facets-and-gold-enamel-edge-reflections","holiday-easter-clubs-6":"separate-tulip-petal-lustre-pink-satin-bow-and-woven-gold-basket-reflections","holiday-easter-clubs-7":"bluebird-eye-blink-and-feather-lustre-inside-fixed-golden-cage","holiday-easter-clubs-8":"independent-bell-clapper-side-to-side-swing-and-lily-relief-lustre","holiday-easter-clubs-9":"violet-enamel-egg-glaze-yellow-daffodil-relief-and-gilt-edge-reflections","holiday-easter-clubs-10":"basket-rabbit-eye-blink-separate-egg-glazes-satin-and-floral-lustre","holiday-easter-clubs-11":"individual-jeweled-butterfly-brooch-facet-reflections-along-gold-wing-veins","holiday-easter-clubs-12":"blue-enamel-egg-glaze-daffodil-relief-and-gilt-edging-reflections","holiday-easter-clubs-13":"separate-violet-petal-lustre-flower-centre-reflection-and-satin-bow-lustre","holiday-memorial-hearts-1":"fixed-memorial-poppy-independent-red-enamel-petal-and-gold-rim-luster","holiday-memorial-hearts-2":"fixed-floral-wreath-individual-petal-centers-and-three-color-satin-folds","holiday-memorial-hearts-3":"fixed-patriotic-candle-independent-wick-flame-and-wax-rim-reflection","holiday-memorial-hearts-4":"fixed-dog-tag-relief-separate-silver-surface-and-chain-glints","holiday-memorial-hearts-5":"fixed-patriotic-star-independent-enamel-facet-and-gold-laurel-luster","holiday-memorial-hearts-6":"fixed-laurel-wreath-individual-leaf-and-satin-ribbon-fold-reflections","holiday-memorial-hearts-7":"fixed-eagle-medallion-natural-eyelid-blink-and-gilded-rim","holiday-memorial-hearts-8":"fixed-memorial-garden-medallion-small-flag-fabric-folds-and-gilt","holiday-memorial-hearts-9":"fixed-three-candles-independent-anchored-flames-and-wax-rim-light","holiday-memorial-hearts-10":"fixed-three-poppies-independent-enamel-petals-and-satin-ribbon-reflections","holiday-memorial-hearts-11":"fixed-flag-raising-sculpture-local-fabric-free-end-flex-and-bronze-reflections","holiday-memorial-hearts-12":"fixed-gold-star-laurel-and-blue-center-star-facet-luster","holiday-memorial-hearts-13":"fixed-bronze-memorial-angel-feather-and-robe-relief-and-floral-glints","holiday-memorial-clubs-1":"fixed-heart-moving-gold-enamel-stars-and-stripes-reflections","holiday-memorial-clubs-3":"porcelain-peace-dove-local-eye-blink-wing-feather-and-olive-leaf-lustre","holiday-memorial-clubs-4":"individual-poppy-daisy-petal-and-satin-bow-relief-reflections","holiday-memorial-clubs-5":"fixed-soldier-medallion-helmet-and-uniform-metal-reflections","holiday-memorial-clubs-6":"fixed-marble-memorial-and-miniature-flag-satin-and-poppy-lustre","holiday-memorial-clubs-7":"independent-moving-speculars-on-three-fixed-flag-reliefs-and-poppies","holiday-memorial-clubs-8":"fixed-gold-star-separate-facet-and-laurel-leaf-reflections","holiday-memorial-clubs-9":"fixed-folded-flag-moving-enamel-reflection-gilded-eagle-and-frame-lustre","holiday-memorial-clubs-10":"separate-lily-petal-stamen-leaf-and-bow-relief-reflections","holiday-memorial-clubs-11":"independently-swinging-bell-clapper-fixed-golden-shell-and-ribbon-lustre","holiday-memorial-clubs-12":"fixed-sailor-cap-anchor-and-laurel-metal-enamel-reflections","holiday-memorial-clubs-13":"poppy-petal-and-blue-flower-lustre-satin-bow-and-silver-vase-reflections","holiday-memorial-diamonds-1":"fixed-marble-cross-and-poppy-ceramic-traveling-material-light","holiday-memorial-diamonds-2":"fixed-star-medal-independent-gold-facet-and-striped-satin-reflection","holiday-memorial-diamonds-3":"fixed-patriotic-eagle-enamel-separate-feather-ridge-reflections","holiday-memorial-diamonds-4":"fixed-memorial-urn-traveling-sunset-cloudlight-and-glass-reflection","holiday-memorial-diamonds-5":"fixed-floral-heart-independent-enamel-petal-and-leaf-reflections","holiday-memorial-diamonds-6":"fixed-helmet-local-rim-and-net-relief-plus-poppy-luster","holiday-memorial-diamonds-7":"fixed-gold-eagle-medal-distinct-feather-ridge-and-satin-reflections","holiday-memorial-diamonds-8":"fixed-floral-wreath-individual-bow-tail-motion-and-enamel-luster","holiday-memorial-diamonds-9":"fixed-brass-bugle-independent-ribbon-tassel-sway-and-gold-reflection","holiday-memorial-diamonds-10":"fixed-red-star-medal-independent-silver-engraving-and-enamel-facet-reflections","holiday-memorial-diamonds-11":"fixed-memorial-lantern-independent-window-sunset-illumination-and-metal-reflection","holiday-memorial-diamonds-12":"fixed-stone-memorial-independent-free-flag-end-sway-and-gold-laurel-luster","holiday-memorial-diamonds-13":"fixed-poppy-enamel-distinct-petal-relief-reflections","holiday-memorial-spades-1":"Fixed enamel laurel wreath with separate metallic star facets catching a passing light, then sequential shimmering along the individual gilded leaf edges.","holiday-memorial-spades-2":"Fixed eagle shield: gold-plated feather facets, stars and rim catch a traveling reflection; red and white enamel stays anchored.","holiday-memorial-spades-3":"Separate red, white and blue flower heads and free petal tips gently nod at their attached stems; fixed metal vase catches a local glint.","holiday-memorial-spades-4":"Independent exposed rose petal edges and gold-tipped leaves gently flex from a stationary center; enamel relief catches shifting directional luster.","holiday-memorial-spades-5":"Bronze relief stays fixed as individual uniform folds, helmets and engraved plaque perimeter catch slowly passing directional light.","holiday-memorial-spades-6":"Fixed oval keepsake with individual raised dove feather ridges and flag enamel folds catching sequential moving light; no whole badge movement.","holiday-memorial-spades-7":"Separately anchored red poppy petals nod subtly around the fixed wreath; highlights travel over curved exposed petal faces.","holiday-memorial-spades-8":"Stationary silhouette and laurel frame; a traveling reflection crosses the painted flag ridges and individual gilded leaf edges.","holiday-memorial-spades-9":"Stationary gilded eagle-and-laurel shield; individual raised feathers and metal rim catch moving light while enamel stars and stripes stay fixed.","holiday-memorial-spades-10":"Suspended drum tassel free end gently sways independently from a fixed cord attachment, while gilded rim and polished drum fittings pick up localized light.","holiday-memorial-spades-11":"Bronze group sculpture fixed; moving reflections reveal separately raised folds, helmet rims, and individual laurel facets.","holiday-memorial-spades-12":"Fixed historic memorial ornament; independently moving red poppy petal tips and adjacent free leaves, with restrained localized metal reflections.","holiday-memorial-spades-13":"Memorial flame flickers independently: separate upper tongues sway and grow from the stationary burner, with warm reflected light on the metal rim and laurel.","holiday-independence-hearts-1":"fixed-rosettes-free-bunting-fold-and-hem-motion","holiday-independence-hearts-2":"stationary-pinwheel-shaft-independent-rigid-rotor-revolution","holiday-independence-hearts-3":"fixed-liberty-bell-yoke-free-clapper-pivot","holiday-independence-hearts-4":"anchored-sparkler-outward-radiant-spark-light","holiday-independence-hearts-5":"fixed-enamel-star-facet-specific-travelling-reflections","holiday-independence-hearts-6":"stationary-drum-independent-stick-tip-tap-and-drumhead-reflection","holiday-independence-hearts-7":"fixed-rosette-independent-free-ribbon-tips","holiday-independence-hearts-8":"fixed-lantern-pane-specific-flame-flicker","holiday-independence-hearts-9":"fixed-star-frame-independent-firework-radial-bursts","holiday-independence-hearts-10":"fixed-patriotic-hat-pleat-and-rim-reflections","holiday-independence-hearts-11":"fixed-eagle-shield-relief-feather-and-gold-leaf-luster","holiday-independence-hearts-12":"fixed-rocket-ornament-fuse-spark-radial-flicker","holiday-independence-hearts-13":"fixed-floral-wreath-free-ribbon-tails-and-petal-reflections","holiday-independence-clubs-1":"free stripes flutter on fixed gilded pole; localized satin and metal reflections","holiday-independence-clubs-2":"independent traveling highlights across original colored star facets and gold mount","holiday-independence-clubs-3":"free star-spangled ribbon tails sway below fixed striped bow, satin highlights","holiday-independence-clubs-4":"individual patriotic flower petal, leaf and tied ribbon surface reflections","holiday-independence-clubs-5":"independent red tassel swings on fixed brass bugle and blue pennant with gilded reflections","holiday-independence-clubs-6":"fixed Liberty portrait and star, moving local crown, star and laurel relief reflections","holiday-independence-clubs-7":"independently fluttering flag fly ends on fixed crossed staffs; bow and finial reflections","holiday-independence-clubs-8":"fixed porcelain pitcher, moving glaze and gold-rim highlights preserve painted architecture","holiday-independence-clubs-9":"fixed keepsake cannon and wheels, traveling reflections along blue star enamel, metal barrel and gold spokes","holiday-independence-clubs-10":"independent colored and gilded star reflections on the fixed wreath plus satin ribbon highlights","holiday-independence-clubs-11":"candle flicker visible through fixed red lantern glass, with metal gilding and blue enamel reflections","holiday-independence-clubs-12":"independent red, white and blue blossom highlights plus gold star edging","holiday-independence-clubs-13":"topiary flower and leaf highlights, satin bow and gilded pot reflections","holiday-independence-diamonds-1":"fixed-gold-bow-independent-free-ribbon-tail-flex-and-painted-enamel-luster","holiday-independence-diamonds-2":"fixed-tricorn-local-attached-plume-flex-and-trim-reflection","holiday-independence-diamonds-3":"fixed-ornament-three-synchronous-independent-painted-firework-bursts-and-water-reflections","holiday-independence-diamonds-4":"fixed-pole-anchored-cloth-trailing-wave-and-brass-luster","holiday-independence-diamonds-5":"fixed-popcorn-tub-local-grain-and-star-foil-reflections","holiday-independence-diamonds-6":"fixed-bell-local-hanging-clapper-sway-and-metal-rim-reflections","holiday-independence-diamonds-7":"fixed-vintage-truck-independent-flag-flutter-and-painted-relief-reflections","holiday-independence-diamonds-8":"fixed-patriotic-star-ornament-multifacet-foil-and-enamel-reflections","holiday-independence-diamonds-9":"fixed-soldier-hat-attached-plume-flex-and-gold-relief-reflections","holiday-independence-diamonds-10":"fixed-rosette-independent-petal-relief-and-star-facet-reflections","holiday-independence-diamonds-11":"fixed-awareness-ribbon-anchored-crossing-free-end-flex-and-satin-reflections","holiday-independence-diamonds-12":"fixed-balloon-and-lantern-ornament-separate-painted-window-firework-and-warm-light-flicker","holiday-independence-diamonds-13":"fixed-rocking-horse-local-tail-flex-and-painted-relief-reflections","holiday-independence-spades-1":"Fixed glazed teapot: directional gold-lid, handle, spout and foot reflections travel separately over their curved surfaces; enamel stars and stripes stay anchored.","holiday-independence-spades-2":"Heart pendant gently swings as a rigid unit from its gold link below the stationary enamel ice cream ornament; existing gilded surfaces catch localized light.","holiday-independence-spades-3":"Fixed patriotic drum, with moving reflections on rim, cord ties, raised eagle feathers and lacquered shell; the drum and its emblem remain stationary.","holiday-independence-spades-4":"Independent sailcloth free edges flex gently from their fixed mast and rigging, with local sheen along the boat trim and sail folds.","holiday-independence-spades-5":"Pinwheel blades rotate together around their fixed hub above the stationary jar; separately timed star lights twinkle inside the glass.","holiday-independence-spades-6":"The two independently anchored ribbon tails flex gently from the stationary central bell medallion, with local ribbon fold and metal reflections.","holiday-independence-spades-7":"Star jewel pendant swings independently from the fixed upper rosette and gold link; individual original gemstones and pearls catch localized reflections.","holiday-independence-spades-8":"Existing gold fountain-like relief brightens from base to tips in staggered pulses while the lantern windows flicker independently around the stationary dark silhouette.","holiday-independence-spades-9":"The connected lower decorative rocket ornament gently swings from the fixed flowerpot; exposed upper flower petals nod, with local relief reflections.","holiday-independence-spades-10":"A soft traveling daylight reflection crosses the sky and cloud relief behind the fixed building; the gilded frame catches individual moving highlights.","holiday-independence-spades-11":"The eagle blinks independently with textured eyelids and fixed beak; individual original feather, star and enamel facets catch local reflections.","holiday-independence-spades-12":"Fixed star-shaped fireworks ornament: individual existing firework ray clusters brighten and fade in staggered phases inside the unchanged star frame.","holiday-independence-spades-13":"Independent flag free edge and flower petal tips sway gently from the stationary basket and fixed flagpole; existing woven highlights travel locally.","holiday-labor-hearts-1":"Hammer face taps above fixed anvil; forged metal and handle highlights","holiday-labor-hearts-2":"Pressure gauge needle sweeps about dial pivot","holiday-labor-hearts-3":"Polished crossed wrench jaws and threaded adjuster catch light","holiday-labor-hearts-4":"Hardhat shell ribs and visor catch a passing reflection","holiday-labor-hearts-5":"Nurse cap enamel cross and fixed metallic trim reflect light","holiday-labor-hearts-6":"Hand plane blade, brass fastener and sole reflect light","holiday-labor-hearts-7":"Loose spool thread flexes; needle stays fixed","holiday-labor-hearts-8":"Gear rotates about original central hub","holiday-labor-hearts-9":"Lantern chamber flickers with warm illumination","holiday-labor-hearts-10":"Boot eyelets, laces and leather toes catch polished reflections","holiday-labor-hearts-11":"Cotton leaf tips flex and tufts softly brighten","holiday-labor-hearts-12":"Sewing needle strokes under fixed head; flywheel rim reflects light","holiday-labor-hearts-13":"Survey scope adjusts elevation on fixed tripod","holiday-labor-clubs-1":"Traveling localized glints along fixed triangular ruler, metal graduation marks and relief.","holiday-labor-clubs-2":"Localized warm leather and welt reflections on fixed shoe.","holiday-labor-clubs-3":"Independent outer leather digit flex opens two dark interstices; fixed central fingers and starred cuffs.","holiday-labor-clubs-4":"Independent free-end apron tie sways with stationary bodice and pocket stitch reflections.","holiday-labor-clubs-5":"Independent fine bristle tip flex with stationary palette, paint and ferrule glints.","holiday-labor-clubs-6":"Traveling gilded page and spine highlights on stationary book stack.","holiday-labor-clubs-7":"Continuous mechanical gear rotation around its center with traveling brass relief glints.","holiday-labor-clubs-8":"Independent striped ribbon-tail sway on stationary rosette with star and pleat glints.","holiday-labor-clubs-9":"Warm light pulses confined to original miner helmet lamp; fixed helmet shell with metal glints.","holiday-labor-clubs-10":"Two local smoke plumes undulate and rise gently, chimney and factory fixed; window reflections.","holiday-labor-clubs-11":"Crane hoist independently raises and lowers hook, extending and retracting connected cable; chassis and boom fixed.","holiday-labor-clubs-12":"Ship helm rotates continuously around hub; brass rim and spoke glints.","holiday-labor-clubs-13":"Four-blade propeller continuously rotates on center shaft with localized blade glints.","holiday-labor-diamonds-1":"fixed-railroad-track-travelling-polished-steel-reflection","holiday-labor-diamonds-2":"fixed-locomotive-attached-steam-plume-sway-and-running-gear-luster","holiday-labor-diamonds-3":"fixed-welders-helmet-local-blue-visor-light-pulse-and-brass-trim-reflection","holiday-labor-diamonds-4":"fixed-gear-assembly-local-gold-spoke-hub-rotation-and-enamel-luster","holiday-labor-diamonds-5":"fixed-handshake-medallion-sleeve-enamel-and-shield-foil-reflection","holiday-labor-diamonds-6":"fixed-wheat-bundle-anchored-stem-tip-and-ribbon-end-sway","holiday-labor-diamonds-7":"fixed-crossed-tool-medallion-polished-metal-reflection","holiday-labor-diamonds-8":"fixed-bridge-travelling-steel-truss-highlight","holiday-labor-diamonds-9":"fixed-firefighter-helmet-shell-enamel-and-metal-badge-reflection","holiday-labor-diamonds-10":"fixed-star-badge-star-facet-and-wreath-glint","holiday-labor-diamonds-11":"fixed-chefs-hat-anchored-free-crown-cloth-flex-and-band-luster","holiday-labor-diamonds-12":"fixed-axle-steering-wheel-axis-turn-and-rim-reflection","holiday-labor-diamonds-13":"fixed-truck-localized-headlamp-illumination-and-chrome-grille-luster","holiday-labor-spades-1":"Stationary steel I-beam with staggered existing silver flange and individual rivet speculars; red end and blue core remain fixed.","holiday-labor-spades-2":"Drafting lamp glows over the fixed blueprint; local illumination moves across original inked plan and wooden easel trim.","holiday-labor-spades-3":"Localized specular reflections move down the six original pencil bodies at staggered phases; fitted case and pencil outlines remain stationary.","holiday-labor-spades-4":"Sweeping reflections on the hardhat shell, metal band stars and rolled plan paper; original object geometry remains fixed.","holiday-labor-spades-5":"Moving speculars travel along the rigid trowel handle and blade; staggered brick edge reflections remain fixed to existing masonry.","holiday-labor-spades-6":"Sequential rows of original typewriter keys depress subtly and recover; stationary machine frame and carriage retain their original artwork.","holiday-labor-spades-7":"The exposed metallic clapper swings beneath the fixed bell lip; independent brass reflection drifts across the bell shell and support.","holiday-labor-spades-8":"A small stream of sand grains descends through the original hourglass throat to the lower pile; wood and glass retain original fixed geometry.","holiday-labor-spades-9":"Lantern interior flame illumination gently fluctuates behind fixed dark bars; gold frame facets catch independent reflections.","holiday-labor-spades-10":"Consecutive original gear-tooth metal highlights travel around the stationary cog, with separate wrench and fist highlights; geometry does not deform.","holiday-labor-spades-11":"Worker blinks independently with original face texture and subtle fixed bandana and collar highlights; facial profile remains stationary.","holiday-labor-spades-12":"Cloth free edge gently billows from the anchored flagpole; folds and embroidered flag surface remain attached to original fabric.","holiday-labor-spades-13":"Original radial gold, red and blue rays brighten in outward traveling staggered phases inside their unchanged starburst outlines.","holiday-halloween-hearts-1":"Jack-o-lantern candle flicker and leaf tip flutter","holiday-halloween-hearts-2":"Cat blinks and tail swishes","holiday-halloween-hearts-3":"Ghost sleeve and embroidered hem flutter, plus blink","holiday-halloween-hearts-4":"Witch hat tip flex and ornamental glints","holiday-halloween-hearts-5":"Candy corn lacquer highlights roll down color bands","holiday-halloween-hearts-6":"Potion liquid ripples with localized green bubble highlights","holiday-halloween-hearts-7":"Haunted house window and pumpkin lights flicker independently","holiday-halloween-hearts-8":"Rose petals and polished skull catch moving highlights","holiday-halloween-hearts-9":"Cauldron bubbles, drip and flame flicker","holiday-halloween-hearts-10":"Owl blinks and moon stars twinkle","holiday-halloween-hearts-11":"Crow blinks and leaf tips move with feather and berry highlights","holiday-halloween-hearts-12":"Pumpkin carriage lanterns and central flame flicker","holiday-halloween-hearts-13":"Gilded bat and jewel reflections sweep across coffin","holiday-halloween-clubs-1":"Witch hat curl and loose hair move subtly; profile eye compresses and warm buckle and purple velvet highlights travel.","holiday-halloween-clubs-2":"Pendant star swings on the fixed crescent hook, moon eye compresses and metallic stars catch glints.","holiday-halloween-clubs-3":"Reclining black cat tail flexes and eyes compress; pumpkin illumination flickers and purple hat highlights travel.","holiday-halloween-clubs-4":"Ghost arm and hem fold tips sway, eyes compress, and carried pumpkin glows locally.","holiday-halloween-clubs-5":"Ruby ornament pulses with a traveling cabochon reflection and discrete glints traverse its fixed web filaments.","holiday-halloween-clubs-6":"Lantern flame tongue oscillates locally and warm illumination flickers at different phases across the fixed glass panels and housing.","holiday-halloween-clubs-7":"Violet potion illumination drifts across the fixed flask and a soft metallic rim glint travels.","holiday-halloween-clubs-8":"Skeleton cat tail curls laterally at its free tip, eyes compress and bow and gold relief catch highlights.","holiday-halloween-clubs-9":"Three fixed carved pumpkin faces light from inside independently in phased amber pulses.","holiday-halloween-clubs-10":"Cupcake spider leg tips flex subtly while orange glaze and purple wrapper reflect traveling highlights.","holiday-halloween-clubs-11":"Castle window illumination pulses, moon and curved globe catch localized highlights and filigree glints travel.","holiday-halloween-clubs-12":"Ghost dog ear and cloth hem move gently, eyes compress and pumpkin and collar gem catch light.","holiday-halloween-clubs-13":"Bat-cat wing tips flex with wings anchored to the body, eyes compress and gold and violet highlights travel.","holiday-halloween-diamonds-1":"fixed-spellbook-anchored-bookmark-flutter-and-golden-celestial-foil-glint","holiday-halloween-diamonds-2":"fixed-pumpkin-lantern-flicker-with-local-warm-pane-illumination","holiday-halloween-diamonds-3":"fixed-floral-owl-glazed-petal-and-eye-jewel-reflections","holiday-halloween-diamonds-4":"fixed-gravestone-anchored-skeleton-finger-flex-and-rose-gilding-reflection","holiday-halloween-diamonds-5":"fixed-carved-skull-pumpkin-intermittent-warm-inner-light","holiday-halloween-diamonds-6":"fixed-witch-hat-local-spider-leg-flex-and-web-thread-glint","holiday-halloween-diamonds-7":"fixed-castle-stained-glass-luminous-window-pulse-and-bat-wing-flex","holiday-halloween-diamonds-8":"fixed-amethyst-crystal-faceted-light-reflection","holiday-halloween-diamonds-9":"fixed-moon-disc-anchored-bat-wing-flex-and-eye-glisten","holiday-halloween-diamonds-10":"fixed-potion-bottle-local-eye-tracking-and-glass-luster","holiday-halloween-diamonds-11":"fixed-scarecrow-anchored-straw-fringe-sway-and-lantern-flicker","holiday-halloween-diamonds-12":"fixed-cat-portrait-local-blink-and-gem-reflection","holiday-halloween-diamonds-13":"fixed-candied-apple-glaze-flowing-reflections-and-carved-mouth-light","holiday-halloween-spades-1":"Reader ghost blinks and hat/drape tips softly flex while warm book glints travel across existing gold decoration.","holiday-halloween-spades-2":"The carved pumpkin flickers from within the stationary armillary and warm light traverses the fixed brass rings.","holiday-halloween-spades-3":"Pumpkin lantern flickers within the stationary glass globe; existing autumn foliage gently shimmers and moves.","holiday-halloween-spades-4":"Floating ghost blinks; free cloth and maple leaves gently sway with the face, crown and clasp secure.","holiday-halloween-spades-5":"Haunted castle windows brighten in alternation and moonlit sky and amethyst details shimmer inside the fixed metal locket.","holiday-halloween-spades-6":"Two enclosed spectral figures ebb and curl independently within the fixed glass bottle, with reflected aqua light.","holiday-halloween-spades-7":"Candle flame leans and dances over a fixed wick; existing skull and wax glow in response.","holiday-halloween-spades-8":"Rabbit blinks while wing extremities flex from their secure attachment; original ribbon and star embroidery catch reflection.","holiday-halloween-spades-9":"Hot-air pumpkin lantern flickers through the existing cutouts and the woven basket catches a gently shifting reflection while original suspension and outlines remain fixed.","holiday-halloween-spades-10":"Castle window illumination alternates beneath the moon; the small decorative bat wings flex and metal trim twinkles.","holiday-halloween-spades-11":"Tea surface ripples within the fixed cup rim while original golden bat and saucer receive moving reflected light.","holiday-halloween-spades-12":"Ghost kitten blinks while bow tails and free cloth lower edge gently sway.","holiday-halloween-spades-13":"Tiny foliage movements, passing glimmers on mushroom caps and light drifting over the fixed terrarium glass.","holiday-thanksgiving-clubs-1":"Polished black hat enamel vertical specular/reflection, brass buckle and gold brim","holiday-thanksgiving-clubs-2":"Glossy roast ornament light catches the breast and drumstick glaze, gold serving plate rim","holiday-thanksgiving-clubs-3":"Independent curved glints on cranberries and glossy ribbon (ceramic wreath stays anchored)","holiday-thanksgiving-clubs-4":"Moving local reflections along precious-metal acorn crown filigree and copper enamel body","holiday-thanksgiving-clubs-5":"Individual scalloped feather enamel and gold trim catches reflected light; glazed turkey ornament is rigid","holiday-thanksgiving-clubs-6":"Curved reflections across porcelain cornucopia, red fruit and purple grapes","holiday-thanksgiving-clubs-7":"Reflections sweep metallic teapot lid band, handle and foot","holiday-thanksgiving-clubs-8":"Local specular light along orange glazed pumpkin ribs and sculpted gold ornament highlights","holiday-thanksgiving-clubs-9":"Specular catches trace gold maple veins, on enamel leaf attached to stationary hook","holiday-thanksgiving-clubs-10":"Individual glazed pastry lattice reflections and gold pie dish rim","holiday-thanksgiving-clubs-11":"Narrow traveling sheen follows each carrot's curved glaze and gold bow","holiday-thanksgiving-clubs-12":"Independent glass eye catchlights and painted ceramic wing/body glaze, no fabricated living blink","holiday-thanksgiving-clubs-13":"Pumpkin and grape glaze and wicker metallic rim catch the shifting light","holiday-thanksgiving-diamonds-1":"turkey-glaze-reflection","holiday-thanksgiving-diamonds-2":"cranberry-handle-glisten","holiday-thanksgiving-diamonds-3":"corn-husk-flex","holiday-thanksgiving-diamonds-4":"pie-plate-glint","holiday-thanksgiving-diamonds-5":"ceramic-turkey-glisten","holiday-thanksgiving-diamonds-6":"wheelbarrow-rail-glisten","holiday-thanksgiving-diamonds-7":"tureen-rim-reflection","holiday-thanksgiving-diamonds-8":"cranberry-bow-glisten","holiday-thanksgiving-diamonds-9":"silver-turkey-glint","holiday-thanksgiving-diamonds-10":"sunflower-gourd-glaze","holiday-thanksgiving-diamonds-11":"autumn-stream-shimmer","holiday-thanksgiving-diamonds-12":"apple-leaf-flex","holiday-thanksgiving-diamonds-13":"pecan-pie-glisten","holiday-thanksgiving-hearts-1":"gilded cornucopia rim; glazed grapes and orange pumpkin ribs — moving surface reflection/glint","holiday-thanksgiving-hearts-2":"enameled turkey fan scallops; sculpted metallic wing feathers — moving surface reflection/glint","holiday-thanksgiving-hearts-3":"gilded pumpkin clasp and horizontal seam; amber pumpkin glaze — moving surface reflection/glint","holiday-thanksgiving-hearts-4":"gold filigree leaf veins; orange enamel panel — moving surface reflection/glint","holiday-thanksgiving-hearts-5":"glazed ceramic pastry lattice; berry filling and glaze — moving surface reflection/glint","holiday-thanksgiving-hearts-6":"warm gold harvest-corn kernels; gilded bow folds and multicolor kernels — moving surface reflection/glint","holiday-thanksgiving-hearts-7":"cranberry lacquer round wreath; glazed berries on inner arc — moving surface reflection/glint","holiday-thanksgiving-hearts-8":"acorn cap embossed gilded filigree; glazed acorn porcelain enamel — moving surface reflection/glint","holiday-thanksgiving-hearts-9":"woven gilt handle; apple and cluster glazed fruit — moving surface reflection/glint","holiday-thanksgiving-hearts-10":"gilt porcelain pumpkin rib highlights; convex white glaze contour over autumn leaf enamel — moving surface reflection/glint","holiday-thanksgiving-hearts-11":"turkey lidded china gold seam; porcelain glazed autumn blooms — moving surface reflection/glint","holiday-thanksgiving-hearts-12":"pie-decor gilt crust rim; orange pumpkin pie glaze — moving surface reflection/glint","holiday-thanksgiving-hearts-13":"sunflower gold enamel petal highlights; raised seed ring gilder detail — moving surface reflection/glint","holiday-thanksgiving-spades-1":"gourd-ridge-reflection","holiday-thanksgiving-spades-2":"turkey-blink-tail-reflection","holiday-thanksgiving-spades-3":"pumpkin-filigree-glint","holiday-thanksgiving-spades-4":"cranberry-pie-reflection","holiday-thanksgiving-spades-5":"cottage-window-light","holiday-thanksgiving-spades-6":"watering-can-reflection","holiday-thanksgiving-spades-7":"jar-gilt-trim-glint","holiday-thanksgiving-spades-8":"hatted-turkey-blink","holiday-thanksgiving-spades-9":"harvest-basket-reflection","holiday-thanksgiving-spades-10":"pie-glaze-plate-glint","holiday-thanksgiving-spades-11":"turkey-jar-blink","holiday-thanksgiving-spades-12":"pumpkin-basket-glint","holiday-thanksgiving-spades-13":"cornucopia-horn-reflection"});
function mount(img,kind,index,back=false){
 // Violet Orchid is deliberately static in every context.
 if(kind==='orchid'){img.style.animation='none';return;}
 const rig=rigs[kind]?.[index];if(!rig||!img.parentNode)return;
 if(!back&&kind==='ornament'){
  const source=img.getAttribute('src')||img.src;
  // Full original holiday suit/rank fragment is the identity; never substitute a face from another set.
  const holiday=source.match(/(?:^|\/)deck-art\/holidays\/([a-z-]+)\/(hearts|diamonds|clubs|spades)\.svg(?:\?[^#]*)?#r(1[0-3]|[1-9])$/);
  if(holiday&&Number(holiday[3])===index+1){
   const key='holiday-'+holiday[1]+'-'+holiday[2]+'-'+holiday[3],action=holidayNativeActions[key];
   if(action&&mountNative(img,key,action,{still:source})){img.dataset.livingSet=kind;img.dataset.livingRank=String(index+1);return;}
  }
  const match=source.match(/deck-art\/christmas\/(hearts|spades|clubs|diamonds)\/(\d+)\.webp/);
  if(match&&mountNative(img,'ornament-'+match[1]+'-'+match[2],(match[1]==='clubs'&&['3','4','6','9'].includes(match[2])||match[1]==='hearts'&&['1','2','3','9','13'].includes(match[2])||match[1]==='spades'&&['7','11'].includes(match[2])||match[1]==='diamonds'&&['1','4','11'].includes(match[2]))?'fixed-hook-faceted-glints':match[1]==='spades'&&match[2]==='13'?'fixed-hook-independent-pendants':match[1]==='diamonds'&&match[2]==='2'?'fixed-hook-bow-ribbon-ends':match[1]==='diamonds'&&match[2]==='12'?'fixed-hook-independent-tassel':match[1]==='spades'&&['1','6','8','12'].includes(match[2])?'fixed-hook-faceted-glints':match[1]==='hearts'&&match[2]==='5'?'fixed-hook-cardinal-metal-feather-reflections':match[1]==='spades'&&match[2]==='10'?'fixed-hook-balloon-porcelain-and-metal-reflections':match[1]==='hearts'&&match[2]==='4'?'fixed-hook-pomegranate-seed-glints':match[1]==='hearts'&&match[2]==='6'?'fixed-hook-bow-ribbon-ends':match[1]==='hearts'&&match[2]==='11'?'fixed-hook-loose-ribbon-end':match[1]==='diamonds'&&match[2]==='8'?'fixed-hook-candle-flame':match[1]==='hearts'&&match[2]==='8'?'fixed-hook-lantern-flame':match[1]==='hearts'&&match[2]==='12'?'fixed-hook-independent-tassel':match[1]==='hearts'&&match[2]==='7'?'fixed-hook-faceted-glints':match[1]==='hearts'&&match[2]==='10'?'fixed-hook-inset-snowfall':match[1]==='clubs'&&['1','2','7','11','13'].includes(match[2])?'fixed-hook-faceted-glints':match[1]==='diamonds'&&['3','10'].includes(match[2])?'fixed-hook-faceted-glints':match[1]==='diamonds'&&match[2]==='6'?'fixed-hook-enamel-wave-reflection':match[1]==='diamonds'&&match[2]==='13'?'fixed-hook-comet-trail-glints':match[1]==='clubs'&&['5','8','10'].includes(match[2])?'fixed-hook-faceted-glints':match[1]==='clubs'&&match[2]==='12'?'fixed-hook-lantern-flame':match[1]==='diamonds'&&match[2]==='5'?'fixed-hook-nutcracker-jaw':match[1]==='diamonds'&&match[2]==='9'?'fixed-hook-window-firelight':match[1]==='spades'&&match[2]==='2'?'fixed-hook-clock-seconds-hand':match[1]==='spades'&&match[2]==='9'?'fixed-hook-bell-clapper':match[1]==='spades'&&match[2]==='5'?'fixed-hook-star-twinkle':(match[1]==='spades'&&['3','4'].includes(match[2])||match[1]==='diamonds'&&match[2]==='7')?'fixed-hook-faceted-glints':'fixed-hook-gravity-pendulum')){img.dataset.livingSet=kind;img.dataset.livingRank=String(index+1);return;}
 }
 if(back&&flyingBackName(kind+'-'+(index+1))&&mountFlyingBack(img,kind+'-'+(index+1)))return;
 const native=back?(nativeInfo[kind+'-'+(index+1)]?[kind+'-'+(index+1),kind==='toast-back'&&(index===4||index===12)?'paired-source-pupil-gaze':'authored back scene']:null):rankSequence(kind,index,img);if(native&&kind==='koi'&&koiActorName(native[0])&&mountKoiActor(img,native[0]))return;if(native){img.dataset.livingSet=kind;if(back)img.dataset.backScene=String(index+1);else img.dataset.livingRank=String(index+1);if(mountNative(img,...native,back?{back:true}:{}))return;}
 const source=img.getAttribute('src')||img.src;if(!source)return;
 const entry=getAsset(source,back);
 const install=()=>{
  if(!img.isConnected||!entry.ready)return;
  const canvas=document.createElement('canvas');canvas.width=size;canvas.height=back?Math.round(size*1.4):size;canvas.className=img.className+' fg-living-set';
  canvas.dataset.motion='articulated';canvas.dataset.livingSet=kind;canvas.dataset.livingRank=String(index+1);
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label',img.alt||kind+' '+ranks[index]);
  if(img.getAttribute('style'))canvas.setAttribute('style',img.getAttribute('style'));
  canvas.style.animation='none';canvas.style.objectFit=back?'cover':'contain';
  const ctx=canvas.getContext('2d');if(!ctx)return;
  if(back)ctx.drawImage(entry.square,0,0,canvas.width,canvas.height);else ctx.drawImage(entry.square,14,14,size-28,size-28);
  img.replaceWith(canvas);
  active.set(canvas,{ctx,entry,rig,back,kind,index,atlas:back?null:getActionAtlas(kind,index),phase:index*1.73,start:performance.now(),visible:false,still:false});
  observeVisibility(canvas,visible=>{const a=active.get(canvas);if(a){if(!canvas.isConnected){active.delete(canvas);return;}a.visible=visible;if(visible)wake();}});
 };
 if(entry.ready)install();else entry.im.addEventListener('load',install,{once:true});
}
window.FGLivingSets={mount,rigs,joint,inversePoint,choreography,sourceTransform,inverseAction,actionSets,poseAtlases,bankFrame};
if(typeof SHOP_CARD_BACKS!=='undefined'){
 for(const k of ['frog','toast','post']){
  const item=SHOP_CARD_BACKS.find(x=>x.id==='studio-'+k);if(!item)continue;
  const prior=item.paintScene;
  item.paintScene=function(card,index){
   prior?.(card,index);card.querySelector(':scope > .fg-living-back')?.remove();
   if(nativeInfo[k+'-back-'+(index+1)]||flyingBackName(k+'-back-'+(index+1)))card.style.setProperty('--card-back','url("deck-art/studio/'+k+'/b'+(index+1)+'.webp")');
   if(getComputedStyle(card).position==='static')card.style.position='relative';card.style.isolation='isolate';
   const im=document.createElement('img');im.className='fg-living-back';
   im.src='deck-art/studio/'+k+'/b'+(index+1)+'.webp';
   im.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;border-radius:inherit;z-index:-1';
   card.append(im);mount(im,k+'-back',index,true);
  }
 }
}
if(typeof paintFace==='function'){
 const prior=paintFace;paintFace=function(card,item){
  prior(card,item);if(item.id==='violet-orchid'){const im=card.querySelector('img.rank-creature');if(im)im.style.animation='none';return;}const kind=setOf(item.id);if(!kind)return;
  const index=ranks.indexOf(card.dataset.rank),img=card.querySelector('img.rank-creature');
  if(img&&index>=0)mount(img,kind,index);
 };
}
})();
