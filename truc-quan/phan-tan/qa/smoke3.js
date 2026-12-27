// DOM-stub smoke test: load page scripts, step through every step, run frames, use camera bar and drag.
const vm=require('vm'),fs=require('fs'),path=require('path');
const dir=process.argv[2], files=process.argv.slice(3);
function El(tag){const e={tagName:(tag||'div').toUpperCase(),children:[],style:{setProperty(){}},dataset:{},attrs:{},L:{},q:{},_t:'',_h:'',
 classList:{s:new Set(),add(...a){a.forEach(x=>this.s.add(x))},remove(...a){a.forEach(x=>this.s.delete(x))},toggle(x,v){(v===undefined?!this.s.has(x):v)?this.s.add(x):this.s.delete(x)},contains(x){return this.s.has(x)}},
 appendChild(c){this.children.push(c);c.parentNode=this;return c},insertBefore(c){this.children.push(c);return c},removeChild(c){this.children=this.children.filter(x=>x!==c)},remove(){},
 replaceChildren(...c){this.children=c},
 setAttribute(k,v){this.attrs[k]=String(v)},getAttribute(k){return this.attrs[k]},removeAttribute(k){delete this.attrs[k]},
 addEventListener(t,f){(this.L[t]=this.L[t]||[]).push(f)},removeEventListener(){},dispatch(t,ev){(this.L[t]||[]).forEach(f=>f(ev))},
 querySelector(s){return this.q[s]||(this.q[s]=El('div'))},querySelectorAll(){return []},closest(){return null},
 insertAdjacentHTML(p,h){this.children.push(El('button'))},
 getBoundingClientRect(){return {left:0,top:0,width:W,height:H,right:W,bottom:H,x:0,y:0}},
 setPointerCapture(){},releasePointerCapture(){},focus(){},scrollIntoView(){},
 get clientWidth(){return W},get clientHeight(){return H},get offsetWidth(){return W},get offsetHeight(){return H},
 get innerHTML(){return this._h},set innerHTML(v){this._h=String(v);this.children=[]},
 get textContent(){return this._t},set textContent(v){this._t=String(v)}, get firstChild(){return this.children[0]||null}, get lastChild(){return this.children[this.children.length-1]||null}};return e}
let W=800,H=560;const byId={};
const doc={getElementById:id=>byId[id]||(byId[id]=El('div')),createElement:t=>El(t),createElementNS:(n,t)=>El(t),createTextNode:t=>({textContent:t}),
 querySelector:s=>byId['$'+s]||(byId['$'+s]=El('div')),querySelectorAll:()=>[],addEventListener(){},documentElement:El('html'),body:El('body'),hidden:false,activeElement:{tagName:'BODY'}};
let rafs=[],now=0,TID=0;const live=new Set();const winL={};
const ctx=vm.createContext({console,Math,JSON,Map,Set,Array,Object,Number,String,Promise,Symbol,isFinite,parseFloat,parseInt,
 requestAnimationFrame:f=>{rafs.push(f);return rafs.length},cancelAnimationFrame(){},setTimeout:(f,t)=>{const id=++TID;live.add(id);rafs.push(()=>{if(live.has(id)){live.delete(id);f()}});return id},clearTimeout(id){live.delete(id)},setInterval:()=>0,clearInterval(){},
 performance:{now:()=>now},matchMedia:()=>({matches:false,addEventListener(){}}),localStorage:{getItem:()=>null,setItem(){}},innerWidth:W,innerHeight:H,devicePixelRatio:1,
 IntersectionObserver:class{constructor(cb){this.cb=cb}observe(){this.cb([{isIntersecting:true}])}disconnect(){}},ResizeObserver:class{observe(){}disconnect(){}},
 getComputedStyle:()=>({getPropertyValue:()=>''})});
for(const k of ['window','self','top','parent'])Object.defineProperty(ctx,k,{value:ctx});
ctx.document=doc;ctx.location={hash:''};ctx.addEventListener=(t,f)=>{(winL[t]=winL[t]||[]).push(f)};ctx.history={replaceState(){}};
const tick=n=>{for(let i=0;i<n;i++){now+=33;const r=rafs;rafs=[];r.forEach(f=>f(now))}};
let errs=0;const fail=(w,e)=>{errs++;console.log('LỖI',w,e&&e.stack?e.stack.split('\n').slice(0,3).join(' | '):e)};
for(const f of files){try{new vm.Script(fs.readFileSync(path.join(dir,f),'utf8'),{filename:f}).runInContext(ctx)}catch(e){fail(f,e)}}
const steps=vm.runInContext('typeof STEPS!=="undefined"?STEPS.length:0',ctx);
const svg=byId.svg;
for(const [w,h] of [[800,560],[380,440]]){W=w;H=h;(winL.resize||[]).forEach(f=>f());
 for(let i=0;i<steps;i++){try{ctx.location.hash='#/'+(i+1);(winL.hashchange||[]).forEach(f=>f());tick(40);
  const cam=svg&&svg.children.find?null:null;
  // camera bar buttons via click delegation
  const bars=[];const walk=e=>{if(!e||!e.children)return;if(e.className==='cam3')bars.push(e);e.children.forEach(walk)};walk(byId.stage);
  for(const b of bars)for(const c of ['top','reset','spin','spin'])b.dispatch('click',{target:{closest:()=>({dataset:{c}})}});
  tick(30);
  svg.dispatch('pointerdown',{clientX:100,clientY:100,pointerType:'mouse',pointerId:1});svg.dispatch('pointermove',{clientX:160,clientY:130});svg.dispatch('pointerup',{});
  tick(60);
  const L3=svg.children.find(c=>c.attrs&&c.attrs.id==='L3');const n=L3?(L3._h||'').length+L3.children.length:0;
  if(!n)fail('bước '+(i+1)+' '+w+'x'+h,'lớp 3D rỗng');
 }catch(e){fail('bước '+(i+1)+' '+w+'x'+h,e)}}}
console.log(files.filter(f=>/^ch/.test(f)).join(','),'số bước',steps,errs?'LỖI: '+errs:'chạy hết, không lỗi');
