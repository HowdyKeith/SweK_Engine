const R="/home/user/SweK_Engine/WebGLEngine/"; const {flightOf}=await import(R+"tools/ship/flyEscapeModelJump.mjs"); const {gfFly}=await import(R+"tools/ship/flyEscapeGfModel.mjs"); const {mixedLives}=await import(R+"brain/rl/mixedLives.mjs");
const SC={near:true,open:true,speeds:[0.15,1.2]},B=mixedLives(1900000000,4000),kind=process.argv[2]; const pts=[];
if(kind==="rules"){for(let i=16;i<=32;i++)pts.push(["size "+i/20,(o)=>[o[0]>0&&o[1]>=i/20?1:-1]]);for(let i=15;i<=32;i++)pts.push(["rate "+i/10,(o)=>[o[0]>0&&o[2]>=i/10?1:-1]]);}
else for(let i=(kind==="0.02"?14:16);i<=(kind==="0.02"?26:42);i++)pts.push([`model ${kind} ${i/20}`,gfFly(i/20,Number(kind))]);
const r=pts.map(([n,a])=>[n,flightOf(a,B,SC)]).sort((a,b)=>b[1].score-a[1].score);for(const[n,x]of r.slice(0,4))console.log(n,x.score.toFixed(6),"c",x.caught,"d",x.dist.toFixed(2));
