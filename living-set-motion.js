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
 orchid:Array.from({length:13},(_,i)=>[
 j(.22,.36,.25,.28,.49,.48,.10,5.5+(i%3)*.5),null,0,0,
 j(.78,.41,.25,.30,.51,.48,-.10,5.7+(i%4)*.4)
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
const setOf=id=>id.endsWith('-ornaments')?'ornament':id==='ocean'?'ocean':id==='scarlet-poppy'?'koi':id==='garden'?'garden':id==='violet-orchid'?'orchid':id==='blue-iris'?'clockwork':id==='blush-peony'?'lantern':id.startsWith('cartoon-')?id.slice(8):id.startsWith('studio-')?id.slice(7):null;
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
 garden:Array(13).fill('sway'),orchid:Array(13).fill('sway'),lantern:Array(13).fill('sway'),clockwork:Array(13).fill('mechanism'),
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
  if(!el.isConnected){visibilityObserver?.unobserve(el);visibilityTracks.delete(el);el.dataset.motionVisible='false';t.callback(false);continue;}
  const visible=!!(t.intersects&&!document.hidden&&!el.closest?.('[hidden],[inert]')&&(!modal||modal.contains(el)));
  if(t.visible!==visible){t.visible=visible;el.dataset.motionVisible=String(visible);t.callback(visible);}
 }
}
const visibilityObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 for(const e of entries){const t=visibilityTracks.get(e.target);if(t)t.intersects=e.isIntersecting&&e.intersectionRatio>0;}
 refreshVisibility();
},{rootMargin:'0px',threshold:0}):null;
function observeVisibility(el,callback){
 const t={callback,intersects:!visibilityObserver,visible:undefined};
 visibilityTracks.set(el,t);visibilityObserver?.observe(el);
 // Mounts are allowed before insertion; IO/MutationObserver will settle them.
 if(el.isConnected)refreshVisibility();
 else{t.visible=false;el.dataset.motionVisible='false';callback(false);}
 return ()=>{visibilityObserver?.unobserve(el);visibilityTracks.delete(el);};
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
const nativeInfo=/*NATIVE_MANIFEST*/{"bird-10":{"game":[12,600],"thumb":[12,960]},"bird-2":{"game":[12,600],"thumb":[12,960]},"bird-3":{"game":[12,600],"thumb":[12,960]},"bird-4":{"game":[12,600],"thumb":[12,960]},"bird-5":{"game":[12,600],"thumb":[12,960]},"bird-6":{"game":[12,600],"thumb":[12,960]},"bird-7":{"game":[12,600],"thumb":[12,960]},"bird-8":{"game":[12,600],"thumb":[12,960]},"bird-9":{"game":[12,600],"thumb":[12,960]},"bird-A":{"game":[12,600],"thumb":[12,960]},"bird-J":{"game":[12,600],"thumb":[12,960]},"bird-K":{"game":[24,1200],"thumb":[24,1920]},"bird-Q":{"game":[12,600],"thumb":[12,960]},"butterfly-10":{"game":[12,600],"thumb":[12,960]},"butterfly-2":{"game":[10,500],"thumb":[10,800]},"butterfly-3":{"game":[10,500],"thumb":[10,800]},"butterfly-4":{"game":[12,600],"thumb":[12,960]},"butterfly-5":{"game":[12,600],"thumb":[12,960]},"butterfly-6":{"game":[12,600],"thumb":[12,960]},"butterfly-7":{"game":[12,600],"thumb":[12,960]},"butterfly-8":{"game":[12,600],"thumb":[12,960]},"butterfly-9":{"game":[12,600],"thumb":[12,960]},"butterfly-A":{"game":[24,1200],"thumb":[24,1920]},"butterfly-J":{"game":[12,600],"thumb":[12,960]},"butterfly-K":{"game":[24,1200],"thumb":[24,1920]},"butterfly-Q":{"game":[24,1200],"thumb":[24,1920]},"chess-10":{"game":[47,2340],"thumb":[47,3990]},"chess-2":{"game":[47,2340],"thumb":[47,3990]},"chess-3":{"game":[47,2340],"thumb":[47,3990]},"chess-4":{"game":[47,2340],"thumb":[47,3990]},"chess-5":{"game":[47,2340],"thumb":[47,3990]},"chess-6":{"game":[47,2340],"thumb":[47,3990]},"chess-7":{"game":[47,2340],"thumb":[47,3990]},"chess-8":{"game":[47,2340],"thumb":[47,3990]},"chess-9":{"game":[47,2340],"thumb":[47,3990]},"chess-A":{"game":[47,2340],"thumb":[47,3990]},"chess-J":{"game":[47,2340],"thumb":[47,3990]},"chess-K":{"game":[47,2340],"thumb":[47,3990]},"chess-Q":{"game":[47,2340],"thumb":[47,3990]},"cloud-11":{"game":[24,1580],"thumb":[24,2560]},"cloudK":{"game":[24,1700],"thumb":[24,2760]},"dino-10":{"game":[24,1580],"thumb":[24,2560]},"dino-2":{"game":[24,1580],"thumb":[24,2560]},"dino-3":{"game":[24,1580],"thumb":[24,2560]},"dino-4":{"game":[24,1580],"thumb":[24,2560]},"dino-5":{"game":[24,1580],"thumb":[24,2560]},"dino-6":{"game":[24,1580],"thumb":[24,2560]},"dino-7":{"game":[24,1580],"thumb":[24,2560]},"dino-8":{"game":[24,1580],"thumb":[24,2560]},"dino":{"game":[24,1680],"thumb":[24,2580]},"dinoK":{"game":[24,1700],"thumb":[24,2760]},"frog-10":{"game":[24,1580],"thumb":[24,2560]},"frog-11":{"game":[24,1580],"thumb":[24,2560]},"frog-12":{"game":[48,2780],"thumb":[48,4480]},"frog-2":{"game":[24,1580],"thumb":[24,2560]},"frog-3":{"game":[24,1580],"thumb":[24,2560]},"frog-6":{"game":[24,1580],"thumb":[24,2560]},"frog-7":{"game":[24,1580],"thumb":[24,2560]},"frog":{"game":[24,1680],"thumb":[24,2580]},"frogK":{"game":[24,1700],"thumb":[24,2760]},"insect-10":{"game":[12,600],"thumb":[12,960]},"insect-2":{"game":[12,960],"thumb":[12,1560]},"insect-3":{"game":[12,600],"thumb":[12,960]},"insect-4":{"game":[12,960],"thumb":[12,1560]},"insect-5":{"game":[12,960],"thumb":[12,1560]},"insect-6":{"game":[12,600],"thumb":[12,960]},"insect-7":{"game":[12,600],"thumb":[12,960]},"insect-8":{"game":[12,960],"thumb":[12,1560]},"insect-9":{"game":[12,960],"thumb":[12,1560]},"insect-A":{"game":[12,600],"thumb":[12,960]},"insect-J":{"game":[12,600],"thumb":[12,960]},"insect-K":{"game":[24,1200],"thumb":[24,1920]},"insect-Q":{"game":[12,960],"thumb":[12,1560]},"lost-1":{"game":[24,1580],"thumb":[24,2560]},"lost-10":{"game":[24,1580],"thumb":[24,2560]},"lost-11":{"game":[24,1580],"thumb":[24,2560]},"lost-12":{"game":[24,1580],"thumb":[24,2560]},"lost-2":{"game":[24,1580],"thumb":[24,2560]},"lost-3":{"game":[24,1580],"thumb":[24,2560]},"lost-4":{"game":[24,1580],"thumb":[24,2560]},"lost-8":{"game":[24,1580],"thumb":[24,2560]},"lost-9":{"game":[24,1580],"thumb":[24,2560]},"lostK":{"game":[46,2800],"thumb":[46,4520]},"moth-2":{"game":[24,1580],"thumb":[24,2560]},"moth-3":{"game":[24,1580],"thumb":[24,2560]},"moth":{"game":[24,1680],"thumb":[24,2580]},"mothK":{"game":[24,1700],"thumb":[24,2760]},"ocean-1":{"game":[24,1580],"thumb":[24,2560]},"ocean-2":{"game":[24,1580],"thumb":[24,2560]},"ocean-7":{"game":[24,1580],"thumb":[24,2560]},"ocean-8":{"game":[24,1580],"thumb":[24,2560]},"orbit-10":{"game":[24,1580],"thumb":[24,2560]},"orbit-11":{"game":[24,1580],"thumb":[24,2560]},"orbit-12":{"game":[24,1580],"thumb":[24,2560]},"orbit-3":{"game":[24,1580],"thumb":[24,2560]},"orbit-4":{"game":[24,1580],"thumb":[24,2560]},"orbit-5":{"game":[24,1580],"thumb":[24,2560]},"orbit-6":{"game":[24,1580],"thumb":[24,2560]},"orbit-7":{"game":[24,1580],"thumb":[24,2560]},"orbit-8":{"game":[24,1580],"thumb":[24,2560]},"orbit-9":{"game":[24,1580],"thumb":[24,2560]},"orbit":{"game":[24,1680],"thumb":[24,2580]},"orbitK":{"game":[24,1700],"thumb":[24,2760]},"ornament-clubs-1":{"game":[72,3600],"thumb":[72,5760]},"ornament-clubs-10":{"game":[72,3600],"thumb":[72,5760]},"ornament-clubs-11":{"game":[72,3600],"thumb":[72,5760]},"ornament-clubs-12":{"game":[72,3600],"thumb":[72,5760]},"ornament-clubs-13":{"game":[72,3600],"thumb":[72,5760]},"ornament-clubs-2":{"game":[72,3600],"thumb":[72,5760]},"ornament-clubs-3":{"game":[72,3600],"thumb":[72,5760]},"ornament-clubs-4":{"game":[72,3600],"thumb":[72,5760]},"ornament-clubs-5":{"game":[72,3600],"thumb":[72,5760]},"ornament-clubs-6":{"game":[72,3600],"thumb":[72,5760]},"ornament-clubs-7":{"game":[72,3600],"thumb":[72,5760]},"ornament-clubs-8":{"game":[72,3600],"thumb":[72,5760]},"ornament-clubs-9":{"game":[72,3600],"thumb":[72,5760]},"ornament-diamonds-1":{"game":[72,3600],"thumb":[72,5760]},"ornament-diamonds-10":{"game":[72,3600],"thumb":[72,5760]},"ornament-diamonds-11":{"game":[72,3600],"thumb":[72,5760]},"ornament-diamonds-12":{"game":[72,3600],"thumb":[72,5760]},"ornament-diamonds-13":{"game":[72,3600],"thumb":[72,5760]},"ornament-diamonds-2":{"game":[72,3600],"thumb":[72,5760]},"ornament-diamonds-3":{"game":[72,3600],"thumb":[72,5760]},"ornament-diamonds-4":{"game":[72,3600],"thumb":[72,5760]},"ornament-diamonds-5":{"game":[72,3600],"thumb":[72,5760]},"ornament-diamonds-6":{"game":[72,3600],"thumb":[72,5760]},"ornament-diamonds-7":{"game":[72,3600],"thumb":[72,5760]},"ornament-diamonds-8":{"game":[72,3600],"thumb":[72,5760]},"ornament-diamonds-9":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-1":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-10":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-11":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-12":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-13":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-2":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-3":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-4":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-5":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-6":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-7":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-8":{"game":[72,3600],"thumb":[72,5760]},"ornament-hearts-9":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-1":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-10":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-11":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-12":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-13":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-2":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-3":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-4":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-5":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-6":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-7":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-8":{"game":[72,3600],"thumb":[72,5760]},"ornament-spades-9":{"game":[72,3600],"thumb":[72,5760]},"pancake":{"game":[24,1680],"thumb":[24,2580]},"post-11":{"game":[24,1580],"thumb":[24,2560]},"post-12":{"game":[24,1580],"thumb":[24,2560]},"reef-2":{"game":[24,1580],"thumb":[24,2560]},"reef-3":{"game":[24,1580],"thumb":[24,2560]},"reef-4":{"game":[24,1580],"thumb":[24,2560]},"reef-5":{"game":[24,1580],"thumb":[24,2560]},"reef-6":{"game":[24,1580],"thumb":[24,2560]},"reef-7":{"game":[24,1580],"thumb":[24,2560]},"reef":{"game":[24,1680],"thumb":[24,2580]},"reefK":{"game":[24,1700],"thumb":[24,2760]},"toast-1":{"game":[24,1580],"thumb":[24,2560]},"toast-2":{"game":[24,1580],"thumb":[24,2560]},"toast-3":{"game":[24,1580],"thumb":[24,2560]},"toast-4":{"game":[24,1580],"thumb":[24,2560]},"toast-5":{"game":[24,1580],"thumb":[24,2560]},"toast-6":{"game":[24,1580],"thumb":[24,2560]},"toastK":{"game":[24,1700],"thumb":[24,2760]},"welder":{"game":[24,1680],"thumb":[24,2580]}};
function setTempo(img,mode){
 const name=img.dataset.frameAsset,info=nativeInfo[name]?.[mode];if(!info)return false;
 const url='living-actions/native/'+name+'-'+mode+'.webp';
 img.dataset.livingTempo=mode;img.dataset.frameCount=String(info[0]);img.dataset.cycleMs=String(info[1]);
 img.dataset.nativeUrl=url;
 renderNative(img);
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
 img.dataset.nativeStill=options.still||original;delete img.dataset.nativeFailed;img.dataset.motionVisible='false';
 img.dataset.livingFrame='authored-native';img.dataset.livingAction=action;
 img.dataset.motion='authored-native';img.dataset.frameAsset=name;
 img.style.animation='none';img.style.objectFit='contain';
 img.addEventListener('error',()=>{
  if(img.getAttribute('src')===img.dataset.nativeUrl){img.dataset.nativeFailed='true';renderNative(img);}
 });
 setTempo(img,img.closest('#shop-cardfaces-grid')?'thumb':'game');
 observeVisibility(img,()=>renderNative(img));
 return true;
}
reduced.addEventListener?.('change',()=>{
 for(const img of document.querySelectorAll('img[data-native-url]')){
  setTempo(img,img.dataset.livingTempo);
 }
});
window.FGFrameMotion={mount:mountNative,setTempo,nativeSequences,nativeInfo,observeVisibility,refreshVisibility};
function mount(img,kind,index,back=false){
 const rig=rigs[kind]?.[index];if(!rig||!img.parentNode)return;
 if(!back&&kind==='ornament'){
  const source=img.getAttribute('src')||img.src;
  const match=source.match(/deck-art\/christmas\/(hearts|spades|clubs|diamonds)\/(\d+)\.webp/);
  if(match&&mountNative(img,'ornament-'+match[1]+'-'+match[2],'fixed-hook-gravity-pendulum')){img.dataset.livingSet=kind;img.dataset.livingRank=String(index+1);return;}
 }
 const native=!back&&rankSequence(kind,index,img);if(native){img.dataset.livingSet=kind;img.dataset.livingRank=String(index+1);if(mountNative(img,...native))return;}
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
  prior(card,item);const kind=setOf(item.id);if(!kind)return;
  const index=ranks.indexOf(card.dataset.rank),img=card.querySelector('img.rank-creature');
  if(img&&index>=0)mount(img,kind,index);
 };
}
})();
