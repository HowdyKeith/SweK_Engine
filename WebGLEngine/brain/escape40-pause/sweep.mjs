const R="/home/user/SweK_Engine/WebGLEngine/"; const {flightOf}=await import(R+"tools/ship/flyEscapeModelJump.mjs"); const {gfFly}=await import(R+"tools/ship/flyEscapeGfModel.mjs"); const {mixedLives}=await import(R+"brain/rl/mixedLives.mjs");
const SC={near:true,open:true,speeds:[0.15,1.2]},A=mixedLives(1900000000,1000),B=mixedLives(1900000000,4000); const f=(act,L=A,sc=SC)=>flightOf(act,L,sc), out=(t,x)=>console.log(t,x.score.toFixed(5),"c",x.caught,"d",x.dist?.toFixed(2));
const best=(name,mk,vals)=>{const v=vals.map(p=>[p,f(mk(p))]).sort((a,b)=>b[1].score-a[1].score).slice(0,4);for(const [p] of v)out(name+" "+p,f(mk(p),B));};
const vs=(a,b,s)=>{const o=[];for(let x=a;x<=b+1e-9;x+=s)o.push(Math.round(x*1000)/1000);return o;};
best("size",(c)=>(o)=>[o[0]>0&&o[1]>=c?1:-1],vs(0.3,1.8,0.05));
best("rate",(c)=>(o)=>[o[0]>0&&o[2]>=c?1:-1],vs(0.2,3,0.1));
// time left in ticks: size/(change of size); o[2]=20*change of the angle size, o[1]=2*angle
best("tau",(c)=>(o)=>[o[0]>0&&o[2]>0&&(o[1]/2)/(o[2]/20)<=c?1:-1],vs(0.5,8,0.25));
for(const c of vs(1,4,0.5))best("size-or-tau "+c,(z)=>(o)=>[o[0]>0&&(o[1]>=z||(o[2]>0&&(o[1]/2)/(o[2]/20)<=c&&o[1]>0.4))?1:-1],vs(0.8,2,0.2));
for(const tick of [0.005,0.01,0.02,0.04,0.08])best("model "+tick,(v)=>gfFly(v,tick),vs(0.1,3,0.1));
