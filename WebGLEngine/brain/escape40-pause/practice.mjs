import fs from "node:fs";
// k = 67, 68: outside the round. From nothing with the open eye (old speeds), shown the jump, then practice.
const R="/home/user/SweK_Engine/WebGLEngine/"; const OE=await import(R+"tools/ship/flyEscapeOpenEye.mjs"); const {flightOf}=await import(R+"tools/ship/flyEscapeModelJump.mjs"); const {unpackWeights,packWeights}=await import(R+"tools/ship/paintingFly.mjs"); const {mixedLives}=await import(R+"brain/rl/mixedLives.mjs"); const {gfFly}=await import(R+"tools/ship/flyEscapeGfModel.mjs");
const EC=OE.EC,ON=EC.ON,C35=ON.C35,k=Number(process.argv[2]),L=mixedLives(2110000000+10000*k,4000);
const net=(s,w)=>{const p=OE.ROUND.policyOf("NOSTART",s);p.setParams(w);return p;},look=(t,act)=>{const f=flightOf(act,L,OE.EYE);console.log(`k${k} ${t} ${f.score.toFixed(5)} c${f.caught} d${f.dist?.toFixed(2)}`);},fl=(s,w)=>{const p=net(s,w);return(o)=>p.act(o);};
look("model",gfFly(2.3,0.02)); let r; for(let t=0;t<3;t++){r=OE.ROUND.trainOne("NOSTART",C35.seedOf(k,t),C35.RECIPE);if(!C35.isLow(r))break;}
const w=unpackWeights(r.weights);look("open1",fl(r.s,w)); const sh=EC.learn(net(r.s,w),OE.lessons(),OE.TEACH.seed+r.s,OE.TEACH);look("shown",fl(r.s,sh));
const c=ON.carryOn(()=>net(r.s,sh),ON.RECIPES.FINER,ON.SEED_ON+r.s,OE.EYE);console.log(`k${k} own ${JSON.stringify(c.own)}`);look("practised",fl(r.s,c.params));
