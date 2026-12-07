(async()=>{
const SYNC=["extra","hide","pst","cfg","site","ofr","demo","hero","txt","vis","slides","slidesLayout","pages","ord","catalog"];let REM={},API_OK=false,CSRF="",ME={admin:false};
try{const r=await fetch("/api/state",{credentials:"same-origin"});if(r.ok&&(r.headers.get("content-type")||"").includes("json")){REM=await r.json();API_OK=true;try{ME=await(await fetch("/api/me",{credentials:"same-origin"})).json()}catch(e){}CSRF=ME.csrf||""}}catch(e){}

const CFG={shop:"বস্ত্র ভবন",addr:"আপনার দোকানের ঠিকানা, শহর",tel:"01XXXXXXXXX",wa:"8801XXXXXXXXX",email:"info@yourshop.com"};
const RAW=[
// [ক্যাটাগরি, নাম, অবস্থা(new/sale), ইম্পোর্টেড, দাম, আগের দাম, ছবির ধরন, মূল রং, সাইজ, রং, ফ্যাব্রিক, ফিট/স্টাইল, শ্রেণি, স্টক, রেটিং, রিভিউ]
["শার্ট","প্রিমিয়াম কটন ফর্মাল শার্ট","new",0,1450,1850,"shirt","#1e3a8a","M,L,XL,XXL","নেভি:#1e3a8a,সাদা:#f8fafc,আকাশি:#7dd3fc","১০০% কটন","রেগুলার ফিট","পুরুষ",24,4.6,112],
["শার্ট","চেক ক্যাজুয়াল শার্ট","new",0,1190,0,"shirt","#b91c1c","M,L,XL","লাল চেক:#b91c1c,সবুজ চেক:#15803d","কটন ব্লেন্ড","স্লিম ফিট","পুরুষ",15,4.4,63],
["টি-শার্ট","পোলো টি-শার্ট","new",0,690,850,"tee","#0f766e","S,M,L,XL,XXL","টিল:#0f766e,কালো:#111827,মেরুন:#7f1d1d,সাদা:#f8fafc","পিকে কটন","রেগুলার ফিট","পুরুষ",40,4.7,204],
["টি-শার্ট","গ্রাফিক রাউন্ড-নেক টি-শার্ট","new",0,490,0,"tee","#475569","S,M,L,XL","ছাই:#475569,কালো:#111827","জার্সি কটন","রিল্যাক্সড ফিট","পুরুষ",52,4.3,91],
["পাঞ্জাবি","এমব্রয়ডারি ঈদ পাঞ্জাবি","new",0,3250,3990,"panjabi","#fef3c7","M,L,XL,XXL","ক্রিম:#fef3c7,নেভি:#1e3a8a,মেরুন:#7f1d1d","ভিসকস ব্লেন্ড","রেগুলার ফিট","পুরুষ",12,4.8,88],
["পাঞ্জাবি","সলিড কটন পাঞ্জাবি","new",0,1890,0,"panjabi","#0e7490","M,L,XL","টিল:#0e7490,কালো:#111827,সাদা:#f8fafc","কটন","রেগুলার ফিট","পুরুষ",20,4.5,57],
["জিন্স","স্লিম ফিট ডেনিম জিন্স","new",1,2150,2650,"jeans","#1e3a8a","30,32,34,36","ডার্ক ব্লু:#1e3a8a,ব্ল্যাক:#111827","স্ট্রেচ ডেনিম","স্লিম ফিট","পুরুষ",18,4.5,140],
["জিন্স","হাই-ওয়েস্ট জিন্স (মহিলা)","new",0,2290,0,"jeans","#60a5fa","28,30,32","লাইট ব্লু:#60a5fa,ডার্ক ব্লু:#1e3a8a","ডেনিম","হাই-ওয়েস্ট","মহিলা",9,4.4,42],
["শাড়ি","জামদানি স্টাইল সফট শাড়ি","new",0,4850,5900,"saree","#be123c","ফ্রি সাইজ","লাল:#be123c,সবুজ:#047857,নীল:#1d4ed8","সফট কটন–সিল্ক ব্লেন্ড","৬ গজ + ব্লাউজ পিস","মহিলা",7,4.9,76],
["শাড়ি","কাতান স্টাইল বিয়ের শাড়ি","new",0,8900,10500,"saree","#7f1d1d","ফ্রি সাইজ","মেরুন:#7f1d1d,গোল্ডেন:#b45309","কাতান ব্লেন্ড","৬ গজ + ব্লাউজ পিস","মহিলা",4,4.8,33],
["শাড়ি","প্রিন্টেড ক্যাজুয়াল সুতি শাড়ি","new",0,1650,0,"saree","#0f766e","ফ্রি সাইজ","টিল:#0f766e,হলুদ:#ca8a04","সুতি","৬ গজ","মহিলা",22,4.3,59],
["থ্রি-পিস","এমব্রয়ডারি থ্রি-পিস (আনস্টিচড)","new",0,3450,4200,"dress","#7e22ce","ফ্রি সাইজ","বেগুনি:#7e22ce,পিঙ্ক:#db2777","জর্জেট","কামিজ + সালোয়ার + ওড়না","মহিলা",11,4.6,49],
["থ্রি-পিস","সুতির প্রিন্টেড থ্রি-পিস","sale",0,1890,2490,"dress","#ea580c","ফ্রি সাইজ","কমলা:#ea580c,সবুজ:#15803d","সুতি","কামিজ + সালোয়ার + ওড়না","মহিলা",30,4.2,71],
["কুর্তি","ডেইলি ওয়্যার কটন কুর্তি","new",0,1250,1590,"dress","#0891b2","S,M,L,XL","আকাশি:#0891b2,গোলাপি:#db2777,সাদা:#f8fafc","কটন","স্ট্রেইট কাট","মহিলা",26,4.5,98],
["শিশুদের","ছেলেদের পাঞ্জাবি সেট (২–৮ বছর)","new",0,1190,1490,"kids","#1d4ed8","২-৩ বছর,৪-৫ বছর,৬-৮ বছর","নীল:#1d4ed8,সাদা:#f8fafc","কটন","রেগুলার","শিশু",14,4.7,37],
["শিশুদের","মেয়েদের পার্টি ফ্রক","new",0,1390,0,"kids","#db2777","২-৩ বছর,৪-৫ বছর,৬-৮ বছর","পিঙ্ক:#db2777,লাল:#dc2626","নেট ও কটন","ফ্লেয়ার্ড","শিশু",10,4.8,52],
["জ্যাকেট","উইন্টার পাফার জ্যাকেট","new",1,3890,4800,"jacket","#111827","M,L,XL,XXL","কালো:#111827,নেভি:#1e3a8a,অলিভ:#4d7c0f","ওয়াটার-রেজিস্ট্যান্ট নাইলন","রেগুলার","পুরুষ",8,4.6,44],
["টি-শার্ট","ওভারসাইজড টি-শার্ট (মহিলা)","sale",0,590,890,"tee","#f472b6","S,M,L","গোলাপি:#f472b6,সাদা:#f8fafc,কালো:#111827","জার্সি কটন","ওভারসাইজড","মহিলা",0,4.4,80]
];
const BASE=RAW.map((r,i)=>({id:i,b:r[0],m:r[1],c:r[2],imp:!!r[3],p:r[4],o:r[5],t:r[6],col:r[7],sz:r[8],clr:r[9],fab:r[10],fit:r[11],cat:r[12],stk:r[13],r:r[14],n:r[15],d:1}));
/* বাস্তব ফ্যাশন ফটোগ্রাফ: Pexels Free License. এগুলো কেবল নমুনা পণ্যের ভিজ্যুয়াল; বিক্রির আগে দোকানের আসল পণ্যের ছবি বসাতে হবে। */
const MODEL_PHOTOS={
 men:["https://images.pexels.com/photos/26769894/pexels-photo-26769894.jpeg?cs=srgb&dl=pexels-designeramit733-26769894.jpg&fm=jpg","https://images.pexels.com/photos/32699681/pexels-photo-32699681.jpeg?cs=srgb&dl=pexels-ritratto-visual-704627165-32699681.jpg&fm=jpg"],
 women:["https://images.pexels.com/photos/13237383/pexels-photo-13237383.jpeg?cs=srgb&dl=pexels-rajeshverma-13237383.jpg&fm=jpg","https://images.pexels.com/photos/20788501/pexels-photo-20788501.jpeg?cs=srgb&dl=pexels-xena-fashion-1112450383-20788501.jpg&fm=jpg","https://images.pexels.com/photos/13162244/pexels-photo-13162244.jpeg?cs=srgb&dl=pexels-rajeshverma-13162244.jpg&fm=jpg"],
 kids:["https://images.pexels.com/photos/28456646/pexels-photo-28456646.jpeg?cs=srgb&dl=pexels-chris-wade-ntezicimpa-564856410-28456646.jpg&fm=jpg"],
 couple:"https://images.pexels.com/photos/7679862/pexels-photo-7679862.jpeg?cs=srgb&dl=pexels-mart-production-7679862.jpg&fm=jpg"
};
BASE.forEach((p,i)=>{
 const pool=p.cat==="মহিলা"?MODEL_PHOTOS.women:p.cat==="শিশু"?MODEL_PHOTOS.kids:MODEL_PHOTOS.men;
 p.imgs=[...new Set([pool[i%pool.length],pool[(i+1)%pool.length]])].filter(Boolean).slice(0,2);
});
const esc=s=>String(s).replace(/[<>&"'`]/g,"");
const ls=(k,d)=>{if(API_OK&&SYNC.includes(k)){const v=REM[k];return v===undefined?d:v}try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const lsSet=(k,v)=>{if(API_OK&&SYNC.includes(k)){REM[k]=v;queueSave();return true}try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
let sq,saveBusy=false,saveVersion=0;
function queueSave(){clearTimeout(sq);saveVersion++;sq=setTimeout(flushSave,500)}
async function flushSave(){
  if(saveBusy)return;
  const version=saveVersion,payload=JSON.stringify(REM);saveBusy=true;
  try{const r=await fetch("/api/state",{method:"PUT",headers:{"content-type":"application/json","x-csrf-token":CSRF},credentials:"same-origin",body:payload});
    if(r.ok)toast("☁️ সার্ভারে সংরক্ষিত");else if(r.status===401){ADM=false;render();toast("সেশন শেষ – আবার লগইন করুন")}else{const j=await r.json().catch(()=>({}));toast("⚠️ "+(j.error||"সংরক্ষণ হয়নি"))}}
  catch(e){toast("⚠️ ইন্টারনেট সমস্যা – সংরক্ষণ হয়নি")}
  finally{saveBusy=false;if(saveVersion!==version){clearTimeout(sq);sq=setTimeout(flushSave,150)}}
}
function apiLogout(){fetch("/api/logout",{method:"POST",headers:{"x-csrf-token":CSRF},credentials:"same-origin"}).catch(()=>{})}
let ADM=false;try{ADM=sessionStorage.getItem("adm")==="1"}catch(e){}if(API_OK)ADM=!!ME.admin;
let EXTRA=ls("extra",[]),HIDE=ls("hide",[]),P=[];
Object.assign(CFG,ls("cfg",{}));
let PS=ls("pst",{}),CQ=ls("cq",{}),DEMO=ls("demo","1"),PEND=[];const build=()=>{P=BASE.filter(b=>!EXTRA.some(e=>e.id===b.id)).concat(EXTRA).filter(p=>!HIDE.includes(p.id)&&!(p.d&&DEMO==="0")&&(ADM||!(PS[p.id]&&PS[p.id].h)));if(API_OK&&ADM){REM.catalog=P.map(p=>({...p}));queueSave()}};
const byId=id=>P.find(p=>p.id===id);
build();
let BR=["শার্ট","টি-শার্ট","পাঞ্জাবি","জিন্স","শাড়ি","থ্রি-পিস","কুর্তি","শিশুদের"];
const ICON={"শার্ট":"👔","টি-শার্ট":"👕","পাঞ্জাবি":"🥼","জিন্স":"👖","শাড়ি":"🥻","থ্রি-পিস":"👗","কুর্তি":"👚","শিশুদের":"🧒","জ্যাকেট":"🧥"};
let CONDS=[["all","সব"],["new","নতুন আগমন"],["sale","সেল / ক্লিয়ারেন্স"],["local","দেশি"],["imp","ইম্পোর্টেড"]];
let RANGES=[["সব বাজেট",0,Infinity],["৳500 এর নিচে",0,500],["৳500 – 1k",500,1000],["৳1k – 2k",1000,2000],["৳2k – 5k",2000,5000],["৳5k+",5000,Infinity]];
let LIM=6;
const S={q:"",c:"all",b:"",cat:"",min:0,max:Infinity,rg:0,deal:false,open:false,fav:false,sort:"new"};
let cart=[];
try{cart=(JSON.parse(localStorage.getItem("cart2")||"[]")||[]).filter(x=>x&&Number.isInteger(x.id)&&x.q>0)}catch(e){}
let FAVS=new Set();try{FAVS=new Set((JSON.parse(localStorage.getItem("fav2")||"[]")||[]).map(Number).filter(Number.isFinite))}catch(e){}
const saveFavs=()=>{try{localStorage.setItem("fav2",JSON.stringify([...FAVS]))}catch(e){toast("ফেভারিট সংরক্ষণ করা যায়নি")}};
const $=id=>document.getElementById(id);
const fmt=n=>"৳ "+n.toLocaleString("en-IN");
const bn=n=>n.toLocaleString("en-IN");
const save=()=>{try{localStorage.setItem("cart2",JSON.stringify(cart))}catch(e){}};
function addToCart(id,sz,cl,quantity=1){const p=byId(id);if(!p)return false;const count=Math.max(1,Math.min(9,Number(quantity)||1)),k=cart.find(x=>x.id===id&&x.sz===sz&&x.cl===cl),stock=variantStock(p,sz,cl),next=(k?k.q:0)+count;if(stock===0||(stock>=0&&next>stock)){toast(stock===0?"এই সাইজ ও রং স্টকে নেই":"নির্বাচিত ভ্যারিয়েন্টে পর্যাপ্ত স্টক নেই · অবশিষ্ট "+Math.max(0,stock-(k?k.q:0)));return false}if(k)k.q=Math.min(9,next);else cart.push({id,sz,cl,q:count});save();return true}

let _id=0;
const shade=(h,a)=>{const n=parseInt(h.slice(1),16)||0,f=x=>Math.max(0,Math.min(255,Math.round(x+a)));return"#"+[n>>16,n>>8&255,n&255].map(x=>f(x).toString(16).padStart(2,"0")).join("")};
const TYPES={tee:"টি-শার্ট",shirt:"শার্ট",panjabi:"পাঞ্জাবি",jeans:"জিন্স / প্যান্ট",saree:"শাড়ি",dress:"থ্রি-পিস / কুর্তি",kids:"শিশুদের পোশাক",jacket:"জ্যাকেট"};
const isImg=c=>/^(https?:|data:|\/api\/img\/)/.test(c);
const SIL={tee:"M30 22L42 16Q50 25 58 16L70 22L91 41L81 53L70 47V103H30V47L19 53L9 41Z",shirt:"M30 19L42 14L50 26L58 14L70 19L93 52L83 62L70 47V105H30V47L17 62L7 52Z",
 panjabi:"M33 13L44 9Q50 18 56 9L67 13L88 45L78 54L68 40L71 113H29L32 40L22 54L12 45Z",jeans:"M28 10H72L74 42L70 112H52L50 46L48 112H30L26 42Z",
 saree:"M16 10Q50 2 84 10L88 106Q50 116 12 106Z",dress:"M38 12L45 9Q50 17 55 9L62 12L67 38L86 108H14L33 38Z",
 kids:"M37 17L44 13Q50 20 56 13L63 17L72 33L65 40L63 35L77 99H23L37 35L35 40L28 33Z",jacket:"M25 16L42 10Q50 22 58 10L75 16L95 60L85 71L75 53V104H25V53L15 71L5 60Z"};
function garment(c,t,v){
  if(isImg(c))return `<img src="${c.replace(/"/g,"%22")}" alt="${esc(TYPES[t]||"পণ্য")}" loading="lazy" data-b="${esc(t||"")}" class="h-full w-full object-contain">`;
  const k=++_id,ty=SIL[t]?t:"tee",c0=/^#[0-9a-f]{6}$/i.test(c)?c:"#6b7280",hi=shade(c0,52),lo=shade(c0,-62),ln=shade(c0,-40),b=v==="b",
  tn=(x)=>`stroke="${ln}" stroke-width="${x}" fill="none" stroke-linecap="round"`,btn=ys=>ys.map(y=>`<circle cx="50" cy="${y}" r="1.3" fill="${lo}"/>`).join("");
  const det={
   tee:b?`<path d="M42 16Q50 21 58 16" ${tn(2)}/><path d="M30 47Q50 51 70 47" ${tn(.7)} opacity=".5"/>`:`<path d="M42 16Q50 27 58 16" ${tn(2.6)}/><path d="M30 47Q50 52 70 47" ${tn(.7)} opacity=".5"/>`,
   shirt:b?`<path d="M42 14L50 22L58 14" ${tn(1.6)}/><path d="M50 22V105" ${tn(.8)} opacity=".6"/><path d="M33 40Q50 46 67 40" ${tn(.8)} opacity=".6"/>`:`<path d="M42 14L50 26L44 31L36 22Z" fill="${hi}" stroke="${ln}" stroke-width=".8"/><path d="M58 14L50 26L56 31L64 22Z" fill="${hi}" stroke="${ln}" stroke-width=".8"/><path d="M50 26V105" ${tn(.9)}/>${btn([38,52,66,80,94])}<rect x="55" y="50" width="11" height="12" rx="1.5" ${tn(.8)}/>`,
   panjabi:b?`<path d="M44 9Q50 14 56 9" ${tn(1.8)}/><path d="M50 14V113" ${tn(.8)} opacity=".5"/>`:`<rect x="46" y="14" width="8" height="54" rx="2" fill="${hi}" opacity=".6"/><path d="M44 9Q50 18 56 9" ${tn(2)}/>${btn([24,36,48,60])}<path d="M30 108H70" ${tn(1)} opacity=".6"/><path d="M33 100Q50 104 67 100" ${tn(.8)} opacity=".5"/>`,
   jeans:`<rect x="27" y="10" width="46" height="7" fill="${lo}" opacity=".55"/>${b?`<path d="M31 24Q40 34 49 24M51 24Q60 34 69 24" ${tn(1)} stroke-dasharray="2 1.6"/>`:`<path d="M50 17V46" ${tn(.9)}/><path d="M33 20Q40 32 46 22M67 20Q60 32 54 22" ${tn(1)} stroke-dasharray="2 1.6"/>`}<path d="M31 100H48M52 100H69" ${tn(.8)} opacity=".6"/>`,
   saree:`<path d="M16 10Q50 2 84 10L88 106Q50 116 12 106Z" fill="url(#g${k})"/><path d="M28 12V108M40 10V110M52 9V112M64 10V110M76 12V108" ${tn(.7)} opacity=".35"/><path d="M12 100Q50 110 88 100L88 106Q50 116 12 106Z" fill="#fcd34d" opacity=".95"/><path d="M16 10L50 6L88 82V106Z" fill="${lo}" opacity=".32"/><path d="M50 6L88 82" stroke="#fcd34d" stroke-width="3.2" opacity=".95"/>`,
   dress:b?`<path d="M45 9Q50 13 55 9" ${tn(1.6)}/><path d="M50 12V108" ${tn(.8)} opacity=".5"/><path d="M36 50Q50 54 64 50" ${tn(.9)} opacity=".6"/>`:`<path d="M45 9Q50 20 55 9" ${tn(2)}/><path d="M36 50Q50 55 64 50" ${tn(1)} opacity=".7"/><path d="M18 100Q50 106 82 100" ${tn(1.4)} opacity=".6"/><circle cx="44" cy="74" r="2" fill="${hi}"/><circle cx="58" cy="82" r="2" fill="${hi}"/><circle cx="48" cy="92" r="2" fill="${hi}"/><circle cx="62" cy="66" r="1.6" fill="${hi}"/>`,
   kids:`<path d="M44 13Q50 22 56 13" ${tn(1.8)}/><path d="M25 92Q50 98 75 92" ${tn(1.4)} opacity=".6"/>${b?"":`<path d="M50 52l2 4 4.5.6-3.3 3 .9 4.4-4.1-2.2-4.1 2.2.9-4.4-3.3-3 4.5-.6z" fill="${hi}"/>`}`,
   jacket:b?`<path d="M42 10Q50 20 58 10" ${tn(2.4)}/><path d="M25 40H75M25 62H75M25 84H75" ${tn(.8)} opacity=".4"/>`:`<path d="M42 10Q50 22 58 10" ${tn(2.6)}/><path d="M50 20V104" stroke="${lo}" stroke-width="1.6" stroke-dasharray="1.6 1.4"/><path d="M25 42H44M56 42H75M25 64H44M56 64H75M25 86H44M56 86H75" ${tn(.8)} opacity=".4"/><rect x="29" y="66" width="12" height="2" rx="1" fill="${lo}" opacity=".6"/><rect x="59" y="66" width="12" height="2" rx="1" fill="${lo}" opacity=".6"/>`}[ty];
  const hang=["saree","jeans"].includes(ty)?"":`<path d="M50 9Q50 3 55 3Q59 3 59 7M26 24L50 9L74 24" fill="none" stroke="#9ca3af" stroke-width="1.3" stroke-linecap="round"/>`;
  const body=ty==="saree"?"":`<path d="${SIL[ty]}" fill="url(#g${k})" stroke="${ln}" stroke-width=".9" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 100 120" class="h-full w-full" role="img" aria-label="${esc(TYPES[ty])}"><defs><linearGradient id="g${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".5" stop-color="${c0}"/><stop offset="1" stop-color="${lo}"/></linearGradient></defs><ellipse cx="50" cy="116" rx="30" ry="2.6" fill="#000" opacity=".12"/>${hang}${body}${det}</svg>`}
const viewsOf=(p,c)=>{const chosen=p.cimgs&&Array.isArray(p.cimgs[SEL.cl])?p.cimgs[SEL.cl]:null;const list=chosen&&chosen.length?chosen:(p.imgs&&p.imgs.length?p.imgs:null);return list?list.map(u=>[u,p.t]):(isImg(p.col)?[[p.col,p.t]]:[[c||p.col,p.t,"f"],[c||p.col,p.t,"b"]])};
document.addEventListener("error",e=>{const t=e.target;if(t&&t.tagName==="IMG"&&t.dataset.b!==undefined){const d=document.createElement("div");d.className="h-full w-full";d.innerHTML=garment("#6b7280",t.dataset.b);t.replaceWith(d)}},true);
const colorsOf=p=>(p.clr||"").split(",").map(s=>{const i=s.lastIndexOf(":");if(i<1)return null;const n=s.slice(0,i).trim(),h=s.slice(i+1).trim();return/^#[0-9a-fA-F]{6}$/.test(h)&&n?{n,h}:null}).filter(Boolean);
const sizesOf=p=>(p.sz||"").split(",").map(s=>s.trim()).filter(Boolean);
const variantKey=(sz,cl)=>String(sz||"ফ্রি সাইজ")+"::"+String(cl||"ডিফল্ট");
const hasVariantStock=p=>!!(p&&p.vstk&&typeof p.vstk==="object"&&!Array.isArray(p.vstk));
const variantStock=(p,sz,cl)=>hasVariantStock(p)?(Number.isInteger(p.vstk[variantKey(sz,cl)])?p.vstk[variantKey(sz,cl)]:0):(Number.isFinite(Number(p.stk))?Number(p.stk):-1);
const variantCombos=p=>{const ss=sizesOf(p),cc=colorsOf(p).map(c=>c.n);return (ss.length?ss:["ফ্রি সাইজ"]).flatMap(s=>(cc.length?cc:["ডিফল্ট"]).map(c=>[s,c]))};
const totalStock=p=>hasVariantStock(p)?Object.values(p.vstk).reduce((n,v)=>n+Math.max(0,Number(v)||0),0):Number(p.stk);
const stkTxt=p=>{const n=totalStock(p);return n===0?"স্টক শেষ":(n>0&&n<=5?"মাত্র "+n.toLocaleString("en-IN")+" টি বাকি":"")};
const outOf=p=>(hasVariantStock(p)?variantCombos(p).every(([s,c])=>variantStock(p,s,c)===0):p.stk===0)||!!(PS[p.id]&&PS[p.id].s);
const variantStockText=(p,sz,cl)=>{const n=variantStock(p,sz,cl);return n===0?"এই সাইজ ও রং স্টকে নেই":n>0&&n<=5?"মাত্র "+n.toLocaleString("en-IN")+" টি বাকি":"স্টকে আছে"};

const stars=r=>"★".repeat(Math.round(r))+"☆".repeat(5-Math.round(r));

const searchNorm=value=>String(value||"").normalize("NFC").toLowerCase().replace(/[\u200b-\u200f\uFEFF]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const SEARCH_TERMS={পুরুষ:"ছেলেদের পোশাক men mens male",মহিলা:"মেয়েদের পোশাক women ladies female",শিশু:"বাচ্চাদের পোশাক kids children child",শার্ট:"shirt shirts formal casual", "টি-শার্ট":"t shirt tshirt tee polo",পাঞ্জাবি:"panjabi punjabi kurta",জিন্স:"jeans denim pants trousers",শাড়ি:"saree sari", "থ্রি-পিস":"three piece threepiece dress",কুর্তি:"kurti",জ্যাকেট:"jacket hoodie winter"};
function filtered(){
  const w=searchNorm(S.q).split(/\s+/).filter(Boolean);
  const r=P.filter(p=>{
    const c=S.c==="all"||(S.c==="new"&&p.c==="new")||(S.c==="sale"&&p.c==="sale")||(S.c==="local"&&!p.imp)||(S.c==="imp"&&p.imp);
    const categoryTerms=[p.b,p.cat,p.t&&TYPES[p.t]].filter(Boolean).map(x=>SEARCH_TERMS[x]||"").join(" ");
    const hay=searchNorm([p.b,p.m,p.cat,p.fab,p.fit,p.clr,p.sz,p.t&&TYPES[p.t],categoryTerms].join(" "));
    return c&&(!S.b||p.b===S.b)&&p.p>=S.min&&p.p<=S.max&&(!S.deal||p.o>p.p)&&(!S.cat||(S.cat==="__winter__"?(p.t==="jacket"||/শীত|জ্যাকেট|উইন্টার/i.test(p.b+" "+p.m)):p.cat===S.cat))&&(!S.fav||FAVS.has(p.id))&&w.every(x=>hay.includes(x));
  });
  if(S.sort==="new")r.sort((a,b)=>b.id-a.id);else if(S.sort==="pa")r.sort((a,b)=>a.p-b.p);else if(S.sort==="pd")r.sort((a,b)=>b.p-a.p);else if(S.sort==="rt")r.sort((a,b)=>b.r-a.r);else if(S.min>0||S.max<Infinity)r.sort((a,b)=>b.p-a.p);
  return r;
}

function stockModeOf(p){return ["double-banner","double-stock","one-stock","color-slider"].includes(p&&p.stockMode)?p.stockMode:"double-stock"}
function card(p){
  const out=outOf(p),cl=colorsOf(p),sz=sizesOf(p),low=stkTxt(p),mode=stockModeOf(p);
  const colorSlides=cl.map(x=>({name:x.n,src:p.cimgs&&p.cimgs[x.n]&&p.cimgs[x.n][0]})).filter(x=>x.src).slice(0,12);
  const productPhotos=(p.imgs||[]).filter(isImg).slice(0,12),doublePhotos=productPhotos.slice(0,2);
  const media=mode==="double-banner"
    ? (doublePhotos.length>1?'<div class="stock-double-media">'+doublePhotos.map((u,i)=>'<div class="stock-double-photo"><img src="'+u+'" alt="'+esc(p.m)+' · ছবি '+(i+1)+'" loading="lazy"></div>').join("")+'</div>':garment(doublePhotos[0]||p.col,p.t))
    : mode==="color-slider"
      ? '<div class="stock-color-media"><div class="stock-color-track">'+(colorSlides.length?colorSlides.map((x,i)=>'<div class="stock-color-slide"><img src="'+x.src+'" alt="'+esc(p.m)+' · '+esc(x.name)+'" loading="'+(i?'lazy':'eager')+'"><span>'+esc(x.name)+'</span></div>').join(""):garment(productPhotos[0]||p.col,p.t))+'</div>'+(colorSlides.length>1?'<span class="stock-color-hint">← রং দেখতে সোয়াইপ করুন →</span>':'')+'</div>'
      : garment(productPhotos[0]||p.col,p.t);
  return `<article data-open="${p.id}" data-stock-mode="${mode}" class="card stock-card stock-mode-${mode} flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white ${PS[p.id]&&PS[p.id].h?"opacity-50":""}">
    <div class="relative aspect-square bg-gray-50 p-4">
      <span class="product-badge">${p.o>p.p?Math.round((1-p.p/p.o)*100)+"% ছাড়":p.c==="new"?"নতুন":"কালেকশন"}</span><button type="button" data-fav="${p.id}" aria-label="ফেভারিটে যোগ করুন" aria-pressed="${FAVS.has(p.id)}" class="product-heart">${FAVS.has(p.id)?"♥":"♡"}</button>
      ${p.imp?`<span class="absolute right-2 top-2 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 cf-imp">ইম্পোর্টেড</span>`:""}${p.d?`<span class="absolute bottom-2 left-2 rounded-md bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">নমুনা</span>`:""}${out?`<div class="absolute inset-0 flex items-center justify-center bg-white/60"><span class="-rotate-12 rounded-lg bg-rose-600 px-3 py-1 text-sm font-bold text-white">স্টক শেষ</span></div>`:""}${ADM?`<button data-pm="${p.id}" aria-label="অপশন" class="absolute bottom-2 right-2 z-[1] flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg font-bold shadow ring-1 ring-gray-200">⋮</button>`:""}
      ${media}
    </div>
    <div class="flex flex-1 flex-col p-3">
      <div class="text-[11px] font-medium text-gray-500 cf-brand">${p.b}${p.cat?" · "+p.cat:""}</div>
      <h3 class="text-sm font-semibold leading-snug">${p.m}</h3>
      <div class="mt-1 text-[11px] text-amber-500 cf-rat">${p.r?stars(p.r)+` <span class="text-gray-400">(${bn(p.n)})</span>`:""}</div>
      <div class="mt-1 flex flex-wrap gap-1 cf-sz">${sz.slice(0,5).map(x=>`<span class="rounded border border-gray-200 px-1.5 py-0.5 text-[10px] text-gray-600">${x}</span>`).join("")}</div>
      <div class="mt-auto pt-2">
        <div class="flex items-center gap-1.5">${p.o>p.p?`<span class="text-xs text-gray-400 line-through">${fmt(p.o)}</span><span class="rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-bold text-rose-600">-${Math.round((1-p.p/p.o)*100)}%</span>`:""}<div class="text-base font-bold ${p.o>p.p?"text-rose-600":"text-gray-900"}">${fmt(p.p)}</div></div>${out?`<div class="stock-status out">স্টক শেষ</div>`:`<div class="stock-status">${low||"স্টকে আছে"}</div>`}
        <div class="cf-btn mt-2 w-full rounded-lg py-2.5 text-center text-xs font-semibold">${out?"বিস্তারিত দেখুন":"অর্ডার নিন ›"}</div>
      </div>
    </div></article>`;
}
function render(){
  const all=filtered(),list=S.open?all:all.slice(0,LIM);
  $("grid").innerHTML=list.map(card).join("");
  $("empty").classList.toggle("hidden",all.length>0);$("empty").textContent=S.fav?"আপনার পছন্দের তালিকায় এখনো কোনো পণ্য নেই।":"কোনো পণ্য পাওয়া যায়নি। বাজেট বা ফিল্টার বদলে দেখুন।";
  $("count").textContent=bn(all.length)+"টি পণ্য পাওয়া গেছে"+(S.b?" · "+S.b:"")+(S.deal?" · ধামাকা অফার":"");
  const m=$("more");m.classList.toggle("hidden",all.length<=LIM);m.classList.toggle("flex",all.length>LIM);
  $("moreT").textContent=S.open?"কম দেখুন":"আরও "+bn(all.length-LIM)+"টি পণ্য দেখুন";
  $("arr").style.transform=S.open?"rotate(180deg)":"";
  $("conds").innerHTML=(P.some(p=>p.o>p.p)?`<button class="pill ${S.deal?"on":""}" data-o="1" style="${S.deal?"":"border-color:#f59e0b;color:#b45309;background:#fffbeb"}">🔥 অফার</button>`:"")+CONDS.map(c=>`<button class="pill ${S.c===c[0]?"on":""}" data-c="${c[0]}">${c[1]}</button>`).join("");
  $("brands").innerHTML="<button type=\"button\" data-b=\"\" class=\"filter-chip "+(S.b===""?"is-active":"")+"\">সব পণ্য</button>"+[...new Set([...BR,...P.map(p=>p.b)])].map(b=>"<button type=\"button\" data-b=\""+esc(b)+"\" class=\"filter-chip "+(S.b===b?"is-active":"")+"\">"+esc(b)+"</button>").join("");
  $("ranges").innerHTML=RANGES.map((r,i)=>`<button class="pill ${S.rg===i?"on":""}" data-r="${i}">${r[0]}</button>`).join("");
  $("dealBtn").textContent=S.deal?"সব পণ্য দেখুন":OFR.btn;
  const n=cart.reduce((s,x)=>s+x.q,0);
  const navItems=[["home","⌂","হোম"],["search","⌕","পণ্য খুঁজুন"],["fav","♡","আমার পছন্দ"],["cart","▣","অর্ডার"],["wa","◉","WhatsApp"],["call","☎","কল"]];
  $("nav").innerHTML=navItems.map(x=>'<button data-n="'+x[0]+'" class="nav-item"><span class="nav-symbol">'+x[1]+'</span><span>'+tx("nav."+x[0],x[2])+'</span>'+(x[0]==="cart"&&n?'<i class="nav-count">'+bn(n)+'</i>':'')+'</button>').join("");
}
let ft;const feedback=(dl=400)=>{clearTimeout(ft);ft=setTimeout(()=>{const act=S.q||S.b||S.cat||S.c!=="all"||S.deal||S.min>0||S.max<Infinity;if(!act)return;const n=filtered().length;toast(n?n+"টি পণ্য পাওয়া গেছে ↓":"কোনো পণ্য পাওয়া যায়নি");const el=$("grid").parentElement,top=el.getBoundingClientRect().top;if(n&&(top>innerHeight*.5||top<-40))el.scrollIntoView({behavior:"smooth",block:"start"})},dl)};
const upd=()=>{S.open=false;render();feedback()};

$("q").addEventListener("input",e=>{S.q=searchNorm(e.target.value);upd()});
$("bud").addEventListener("input",e=>{
  const v=parseInt(e.target.value,10);S.rg=-1;
  if(v>0){S.min=0;S.max=v}else{S.min=0;S.max=Infinity;S.rg=0}
  upd();
});
$("conds").onclick=e=>{const o=e.target.closest("[data-o]");if(o){S.deal=!S.deal;upd();return}const b=e.target.closest("[data-c]");if(b){S.c=b.dataset.c;if(S.c==="all")S.deal=false;upd()}};
$("brands").onclick=e=>{const b=e.target.closest("[data-b]");if(b){S.b=S.b===b.dataset.b?"":b.dataset.b;upd()}};
$("ranges").onclick=e=>{const b=e.target.closest("[data-r]");if(!b)return;
  const i=+b.dataset.r,r=RANGES[i];S.rg=i;S.min=r[1];S.max=r[2];
  $("bud").value=(r[2]===Infinity||r[2]===0)?"":r[2];upd()};
$("dealBtn").onclick=()=>{S.deal=!S.deal;upd();if(S.deal)$("grid").scrollIntoView()};
$("more").onclick=()=>{S.open=!S.open;render();if(!S.open)$("grid").scrollIntoView()};
$("reset").onclick=()=>{Object.assign(S,{q:"",c:"all",b:"",cat:"",min:0,max:Infinity,rg:0,deal:false,open:false,fav:false,sort:"new"});$("q").value="";$("bud").value="";$("sort").value="new";render()};
$("grid").onclick=e=>{const pm=e.target.closest("[data-pm]");if(pm){productMenu(+pm.dataset.pm);return}const f=e.target.closest("[data-fav]");if(f){const id=+f.dataset.fav;FAVS.has(id)?FAVS.delete(id):FAVS.add(id);saveFavs();render();return}const o=e.target.closest("[data-open]");if(o)showDetail(+o.dataset.open)};

function openSheet(html){$("sheet").dataset.persistent="false";$("sheetBody").innerHTML=html;$("sheet").classList.remove("hidden");$("sheet").classList.add("flex")}
function closeSheet(){$("sheet").dataset.persistent="false";$("sheet").classList.add("hidden");$("sheet").classList.remove("flex")}
function cartSheet(){
  const items=cart.map((x,i)=>({x,i,p:byId(x.id)})).filter(o=>o.p);
  if(!items.length){openSheet(`<h3 class="mb-2 text-lg font-bold">কার্ট / অর্ডার</h3><p class="py-6 text-center text-gray-500">এখনো কোনো পণ্য যোগ করা হয়নি।</p>`);return}
  const total=items.reduce((n,o)=>n+o.p.p*o.x.q,0),invalid=items.some(o=>{const n=variantStock(o.p,o.x.sz,o.x.cl);return n===0||(n>0&&o.x.q>n)});
  openSheet(`<h3 class="mb-3 text-lg font-bold">অর্ডার নিশ্চিত করুন</h3>
  ${items.map(o=>`<div class="flex justify-between gap-3 border-b border-gray-100 py-2 text-sm"><div class="min-w-0"><b>${esc(o.p.m)}</b><div class="text-xs text-gray-500">${esc(o.x.sz||"")} ${esc(o.x.cl||"")} × ${o.x.q}</div></div><b class="shrink-0">${fmt(o.p.p*o.x.q)}</b></div>`).join("")}
  <div class="flex justify-between py-3 text-base font-bold"><span>মোট পণ্যমূল্য</span><span>${fmt(total)}</span></div>
  <form id="cartOrderForm" class="space-y-3">
   <label class="block text-xs font-medium">আপনার নাম *<input name="name" required maxlength="100" autocomplete="name" class="${CL}"></label>
   <label class="block text-xs font-medium">মোবাইল নম্বর *<input name="phone" required inputmode="tel" pattern="[0-9+() -]{10,20}" class="${CL}" placeholder="01XXXXXXXXX"></label>
   <label class="block text-xs font-medium">ডেলিভারি এলাকা *<select name="deliveryArea" required class="${CL}"><option value="">বাছাই করুন</option><option>শহরের মধ্যে</option><option>শহরের বাইরে</option></select></label>
   <label class="block text-xs font-medium">জেলা *<input name="district" required maxlength="60" class="${CL}"></label>
   <label class="block text-xs font-medium">উপজেলা / থানা *<input name="subdistrict" required maxlength="80" class="${CL}"></label>
   <label class="block text-xs font-medium">গ্রাম / এলাকা<input name="area" maxlength="100" class="${CL}"></label>
   <label class="block text-xs font-medium">সম্পূর্ণ ঠিকানা *<textarea name="address" required maxlength="500" class="${CL}" rows="3"></textarea></label>
   <label class="block text-xs font-medium">অতিরিক্ত নোট<textarea name="note" maxlength="500" class="${CL}" rows="2"></textarea></label>
   <p class="text-xs text-gray-600">অর্ডার পাঠানোর পর আমাদের প্রতিনিধি ফোন বা WhatsApp মেসেজে আপনার সঙ্গে যোগাযোগ করে অর্ডার ও ডেলিভারি চার্জ নিশ্চিত করবেন।</p>
   <button class="w-full rounded-xl bg-rose-700 py-3 font-semibold text-white" type="submit" ${invalid?"disabled":""}>${invalid?"স্টক যাচাই করুন":"অর্ডার নিশ্চিত করুন"}</button>
   <p id="cartOrderError" class="text-sm text-rose-600"></p>
  </form>`);
}
function contactSheet(){
  const m=`আসসালামু আলাইকুম, আমি ${CFG.shop}-এর পণ্য সম্পর্কে জানতে চাই।`;
  const tel=String(CFG.tel||"").replace(/[^\d+]/g,""),wa=String(CFG.wa||"").replace(/\D/g,""),email=String(CFG.email||"");
  const telOk=/^\+?\d{7,18}$/.test(tel),waOk=/^\d{7,15}$/.test(wa),emailOk=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&!email.includes("yourshop.com");
  const addrOk=!!CFG.addr&&!CFG.addr.includes("আপনার দোকানের");
  const links=[telOk?`<a href="tel:${tel}" class="rounded-xl border border-gray-900 py-3 text-center font-semibold">📞 কল করুন</a>`:"",waOk?`<a href="https://wa.me/${wa}?text=${encodeURIComponent(m)}" target="_blank" rel="noopener" class="rounded-xl bg-emerald-600 py-3 text-center font-semibold text-white">💬 WhatsApp</a>`:"",emailOk?`<a href="mailto:${email}?subject=${encodeURIComponent(CFG.shop)}&body=${encodeURIComponent(m)}" class="rounded-xl border-2 border-blue-200 bg-blue-50 py-3 text-center font-semibold text-blue-700">✉️ ইমেইল</a>`:"",addrOk?`<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CFG.addr)}" target="_blank" rel="noopener" class="rounded-xl bg-gray-100 py-3 text-center font-semibold">🗺️ ম্যাপ</a>`:""].filter(Boolean);
  openSheet(`<h3 class="mb-1 text-lg font-bold">${CFG.shop}</h3>${addrOk?`<p class="mb-4 text-sm text-gray-600">📍 ${esc(CFG.addr)}</p>`:""}${links.length?`<div class="grid grid-cols-2 gap-3">${links.join("")}</div>`:'<p class="py-4 text-sm text-gray-600">যোগাযোগের তথ্য শিগগিরই যোগ করা হবে।</p>'}
  ${ADM?`<button data-adm class="mt-6 block w-full text-center text-xs text-gray-400">সেটিংস খুলুন</button>`:""}`)
}
$("sheetBody").onclick=e=>{
  const qq=e.target.closest("[data-qd],[data-qu]");if(qq){const i=+(qq.dataset.qd||qq.dataset.qu),x=cart[i];if(x){const p=byId(x.id),n=variantStock(p,x.sz,x.cl),next=Math.max(1,Math.min(9,x.q+(qq.dataset.qu?1:-1)));if(qq.dataset.qu&&n>=0&&next>n){toast("এই ভ্যারিয়েন্টে আর স্টক নেই");return}x.q=next;save();render()}cartSheet();return}
  const b=e.target.closest("[data-rm]");if(b){cart.splice(+b.dataset.rm,1);save();render();cartSheet();return}
  const t=e.target.closest("[data-adm],[data-s],[data-do],[data-del],[data-edit],[data-pa],[data-sm],[data-sync],[data-sync-pending], [data-order-status]");if(t)adminAct(t)};
$("nav").onclick=e=>{const b=e.target.closest("[data-n]");if(!b)return;
  const n=b.dataset.n;
  if(n==="home"){hideDetail();S.fav=false;$("filters").classList.remove("search-mode");window.scrollTo({top:0,behavior:"smooth"});render()}
  if(n==="search"){hideDetail();$("filters").classList.add("search-mode");$("filters").scrollIntoView({behavior:"smooth"});setTimeout(()=>$("q").focus(),250)}
  if(n==="fav"){hideDetail();S.fav=!S.fav;S.open=false;render();$("gridSec").scrollIntoView({behavior:"smooth"});toast(S.fav?"আমার পছন্দ দেখানো হচ্ছে":"সব পণ্য দেখানো হচ্ছে")}
  if(n==="cart")cartSheet();
  if(n==="wa"){const number=String(CFG.wa||"").replace(/\D/g,"");if(/^\d{7,15}$/.test(number))window.open("https://wa.me/"+number,"_blank","noopener,noreferrer");else contactSheet()}
  if(n==="call"){const number=String(CFG.tel||"").replace(/[^\d+]/g,"");if(/^\+?\d{7,18}$/.test(number))location.href="tel:"+number;else contactSheet()}
  if(n==="contact")contactSheet();if(n==="settings")settingsSheet()};

/* ---------- পণ্যের বিস্তারিত পেজ ---------- */
let cur=null,REVIEW_RATING=0;
const row=(k,v)=>v?`<div class="detail-row"><span>•</span><span>${k}: ${v}</span></div>`:"";
function related(p){return P.filter(x=>x.id!==p.id).map(x=>({x,s:Math.abs(x.p-p.p)/p.p-(x.b===p.b?.25:0)-(x.c===p.c?.05:0)})).sort((a,b)=>a.s-b.s).slice(0,8).map(o=>o.x)}
function hideDetail(){$("detail").classList.add("hidden");document.body.style.overflow=""}
window.addEventListener("popstate",hideDetail);
const D_EXCH="🔄 সাইজ না মিললে এক্সচেঞ্জের নিয়ম ও সময় দোকানে জানুন।",D_SG="বুকের মাপ (ইঞ্চি, আনুমানিক): S ৩৬–৩৮ · M ৩৮–৪০ · L ৪০–৪২ · XL ৪২–৪৪ · XXL ৪৪–৪৬\nদোকানে মাপ যাচাই করে নেওয়া ভালো।";
let SEL={id:-1,sz:"",cl:""};
const selHex=p=>{const c=colorsOf(p).find(c=>c.n===SEL.cl);return isImg(p.col)||!c?p.col:c.h};
function showDetail(id,keep){
  const p=byId(id);if(!p)return;
  if(SEL.id!==id){const c0=colorsOf(p)[0];SEL={id,sz:"",cl:c0?c0.n:""};REVIEW_RATING=0}
  const cl=colorsOf(p),sz=sizesOf(p),hex=selHex(p),selectedSize=SEL.sz||(sz[0]||"ফ্রি সাইজ"),selectedColor=SEL.cl||(cl[0]?.n||"ডিফল্ট"),selectedStock=variantStock(p,selectedSize,selectedColor),out=outOf(p)||selectedStock===0,low=variantStockText(p,selectedSize,selectedColor);
  const d=$("detail"),was=!d.classList.contains("hidden"),top=keep?d.scrollTop:0;cur=id;
  const q=`আসসালামু আলাইকুম, আমি "${p.b} – ${p.m}" (${fmt(p.p)})`+(SEL.sz?`, সাইজ ${SEL.sz}`:"")+(SEL.cl?`, রং ${SEL.cl}`:"")+` সম্পর্কে জানতে চাই।`;
  const detailTel=String(CFG.tel||"").replace(/[^\\d+]/g,""),detailWa=String(CFG.wa||"").replace(/\\D/g,""),detailEmail=String(CFG.email||"");
  const detailTelOk=/^\\+?\\d{7,18}$/.test(detailTel),detailWaOk=/^\\d{7,15}$/.test(detailWa),detailEmailOk=/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(detailEmail)&&!detailEmail.includes("yourshop.com");
  const wa=detailWaOk?`https://wa.me/${detailWa}?text=`+encodeURIComponent(q):"";
  const mail=detailEmailOk?`mailto:${detailEmail}?subject=`+encodeURIComponent(p.b+" – "+p.m)+"&body="+encodeURIComponent(q):"";
  const infoPairs=[["ক্যাটাগরি",p.b],["শ্রেণি",p.cat],["ফ্যাব্রিক",p.fab],["ফিট / স্টাইল",p.fit],["ধোয়ার নিয়ম",p.care],["উৎস",p.imp?"ইম্পোর্টেড":"দেশি"],["উপলব্ধ সাইজ",sz.join(", ")],["অবস্থা",p.c==="new"?"নতুন আগমন":"সেল / ক্লিয়ারেন্স"]].filter(x=>x[1]);
  const infoHtml=infoPairs.map(x=>'<div class="detail-row"><span>•</span><span>'+esc(x[0])+': '+esc(x[1])+'</span></div>').join("");
  const colorHtml=cl.length?'<section class="detail-colors"><h2>রং নির্বাচন করুন</h2><div class="color-chip-row">'+cl.map(c=>'<button type="button" data-cl="'+esc(c.n)+'" aria-label="রং নির্বাচন করুন: '+esc(c.n)+'" title="রং বাছুন" aria-pressed="'+(c.n===SEL.cl)+'" class="color-choice '+(c.n===SEL.cl?"is-selected":"")+'"><span class="color-choice-dot" style="background:'+c.h+'"></span></button>').join("")+'</div></section>':"";
  const districts=[["Bagerhat","বাগেরহাট"],["Bandarban","বান্দরবান"],["Barguna","বরগুনা"],["Barishal","বরিশাল"],["Bhola","ভোলা"],["Bogura","বগুড়া"],["Brahmanbaria","ব্রাহ্মণবাড়িয়া"],["Chandpur","চাঁদপুর"],["Chapainawabganj","চাঁপাইনবাবগঞ্জ"],["Chattogram","চট্টগ্রাম"],["Chuadanga","চুয়াডাঙ্গা"],["Coxs Bazar","কক্সবাজার"],["Cumilla","কুমিল্লা"],["Dhaka","ঢাকা"],["Dinajpur","দিনাজপুর"],["Faridpur","ফরিদপুর"],["Feni","ফেনী"],["Gaibandha","গাইবান্ধা"],["Gazipur","গাজীপুর"],["Gopalganj","গোপালগঞ্জ"],["Habiganj","হবিগঞ্জ"],["Jamalpur","জামালপুর"],["Jashore","যশোর"],["Jhalokati","ঝালকাঠি"],["Jhenaidah","ঝিনাইদহ"],["Joypurhat","জয়পুরহাট"],["Khagrachhari","খাগড়াছড়ি"],["Khulna","খুলনা"],["Kishoreganj","কিশোরগঞ্জ"],["Kurigram","কুড়িগ্রাম"],["Kushtia","কুষ্টিয়া"],["Lakshmipur","লক্ষ্মীপুর"],["Lalmonirhat","লালমনিরহাট"],["Madaripur","মাদারীপুর"],["Magura","মাগুরা"],["Manikganj","মানিকগঞ্জ"],["Meherpur","মেহেরপুর"],["Moulvibazar","মৌলভীবাজার"],["Munshiganj","মুন্সিগঞ্জ"],["Mymensingh","ময়মনসিংহ"],["Naogaon","নওগাঁ"],["Narail","নড়াইল"],["Narayanganj","নারায়ণগঞ্জ"],["Narsingdi","নরসিংদী"],["Natore","নাটোর"],["Netrokona","নেত্রকোণা"],["Nilphamari","নীলফামারী"],["Noakhali","নোয়াখালী"],["Pabna","পাবনা"],["Panchagarh","পঞ্চগড়"],["Patuakhali","পটুয়াখালী"],["Pirojpur","পিরোজপুর"],["Rajbari","রাজবাড়ী"],["Rajshahi","রাজশাহী"],["Rangamati","রাঙামাটি"],["Rangpur","রংপুর"],["Satkhira","সাতক্ষীরা"],["Shariatpur","শরীয়তপুর"],["Sherpur","শেরপুর"],["Sirajganj","সিরাজগঞ্জ"],["Sunamganj","সুনামগঞ্জ"],["Sylhet","সিলেট"],["Tangail","টাঙ্গাইল"],["Thakurgaon","ঠাকুরগাঁও"]];const districtOptions=districts.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join("");
  const sizeHtml=sz.length?'<label class="order-field">সাইজ *<select id="orderSize" name="size" required><option value="">সাইজ বাছাই করুন</option>'+sz.map(s=>'<option value="'+esc(s)+'" '+(s===SEL.sz?"selected":"")+'>'+esc(s)+'</option>').join("")+'</select></label><p id="szerr" class="hidden mt-2 text-xs font-semibold text-rose-600">দয়া করে একটি সাইজ বাছুন</p><details id="sg" class="order-size-guide"><summary class="cursor-pointer font-semibold">সাইজ গাইড দেখুন</summary><p class="mt-2 whitespace-pre-line">'+tx("size.guide",D_SG)+'</p></details>':'<label class="order-field">সাইজ<input name="size" value="ফ্রি সাইজ" readonly></label>';
  const productViews=viewsOf(p,hex),mainView=productViews[0]||[hex,p.t];
  const thumbs=productViews.map((v,i)=>'<button type="button" data-gi="'+i+'" aria-label="ছবি '+(i+1)+'">'+garment(v[0],v[1],v[2])+'</button>').join("");
  const ratingHtml=p.r?'<div class="detail-rating">'+stars(p.r)+' <span>'+p.r.toLocaleString("en-IN")+' ('+bn(p.n)+' রিভিউ)</span></div>':'';
  const oldPrice=p.o>p.p?'<span class="old-price">'+fmt(p.o)+'</span><span class="discount-pill">'+Math.round((1-p.p/p.o)*100)+'% ছাড়</span>':"";
  const detailContactLinks=[detailEmailOk?'<a href="'+mail+'" class="flex h-16 items-center justify-center gap-2 rounded-xl border border-gray-200 text-sm font-bold">✉️ ইমেইল</a>':"",detailWaOk?'<a href="'+wa+'" target="_blank" rel="noopener" class="wa flex h-16 items-center justify-center gap-2 rounded-xl text-sm font-bold text-white">💬 WhatsApp</a>':"",detailTelOk?'<a href="tel:'+detailTel+'" class="col-span-2 block rounded-xl border border-gray-200 py-3 text-center text-sm font-bold">📞 '+detailTel+'</a>':""].filter(Boolean);
  const contactHtml='<section class="detail-contact"><h2>যোগাযোগ করুন</h2>'+(detailContactLinks.length?'<div class="grid grid-cols-2 gap-3">'+detailContactLinks.join("")+'</div>':'<p class="text-sm text-gray-600">যোগাযোগের তথ্য শিগগিরই যোগ করা হবে।</p>')+'</section>';
  const relatedHtml=related(p).map(card).join("");
  d.innerHTML='<div class="detail-toolbar"><button type="button" data-back aria-label="পেছনে যান">‹</button><span>'+esc(p.m)+'</span>'+(ADM?'<button type="button" data-pm="'+p.id+'" aria-label="অপশন">⋮</button>':"")+'</div>'+
  '<div class="detail-content"><div id="dmain">'+garment(mainView[0],mainView[1],mainView[2])+'</div><div class="detail-thumbnails">'+thumbs+'</div>'+
  '<div class="detail-meta">'+esc(p.b)+(p.cat?' · '+esc(p.cat):"")+'</div><h1 class="detail-product-title">'+esc(p.m)+'</h1>'+ratingHtml+
  '<div class="detail-price">'+fmt(p.p)+oldPrice+'</div><div id="detailVariantStock" class="detail-stock">'+(out?"স্টক শেষ":low)+'</div>'+
  (out?'<div class="detail-stock-out">এই পণ্যটি এখন স্টকে নেই।</div>':"")+
  '<section class="detail-info-card"><h2>পণ্যের বিস্তারিত</h2>'+infoHtml+(p.note?'<p class="detail-product-note">'+esc(p.note)+'</p>':"")+'</section>'+
  colorHtml+

  '<div class="detail-exchange">'+tx("exch.note",D_EXCH)+'</div>'+
  '<section class="product-order-card"><h2>অর্ডার ফর্ম</h2><form id="productOrderForm" class="product-order-form">'+
  '<label class="order-field">আপনার নাম *<input name="customerName" required maxlength="100" autocomplete="name" placeholder="আপনার পুরো নাম লিখুন"></label>'+
  '<label class="order-field">মোবাইল নম্বর *<input name="phone" required inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX" pattern="[0-9+ -]{10,18}"></label>'+
  '<fieldset class="order-field order-delivery-area"><legend>ডেলিভারি এলাকা *</legend><div class="order-choice-grid"><label><input type="radio" name="deliveryArea" value="শহরের মধ্যে" required><span>শহরের মধ্যে</span></label><label><input type="radio" name="deliveryArea" value="শহরের বাইরে" required><span>শহরের বাইরে</span></label></div><small>ডেলিভারি চার্জ ঠিকানা অনুযায়ী অর্ডার নিশ্চিত করার সময় জানানো হবে।</small></fieldset>'+
  '<label class="order-field">জেলা *<select name="district" required><option value="">জেলা বাছাই করুন</option>'+districtOptions+'</select></label>'+
  '<div class="order-two-col"><label class="order-field">উপজেলা / থানা *<input name="subdistrict" required placeholder="উপজেলা বা থানা"></label><label class="order-field">গ্রাম / এলাকা (ঐচ্ছিক)<input name="area" placeholder="গ্রাম বা এলাকার নাম"></label></div>'+
  '<label class="order-field">বিস্তারিত ঠিকানা ও কাছাকাছি স্থান *<textarea name="address" required placeholder="বাড়ির নম্বর, রাস্তা, পরিচিত স্থান লিখুন"></textarea></label>'+
  sizeHtml+'<input type="hidden" name="color" value="'+esc(SEL.cl)+'">'+
  '<label class="order-field">পরিমাণ *<div class="quantity-stepper"><button type="button" data-qty="-1" aria-label="পরিমাণ কমান">−</button><input id="orderQuantity" class="order-qty" name="quantity" type="number" min="1" max="9" value="1" required><button type="button" data-qty="1" aria-label="পরিমাণ বাড়ান">＋</button></div></label>'+

  '<label class="order-field">অতিরিক্ত কিছু বলার থাকলে (ঐচ্ছিক)<textarea name="note" placeholder="কোনো বিশেষ কথা থাকলে এখানে লিখুন"></textarea></label>'+
  '<button type="button" data-add-more '+(out?'disabled':"")+' class="order-add-more">＋ আরও পণ্য একসাথে অর্ডার করুন</button></form>'+
  '<div class="order-summary"><div><span>পণ্যের মূল্য</span><strong>'+fmt(p.p)+'</strong></div><div><span>পরিমাণসহ মোট</span><strong id="orderSubtotal">'+fmt(p.p)+'</strong></div><div><span>ডেলিভারি চার্জ</span><strong>ঠিকানা অনুযায়ী জানানো হবে</strong></div><div class="order-summary-final"><span>চূড়ান্ত মোট</span><strong id="orderFinalTotal">'+fmt(p.p)+'</strong></div><p>জেলা ও ঠিকানা অনুযায়ী ডেলিভারি চার্জ নিশ্চিত করে চূড়ান্ত মোট জানানো হবে।</p></div>'+
  '<p class="order-payment-note">পেমেন্ট: অর্ডার নিশ্চিত করার সময় জানানো হবে।</p>'+
  '<button class="order-submit" type="submit" form="productOrderForm" '+(out?'disabled':"")+'>'+(out?"স্টক শেষ":"অর্ডার কনফার্ম করুন")+'</button>'+
  '<p class="order-note">অর্ডার পাঠানোর পর আমাদের প্রতিনিধি ফোন বা WhatsApp মেসেজে আপনার সঙ্গে যোগাযোগ করে অর্ডার ও ডেলিভারি চার্জ নিশ্চিত করবেন।</p></section>'+
  '<section class="detail-delivery"><strong>🚚 পাঠানো ও ডেলিভারি</strong>ডেলিভারি চার্জ ও সম্ভাব্য সময় আপনার ঠিকানা অনুযায়ী অর্ডার নিশ্চিত করার সময় জানানো হবে। কোনো সমস্যা হলে দোকানের সঙ্গে যোগাযোগ করুন।</section>'+
  '<section class="detail-reviews"><h2>রেটিং ও মন্তব্য</h2><div class="review-stars" aria-label="রেটিং দিন">'+[1,2,3,4,5].map(i=>'<button type="button" data-rating="'+i+'" aria-label="'+i+' তারা" class="'+(REVIEW_RATING>=i?"is-picked":"")+'">★</button>').join("")+'</div><p class="review-muted">এখনও কোনো মতামত প্রকাশিত হয়নি। আপনার অভিজ্ঞতা আমাদের জানান।</p><form id="reviewForm" class="review-form"><input name="reviewer" maxlength="80" placeholder="আপনার নাম (ঐচ্ছিক)"><textarea name="review" required maxlength="1200" placeholder="পণ্যটি সম্পর্কে আপনার মতামত লিখুন"></textarea><button type="submit">মতামত পাঠান</button></form><p class="order-note">মতামতটি দোকানের WhatsApp নম্বরে পাঠানো হবে।</p></section>'+
  contactHtml+'<section class="detail-related"><h2>আপনার আরও পছন্দ হতে পারে</h2><div class="grid grid-cols-2 gap-3">'+relatedHtml+'</div></section></div>';

  d.classList.remove("hidden");document.body.style.overflow="hidden";d.scrollTop=top;
  if(!was)try{history.pushState({d:1},"")}catch(e){}
}
$("detail").onclick=e=>{
  const pm=e.target.closest("[data-pm]");if(pm){productMenu(+pm.dataset.pm);return}
  const rating=e.target.closest("[data-rating]");if(rating){REVIEW_RATING=Math.max(1,Math.min(5,Number(rating.dataset.rating)||0));$("detail").querySelectorAll("[data-rating]").forEach(b=>b.classList.toggle("is-picked",Number(b.dataset.rating)<=REVIEW_RATING));return}
  if(e.target.closest("[data-back]")){history.state&&history.state.d?history.back():hideDetail();return}
  const c=e.target.closest("[data-cl]");if(c){SEL.cl=c.dataset.cl;showDetail(cur,true);return}
  const z=e.target.closest("[data-sz]");if(z){SEL.sz=SEL.sz===z.dataset.sz?"":z.dataset.sz;showDetail(cur,true);return}
  if(e.target.closest("[data-sg]")){const g=$("sg");if(g){g.open=true;g.scrollIntoView({behavior:"smooth",block:"center"})}return}
  if(e.target.closest("[data-add]")){const p=byId(cur);if(!p||outOf(p))return;if(sizesOf(p).length&&!SEL.sz){$("szerr").classList.remove("hidden");$("szrow").scrollIntoView({behavior:"smooth",block:"center"});return}if(!addToCart(cur,SEL.sz,SEL.cl))return;toast("✅ কার্টে যোগ হয়েছে – নিচের মেনুর কার্ট দেখুন");render();return}
  const gi=e.target.closest("[data-gi]");if(gi){const p=byId(cur),v=viewsOf(p,selHex(p))[+gi.dataset.gi];$("dmain").innerHTML=garment(v[0],v[1],v[2]);return}
  const o=e.target.closest("[data-open]");if(o)showDetail(+o.dataset.open)};
$("detail").addEventListener("change",e=>{if(e.target&&e.target.id==="orderSize"){SEL.sz=e.target.value;const p=byId(cur),n=variantStock(p,SEL.sz,SEL.cl),box=$("detailVariantStock");if(box)box.textContent=variantStockText(p,SEL.sz,SEL.cl);const submit=$("productOrderForm")?.querySelector('[type="submit"]');if(submit){submit.disabled=n===0;submit.textContent=n===0?"স্টক শেষ":"অর্ডার কনফার্ম করুন"}}});
$("detail").addEventListener("click",e=>{const more=e.target.closest("[data-add-more]");if(more){const p=byId(cur);if(!p||outOf(p))return;if(sizesOf(p).length&&!SEL.sz){toast("দয়া করে সাইজ বেছে নিন");$("orderSize").focus();return}const qty=Math.max(1,Math.min(9,Number($("orderQuantity")?.value)||1));if(!addToCart(cur,SEL.sz,SEL.cl,qty))return;render();toast("✅ পণ্যটি কার্টে যোগ হয়েছে। আরও পণ্য বেছে নিতে পারেন।");return}const step=e.target.closest("[data-qty]");if(!step)return;const input=$("orderQuantity");if(!input)return;input.value=String(Math.max(1,Math.min(9,(Number(input.value)||1)+Number(step.dataset.qty))));const p=byId(cur),qty=Number(input.value),total=$("orderSubtotal"),final=$("orderFinalTotal");if(p&&total)total.textContent=fmt(p.p*qty);if(p&&final)final.textContent=fmt(p.p*qty)});
$("detail").addEventListener("input",e=>{if(e.target&&e.target.id==="orderQuantity"){const p=byId(cur),qty=Math.max(1,Math.min(9,Number(e.target.value)||1)),total=$("orderSubtotal"),final=$("orderFinalTotal");if(p&&total)total.textContent=fmt(p.p*qty);if(p&&final)final.textContent=fmt(p.p*qty)}});
function showLastOrder(orderId){
 const saved=ls("lastOrderReceipt",null),id=orderId||(saved&&saved.orderId);
 if(!id){toast("এখনো কোনো অর্ডার কনফার্মেশন পাওয়া যায়নি");return}
 const msg="আপনার অর্ডারের অনুরোধটি আমরা পেয়েছি। অর্ডারের তথ্য, পণ্যের প্রাপ্যতা ও ডেলিভারি চার্জ যাচাই করে আমাদের প্রতিনিধি আপনার দেওয়া মোবাইল নম্বরে ফোন বা WhatsApp মেসেজের মাধ্যমে অর্ডারটি চূড়ান্তভাবে নিশ্চিত করবেন।";
 openSheet(`<div class="py-5 text-center"><div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-700">✓</div><h3 class="mt-3 text-xl font-bold text-emerald-700">আপনার অর্ডারের অনুরোধ গ্রহণ করা হয়েছে</h3><p class="mt-3 text-sm leading-6 text-gray-700">${msg}</p><p class="mt-4 text-xs text-gray-500">আপনার অর্ডার নম্বর</p><p class="my-2 text-lg font-bold">${esc(id)}</p><button data-do="closeorder" class="mt-5 w-full rounded-xl bg-gray-900 py-3 font-semibold text-white">ঠিক আছে</button></div>`);
 $("sheet").dataset.persistent="true";
}
let lastOrderAttempt=null;
async function sendOrder(customer,items,errorNode,submitButton){
 if(submitButton){submitButton.disabled=true;submitButton.textContent="অর্ডার সংরক্ষণ হচ্ছে…"}
 if(errorNode)errorNode.textContent="";
 try{
  const fingerprint=JSON.stringify({customer,items});
  if(!lastOrderAttempt||lastOrderAttempt.fingerprint!==fingerprint){
   const bytes=new Uint8Array(16);crypto.getRandomValues(bytes);bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
   const hex=[...bytes].map(x=>x.toString(16).padStart(2,"0")).join("");
   lastOrderAttempt={fingerprint,requestId:hex.slice(0,8)+"-"+hex.slice(8,12)+"-"+hex.slice(12,16)+"-"+hex.slice(16,20)+"-"+hex.slice(20)};
  }
  const r=await fetch("/api/orders",{method:"POST",headers:{"content-type":"application/json"},credentials:"same-origin",body:JSON.stringify({customer,items,requestId:lastOrderAttempt.requestId})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.confirmed)throw new Error(j.error||"অর্ডার নিশ্চিত করা যায়নি");
  lastOrderAttempt=null;cart=[];save();render();hideDetail();closeSheet();
  lsSet("lastOrderReceipt",{orderId:j.orderId,createdAt:new Date().toISOString()});
  showLastOrder(j.orderId);
 }catch(e){if(errorNode)errorNode.textContent=e.message||"সার্ভারের সাথে যোগাযোগ করা যায়নি";else toast(e.message||"অর্ডার ব্যর্থ");if(submitButton){submitButton.disabled=false;submitButton.textContent="অর্ডার নিশ্চিত করুন"}}
}
$("detail").addEventListener("submit",async e=>{
 const form=e.target;if(!form||!["productOrderForm","reviewForm"].includes(form.id))return;e.preventDefault();
 const p=byId(cur);if(!p)return;const data=new FormData(form);
 if(form.id==="reviewForm"){
  const waNo=String(CFG.wa||"").replace(/\D/g,"");if(!/^\d{7,15}$/.test(waNo)){toast("এই মুহূর্তে মতামত পাঠানোর ব্যবস্থা নেই। অনুগ্রহ করে সরাসরি যোগাযোগ করুন।");return}
  const message="আসসালামু আলাইকুম, "+CFG.shop+"-এর পণ্য "+p.m+" সম্পর্কে আমার মতামত:\\nরেটিং: "+(REVIEW_RATING?REVIEW_RATING+" / 5":"উল্লেখ নেই")+"\\nনাম: "+(data.get("reviewer")||"নাম উল্লেখ নেই")+"\\nমতামত: "+data.get("review");
  window.open("https://wa.me/"+waNo+"?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");toast("মতামত WhatsApp-এ পাঠানোর জন্য প্রস্তুত");return;
 }
 const size=String(data.get("size")||""),color=String(data.get("color")||"");
 if(sizesOf(p).length&&!size){toast("দয়া করে পণ্যের সাইজ বেছে নিন");$("orderSize").focus();return}
 const qty=Math.min(9,Math.max(1,Number(data.get("quantity"))||1)),stock=variantStock(p,size,color);
 if(stock===0||(stock>0&&qty>stock)){toast(stock===0?"এই সাইজ ও রং স্টকে নেই":"স্টকে আছে "+stock+" টি — পরিমাণ কমান");return}
 const customer={name:data.get("customerName"),phone:data.get("phone"),deliveryArea:data.get("deliveryArea"),district:data.get("district"),subdistrict:data.get("subdistrict"),area:data.get("area"),address:data.get("address"),note:data.get("note")};
 await sendOrder(customer,[{id:p.id,size,color,quantity:qty}],null,form.querySelector('[type="submit"]'));
});
$("sheetBody").addEventListener("submit",async e=>{
 const form=e.target;if(!form||form.id!=="cartOrderForm")return;e.preventDefault();
 const data=new FormData(form),customer={name:data.get("name"),phone:data.get("phone"),deliveryArea:data.get("deliveryArea"),district:data.get("district"),subdistrict:data.get("subdistrict"),area:data.get("area"),address:data.get("address"),note:data.get("note")};
 const items=cart.map(x=>({id:x.id,size:x.sz,color:x.cl,quantity:x.q}));
 await sendOrder(customer,items,$("cartOrderError"),form.querySelector('[type="submit"]'));
});

/* ---------- অ্যাডমিন / সেটিংস ---------- */
const CL="mt-1 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-blue-500";
const inp=(id,l,ph,t)=>`<label class="block text-xs font-medium text-gray-600">${l}<input id="${id}" type="${t||"text"}" ${t==="number"?'inputmode="numeric"':""} placeholder="${ph||""}" class="${CL}"></label>`;
const sel=(id,l,o)=>`<label class="block text-xs font-medium text-gray-600">${l}<select id="${id}" class="${CL}">${o.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join("")}</select></label>`;
const btn=(a,t,c)=>`<button data-do="${a}" class="mt-4 w-full rounded-xl py-3 font-semibold ${c||"bg-gray-900 text-white"}">${t}</button>`;
const back=`<button data-s="menu" class="mb-3 text-sm font-medium text-blue-600">← সেটিংস</button>`;
function adminLogin(){const first=!API_OK&&!ls("ph",null);openSheet(`<h3 class="mb-3 text-lg font-bold">${first?"নতুন অ্যাডমিন পিন তৈরি করুন":"অ্যাডমিন লগইন"}</h3>${inp("pin",first?"নতুন পিন (কমপক্ষে ৬ অক্ষর)":(API_OK?"অ্যাডমিন পাসওয়ার্ড":"পিন"),"","password")}${first?`<div class="mt-3">${inp("pin2","পিন আবার লিখুন","","password")}</div>`:""}<p id="err" class="mt-2 text-sm text-rose-600"></p>${btn(first?"setup":"login",first?"পিন সেট করে ঢুকুন":"লগইন")}`)}
async function integrationsView(){
 openSheet(`<h3 class="mb-2 text-lg font-bold">🔗 ডেটাবেস ও Google Sheets</h3><p class="text-sm text-gray-500">সংযোগের অবস্থা যাচাই হচ্ছে…</p>`);
 try{const r=await fetch("/api/integrations",{credentials:"same-origin"}),j=await r.json();if(!r.ok)throw new Error(j.error||"স্ট্যাটাস পাওয়া যায়নি");
 openSheet(`<h3 class="mb-3 text-lg font-bold">🔗 ইন্টিগ্রেশন স্ট্যাটাস</h3>
 <div class="rounded-xl border p-3"><b>MongoDB Atlas</b><p class="mt-1 text-sm">${j.mongo.connected?"সংযুক্ত ও Ping সফল":j.mongo.configured?"কনফিগার করা, কিন্তু সংযোগ ব্যর্থ":"MONGODB_URI সেট করা নেই"}</p><small class="text-gray-500">Database: ${esc(j.mongo.database)} · মোট অর্ডার: ${j.mongo.totalOrders||0} · Sheets Sync বাকি: ${j.mongo.pendingOrders||0}</small></div>
 <div class="mt-3 rounded-xl border p-3"><b>Google Sheets</b><p class="mt-1 text-sm">${j.googleSheets.connected?"সংযুক্ত ও API পরীক্ষা সফল":j.googleSheets.configured?"Credentials আছে, কিন্তু API সংযোগ ব্যর্থ":"Credentials অসম্পূর্ণ"}</p><small class="text-gray-500">Tab: ${esc(j.googleSheets.tab)}${j.googleSheets.error?" · "+esc(j.googleSheets.error):""}</small></div>
 <p class="mt-3 text-xs text-gray-500">কোনো API key বা private key ওয়েবসাইটে দেখানো হয় না। এগুলো Netlify Environment Variables-এ রাখতে হবে।</p><button data-s="menu" class="mt-4 w-full rounded-xl border py-3">← অ্যাডমিন মেনু</button>`);
 }catch(e){openSheet(`<h3 class="text-lg font-bold">ইন্টিগ্রেশন স্ট্যাটাস</h3><p class="mt-3 text-sm text-rose-600">${esc(e.message)}</p>`)}
}
async function ordersView(){
 openSheet(`<h3 class="text-lg font-bold">🧾 অর্ডার ম্যানেজমেন্ট</h3><p class="py-5 text-sm text-gray-500">MongoDB থেকে অর্ডার লোড হচ্ছে…</p>`);
 try{
  await fetch("/api/orders/sync-pending",{method:"POST",headers:{"content-type":"application/json","x-csrf-token":CSRF},credentials:"same-origin"}).catch(()=>{});
  const r=await fetch("/api/orders?limit=100",{credentials:"same-origin"}),j=await r.json();if(!r.ok)throw new Error(j.error||"অর্ডার লোড হয়নি");
 const rows=j.orders||[],pending=rows.filter(o=>o.sheetSync?.status!=="synced").length;
 openSheet(`<h3 class="mb-2 text-lg font-bold">🧾 অর্ডার ম্যানেজমেন্ট (${rows.length})</h3>
 <div class="mb-3 rounded-xl border p-3 text-sm">Sheets Sync বাকি: <b>${pending}</b><button data-sync-pending class="mt-2 w-full rounded-lg border py-2 font-semibold">সব Pending অর্ডার আবার Sync করুন</button></div>
 ${rows.length?rows.map(o=>`<article class="mb-3 rounded-xl border p-3"><div class="flex flex-wrap justify-between gap-2"><b>${esc(o.orderId)}</b><span class="rounded-full bg-emerald-50 px-2 py-1 text-xs text-emerald-700">${esc(({pending_confirmation:"ফোনে নিশ্চিতকরণ বাকি",confirmed:"অর্ডার গ্রহণ",processing:"প্রসেসিং",ready_for_delivery:"ডেলিভারির জন্য প্রস্তুত",out_for_delivery:"ডেলিভারির পথে",delivered:"ডেলিভারি সম্পন্ন",cancelled:"বাতিল"})[o.deliveryStatus||"confirmed"]||"অর্ডার গ্রহণ")}</span></div><p class="mt-1 text-sm font-semibold">${esc(o.customer?.name)} · ${esc(o.customer?.phone)}</p><p class="text-xs text-gray-500">${esc(o.customer?.deliveryArea)} · ${esc(o.customer?.district)} / ${esc(o.customer?.subdistrict)} · ${esc(o.customer?.area)}</p><p class="mt-1 text-xs text-gray-600">ঠিকানা: ${esc(o.customer?.address)}</p>${o.customer?.note?`<p class="mt-1 text-xs text-gray-600">নোট: ${esc(o.customer.note)}</p>`:""}<p class="mt-1 text-[11px] text-gray-400">${esc(o.createdAt||"")}</p><p class="mt-2 text-sm">${(o.items||[]).map(x=>esc(x.name)+" · "+esc(x.size||"-")+" · "+esc(x.color||"-")+" × "+x.quantity+" ("+fmt(x.lineTotal)+")").join("<br>")}</p><div class="mt-2 flex justify-between text-sm"><b>মোট: ${fmt(o.subtotal||0)}</b><span class="text-xs ${o.sheetSync?.status==="synced"?"text-emerald-700":"text-amber-700"}">Sheets: ${esc(o.sheetSync?.status||"pending")}</span></div><label class="mt-3 block text-xs">ডেলিভারি স্ট্যাটাস<select data-status-select class="mt-1 w-full rounded-lg border p-2">${Object.entries({pending_confirmation:"ফোনে নিশ্চিতকরণ বাকি",confirmed:"অর্ডার নিশ্চিত",processing:"প্রসেসিং",ready_for_delivery:"ডেলিভারির জন্য প্রস্তুত",out_for_delivery:"ডেলিভারির পথে",delivered:"ডেলিভারি সম্পন্ন",cancelled:"বাতিল"}).map(([k,v])=>`<option value="${k}" ${k===(o.deliveryStatus||"pending_confirmation")?"selected":""}>${v}</option>`).join("")}</select></label><button data-order-status="${esc(o.orderId)}" class="mt-2 w-full rounded-lg border py-2 text-sm font-semibold">স্ট্যাটাস সংরক্ষণ</button><div class="mt-2 grid grid-cols-2 gap-2"><a href="https://wa.me/${encodeURIComponent(String(o.customer?.phone||"").replace(/\D/g,"").replace(/^0/,"88"))}?text=${encodeURIComponent("আসসালামু আলাইকুম "+(o.customer?.name||"")+", বস্ত্র ভবন থেকে আপনার অর্ডার "+o.orderId+" গ্রহণ করা হয়েছে। বর্তমান অবস্থা: "+(({pending_confirmation:"ফোনে নিশ্চিতকরণ বাকি",confirmed:"অর্ডার নিশ্চিত",processing:"প্রসেসিং",ready_for_delivery:"ডেলিভারির জন্য প্রস্তুত",out_for_delivery:"ডেলিভারির পথে",delivered:"ডেলিভারি সম্পন্ন",cancelled:"বাতিল"})[o.deliveryStatus]||"অর্ডার গ্রহণ")+". ডেলিভারি চার্জ ও সময় জানাতে আমরা যোগাযোগ করছি।")}" target="_blank" rel="noopener" class="rounded-lg bg-emerald-600 py-2 text-center text-sm font-semibold text-white">WhatsApp মেসেজ</a><a href="tel:${encodeURIComponent(o.customer?.phone||"")}" class="rounded-lg border py-2 text-center text-sm font-semibold">ফোন করুন</a></div>${o.sheetSync?.status!=="synced"?`<button data-sync="${esc(o.orderId)}" class="mt-3 w-full rounded-lg border border-amber-300 py-2 text-sm font-semibold">Google Sheets-এ আবার পাঠান</button>`:""}</article>`).join(""):"<p class='py-5 text-sm text-gray-500'>এখনো কোনো অর্ডার নেই।</p>"}
 <button data-s="menu" class="mt-2 w-full rounded-xl border py-3">← অ্যাডমিন মেনু</button>`);
 }catch(e){openSheet(`<h3 class="text-lg font-bold">অর্ডার ম্যানেজমেন্ট</h3><p class="mt-3 text-sm text-rose-600">${esc(e.message)}</p><button data-s="integrations" class="mt-3 w-full rounded-xl border py-3">ইন্টিগ্রেশন দেখুন</button>`)}
}
function settingsSheet(v){
  if(!ADM){adminLogin();return}
  if(v==="orders"){ordersView();return}
  if(v==="integrations"){integrationsView();return}
  if(v==="add")openSheet(`${back}<h3 class="mb-1 text-lg font-bold">নতুন পণ্য যোগ করুন</h3><p class="mb-3 text-xs text-gray-500">শুধু নাম ও দাম আবশ্যক। যেটা দিতে চান না, খালি রাখুন।</p><div class="grid grid-cols-2 gap-3">${inp("f_m","পণ্যের নাম *","কটন ফর্মাল শার্ট")}<label class="block text-xs font-medium text-gray-600">ক্যাটাগরি<input id="f_b" list="bl" placeholder="শার্ট, পাঞ্জাবি, শাড়ি…" class="${CL}"><datalist id="bl">${[...new Set([...BR,...P.map(p=>p.b)])].map(b=>`<option value="${b}">`).join("")}</datalist></label>${inp("f_cat","শ্রেণি (পুরুষ / মহিলা / শিশু)","পুরুষ")}${sel("f_t","ছবির ধরন (ডিফল্ট ছবির জন্য)",Object.entries(TYPES))}${inp("f_p","বর্তমান / অফারের দাম (টাকা) *","1450","number")}${inp("f_op","আগের দাম (কাটা দাম)","","number")}${inp("f_dp","অথবা ছাড় % (দাম নিজে হিসাব হবে)","10","number")}${sel("f_c","অবস্থা",[["new","নতুন আগমন"],["sale","সেল / ক্লিয়ারেন্স"]])}${sel("f_o","উৎস",[["0","দেশি"],["1","ইম্পোর্টেড"]])}${inp("f_stk","স্টক সংখ্যা (ফাঁকা = সীমাহীন)","20","number")}${sel("f_stockMode","স্টক/পণ্য প্রদর্শনের ধরন",[["double-stock","ডাবল স্টক — পাশাপাশি দুটি পণ্য"],["double-banner","ডাবল ব্যানার — একই পণ্যের দুটি ছবি"],["one-stock","ওয়ান স্টক — একটি বড় পণ্য"],["color-slider","কালার স্লাইডার — সর্বোচ্চ ১২টি রং সোয়াইপ"]])}</div><div class="mt-3 space-y-3">${inp("f_sz","সাইজ (কমা দিয়ে লিখুন)","S,M,L,XL")}${inp("f_clr","রং (নাম:#কোড, কমা দিয়ে)","লাল:#dc2626, কালো:#111827")}<div id="f_color_images" class="space-y-3 rounded-xl border p-3"></div><label class="block text-xs font-medium text-gray-600">সাইজ × রং অনুযায়ী আলাদা স্টক (ঐচ্ছিক)<textarea id="f_vstk" rows="5" class="${CL}" placeholder="S|লাল:5&#10;S|কালো:3&#10;M|লাল:8&#10;M|কালো:0"></textarea></label><p class="text-[11px] text-gray-500">প্রতিটি লাইনে সাইজ|রং:সংখ্যা লিখুন। সব কম্বিনেশন দিতে হবে। ফাঁকা রাখলে মোট স্টক নিয়ম চলবে।</p>${inp("f_fab","ফ্যাব্রিক","১০০% কটন")}${inp("f_fit","ফিট / স্টাইল","রেগুলার ফিট")}${inp("f_care","ধোয়ার নিয়ম / যত্ন","ঠান্ডা পানিতে ধুবেন")}<div class="grid grid-cols-2 gap-3">${inp("f_r","রিভিউ রেটিং (১-৫)","4.5","number")}${inp("f_n","রিভিউ সংখ্যা","20","number")}</div>${inp("f_img","ছবির লিংক (https://...)","খালি রাখলে ডিফল্ট ছবি")}<label class="block text-xs font-medium text-gray-600">ছবি আপলোড (একাধিক · jpg/png/webp)<input id="f_files" type="file" accept="image/jpeg,image/png,image/webp" multiple class="${CL}"></label><div id="fprev" class="flex flex-wrap gap-2"></div>${inp("f_note","অতিরিক্ত নোট","")}</div><p id="err" class="mt-2 text-sm text-rose-600"></p>${btn("save","পণ্য সংরক্ষণ করুন")}`);
  else if(v==="manage")openSheet(`${back}<h3 class="mb-2 text-lg font-bold">পণ্য ম্যানেজ (${bn(P.length)}টি)</h3>${P.map(p=>`<div class="flex items-center justify-between gap-2 border-b border-gray-100 py-2.5 text-sm"><div class="min-w-0"><div class="truncate font-semibold">${p.m}</div><div class="text-xs text-gray-500">${fmt(p.p)}${p.id>=100?" · নিজের যোগ করা":" · স্যাম্পল"}</div></div><div class="flex shrink-0 gap-3"><button data-edit="${p.id}" class="text-xs font-medium text-blue-600">সম্পাদনা</button><button data-del="${p.id}" class="text-xs font-medium text-rose-600">মুছুন</button></div></div>`).join("")||"<p class='py-4 text-gray-500'>কোনো পণ্য নেই।</p>"}${btn("hidesample","সব স্যাম্পল পণ্য মুছুন","border border-rose-300 text-rose-600")}${HIDE.length?btn("showsample","স্যাম্পল পণ্য ফিরিয়ে আনুন","border border-gray-300"):""}`);
  else if(v==="offer"){const f=(id,l,t)=>inp(id,l,"",t);
    openSheet(`${back}<h3 class="mb-2 text-lg font-bold">🔥 অফার তৈরি ও ডিজাইন</h3><div id="opv" class="mb-3 rounded-2xl p-4"><div id="opvT" class="text-lg font-bold"></div><div id="opvX" class="text-xs"></div></div><div class="space-y-3">${sel("o_on","অফার ব্যানার",[["1","চালু"],["0","বন্ধ"]])}${f("o_t","শিরোনাম")}${f("o_x","ছোট বর্ণনা")}${f("o_btn","বাটনের লেখা")}${f("o_end","অফার শেষ হওয়ার সময় (খালি রাখলে ৩ দিন)","datetime-local")}${sel("o_th","রঙের থিম",[["navy","নেভি ও সোনালি"],["red","লাল ধামাকা"],["green","সবুজ উৎসব"],["purple","বেগুনি প্রিমিয়াম"],["gold","হালকা সোনালি"],["custom","নিজের রং"]])}<div class="grid grid-cols-3 gap-3">${f("o_c1","রং ১","color")}${f("o_c2","রং ২","color")}${f("o_ca","হাইলাইট","color")}</div>${sel("o_pop","ঢোকামাত্র পপ-আপ",[["1","চালু"],["0","বন্ধ"]])}</div><p class="mt-3 text-xs text-gray-500">পণ্যে অফার দিতে: পণ্য যোগ বা এডিটে "আগের দাম" ও বর্তমান দাম (অথবা ছাড় %) দিন।</p>${btn("saveoffer","অফার সংরক্ষণ করুন")}${btn("resetoffer","ডেমো অফার ফিরিয়ে আনুন","border border-gray-300")}`);
    [["o_on","on"],["o_t","t"],["o_x","x"],["o_btn","btn"],["o_end","end"],["o_th","th"],["o_c1","c1"],["o_c2","c2"],["o_ca","ca"],["o_pop","pop"]].forEach(([i,k])=>$(i).value=OFR[k]);opv()}
  else if(v==="brand"){openSheet(`${back}<h3 class="mb-2 text-lg font-bold">🏷️ লোগো, ফন্ট ও সোশ্যাল</h3><div class="space-y-3"><label class="block text-xs font-medium text-gray-600">দোকানের লোগো (ছবি)<input id="b_file" type="file" accept="image/jpeg,image/png,image/webp" class="${CL}"></label><div id="bprev">${SITE.logo?`<img src="${SITE.logo}" alt="" class="h-12 rounded-lg border bg-white object-contain p-1">`:""}</div>${SITE.logo?`<button data-do="logoclr" class="text-xs font-medium text-rose-600">বর্তমান লোগো সরান</button>`:""}
    ${sel("b_font","লেখার ফন্ট",Object.entries(FONTS).map(([k,v])=>[k,v[0]]))}<p class="pt-2 text-sm font-semibold">সোশ্যাল লিংক (https:// দিয়ে শুরু; ফাঁকা রাখলে দেখাবে না)</p>${inp("b_fb","Facebook পেজের লিংক","")}${inp("b_ig","Instagram লিংক","")}${inp("b_yt","YouTube লিংক","")}${inp("b_tt","TikTok লিংক","")}</div><p id="err" class="mt-2 text-sm text-rose-600"></p>${btn("savebrand","সংরক্ষণ করুন")}`);BL=null;$("b_font").value=SITE.font||"";$("b_fb").value=CFG.fb||"";$("b_ig").value=CFG.ig||"";$("b_yt").value=CFG.yt||"";$("b_tt").value=CFG.tt||""}
  else if(v==="story"){const d=SITE.story||{};STORY_IMG=null;openSheet(`${back}<h3 class="mb-2 text-lg font-bold">📖 ব্র্যান্ড স্টোরি / পরিচিতি</h3><p class="mb-3 text-xs text-gray-500">ব্র্যান্ড পরিচিতি কার্ডে দেখানো ছবি, ছোট লেবেল, শিরোনাম ও বর্ণনা এখানে বদলান।</p><div class="space-y-3">${inp("st_k","ছোট লেবেল / Kicker")}${inp("st_t","শিরোনাম")}${inp("st_tag","সাব-শিরোনাম")}<label class="block text-xs font-medium text-gray-600">বিস্তারিত বর্ণনা<textarea id="st_text" rows="4" class="${CL}"></textarea></label><label class="block text-xs font-medium text-gray-600">স্টোরি ছবি (JPG/PNG/WEBP)<input id="story_file" type="file" accept="image/jpeg,image/png,image/webp" class="${CL}"></label><div id="storyPreview">${d.img?`<img src="${d.img}" alt="" class="h-24 w-full rounded-xl border object-cover">`:''}</div>${d.img?'<button data-do="storyclr" class="text-xs font-medium text-rose-600">বর্তমান ছবি সরান</button>':''}</div><p id="err" class="mt-2 text-sm text-rose-600"></p>${btn("savestory","পরিচিতি সংরক্ষণ করুন")}`);$("st_k").value=d.kicker||"WELCOME TO OUR STORE";$("st_t").value=d.title||"আমাদের অনলাইন স্টোর";$("st_tag").value=d.tag||"";$("st_text").value=d.text||""}
  else if(v==="slides"){SL=slList().map(s=>({...s}));slidesView()}
  else if(v==="pages"){PG=(ls("pages",[])||[]).map(p=>({...p}));pagesView()}
  else if(v==="layout")openSheet(`${back}<h3 class="mb-1 text-lg font-bold">↕️ সেকশন সাজানো</h3><p class="mb-2 text-xs text-gray-500">তীর চেপে উপরে-নিচে সরান। পরিবর্তন সঙ্গে সঙ্গে সাইটে দেখা যায়।</p>${ordIds().map((k,i,a)=>`<div class="flex items-center justify-between border-b border-gray-100 py-3"><span class="text-sm font-semibold">${SECORD.find(x=>x[0]===k)[1]}</span><span class="flex gap-2"><button data-do="ordup" data-k="${k}" ${i?"":"disabled"} aria-label="উপরে" class="h-9 w-9 rounded-lg border border-gray-300">↑</button><button data-do="orddn" data-k="${k}" ${i<a.length-1?"":"disabled"} aria-label="নিচে" class="h-9 w-9 rounded-lg border border-gray-300">↓</button></span></div>`).join("")}${btn("ordreset","ডিফল্ট ক্রমে ফেরান","border border-gray-300")}`);
  else if(v==="hero"){const d=id=>(REG.find(r=>r[0]===id)||[])[2];
    openSheet(`${back}<h3 class="mb-2 text-lg font-bold">🖼️ হিরো ব্যানার</h3><p class="mb-3 text-xs text-gray-500">সাইটের একদম উপরের বড় অংশ: লেখা, রং, পণ্য বা নিজের ছবি।</p><div class="space-y-3">${sel("h_on","হিরো ব্যানার",[["1","দেখান"],["0","লুকান"]])}${inp("h_l","ছোট লেবেল (উপরের ক্ষুদ্র লেখা)","")}${inp("h_t","বড় শিরোনাম","")}${inp("h_s","ছোট বর্ণনা","")}<div class="grid grid-cols-2 gap-3">${inp("h_b1","বাটন ১ এর লেখা","")}${inp("h_b2","বাটন ২ এর লেখা","")}</div>${sel("h_th","রঙের থিম",[["light","হালকা নীল"],["dark","গাঢ় নেভি"],["warm","উষ্ণ কমলা"],["green","সবুজ"],["purple","বেগুনি"],["custom","নিজের রং"]])}<div class="grid grid-cols-2 gap-3">${inp("h_c1","রং ১","","color")}${inp("h_c2","রং ২","","color")}</div><div class="grid grid-cols-2 gap-3">${sel("h_p1","বাম পণ্য (পিছন দিক)",[["auto","স্বয়ংক্রিয়"],...P.map(p=>[String(p.id),p.b+" "+p.m])])}${sel("h_p2","ডান পণ্য (সামনে)",[["auto","স্বয়ংক্রিয়"],...P.map(p=>[String(p.id),p.b+" "+p.m])])}</div>
    <label class="block text-xs font-medium text-gray-600">অথবা নিজের ছবি (পণ্যের বদলে দেখাবে)<input id="h_file" type="file" accept="image/jpeg,image/png,image/webp" class="${CL}"></label><div id="hprev">${HERO.img?`<img src="${HERO.img}" alt="" class="h-20 rounded-lg border object-contain">`:""}</div>${HERO.img?`<button data-do="heroclr" class="text-xs font-medium text-rose-600">বর্তমান ছবি সরান</button>`:""}</div>${btn("savehero","হিরো সংরক্ষণ করুন")}`);
    $("h_on").value=String(HERO.on);$("h_th").value=HERO.th;$("h_c1").value=HERO.c1;$("h_c2").value=HERO.c2;$("h_p1").value=String(HERO.p1);$("h_p2").value=String(HERO.p2);
    $("h_l").value=TXTS["hero.lbl"]||d("hero.lbl");$("h_t").value=SITE.ht;$("h_s").value=SITE.hs;$("h_b1").value=TXTS["hero.b1"]||d("hero.b1");$("h_b2").value=TXTS["hero.b2"]||d("hero.b2");HI=null}
  else if(v==="texts"){openSheet(`${back}<h3 class="mb-2 text-lg font-bold">✏️ সব লেখা ও সেকশন</h3><p class="mb-2 text-sm font-semibold">কোন সেকশন দেখাবে</p>${SECS.map(([k,l])=>`<label class="flex items-center justify-between border-b border-gray-100 py-2.5 text-sm"><span>${l}</span><input type="checkbox" id="v_${k}" class="h-5 w-5"></label>`).join("")}<p class="mb-1 mt-4 text-sm font-semibold">লেখা বদলান <span class="text-xs font-normal text-gray-500">(ফাঁকা রাখলে আগের লেখা)</span></p><div class="space-y-3">${REG.map(([k,l])=>inp("t_"+k.replace(/\./g,"_"),l,"")).join("")}</div>${btn("savetxt","সংরক্ষণ করুন")}${btn("resettxt","সব লেখা ডিফল্টে ফেরান","border border-gray-300")}`);
    SECS.forEach(([k])=>$("v_"+k).checked=VIS[k]===undefined?!$(k).classList.contains("hidden"):!VIS[k]);REG.forEach(([k,l,d])=>$("t_"+k.replace(/\./g,"_")).value=TXTS[k]||d)}
  else if(v==="demo")openSheet(`${back}<h3 class="mb-2 text-lg font-bold">🧪 ডেমো মোড</h3><p class="mb-3 text-sm text-gray-600">চালু থাকলে উপরে নমুনা বার দেখায় এবং নমুনা পণ্যে “নমুনা” ট্যাগ থাকে। বন্ধ করলে সব নমুনা পণ্য লুকিয়ে যায়, শুধু আপনার নিজের যোগ করা আসল পণ্য দেখাবে।</p>${btn("toggledemo",DEMO==="1"?"ডেমো মোড বন্ধ করুন":"ডেমো মোড চালু করুন")}`);
  else if(v==="look"){const T=[["rat","রেটিং ও রিভিউ"],["sz","সাইজ"],["fab","ফ্যাব্রিক"],["clr","রঙের ডট"],["old","আগের দাম (কাটা)"],["imp","ইম্পোর্টেড ট্যাগ"],["btn","সাইজ বাছুন বাটন"],["brand","ক্যাটাগরির নাম"]];
    openSheet(`${back}<h3 class="mb-2 text-lg font-bold">কার্ড ও লুক ডিজাইন</h3><p class="text-sm font-semibold">কার্ডে যা যা দেখাবে</p>${T.map(t=>`<label class="flex items-center justify-between border-b border-gray-100 py-2.5 text-sm"><span>${t[1]}</span><input type="checkbox" id="k_${t[0]}" class="h-5 w-5"></label>`).join("")}<div class="mt-4 grid grid-cols-2 gap-3">${sel("l_ar","ছবির আকার",[["1/1","চৌকো"],["4/3","চওড়া (৪:৩)"],["3/4","লম্বা (৩:৪)"]])}${sel("l_rad","কোণার গোলাকার",[["0","চৌকো"],["10","হালকা"],["16","সাধারণ"],["28","বেশি গোল"]])}${sel("l_sh","ছায়া",[["none","নেই"],["0 1px 2px rgba(15,23,42,.05),0 10px 26px -14px rgba(15,23,42,.22)","হালকা ছায়া"]])}${sel("l_fs","লেখার সাইজ",[["0.9","ছোট"],["1","স্বাভাবিক"],["1.1","বড়"],["1.2","আরও বড়"]])}${sel("l_cs","কার্ডের স্টাইল",[["std","স্ট্যান্ডার্ড"],["compact","কম্প্যাক্ট (ছবি ছোট)"],["image","ছবি-প্রধান (স্পেক কম)"]])}${inp("l_bg","পেজের ব্যাকগ্রাউন্ড","","color")}</div>${btn("savelook","সংরক্ষণ করুন")}`);
    T.forEach(t=>$("k_"+t[0]).checked=!SITE.hf.includes(t[0]));$("l_ar").value=SITE.ar;$("l_rad").value=SITE.rad;$("l_sh").value=SITE.sh;$("l_fs").value=SITE.fs;$("l_bg").value=SITE.bg;$("l_cs").value=SITE.cs||"std"}
    else if(v==="backup"){openSheet(`${back}<h3 class="mb-2 text-lg font-bold">ব্যাকআপ / রিস্টোর</h3><p class="mb-2 text-xs text-gray-500">নিচের লেখা কপি করে সেভ রাখুন। পরে পেস্ট করে রিস্টোর করতে পারবেন।</p><textarea id="bk" rows="8" class="${CL}"></textarea><p id="err" class="mt-2 text-sm text-rose-600"></p>${btn("restore","রিস্টোর করুন")}`);$("bk").value=JSON.stringify({version:2,extra:EXTRA,hide:HIDE,pst:PS,cfg:ls("cfg",{}),site:SITE,ofr:ls("ofr",{}),hero:ls("hero",{}),txt:ls("txt",{}),vis:ls("vis",{}),slides:ls("slides",[]),pages:ls("pages",[]),ord:ls("ord",[]),demo:ls("demo","1")})}
  else if(v==="theme"){const p={...THEME_DEFAULT,...(SITE.palette||{}),paper:SITE.bg||((SITE.palette||{}).paper)||THEME_DEFAULT.paper};openSheet(`${back}<h3 class="mb-2 text-lg font-bold">🎨 সম্পূর্ণ ওয়েবসাইটের রং</h3><p class="mb-3 text-xs text-gray-500">একবার পরিবর্তন করলে হেডার, ব্যানার, পণ্যের কার্ড, বাটন, অফার, মেনু ও প্যানেলের রং একসঙ্গে আপডেট হবে।</p><div class="grid grid-cols-2 gap-3">${inp("th_rose","প্রধান রোজ / বাটন রং","","color")}${inp("th_wine","গাঢ় ব্র্যান্ড রং","","color")}${inp("th_paper","পেজ ব্যাকগ্রাউন্ড","","color")}${inp("th_surface","কার্ড / প্যানেল","","color")}${inp("th_blush","হালকা ব্যানার রং","","color")}${inp("th_line","বর্ডার রং","","color")}${inp("th_ink","প্রধান লেখা","","color")}${inp("th_muted","সেকেন্ডারি লেখা","","color")}${inp("th_gold","হাইলাইট / গোল্ড","","color")}</div><div class="mt-3 rounded-2xl p-4" id="themePreview"><b>লাইভ প্রিভিউ</b><p class="mt-1 text-sm">আপনার ভালোবাসার পছন্দের কালেকশন</p><button class="mt-3 rounded-full px-4 py-2 text-sm font-bold" style="background:var(--pd-rose);color:white">শপিং শুরু করুন</button></div><p id="err" class="mt-2 text-sm text-rose-600"></p>${btn("savepalette","থিম সংরক্ষণ করুন")}`);Object.entries(p).forEach(([k,v])=>$("th_"+k).value=v)}
  else if(v==="site"){openSheet(`${back}<h3 class="mb-3 text-lg font-bold">সাইট সেটিংস</h3><div class="space-y-3">${inp("s_name","দোকানের নাম")}${inp("s_tag","হেডারের ঠিকানা ট্যাগ")}${inp("s_ht","হিরো শিরোনাম")}${inp("s_hs","হিরো ছোট লেখা")}${inp("s_br","ক্যাটাগরি তালিকা (কমা দিয়ে আলাদা করুন)")}${inp("s_rg","বাজেট বাটন (নাম:সর্বনিম্ন-সর্বোচ্চ, কমা দিয়ে)")}${inp("s_lim","শুরুতে কয়টি পণ্য দেখাবে","","number")}${inp("s_ph","সার্চ বারের লেখা")}${inp("s_cl","ফিল্টার পিলের নাম (১মসহ ৫টি, কমা দিয়ে)")}${inp("s_bh","ক্যাটাগরি সেকশনের শিরোনাম")}${inp("s_uh","বাজেট সেকশনের শিরোনাম")}${inp("s_gt","পণ্য তালিকার শিরোনাম")}${sel("s_col","পণ্যের কলাম",[["1","১ কলাম"],["2","২ কলাম"]])}${inp("s_ac","প্রধান রং (বাটন, ব্যাজ)","","color")}</div>${btn("savesite","সংরক্ষণ করুন")}`);[["s_name","name"],["s_tag","tag"],["s_ht","ht"],["s_hs","hs"],["s_br","brands"],["s_lim","lim"],["s_rg","ranges"],["s_ph","ph"],["s_cl","cl"],["s_bh","bh"],["s_uh","uh"],["s_gt","gt"],["s_ac","ac"]].forEach(([i,k])=>$(i).value=SITE[k]);$("s_col").value=String(SITE.col)}
  else if(v==="contact")openSheet(`${back}<h3 class="mb-3 text-lg font-bold">যোগাযোগ সেটিংস</h3><div class="space-y-3">${inp("c_wa","হোয়াটসঅ্যাপ বিজনেস নম্বর (দেশ কোডসহ, + ছাড়া)",CFG.wa)}${inp("c_tel","ফোন নম্বর",CFG.tel)}${inp("c_email","ইমেইল",CFG.email)}${inp("c_addr","দোকানের ঠিকানা",CFG.addr)}</div>${btn("savecfg","সংরক্ষণ করুন")}`);
  else if(v==="pin")openSheet(`${back}<h3 class="mb-3 text-lg font-bold">পিন বদলান</h3>${inp("np","নতুন পিন (কমপক্ষে ৬ অক্ষর)","","password")}<p id="err" class="mt-2 text-sm text-rose-600"></p>${btn("savepin","পিন সংরক্ষণ")}`);
  else openSheet(`<h3 class="mb-3 text-lg font-bold">⚙️ অ্যাডমিন সেটিংস</h3><div class="space-y-2">${[["orders","🧾 অর্ডার ও সিঙ্ক অবস্থা"],["integrations","🔗 MongoDB ও Google Sheets"],["offer","🔥 অফার তৈরি ও ডিজাইন"],["hero","🖼️ হিরো ব্যানার (উপরের বড় ছবি)"],["story","📖 ব্র্যান্ড স্টোরি / পরিচিতি"],["slides","🎞️ স্লাইডার ব্যানার (একাধিক ছবি)"],["brand","🏷️ লোগো, ফন্ট ও সোশ্যাল"],["pages","📄 পেজ (নীতিমালা ইত্যাদি)"],["layout","↕️ সেকশন সাজানো"],["texts","✏️ সব লেখা ও সেকশন দেখানো/লুকানো"],["add","➕ নতুন পণ্য যোগ করুন"],["manage","📦 পণ্য, ছবি, সাইজ, রং ও স্টক ম্যানেজ"],["site","🎨 দোকান ও হোমপেজ সেটিংস"],["theme","🎨 সম্পূর্ণ ওয়েবসাইট কালার থিম"],["look","🖌️ কার্ড, ফন্ট ও লেআউট ডিজাইন"],["demo","🧪 ডেমো/নমুনা পণ্য নিয়ন্ত্রণ"],["backup","💾 ব্যাকআপ / রিস্টোর"],["contact","📞 যোগাযোগ সেটিংস"],["pin","🔑 পিন বদলান"]].filter(x=>!(API_OK&&x[0]==="pin")).map(x=>`<button data-s="${x[0]}" class="w-full rounded-xl border border-gray-200 px-4 py-3.5 text-left font-semibold active:bg-gray-50">${x[1]}</button>`).join("")}</div>${btn("logout","লগআউট","border border-gray-300 text-gray-700")}`);
}
function adminAct(t){
  const g=id=>(($(id)||{}).value||"").trim(),num=id=>parseInt(g(id),10)||0,err=m=>{const x=$("err");if(x)x.textContent=m};
  if(t.dataset.adm!==undefined){settingsSheet();return}
  if(t.dataset.orderStatus){(async()=>{const article=t.closest("article"),select=article&&article.querySelector("[data-status-select]"),status=select&&select.value;if(!status){toast("ডেলিভারি স্ট্যাটাস বেছে নিন");return}t.disabled=true;try{const r=await fetch("/api/orders/"+encodeURIComponent(t.dataset.orderStatus)+"/status",{method:"POST",headers:{"content-type":"application/json","x-csrf-token":CSRF},credentials:"same-origin",body:JSON.stringify({status})}),j=await r.json();if(!r.ok)throw new Error(j.error||"স্ট্যাটাস সংরক্ষণ হয়নি");toast("ডেলিভারি স্ট্যাটাস সংরক্ষিত");ordersView()}catch(e){toast(e.message||"স্ট্যাটাস সংরক্ষণ হয়নি");t.disabled=false}})();return}
  if(t.dataset.syncPending!==undefined){(async()=>{t.disabled=true;t.textContent="সব অর্ডার Sync হচ্ছে…";try{const r=await fetch("/api/orders/sync-pending",{method:"POST",headers:{"content-type":"application/json","x-csrf-token":CSRF},credentials:"same-origin"}),j=await r.json();if(!r.ok)throw new Error(j.error||"সিঙ্ক ব্যর্থ");toast("Sync সম্পন্ন · সফল "+j.synced+" · বাকি "+j.failed);ordersView()}catch(e){toast(e.message||"সিঙ্ক ব্যর্থ");t.disabled=false;t.textContent="আবার চেষ্টা করুন"}})();return}
  if(t.dataset.sync){(async()=>{const id=t.dataset.sync;t.disabled=true;t.textContent="পাঠানো হচ্ছে…";try{const r=await fetch("/api/orders/"+encodeURIComponent(id)+"/sync",{method:"POST",headers:{"content-type":"application/json","x-csrf-token":CSRF},credentials:"same-origin"});const j=await r.json();if(!r.ok)throw new Error(j.error||"সিঙ্ক ব্যর্থ");toast("Google Sheets-এ পাঠানো হয়েছে");ordersView()}catch(e){toast(e.message||"সিঙ্ক ব্যর্থ");t.disabled=false;t.textContent="আবার চেষ্টা করুন"}})();return}
  if(t.dataset.pa){const id=+t.dataset.pid,a=t.dataset.pa,s=PS[id]=PS[id]||{};
    if(a==="edit"){editProduct(id);return}
    if(a==="dup"){const p=byId(id);EXTRA.push({...p,id:Math.max(99,...EXTRA.map(x=>x.id))+1,m:p.m+" (কপি)"});lsSet("extra",EXTRA)}
    else if(a==="sold")s.s=!s.s;else if(a==="hide")s.h=!s.h;
    else if(a==="del"){EXTRA=EXTRA.filter(p=>p.id!==id);if(id<100)HIDE=[...HIDE,id];lsSet("extra",EXTRA);lsSet("hide",HIDE);hideDetail()}
    lsSet("pst",PS);render();closeSheet();return}
  if(t.dataset.edit){editProduct(+t.dataset.edit);return}
  if(t.dataset.s){EDIT=null;PEND=[];CIMG={};settingsSheet(t.dataset.s);if(t.dataset.s==="add")renderColorImageFields();return}
  if(t.dataset.del){const id=+t.dataset.del;EXTRA=EXTRA.filter(p=>p.id!==id);if(id<100)HIDE=[...HIDE,id];lsSet("extra",EXTRA);lsSet("hide",HIDE);build();render();settingsSheet("manage");return}
  const a=t.dataset.do;
  if(a==="closeorder"){closeSheet();return}
  if(a==="login"||a==="setup"){(async()=>{
    if(API_OK){t.disabled=true;t.textContent="যাচাই হচ্ছে…";
      try{const r=await fetch("/api/login",{method:"POST",headers:{"content-type":"application/json"},credentials:"same-origin",body:JSON.stringify({password:g("pin")})});const j=await r.json().catch(()=>({}));
        if(r.ok){CSRF=j.csrf;ADM=true;closeSheet();toast("\u2705 অ্যাডমিন লগইন সফল");render();idle();return}
        err(r.status===429?"অনেকবার ভুল হয়েছে। "+Math.max(1,Math.ceil((j.retry||60)/60))+" মিনিট পরে চেষ্টা করুন":r.status===503?(j.error||"সার্ভার প্রস্তুত নয়"):"ভুল পাসওয়ার্ড")}
      catch(e){err("সার্ভারের সাথে যোগাযোগ করা যাচ্ছে না")}
      t.disabled=false;t.textContent="লগইন";return}
    const lk=ls("lock",{n:0,u:0});
    if(Date.now()<lk.u){err("অনেকবার ভুল হয়েছে। "+Math.ceil((lk.u-Date.now())/60000)+" মিনিট পরে চেষ্টা করুন");return}
    let ok=false;
    try{if(a==="setup"){if(g("pin").length<6||g("pin")!==g("pin2")){err("কমপক্ষে ৬ অক্ষর দিন এবং দুটো মিলতে হবে");return}await setPin(g("pin"));ok=true}else ok=await checkPin(g("pin"))}
    catch(e){err("নিরাপদ লগইনের জন্য HTTPS লাগবে");return}
    if(ok){lsSet("lock",{n:0,u:0});ADM=true;try{sessionStorage.setItem("adm","1")}catch(e){}closeSheet();toast("✅ অ্যাডমিন লগইন সফল");render();idle()}
    else{const n=lk.n+1;lsSet("lock",{n,u:n>=5?Date.now()+Math.min(60,2**(n-5))*5*60000:0});err(n>=5?"অনেকবার ভুল পিন। কিছুক্ষণ অপেক্ষা করুন":"ভুল পিন ("+(5-n)+" বার বাকি)")}
  })()}
  else if(a==="logout"){if(API_OK)apiLogout();ADM=false;try{sessionStorage.removeItem("adm")}catch(e){}render();closeSheet()}
  else if(a==="save"){
    let pr=num("f_p");const dp0=num("f_dp");if(pr<=0&&num("f_op")>0&&dp0>0&&dp0<100)pr=Math.round(num("f_op")*(1-dp0/100));if(!g("f_m")||pr<=0){err("পণ্যের নাম ও দাম অবশ্যই দিন");return}
    const old=EDIT!=null?byId(EDIT):null,id=EDIT!=null?EDIT:Math.max(99,...EXTRA.map(p=>p.id))+1,im=g("f_img");EXTRA=EXTRA.filter(p=>p.id!==id);EDIT=null;const IM=PEND.length?PEND.slice():((old&&old.imgs)||[]);PEND=[];
    const clr=esc(g("f_clr")),fc=colorsOf({clr})[0],szText=esc(g("f_sz")),vstkText=g("f_vstk"),vstk={};if(vstkText){const sizes=szText.split(",").map(x=>x.trim()).filter(Boolean),ss=sizes.length?sizes:["ফ্রি সাইজ"],cc=colorsOf({clr}).map(x=>x.n),expected=ss.flatMap(s=>(cc.length?cc:["ডিফল্ট"]).map(c=>variantKey(s,c))),seen=new Set();for(const line of vstkText.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)){const m=/^(.+?)\|(.+?):(\d+)$/.exec(line);if(!m){err("স্টক ফরম্যাট ভুল: সাইজ|রং:সংখ্যা লিখুন");return}const k=variantKey(m[1].trim(),m[2].trim()),n=Number(m[3]);if(!expected.includes(k)||seen.has(k)||!Number.isSafeInteger(n)||n>1000000){err("স্টক কম্বিনেশন বা সংখ্যা যাচাই করুন");return}vstk[k]=n;seen.add(k)}if(seen.size!==expected.length){err("প্রতিটি সাইজ ও রঙের কম্বিনেশনের স্টক লিখুন");return}}
    const cimgs={};colorsOf({clr}).forEach(c=>{if(Array.isArray(CIMG[c.n])&&CIMG[c.n].length)cimgs[c.n]=CIMG[c.n].slice(0,12)});EXTRA.push({id,b:esc(g("f_b"))||"অন্যান্য",m:esc(g("f_m")),c:g("f_c")==="sale"?"sale":"new",imp:g("f_o")==="1",p:pr,o:num("f_op")>pr?num("f_op"):0,t:g("f_t"),sz:szText,clr,cimgs,vstk:Object.keys(vstk).length?vstk:null,fab:esc(g("f_fab")),fit:esc(g("f_fit")),care:esc(g("f_care")),stk:g("f_stk")===""?-1:Math.max(0,num("f_stk")),note:esc(g("f_note")),cat:esc(g("f_cat")),r:Math.min(5,parseFloat(g("f_r"))||0),n:num("f_n"),imgs:IM,stockMode:["double-banner","double-stock","one-stock","color-slider"].includes(g("f_stockMode"))?g("f_stockMode"):"double-stock",col:IM.length?IM[0]:(/^https:\/\//i.test(im)?im:(fc?fc.h:(old&&old.col[0]==="#"?old.col:"#6b7280")))});
    if(!lsSet("extra",EXTRA))toast("⚠️ ব্রাউজারের জায়গা শেষ – ছবি কম বা ছোট দিন");CIMG={};build();Object.assign(S,{q:"",c:"all",b:"",cat:"",min:0,max:Infinity,rg:0,deal:false,open:false});$("q").value="";$("bud").value="";render();settingsSheet("manage")}
  else if(a==="hidesample"){HIDE=BASE.map(p=>p.id);lsSet("hide",HIDE);build();render();settingsSheet("manage")}
  else if(a==="showsample"){HIDE=[];lsSet("hide",HIDE);build();render();settingsSheet("manage")}
  else if(a==="storyclr"){STORY_IMG="";$("storyPreview").innerHTML="";toast("ছবি সরানো হবে – সংরক্ষণ চাপুন")}
  else if(a==="savestory"){const old=SITE.story||{};SITE.story={kicker:esc(g("st_k"))||"WELCOME TO OUR STORE",title:esc(g("st_t"))||"আমাদের অনলাইন স্টোর",tag:esc(g("st_tag")),text:esc(g("st_text")),...(STORY_IMG!==null?{img:STORY_IMG}:{img:old.img||""})};STORY_IMG=null;lsSet("site",SITE);render();toast("✅ ব্র্যান্ড স্টোরি সংরক্ষিত");settingsSheet("story")}
  else if(a==="savepalette"){const palette={};for(const k of Object.keys(THEME_DEFAULT)){const v=g("th_"+k);if(!/^#[0-9a-fA-F]{6}$/.test(v)){err("প্রতিটি রঙ সঠিকভাবে নির্বাচন করুন");return}palette[k]=v}SITE.palette=palette;SITE.bg=palette.paper;lsSet("site",SITE);applyPalette();render();toast("✅ পুরো ওয়েবসাইটের থিম সংরক্ষিত");settingsSheet("theme")}
  else if(a==="savesite"){Object.assign(SITE,{name:esc(g("s_name"))||SITE.name,tag:esc(g("s_tag")),ht:esc(g("s_ht")),hs:esc(g("s_hs")),brands:esc(g("s_br"))||SITE.brands,lim:num("s_lim")||6,ranges:esc(g("s_rg")),ph:esc(g("s_ph")),cl:esc(g("s_cl")),bh:esc(g("s_bh")),uh:esc(g("s_uh")),gt:esc(g("s_gt")),ac:g("s_ac")||"#9b3158",col:"2"});SITE.palette={...THEME_DEFAULT,...(SITE.palette||{}),rose:SITE.ac,paper:SITE.bg};lsSet("site",SITE);applySite();Object.assign(S,{b:"",open:false,rg:0,min:0,max:Infinity});$("bud").value="";render();settingsSheet()}
  else if(a==="logoclr"){BL="";$("bprev").innerHTML="";toast("লোগো সরানো হবে – সংরক্ষণ চাপুন")}
  else if(a==="savebrand"){const bad=["b_fb","b_ig","b_yt","b_tt"].find(id=>g(id)&&!/^https:\/\/[^\s<>"'`]{4,300}$/.test(g(id)));if(bad){err("লিংক https:// দিয়ে শুরু হতে হবে");return}
    if(BL!==null)SITE.logo=BL;BL=null;SITE.font=g("b_font");const o={fb:g("b_fb"),ig:g("b_ig"),yt:g("b_yt"),tt:g("b_tt")};Object.assign(CFG,o);lsSet("cfg",{...ls("cfg",{}),...o});lsSet("site",SITE);applySite();render();toast("\u2705 সংরক্ষিত");settingsSheet("brand")}
  else if(a==="sldel"){slCap();SL.splice(+t.dataset.i,1);slidesView()}
  else if(a==="slsave"){slCap();const bad=SL.find(s=>s.link&&!/^(offer|all|https:\/\/[^\s<>"'`]{4,300})$/.test(s.link));if(bad){err("লিংক হতে হবে: offer, all, বা https://… ঠিকানা");return}
    lsSet("slidesLayout",SL_LAYOUT);lsSet("slides",SL.map(s=>({img:s.img,img2:s.img2||"",imgs:(Array.isArray(s.imgs)?s.imgs:[s.img]).filter(Boolean).slice(0,12),cap:s.cap||"",link:s.link||""})));render();toast("\u2705 ব্যানার সংরক্ষিত");closeSheet()}
  else if(a==="pgadd"){pgCap();PG.push({id:Math.random().toString(36).slice(2,8),t:"",b:""});pagesView()}
  else if(a==="pgdel"){pgCap();PG.splice(+t.dataset.i,1);pagesView()}
  else if(a==="pgsave"){pgCap();if(PG.some(p=>!p.t.trim())){err("প্রতিটি পেজের নাম দিন");return}lsSet("pages",PG.map(p=>({id:p.id,t:p.t.trim(),b:p.b})));render();toast("\u2705 পেজ সংরক্ষিত");closeSheet()}
  else if(a==="ordup"||a==="orddn"){const o=ordIds(),i=o.indexOf(t.dataset.k),k=a==="ordup"?i-1:i+1;if(i>-1&&k>=0&&k<o.length){[o[i],o[k]]=[o[k],o[i]];lsSet("ord",o);applyOrder()}settingsSheet("layout")}
  else if(a==="ordreset"){lsSet("ord",[]);applyOrder();settingsSheet("layout")}
  else if(a==="heroclr"){HI="";$("hprev").innerHTML="";toast("ছবি সরানো হবে – সংরক্ষণ চাপুন")}
  else if(a==="savehero"){Object.assign(HERO,{on:g("h_on"),th:g("h_th"),c1:g("h_c1"),c2:g("h_c2"),p1:g("h_p1"),p2:g("h_p2")});if(HI!==null)HERO.img=HI;HI=null;
    SITE.ht=esc(g("h_t"))||SITE.ht;SITE.hs=esc(g("h_s"));lsSet("site",SITE);const o={...TXTS};
    for(const[k,id]of[["hero.lbl","h_l"],["hero.b1","h_b1"],["hero.b2","h_b2"]]){const vv=esc(g(id)),dd=REG.find(r=>r[0]===k)[2];if(vv&&vv!==dd)o[k]=vv;else delete o[k]}
    TXTS=o;lsSet("txt",o);lsSet("hero",HERO);render();toast("\u2705 হিরো ব্যানার সংরক্ষিত");settingsSheet("hero")}
  else if(a==="savetxt"){const o={};for(const[k,,dd]of REG){const vv=esc(g("t_"+k.replace(/\./g,"_")));if(vv&&vv!==dd)o[k]=vv}
    const vs={};SECS.forEach(([k])=>{vs[k]=!$("v_"+k).checked});TXTS=o;VIS=vs;lsSet("txt",o);lsSet("vis",vs);render();toast("\u2705 সংরক্ষিত");settingsSheet("texts")}
  else if(a==="resettxt"){TXTS={};VIS={};lsSet("txt",{});lsSet("vis",{});render();toast("ডিফল্টে ফিরেছে");settingsSheet("texts")}
  else if(a==="toggledemo"){DEMO=DEMO==="1"?"0":"1";lsSet("demo",DEMO);render();settingsSheet("demo")}
  else if(a==="saveoffer"){Object.assign(OFR,{on:g("o_on"),t:esc(g("o_t"))||OFR.t,x:esc(g("o_x")),btn:esc(g("o_btn"))||"অফার দেখুন",end:g("o_end"),th:g("o_th"),c1:g("o_c1"),c2:g("o_c2"),ca:g("o_ca"),pop:g("o_pop"),popV:"2"});lsSet("ofr",OFR);try{sessionStorage.removeItem("pop")}catch(e){}applyOffer();tick();render();toast("\u2705 অফার সংরক্ষিত হয়েছে");settingsSheet("offer")}
  else if(a==="resetoffer"){if(API_OK){REM.ofr={};queueSave();setTimeout(()=>location.reload(),900)}else{try{localStorage.removeItem("ofr")}catch(e){}location.reload()}}
  else if(a==="savelook"){const hf=["rat","sz","fab","clr","old","imp","btn","brand"].filter(k=>!$("k_"+k).checked);Object.assign(SITE,{hf,ar:g("l_ar"),rad:g("l_rad"),sh:g("l_sh"),fs:g("l_fs"),bg:g("l_bg"),cs:g("l_cs")});lsSet("site",SITE);applySite();settingsSheet("look")}
  else if(a==="restore"){try{const d=JSON.parse($("bk").value);EXTRA=d.extra||[];HIDE=d.hide||[];PS=d.pst||{};lsSet("extra",EXTRA);lsSet("hide",HIDE);lsSet("pst",PS);if(d.cfg){Object.assign(CFG,d.cfg);lsSet("cfg",d.cfg)}if(d.site){Object.assign(SITE,d.site);lsSet("site",SITE)}for(const k of ["ofr","hero","txt","vis","slides","pages","ord","demo"])if(d[k]!==undefined)lsSet(k,d[k]);Object.assign(OFR,ls("ofr",{}));Object.assign(HERO,ls("hero",{}));TXTS=ls("txt",{});VIS=ls("vis",{});applySite();render();toast("✅ সম্পূর্ণ ব্যাকআপ রিস্টোর হয়েছে");closeSheet()}catch(e){err("ব্যাকআপের লেখাটি ঠিক নেই")}}
  else if(a==="savecfg"){const o={};[["wa","c_wa"],["tel","c_tel"],["email","c_email"],["addr","c_addr"]].forEach(([k,i])=>{if(g(i))o[k]=esc(g(i))});Object.assign(CFG,o);lsSet("cfg",{...ls("cfg",{}),...o});render();settingsSheet()}
  else if(a==="savepin"){(async()=>{if(g("np").length<6){err("কমপক্ষে ৬ অক্ষর দিন");return}await setPin(g("np"));toast("✅ পিন বদলানো হয়েছে");closeSheet()})()}
}
let EDIT=null,CIMG={};
function renderColorImageFields(){const host=$("f_color_images");if(!host)return;const cs=colorsOf({clr:$("f_clr")?.value||""});host.innerHTML=cs.length?cs.map((c,i)=>'<div class="color-image-admin"><div class="flex items-center justify-between gap-2"><b>'+esc(c.n)+'</b><span class="text-[11px] text-gray-500">'+((CIMG[c.n]||[]).length)+'টি ছবি</span></div><label class="block text-xs font-medium text-gray-600">এই রঙের বাস্তব ছবি<input id="f_cimg_'+i+'" data-color-image="'+esc(c.n)+'" type="file" accept="image/jpeg,image/png,image/webp" multiple class="'+CL+'"></label><div class="flex flex-wrap gap-2">'+(CIMG[c.n]||[]).map(u=>'<img src="'+u+'" alt="'+esc(c.n)+'" class="h-14 w-14 rounded-lg border object-cover">').join("")+'</div></div>').join(""):'<p class="text-xs text-gray-500">আগে রঙ যোগ করুন। তারপর প্রতিটি রঙের জন্য আলাদা ছবি আপলোড করতে পারবেন।</p>'}
function editProduct(id){const p=byId(id);if(!p)return;PEND=[];CIMG=JSON.parse(JSON.stringify(p.cimgs||{}));settingsSheet("add");EDIT=id;
  const m={f_m:"m",f_b:"b",f_cat:"cat",f_p:"p",f_op:"o",f_c:"c",f_t:"t",f_sz:"sz",f_clr:"clr",f_fab:"fab",f_fit:"fit",f_care:"care",f_r:"r",f_n:"n",f_note:"note"};
  for(const k in m){const v=p[m[k]];if(v)$(k).value=v}
  $("f_o").value=p.imp?"1":"0";$("f_stockMode").value=["double-banner","double-stock","one-stock","color-slider"].includes(p.stockMode)?p.stockMode:"double-stock";if(p.stk>=0)$("f_stk").value=p.stk;if(hasVariantStock(p))$("f_vstk").value=variantCombos(p).map(([s,c])=>s+"|"+c+":"+variantStock(p,s,c)).join("\n");if(/^https?:/.test(p.col))$("f_img").value=p.col;
  document.querySelector("#sheetBody h3").textContent="পণ্য সম্পাদনা";renderColorImageFields()}

const THEME_DEFAULT={rose:"#b77a2d",wine:"#4a3524",paper:"#fbf7ef",surface:"#fffdf8",blush:"#f4ead8",line:"#e9dcc7",ink:"#35291f",muted:"#806d59",gold:"#d9a441"}
function applyPalette(){
 const p={...THEME_DEFAULT,...(SITE.palette||{}),paper:SITE.bg||((SITE.palette||{}).paper)||THEME_DEFAULT.paper},root=document.documentElement;
 Object.entries(p).forEach(([k,v])=>root.style.setProperty("--pd-"+k,v));
 let st=$("poshakCustomTheme");if(!st){st=document.createElement("style");st.id="poshakCustomTheme";document.head.appendChild(st)}
 st.textContent=`
 body,.poshak-shell{background:${p.paper}!important;color:${p.ink}!important}
 .poshak-topbar,nav.fixed{background:rgba(255,253,252,.97)!important;border-color:${p.line}!important}
 #shopName,.topbar-icon,.admin-mini,#ftN{color:${p.wine}!important}

 .hero-brandline,.hero-brandline #heroBrand{color:${p.wine}!important}
 #heroBrand{border-color:${p.line}!important;background:${p.surface}!important}
 #heroT,.brand-story-copy h2,.listing-section-heading h2,.collection-section-title,.customer-reviews-heading h2{color:${p.wine}!important}
 #heroS,.brand-story-copy p,.tr>span,#foot{color:${p.muted}!important}
 #heroGo,.card .cf-btn,#dealBtn,#helpFab,.order-submit{background:linear-gradient(135deg,${p.rose},${p.wine})!important;color:#fff!important}
 #heroOf,.category-pills .pill,#more{border-color:${p.line}!important;color:${p.rose}!important;background:${p.surface}!important}
 .category-pills .pill.on{background:${p.blush}!important;border-color:${p.rose}!important;color:${p.wine}!important}
 .card,#brandStory,#customerReviews,.tr>span,#why>div>div,.poshak-search,#sort,.advanced-filter-details{background:${p.surface}!important;border-color:${p.line}!important}
 .product-badge{background:${p.rose}!important}
 .product-heart{color:${p.rose}!important;border-color:${p.line}!important;background:${p.surface}!important}
 #deal{background:linear-gradient(110deg,${p.blush},${p.surface})!important;border-color:${p.line}!important}
 #dealT,.section-kicker,.brand-story-kicker{color:${p.rose}!important}
 #loc>div{background:linear-gradient(135deg,${p.wine},${p.rose})!important}
 #sheet>div{background:${p.surface}!important;border-color:${p.line}!important}
 `;
}
const SITE=Object.assign({story:{kicker:"BOSTRO BHOBON",title:"বস্ত্র ভবন অনলাইন স্টোর",tag:"আপনার পছন্দের পোশাক, আপনার নিজস্ব স্টাইল।",text:"নতুন ডিজাইন, বাছাই করা কালেকশন এবং ঘরে বসে সহজ অর্ডার।",img:""},palette:{rose:"#b77a2d",wine:"#4a3524",paper:"#fbf7ef",surface:"#fffdf8",blush:"#f4ead8",line:"#e9dcc7",ink:"#35291f",muted:"#806d59",gold:"#d9a441"},name:"বস্ত্র ভবন",tag:"অনলাইন পোশাকের নতুন কালেকশন",dt:"🔥 ধামাকা অফার!",dx:"সীমিত সময়ে বিশেষ ছাড় – শেষ হতে বাকি",deal:"1",brands:BR.join(", "),lim:6,col:"2",order:["banner","conds","brands","budget","grid"],off:[],ph:"আপনার পছন্দের পোশাক খুঁজুন...",cl:CONDS.map(c=>c[1]).join(", "),bh:"ক্যাটাগরি বাছুন",uh:"আপনার বাজেট",gt:"আপনার জন্য সেরা কালেকশন",v:2,ht:"নতুন কালেকশন, নতুন স্টাইল",hs:"পুরুষ, মহিলা ও শিশুদের জন্য বাছাই করা পোশাক—ঘরে বসেই অর্ডার করুন।",ac:"#9b3158",col:"4",ar:"4/5",rad:"20",sh:"0 2px 8px rgba(62,44,29,.05),0 18px 36px -24px rgba(62,44,29,.3)",fs:"1",bg:"#fff8f6",dbc:"#4c0519",hf:[],ranges:RANGES.slice(1).map(r=>`${r[0]}:${r[1]}-${r[2]===Infinity?"":r[2]}`).join(", ")},(()=>{const o=ls("site",{});if(o.v!==2)delete o.ranges;if(o.skin!==4){Object.assign(o,{ac:"#b77a2d",col:"4",ar:"4/5",rad:"18",sh:"0 2px 8px rgba(74,53,36,.05),0 18px 36px -24px rgba(74,53,36,.24)",bg:"#fbf7ef",skin:4,palette:{rose:"#b77a2d",wine:"#4a3524",paper:"#fbf7ef",surface:"#fffdf8",blush:"#f4ead8",line:"#e9dcc7",ink:"#35291f",muted:"#806d59",gold:"#d9a441"}});lsSet("site",o)}return o})());
if(["Poshak","বসরভবন"].includes(SITE.name)){SITE.name="বস্ত্র ভবন";lsSet("site",SITE)}
function applySite(){BR=SITE.brands.split(",").map(s=>s.trim()).filter(Boolean);LIM=Math.max(2,parseInt(SITE.lim,10)||6);RANGES=[RANGES[0]].concat(String(SITE.ranges).split(",").map(s=>{const p=s.split(":");if(p.length<2)return null;const q=p[1].split("-");return[p[0].trim(),+q[0]||0,q[1]&&+q[1]?+q[1]:Infinity]}).filter(Boolean));CFG.shop=SITE.name;document.title="বস্ত্র ভবন | BOSTRO BHOBON – অনলাইন পোশাকের কালেকশন";
  $("shopName").innerHTML=brandMarkup();$("shopTag").textContent=SITE.tag;applyOffer();
  $("q").placeholder=SITE.ph;const CK=["all","new","sale","local","imp"],cl=String(SITE.cl).split(",");CONDS=CK.map((k,i)=>[k,(cl[i]||"").trim()||CONDS[i][1]]);
  const heading=$("filters").querySelector(".listing-section-heading h2");if(heading)heading.textContent=SITE.gt;$("brands").previousElementSibling.textContent=SITE.bh;$("bud").parentElement.previousElementSibling.textContent=SITE.uh;
  document.documentElement.style.setProperty("--ac",SITE.ac);$("grid").style.setProperty("--poshak-cols","2");applyPalette();design();applyBrand()}
/* গোপন প্রবেশ: দোকানের নামে ৫ বার দ্রুত ট্যাপ, অথবা লিংকের শেষে #admin */
let tp=0,tt;$("shopName").onclick=()=>{tp++;clearTimeout(tt);tt=setTimeout(()=>tp=0,1500);if(tp>=5){tp=0;ADM?settingsSheet():adminLogin()}};
if(location.hash==="#admin")adminLogin();
function productMenu(id){const p=byId(id);if(!p)return;const s=PS[id]||{};
  openSheet(`<h3 class="mb-3 truncate text-lg font-bold">${p.m}</h3><div class="space-y-2">${[["edit","✏️ এডিট করুন"],["dup","📄 ডুপ্লিকেট করুন"],["sold",s.s?"↩️ আবার স্টকে আনুন":"✅ স্টক শেষ চিহ্নিত করুন"],["hide",s.h?"👁️ গ্রাহকদের দেখান":"🙈 গ্রাহকদের থেকে লুকান"],["del","🗑️ মুছে ফেলুন"]].map(x=>`<button data-pa="${x[0]}" data-pid="${id}" class="w-full rounded-xl border px-4 py-3.5 text-left font-semibold ${x[0]==="del"?"border-rose-200 text-rose-600":"border-gray-200"}">${x[1]}</button>`).join("")}</div>`)}
function design(){const st=document.documentElement.style;st.setProperty("--ar",SITE.ar);st.setProperty("--rd",SITE.rad+"px");st.setProperty("--sh",SITE.sh);st.setProperty("--fs",SITE.fs);st.setProperty("--bg",SITE.bg);["rat","sz","fab","clr","old","imp","btn","brand"].forEach(k=>document.body.classList.toggle("hf-"+k,SITE.hf.includes(k)))}
const _r=render;render=()=>{build();_r();applyOffer();homeUI();$("admBadge").classList.toggle("hidden",!ADM)};
const hx=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
async function hashPin(pin,salt){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveBits"]);return hx(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:new TextEncoder().encode(salt),iterations:150000},k,256))}
async function setPin(pin){const s=hx(crypto.getRandomValues(new Uint8Array(16)));lsSet("ph",{s,h:await hashPin(pin,s)});try{localStorage.removeItem("pin")}catch(e){}}
async function checkPin(pin){const o=ls("ph",null);return !!o&&await hashPin(pin,o.s)===o.h}
function toast(m){const t=document.createElement("div");t.textContent=m;t.className="pointer-events-none fixed left-1/2 top-4 z-[60] -translate-x-1/2 rounded-full bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xl";document.body.appendChild(t);setTimeout(()=>t.remove(),2300)}
let it;function idle(){clearTimeout(it);if(ADM)it=setTimeout(()=>{if(API_OK)apiLogout();ADM=false;try{sessionStorage.removeItem("adm")}catch(e){}render();closeSheet();toast("নিরাপত্তার জন্য অটো লগআউট হয়েছে")},15*60000)}
["pointerdown","keydown"].forEach(ev=>addEventListener(ev,idle,{passive:true}));
$("admBadge").onclick=()=>settingsSheet();
const closeSiteMenu=()=>{$("siteMenu").classList.add("hidden");$("siteMenu").setAttribute("aria-hidden","true");document.body.style.overflow=""};
$("menuToggle").onclick=()=>{$("siteMenu").classList.remove("hidden");$("siteMenu").setAttribute("aria-hidden","false");document.body.style.overflow="hidden"};
$("siteMenu").onclick=e=>{if(e.target.closest("[data-menu-close]")){closeSiteMenu();return}const b=e.target.closest("[data-menu]");if(!b)return;const n=b.dataset.menu;closeSiteMenu();if(n==="home"){hideDetail();window.scrollTo({top:0,behavior:"smooth"})}else if(n==="last-order"){showLastOrder()}else if(n==="search"){$("filters").classList.add("search-mode");$("filters").scrollIntoView({behavior:"smooth"});setTimeout(()=>$("q").focus(),250)}else if(n==="filter")$("filters").scrollIntoView({behavior:"smooth"});else if(n==="location")$("loc").scrollIntoView({behavior:"smooth"});else if(n==="contact")contactSheet()};
$("searchToggle").onclick=()=>{$("filters").classList.add("search-mode");$("filters").scrollIntoView({behavior:"smooth"});setTimeout(()=>$("q").focus(),250)};
$("helpFab").onclick=()=>contactSheet();
document.addEventListener("keydown",e=>{if(e.key!=="Enter")return;const t=e.target;if(!t||t.tagName!=="INPUT"||t.type==="file")return;
  if(t.id==="q"||t.id==="bud"){e.preventDefault();t.blur();feedback(0);return}
  if(t.id!=="pin"&&t.id!=="pin2"){e.preventDefault();t.blur()}});
document.addEventListener("pointerdown",e=>{const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&!e.target.closest("input,textarea,select,label"))a.blur()},{passive:true});
$("sheet").addEventListener("click",e=>{if(e.target.id==="sheet"&&$("sheet").dataset.persistent!=="true")closeSheet()});
$("sheetBody").addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.target.id==="pin"||e.target.id==="pin2")){e.preventDefault();const b=$("sheetBody").querySelector('[data-do="login"],[data-do="setup"]');if(b)b.click()}});
$("sort").onchange=e=>{S.sort=e.target.value;upd()};
if(ADM)idle();
async function addImg(du){let u=du;
  if(API_OK){try{const r=await fetch("/api/upload",{method:"POST",headers:{"content-type":"application/json","x-csrf-token":CSRF},credentials:"same-origin",body:JSON.stringify({data:du})});const j=await r.json();if(!r.ok){toast("⚠️ "+(j.error||"আপলোড হয়নি"));return}u=j.url}catch(e){toast("⚠️ আপলোড হয়নি");return}}
  PEND.push(u);$("fprev").innerHTML=PEND.map(x=>`<img src="${x}" alt="" class="h-14 w-14 rounded-lg border object-cover">`).join("")}
function readFiles(fl){PEND=[];[...fl].slice(0,5).forEach(f=>{if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>8e6){toast("শুধু jpg/png/webp, ৮MB এর মধ্যে");return}
  const im=new Image(),fr=new FileReader();im.onload=()=>{const m=Math.min(1,800/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);c.getContext("2d").drawImage(im,0,0,c.width,c.height);addImg(c.toDataURL("image/jpeg",.82))};im.onerror=()=>toast("ছবিটি পড়া যায়নি");fr.onload=()=>{im.src=fr.result};fr.readAsDataURL(f)})}
$("sheetBody").addEventListener("change",e=>{if(e.target.id==="f_files")readFiles(e.target.files);else if(e.target.dataset.colorImage){const color=e.target.dataset.colorImage,files=[...e.target.files].slice(0,12);(async()=>{const urls=[];for(const file of files){const u=await pickImg(file,1200);if(u)urls.push(u)}CIMG[color]=urls;renderColorImageFields()})()}else if(e.target.id==="f_clr")renderColorImageFields()});
$("sheetBody").addEventListener("input",e=>{if(e.target.id==="f_clr")renderColorImageFields()});
let storyIndex=0,storyDeck=[];
function storyImageOf(p){return p&&p.imgs&&p.imgs.length?p.imgs[0]:(p&&isImg(p.col)?p.col:"")}
function buildStoryDeck(){
 const men=P.find(p=>p.cat==="পুরুষ")||P[0],women=P.find(p=>p.cat==="মহিলা")||P[1]||men,kids=P.find(p=>p.cat==="শিশু")||P[2]||men;
 const mini=[{name:"পুরুষ",src:storyImageOf(men)},{name:"নারী",src:storyImageOf(women)},{name:"শিশু",src:storyImageOf(kids)}].filter(x=>x.src);
 const st=SITE.story||{};return [
  {src:st.img||SITE.logo||HERO.img||storyImageOf(men),p:men,mini,title:st.title||"বস্ত্র ভবন অনলাইন স্টোর",tag:st.tag||SITE.name||"বস্ত্র ভবন",text:st.text||"নতুন ডিজাইন, বাছাই করা কালেকশন এবং ঘরে বসে সহজ অর্ডার"},
  {src:storyImageOf(women),p:women,mini,title:"নতুন কালেকশন",tag:SITE.tag||"আপনার নিজস্ব স্টাইল",text:"পুরুষ, মহিলা ও শিশুদের জন্য বাছাই করা পোশাক"},
  {src:storyImageOf(kids),p:kids,mini,title:"সহজে অর্ডার",tag:"পছন্দের পোশাক বেছে নিন",text:CFG.tel&&!/X/i.test(CFG.tel)?"WhatsApp বা ফোনে যোগাযোগ করুন · "+CFG.tel:"ঘরে বসেই পছন্দের পণ্য অর্ডার করুন"}
 ];
}
function paintStorySlide(i){
 if(!storyDeck.length)return;
 storyIndex=(i+storyDeck.length)%storyDeck.length;
 const s=storyDeck[storyIndex],visual=$("brandStoryVisual");$("storyKicker").textContent=(SITE.story&&SITE.story.kicker)||"WELCOME TO OUR STORE";
 visual.innerHTML=s.src?'<img src="'+String(s.src).replace(/"/g,"%22")+'" alt="" loading="lazy">':(s.p?garment(s.p.col,s.p.t):'<div class="story-monogram">'+brandMarkup()+'</div>');
 $("storyMini").innerHTML=(s.mini||[]).map(x=>'<span>'+ (x.src?'<img src="'+String(x.src).replace(/"/g,"%22")+'" alt="" loading="lazy">':"")+'<i>'+x.name+'</i></span>').join("");
 $("storyName").textContent=s.title;
 $("storyTag").textContent=s.tag;
 $("storyText").textContent=s.text;
 $("storyDots").innerHTML=storyDeck.map((x,n)=>'<button type="button" data-story="'+n+'" aria-label="পরিচিতি স্লাইড '+(n+1)+'" class="'+(n===storyIndex?"is-active":"")+'"></button>').join("");
}
function applyStoryCarousel(){storyDeck=buildStoryDeck();if(storyIndex>=storyDeck.length)storyIndex=0;paintStorySlide(storyIndex)}
$("storyDots").onclick=e=>{const b=e.target.closest("[data-story]");if(b)paintStorySlide(Number(b.dataset.story))};
setInterval(()=>{if(document.hidden||$("brandStory").classList.contains("hidden")||!storyDeck.length)return;paintStorySlide(storyIndex+1)},4800);
function homeUI(){
  if(SITE.ht==="পছন্দের পোশাক, সাশ্রয়ী দামে"||SITE.ht==="প্রিয় মানুষের জন্য, ভালোবাসায় বেছে নেওয়া পোশাক")SITE.ht="নতুন কালেকশন, নতুন স্টাইল";if(SITE.hs==="পুরুষ, মহিলা ও শিশুদের নতুন কালেকশন এক জায়গায়।"||SITE.hs==="একসঙ্গে শপিংয়ের আনন্দ, প্রিয়জনের জন্য বিশেষ কিছু বেছে নেওয়ার মুহূর্ত।")SITE.hs="পুরুষ, মহিলা ও শিশুদের জন্য বাছাই করা পোশাক—ঘরে বসেই অর্ডার করুন।";$("demoBar").classList.toggle("hidden",!ADM||DEMO!=="1");$("heroBrand").innerHTML=brandMarkup();$("heroT").textContent=SITE.ht;$("heroS").textContent=SITE.hs;
  applyHero();applyTxt();applyVis();applySlides();applyFooter();applyCats();
  const act=S.q||S.b||S.cat||S.c!=="all"||S.deal||S.min>0||S.max<Infinity;$("rows").classList.toggle("hidden",!!act||!P.length||!!VIS.rows);
  const groups=[...new Set(P.map(p=>p.b))].map(b=>({b,items:P.filter(p=>p.b===b)})).filter(g=>g.items.length>1);
  $("collections").innerHTML=groups.map(g=>"<section class=\"collection-shelf\"><div class=\"collection-head\"><div><h3>"+esc(g.b)+" ("+bn(g.items.length)+"টি)</h3><p>আরও পণ্য দেখতে পাশে স্ক্রল করুন →</p></div><button type=\"button\" data-collection=\""+esc(g.b)+"\">সব দেখুন ›</button></div><div class=\"collection-track\">"+g.items.slice(0,8).map(p=>"<div class=\"collection-item collection-item-mode-"+stockModeOf(p)+"\">"+card(p)+"</div>").join("")+"</div></section>").join("");
  const cd=l=>l.map(p=>`<div class="w-44 shrink-0 stock-preview-item stock-preview-mode-${stockModeOf(p)}">${card(p)}</div>`).join("");
  $("best").innerHTML=cd([...P].sort((x,y)=>y.r*y.n-x.r*x.n).slice(0,6));$("newest").innerHTML=cd([...P].sort((x,y)=>y.id-x.id).slice(0,6));
  $("locT").innerHTML=brandMarkup();const locTel=String(CFG.tel||"").replace(/[^\d+]/g,""),locWa=String(CFG.wa||"").replace(/\D/g,""),locEmail=String(CFG.email||"");const locTelOk=/^\+?\d{7,18}$/.test(locTel),locWaOk=/^\d{7,15}$/.test(locWa),locEmailOk=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(locEmail)&&!locEmail.includes("yourshop.com"),locAddrOk=!!CFG.addr&&!CFG.addr.includes("আপনার দোকানের");$("locA").textContent=locAddrOk?"📍 "+CFG.addr:"";$("locC").href=locTelOk?"tel:"+locTel:"#";$("locC").classList.toggle("hidden",!locTelOk);$("locW").href=locWaOk?"https://wa.me/"+locWa:"#";$("locW").classList.toggle("hidden",!locWaOk);$("locE").href=locEmailOk?"mailto:"+locEmail:"#";$("locE").classList.toggle("hidden",!locEmailOk);$("locM").href=locAddrOk?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(CFG.addr):"#";$("locM").classList.toggle("hidden",!locAddrOk);$("loc").classList.toggle("hidden",!locTelOk&&!locWaOk&&!locEmailOk&&!locAddrOk);$("ftN").innerHTML=brandMarkup();$("yr").textContent=new Date().getFullYear();$("menuBrandName").innerHTML=brandMarkup();
  const fc=$("footerContactLine"),waNo=String(CFG.wa||"").replace(/\D/g,"");
  if(fc){const bits=[];if(CFG.addr&&!CFG.addr.includes("আপনার দোকানের"))bits.push("<span>📍 "+esc(CFG.addr)+"</span>");if(CFG.tel&&!/X/i.test(CFG.tel))bits.push('<a href="tel:'+esc(CFG.tel)+'">📞 '+esc(CFG.tel)+'</a>');if(/^\d{7,15}$/.test(waNo))bits.push('<a href="https://wa.me/'+waNo+'">💬 WhatsApp</a>');if(CFG.email&&!CFG.email.includes("yourshop.com"))bits.push('<a href="mailto:'+esc(CFG.email)+'">✉️ '+esc(CFG.email)+'</a>');fc.innerHTML=bits.join("")}applyStoryCarousel()}
const gh=e=>{const pm=e.target.closest("[data-pm]");if(pm){productMenu(+pm.dataset.pm);return}const f=e.target.closest("[data-fav]");if(f){const id=+f.dataset.fav;FAVS.has(id)?FAVS.delete(id):FAVS.add(id);saveFavs();render();return}const o=e.target.closest("[data-open]");if(o)showDetail(+o.dataset.open)};$("best").onclick=gh;$("newest").onclick=gh;$("collections").onclick=e=>{const go=e.target.closest("[data-collection]");if(go){S.b=go.dataset.collection;S.fav=false;render();$("filters").scrollIntoView({behavior:"smooth",block:"start"});return}gh(e)};
$("heroGo").onclick=()=>$("grid").scrollIntoView();$("heroOf").onclick=()=>{S.deal=true;upd();$("grid").scrollIntoView()};
const REG=[["hero.lbl","হিরো ছোট লেবেল","FASHION COLLECTION"],["hero.b1","হিরো বাটন ১","পণ্য দেখুন"],["hero.b2","হিরো বাটন ২","🔥 অফার"],
["trust.1","বিশ্বাসের সারি ১","✔ মানসম্মত কাপড়"],["trust.2","বিশ্বাসের সারি ২","🔄 সাইজ এক্সচেঞ্জ (শর্ত দোকানে)"],["trust.3","বিশ্বাসের সারি ৩","🛍️ সহজ অনলাইন অর্ডার"],["trust.4","বিশ্বাসের সারি ৪","💬 দ্রুত রেসপন্স"],
["rows.best","প্রথম সারির শিরোনাম","⭐ জনপ্রিয় পণ্য"],["rows.new","দ্বিতীয় সারির শিরোনাম","🆕 নতুন এসেছে"],
["why.t","সুবিধা সেকশনের শিরোনাম","কেন বস্ত্র ভবন"],["why.1t","সুবিধা ১ – শিরোনাম","🛍️ অনলাইনে সহজ অর্ডার"],["why.1d","সুবিধা ১ – বর্ণনা","পছন্দের পোশাক, সাইজ ও রং বেছে ঘরে বসেই অর্ডার করুন।"],
["why.2t","সুবিধা ২ – শিরোনাম","🔄 সাইজ ও এক্সচেঞ্জ"],["why.2d","সুবিধা ২ – বর্ণনা","সাইজ ও এক্সচেঞ্জের নিয়ম অর্ডার নিশ্চিত করার আগে জেনে নিন।"],
["why.3t","সুবিধা ৩ – শিরোনাম","📞 ফোন ও WhatsApp সহায়তা"],["why.3d","সুবিধা ৩ – বর্ণনা","অর্ডারের আগে বা পরে ফোন ও WhatsApp-এ তথ্য জানতে পারবেন।"],["why.note","সুবিধার নিচের ছোট নোট","ডেমো কনটেন্ট – আপনার প্রকৃত তথ্য দিয়ে বদলান।"],
["reviews.title","ক্রেতাদের মতামতের শিরোনাম","ক্রেতাদের মতামত"],["reviews.empty","মতামত না থাকলে দেখাবে","এখনো কোনো যাচাই করা মতামত প্রকাশিত হয়নি।"],["foot.1","ফুটারের নীতি-লাইন","গোপনীয়তা নীতি · রিটার্ন ও এক্সচেঞ্জ নীতি (দোকানের নীতি যোগ করুন)"],["foot.2","ফুটারের অধিকার-লাইন","সব অধিকার সংরক্ষিত"],
["demo.bar","ডেমো বারের লেখা","🧪 ডেমো মোড · নমুনা পণ্য, দাম ও রিভিউ – আসল তথ্য দিয়ে বদলান"],
["exch.note","পণ্যের পেজ – এক্সচেঞ্জ নোট",D_EXCH],["size.guide","সাইজ গাইডের লেখা",D_SG],
["nav.home","নিচের মেনু – হোম","হোম"],["nav.search","নিচের মেনু – পণ্য খোঁজা","পণ্য খুঁজুন"],["nav.fav","নিচের মেনু – আমার পছন্দ","আমার পছন্দ"],["nav.cart","নিচের মেনু – অর্ডার","অর্ডার"],["nav.wa","নিচের মেনু – WhatsApp","WhatsApp"],["nav.call","নিচের মেনু – কল","কল"],["nav.filter","নিচের মেনু – ফিল্টার","ফিল্টার"],["nav.contact","নিচের মেনু – যোগাযোগ","যোগাযোগ"]];
const SECS=[["hero","হিরো ব্যানার"],["slider","প্রচারমূলক স্লাইডার"],["brandStory","দোকানের পরিচিতি"],["offerSec","অফার ব্যানার"],["trust","বিশ্বাস ও সার্ভিস সুবিধা"],["filters","সার্চ ও ফিল্টার"],["gridSec","পণ্যের তালিকা"],["rows","ক্যাটাগরি কালেকশন"],["customerReviews","ক্রেতাদের মতামত"],["why","কেন বস্ত্র ভবন"],["loc","যোগাযোগ ও ডেলিভারি তথ্য"],["foot","ফুটার ও নীতিমালা"]];
const HT={light:["#e0e7ff","#ffffff"],dark:["#0f172a","#1e293b"],warm:["#ffedd5","#fff7ed"],green:["#d1fae5","#ecfdf5"],purple:["#ede9fe","#faf5ff"]};
let TXTS=ls("txt",{}),VIS=ls("vis",{}),HI=null,STORY_IMG=null;
const HERO=Object.assign({on:"1",th:"warm",c1:"#ead7b6",c2:"#fff8eb",img:MODEL_PHOTOS.women[0],p1:"auto",p2:"auto"},ls("hero",{}));if(!HERO.img||HERO.img===MODEL_PHOTOS.couple){HERO.img=MODEL_PHOTOS.women[0];lsSet("hero",HERO)}if(HERO.c1==="#ffe4d1"&&HERO.c2==="#fff8f1"){HERO.c1="#ead7b6";HERO.c2="#fff8eb";lsSet("hero",HERO)}
const tx=(k,d)=>TXTS[k]||d;
function applyTxt(){document.querySelectorAll("[data-t]").forEach(el=>{if(el.dataset.d===undefined)el.dataset.d=el.textContent;el.textContent=TXTS[el.dataset.t]||el.dataset.d})}
function applyVis(){for(const[k]of SECS)if($(k)&&VIS[k]!==undefined)$(k).classList.toggle("hidden",!!VIS[k]);const whyGrid=$("why")&&$("why").querySelector(".space-y-3");if(whyGrid){whyGrid.style.setProperty("display","grid","important");whyGrid.style.setProperty("grid-template-columns","repeat(2,minmax(0,1fr))","important")}const trustGrid=$("trust")&&$("trust").querySelector(".tr");if(trustGrid){trustGrid.style.setProperty("display","grid","important");trustGrid.style.setProperty("grid-template-columns","repeat(2,minmax(0,1fr))","important")}if(String(HERO.on)==="0")$("hero").classList.add("hidden");if(typeof applySlides==="function")applySlides()}
const HERO_SCENES=[
 {title:"নতুন কালেকশন",sub:"নারী, পুরুষ ও শিশুদের বাছাই করা পোশাক",left:MODEL_PHOTOS.women[0],right:MODEL_PHOTOS.men[0],tone:"warm"},
 {title:"নিজস্ব স্টাইল",sub:"প্রতিদিনের পছন্দে নতুন রঙ ও নতুন ডিজাইন",left:MODEL_PHOTOS.men[1],right:MODEL_PHOTOS.women[1],tone:"sand"},
 {title:"পরিবারের সবার জন্য",sub:"শিশু থেকে বড়দের জন্য আরামদায়ক কালেকশন",left:MODEL_PHOTOS.kids[0],right:MODEL_PHOTOS.couple,tone:"cream"},
 {title:"উৎসবের আয়োজন",sub:"বিশেষ দিনের জন্য বাছাই করা ফ্যাশন",left:MODEL_PHOTOS.women[2],right:MODEL_PHOTOS.women[0],tone:"gold"}
];
let heroSceneManual=null;
function heroSceneForToday(){return Math.floor(Date.now()/86400000/3)%HERO_SCENES.length}
function paintHeroScene(index){
 const art=$("heroArtwork"),dots=$("heroSceneDots");if(!art||!dots)return;
 const scene=HERO_SCENES[index],brand=esc(SITE.name||"বস্ত্র ভবন"),english="BOSTRO BHOBON";
 const left=(index===0&&HERO.img)?HERO.img:scene.left;
 art.dataset.scene=String(index);
 art.innerHTML=`<div class="hero-art-photo hero-art-left"><img src="${left}" alt="${scene.title}" loading="eager"></div>
 <div class="hero-art-center"><span class="hero-art-spark">✦</span><strong class="hero-art-brand">${brand}</strong><small class="hero-art-en">${english}</small><span class="hero-art-scene">${scene.title}</span><div class="hero-art-thumbs"><span><img src="${MODEL_PHOTOS.men[0]}" alt=""><b>পুরুষ</b></span><span><img src="${MODEL_PHOTOS.women[1]}" alt=""><b>নারী</b></span><span><img src="${MODEL_PHOTOS.kids[0]}" alt=""><b>শিশু</b></span></div><small class="hero-art-promise">PREMIUM QUALITY · YOUR STYLE · OUR CARE</small></div>
 <div class="hero-art-photo hero-art-right"><img src="${scene.right}" alt="${scene.title}" loading="lazy"></div>
 <div class="hero-art-caption">${scene.sub}</div>`;
 dots.innerHTML=HERO_SCENES.map((s,i)=>`<button type="button" data-hero-scene="${i}" aria-label="হিরো থিম ${i+1}: ${s.title}" aria-current="${i===index?"true":"false"}"></button>`).join("");
}
function applyHero(){
 const b=$("heroBox"),dk=lum(HERO.c1)<.55;
 b.style.background=`radial-gradient(120% 120% at 100% 0%,${HERO.c1} 0,${HERO.c2} 100%)`;
 $("hero").classList.toggle("hidden",String(HERO.on)==="0"||!!VIS.hero);
 const fg=dk?"#fff":"#0f172a",g=$("heroGo"),o=$("heroOf");
 $("heroT").style.color=fg;$("heroS").style.color=dk?"#cbd5e1":"#475569";$("heroL").style.color=dk?"#94a3b8":"#64748b";
 g.style.setProperty("background-color",dk?"#fff":"var(--ac,#7f1d3f)","important");g.style.setProperty("color",dk?"#0f172a":"#fff","important");o.style.background=dk?"transparent":"#fff";o.style.color=fg;o.style.borderColor=dk?"rgba(255,255,255,.4)":"#d1d5db";
 const ph=$("heroPh");if(ph)ph.innerHTML="";
 const index=heroSceneManual===null?heroSceneForToday():heroSceneManual;
 paintHeroScene(index);
}
$("heroSceneDots")?.addEventListener("click",e=>{const b=e.target.closest("[data-hero-scene]");if(!b)return;heroSceneManual=Number(b.dataset.heroScene);paintHeroScene(heroSceneManual)});
function readHero(f){if(!f)return;if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>8e6){toast("শুধু jpg/png/webp, ৮MB এর মধ্যে");return}
  const im=new Image(),fr=new FileReader();im.onload=async()=>{const m=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);c.getContext("2d").drawImage(im,0,0,c.width,c.height);let u=c.toDataURL("image/jpeg",.82);
    if(API_OK){try{const r=await fetch("/api/upload",{method:"POST",headers:{"content-type":"application/json","x-csrf-token":CSRF},credentials:"same-origin",body:JSON.stringify({data:u})});const jj=await r.json();if(!r.ok){toast("⚠️ "+(jj.error||"আপলোড হয়নি"));return}u=jj.url}catch(e){toast("⚠️ আপলোড হয়নি");return}}
    HI=u;$("hprev").innerHTML=`<img src="${u}" alt="" class="h-20 rounded-lg border object-contain">`};
  im.onerror=()=>toast("ছবিটি পড়া যায়নি");fr.onload=()=>{im.src=fr.result};fr.readAsDataURL(f)}
$("sheetBody").addEventListener("change",async e=>{const i=e.target.id;
  if(i==="h_file")readHero(e.target.files[0]);
  else if(i==="b_file"){const u=await pickImg(e.target.files[0],600);if(u){BL=u;$("bprev").innerHTML=`<img src="${u}" alt="" class="h-12 rounded-lg border bg-white object-contain p-1">`}}
  else if(i==="sl_file"){slCap();const fs=[...(e.target.files||[])].slice(0,SL_LAYOUT==="colors"?12:1),us=(await Promise.all(fs.map(f=>pickImg(f,1200)))).filter(Boolean);if(us.length){SL.push({img:us[0],img2:"",imgs:SL_LAYOUT==="colors"?us:[],cap:"",link:""});slidesView()}}else if(i.startsWith("sl2_file_")){slCap();const index=Number(i.slice("sl2_file_".length)),u=await pickImg(e.target.files[0],1200);if(u&&SL[index]){SL[index].img2=u;slidesView()}}else if(i.startsWith("slcolors_file_")){slCap();const index=Number(i.slice("slcolors_file_".length)),fs=[...(e.target.files||[])].slice(0,12),us=(await Promise.all(fs.map(f=>pickImg(f,1200)))).filter(Boolean);if(us.length&&SL[index]){SL[index].imgs=us;SL[index].img=us[0];SL[index].img2="";slidesView()}}else if(i==="story_file"){const u=await pickImg(e.target.files[0],1200);if(u){STORY_IMG=u;$("storyPreview").innerHTML=`<img src="${u}" alt="" class="h-24 w-full rounded-xl border object-cover">`}}});
$("sheetBody").addEventListener("input",e=>{const i=e.target.id;if(i==="h_th"&&HT[e.target.value]){$("h_c1").value=HT[e.target.value][0];$("h_c2").value=HT[e.target.value][1]}else if(i==="h_c1"||i==="h_c2")$("h_th").value="custom"});
/* ===== লোগো, ফন্ট, সোশ্যাল, পেজ, স্লাইডার, ক্যাটাগরি, সেকশন সাজানো ===== */
const FONTS={"":["ডিফল্ট (Hind Siliguri)",""],anek:["Anek Bangla","Anek+Bangla"],baloo:["Baloo Da 2","Baloo+Da+2"],noto:["Noto Sans Bengali","Noto+Sans+Bengali"],tiro:["Tiro Bangla (সেরিফ)","Tiro+Bangla"]};
const SECORD=[["slider","প্রচারমূলক ছবি / ব্যানার"],["hero","হিরো শিরোনাম ও বাটন"],["brandStory","দোকানের পরিচিতি কার্ড"],["offerSec","অফার ব্যানার"],["trust","সার্ভিস সুবিধার টাইল"],["filters","সব পণ্য – খোঁজা ও ক্যাটাগরি"],["gridSec","পণ্যের তালিকা"],["rows","ক্যাটাগরি অনুযায়ী কালেকশন"],["customerReviews","ক্রেতাদের মতামত"],["why","কেন বস্ত্র ভবন"],["loc","যোগাযোগ ও ডেলিভারি তথ্য"],["foot","ফুটার ও নীতিমালা"]];
const ordIds=()=>{const d=SECORD.map(x=>x[0]);let o=(ls("ord",[])||[]).filter(x=>d.includes(x));const old=["slider","hero","brandStory","trust","offerSec","categorySection","rows","filters","gridSec","why","loc","foot"],oldNoTiles=["slider","hero","brandStory","trust","offerSec","rows","filters","gridSec","why","loc","foot"];if(!o.length||JSON.stringify(o)===JSON.stringify(old)||JSON.stringify(o)===JSON.stringify(oldNoTiles))o=d;return[...new Set([...o,...d.filter(x=>!o.includes(x))])]};
function applyOrder(){ordIds().forEach((k,i)=>{const e=$(k);if(e)e.style.order=i+1})}
function applyFont(){const f=FONTS[SITE.font],st=document.documentElement.style;let l=$("ffl");
  if(f&&f[1]){if(!l){l=document.createElement("link");l.id="ffl";l.rel="stylesheet";document.head.appendChild(l)}l.href=`https://fonts.googleapis.com/css2?family=${f[1]}:wght@400;500;600;700&display=swap`;st.setProperty("--ff",`"${f[0].replace(/ \(.*/,"")}",Inter,system-ui,sans-serif`)}
  else{if(l)l.remove();st.removeProperty("--ff")}}
function brandMarkup(){return '<span class="brand-bn">বস্ত্র ভবন</span><span class="brand-en">BOSTRO BHOBON</span>'}
function applyBrand(){const n=$("shopName");if(SITE.logo)n.innerHTML=`<img src="${SITE.logo}" alt="বস্ত্র ভবন | BOSTRO BHOBON" class="h-9 max-w-[180px] object-contain">`;else n.innerHTML=brandMarkup();
  const menuBrand=$("menuBrandName");if(menuBrand)menuBrand.innerHTML=brandMarkup();
  const heroBrand=$("heroBrand");if(heroBrand)heroBrand.innerHTML=brandMarkup();
  const footerBrand=$("ftN");if(footerBrand)footerBrand.innerHTML=brandMarkup();
  const locationBrand=$("locT");if(locationBrand)locationBrand.innerHTML=brandMarkup();
  ["std","compact","image"].forEach(x=>document.body.classList.remove("cs-"+x));document.body.classList.add("cs-"+(SITE.cs||"std"));applyFont();applyOrder()}
function pickImg(f,max){return new Promise(res=>{if(!f)return res(null);if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>8e6){toast("শুধু jpg/png/webp, ৮MB এর মধ্যে");return res(null)}
  const im=new Image(),fr=new FileReader();im.onload=async()=>{const m=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);c.getContext("2d").drawImage(im,0,0,c.width,c.height);
    let q=.82,u=c.toDataURL("image/jpeg",q);while(u.length>1100000&&q>.4){q-=.12;u=c.toDataURL("image/jpeg",q)}
    if(API_OK){try{const r=await fetch("/api/upload",{method:"POST",headers:{"content-type":"application/json","x-csrf-token":CSRF},credentials:"same-origin",body:JSON.stringify({data:u})});const jj=await r.json();if(!r.ok){toast("⚠️ "+(jj.error||"আপলোড হয়নি"));return res(null)}u=jj.url}catch(e){toast("⚠️ আপলোড হয়নি");return res(null)}}
    res(u)};im.onerror=()=>{toast("ছবিটি পড়া যায়নি");res(null)};fr.onload=()=>{im.src=fr.result};fr.readAsDataURL(f)})}
// --- স্লাইডার ---
let slT=0,SL_LAYOUT=["single","double","colors"].includes(ls("slidesLayout","double"))?ls("slidesLayout","double"):"double";
const slList=()=>(ls("slides",[])||[]).filter(s=>s&&s.img).map(s=>({...s,imgs:Array.isArray(s.imgs)?s.imgs.filter(Boolean).slice(0,12):[]}));
function paintDots(){const b=$("slides");if(!b.children.length)return;const i=Math.round(b.scrollLeft/b.clientWidth);[...$("dots").children].forEach((d,k)=>{const active=k===i;d.style.background=active?"var(--pd-rose,#b77a2d)":"#d8cbb8";d.style.width=active?"20px":"7px";d.setAttribute("aria-current",active?"true":"false")})}
function applySlides(){const L=slList(),sec=$("slider");if(VIS.slider){sec.classList.add("hidden");return}sec.classList.remove("hidden");
  if(!L.length){const defaults=[{img:MODEL_PHOTOS.men[0],img2:MODEL_PHOTOS.men[1],title:"পুরুষদের নতুন কালেকশন",sub:"আরাম, মান ও আধুনিক স্টাইল"},{img:MODEL_PHOTOS.women[1],img2:MODEL_PHOTOS.women[2],title:"নারীদের পছন্দের কালেকশন",sub:"নতুন ডিজাইন, সুন্দর রঙ ও ফিনিশিং"},{img:MODEL_PHOTOS.kids[0],img2:MODEL_PHOTOS.women[0],title:"ছোটদের রঙিন আয়োজন",sub:"প্রতিদিনের জন্য আরামদায়ক পোশাক"},{img:MODEL_PHOTOS.women[2],img2:MODEL_PHOTOS.women[1],title:"শাড়ি ও উৎসবের কালেকশন",sub:"উৎসব ও বিশেষ দিনের জন্য বাছাই করা ডিজাইন"}];$("slides").innerHTML=defaults.map((x,i)=>`<div data-default-slide="${i}" class="relative w-full shrink-0 snap-center poshak-default-banner ${SL_LAYOUT==="double"?"is-double":""} ${SL_LAYOUT==="colors"?"is-colors":"is-single"}"><div class="poshak-default-banner-art"><img src="${x.img}" alt="${x.title}" loading="${i?"lazy":"eager"}">${SL_LAYOUT==="double"?`<img src="${x.img2}" alt="${x.title} - বিকল্প লুক" loading="lazy">`:""}</div><div class="poshak-default-banner-copy"><small>বস্ত্র ভবন · BOSTRO BHOBON</small><strong>${x.title}</strong><span>${x.sub}</span></div></div>`) .join("");if(SL_LAYOUT==="colors"){$("slides").querySelectorAll(".poshak-default-banner").forEach((el,i)=>{const x=defaults[i],track=document.createElement("div");track.className="slide-color-track";track.innerHTML=[x.img,x.img2].map((src,j)=>`<img src="${src}" alt="${x.title} · ছবি ${j+1}" loading="${j?"lazy":"eager"}">`).join("");el.querySelector(".poshak-default-banner-art").replaceWith(track);const hint=document.createElement("span");hint.className="slide-color-hint";hint.textContent="← টেনে ছবি দেখুন →";el.append(hint)})}$("dots").innerHTML=defaults.map((x,i)=>`<button type="button" data-slide-to="${i}" aria-label="প্রচার স্লাইড ${i+1}" class="slide-dot"></button>`).join("");paintDots();return}
  $("slides").innerHTML=L.map((s,i)=>`<div data-sl="${i}" class="relative w-full shrink-0 snap-center ${s.link?"cursor-pointer":""} ${SL_LAYOUT==="colors"?"is-colors":SL_LAYOUT==="double"&&s.img2?"is-double":"is-single"}" style="aspect-ratio:16/7"><div class="slide-image-pair"><img src="${s.img}" alt="${s.cap||"ব্যানার"}" class="h-full w-full object-cover"${i?' loading="lazy"':""}>${SL_LAYOUT==="double"&&s.img2?`<img src="${s.img2}" alt="${s.cap||"ব্যানার"} - দ্বিতীয় ছবি" class="h-full w-full object-cover" loading="lazy">`:""}</div>${s.cap?`<div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-sm font-semibold text-white">${s.cap}</div>`:""}</div>`).join("");
  if(SL_LAYOUT==="colors"){$("slides").querySelectorAll("[data-sl]").forEach((el,i)=>{const s=L[i],pics=(s.imgs&&s.imgs.length?s.imgs:[s.img]).slice(0,12),track=document.createElement("div");track.className="slide-color-track";track.innerHTML=pics.map((src,j)=>`<img src="${src}" alt="${s.cap||"ব্যানার"} · ছবি ${j+1}" loading="${j?"lazy":"eager"}">`).join("");el.querySelector(".slide-image-pair")?.replaceWith(track);const hint=document.createElement("span");hint.className="slide-color-hint";hint.textContent="← টেনে রঙ/ছবি দেখুন →";el.append(hint)})}$("dots").innerHTML=L.length>1?L.map((s,i)=>`<button type="button" data-slide-to="${i}" aria-label="প্রচার স্লাইড ${i+1}" class="slide-dot"></button>`).join(""):"";paintDots()}
$("slides").addEventListener("scroll",paintDots,{passive:true});$("slides").addEventListener("touchstart",()=>{slT=Date.now()},{passive:true});$("slides").addEventListener("pointerdown",()=>{slT=Date.now()},{passive:true});$("dots").addEventListener("click",e=>{const dot=e.target.closest("[data-slide-to]");if(!dot)return;slT=Date.now();const slides=$("slides"),index=Number(dot.dataset.slideTo)||0;slides.scrollTo({left:index*slides.clientWidth,behavior:"smooth"})});
$("slides").onclick=e=>{const d=e.target.closest("[data-sl]");if(!d)return;const s=slList()[+d.dataset.sl];if(!s||!s.link)return;
  if(s.link==="offer"){S.deal=true;upd();$("gridSec").scrollIntoView()}else if(s.link==="all")$("gridSec").scrollIntoView();else if(/^https:\/\//.test(s.link))window.open(s.link,"_blank","noopener,noreferrer")};
setInterval(()=>{const b=$("slides"),n=b.children.length;if(n<2||document.hidden||Date.now()-slT<8000)return;b.scrollTo({left:((Math.round(b.scrollLeft/b.clientWidth)+1)%n)*b.clientWidth,behavior:"smooth"})},4500);
let SL=[];
const slCap=()=>{SL_LAYOUT=["single","double","colors"].includes($("sl_layout")?.value)?$("sl_layout").value:"double";SL.forEach((s,i)=>{if($("sc_"+i)){s.cap=esc($("sc_"+i).value);s.link=$("sl_"+i).value.trim()}})};
function slidesView(){openSheet(`${back}<h3 class="mb-1 text-lg font-bold">🎞️ প্রচারমূলক ব্যানার</h3><p class="mb-3 text-xs leading-6 text-gray-600">এখানে গ্রাহককে পণ্য/অফার দেখানোর ব্যানার সাজাবেন। <b>একটি বড় ছবি</b> দিলে একটাই ছবি পুরো জায়গা নেবে। <b>দুটি ছবি পাশাপাশি</b> দিলে দুইটি বড় ছবি সমান জায়গায় থাকবে—মোবাইলেও দুইটির বেশি ছবি একসাথে দেখাবে না। একই পোশাকের ১০–১২টি রঙ দেখাতে হলে কালার স্লাইডার বেছে নিন; গ্রাহক আঙুল দিয়ে বামে-ডানে টেনে ছবি দেখবেন।</p>
<label class="mb-3 block text-xs font-semibold text-gray-700">ব্যানারের ধরন<select id="sl_layout" class="${CL}"><option value="single">একটি বড় ব্যানার — একটি ছবি</option><option value="double">ডাবল ব্যানার — দুটি ছবি পাশাপাশি</option><option value="colors">কালার স্লাইডার — ১০–১২টি ছবি সোয়াইপ করে দেখুন</option></select></label>
${SL.map((s,i)=>`<div class="mb-3 rounded-2xl border border-gray-200 p-3"><div class="grid ${s.img2?"grid-cols-2":"grid-cols-1"} gap-2"><img src="${s.img}" alt="প্রথম ব্যানার ছবি" class="h-24 w-full rounded-lg object-cover">${s.img2?`<img src="${s.img2}" alt="দ্বিতীয় ব্যানার ছবি" class="h-24 w-full rounded-lg object-cover">`:""}</div><p class="mt-2 text-xs font-semibold text-gray-700">ব্যানার ${i+1} · প্রথম ছবি</p><div class="space-y-2">${inp("sc_"+i,"ছোট লেখা (ঐচ্ছিক)","")}${inp("sl_"+i,"ক্লিক করলে কোথায় যাবে? (offer / all / https://...)","")}</div><button data-do="sldel" data-i="${i}" class="mt-2 text-xs font-medium text-rose-600">এই ব্যানার মুছুন</button><label class="mt-3 block text-xs font-semibold text-gray-700">দ্বিতীয় ছবি (ডাবল ব্যানারের জন্য, ঐচ্ছিক)<input id="sl2_file_${i}" type="file" accept="image/jpeg,image/png,image/webp" class="${CL}"></label><label class="mt-3 block text-xs font-semibold text-gray-700">কালার/ভ্যারিয়েন্টের ছবি (কালার স্লাইডার বেছে নিয়ে সর্বোচ্চ ১২টি নির্বাচন করুন)<input id="slcolors_file_${i}" type="file" multiple accept="image/jpeg,image/png,image/webp" class="${CL}"></label></div>`).join("")}
${SL.length<8?`<label class="block text-xs font-semibold text-gray-700">নতুন ব্যানারের প্রথম ছবি<input id="sl_file" type="file" multiple accept="image/jpeg,image/png,image/webp" class="${CL}"></label>`:""}<p id="err" class="mt-2 text-sm text-rose-600"></p>${btn("slsave","ব্যানার সংরক্ষণ করুন")}`);
$("sl_layout").value=SL_LAYOUT;SL.forEach((s,i)=>{$("sc_"+i).value=s.cap||"";$("sl_"+i).value=s.link||""})}
// --- পেজ (নীতিমালা ইত্যাদি) ---
let PG=[];
const pgCap=()=>PG.forEach((p,i)=>{if($("pt_"+i)){p.t=esc($("pt_"+i).value);p.b=$("pb_"+i).value.replace(/[<>`]/g,"")}});
function pagesView(){openSheet(`${back}<h3 class="mb-1 text-lg font-bold">📄 পেজ (নীতিমালা ইত্যাদি)</h3><p class="mb-3 text-xs text-gray-500">ফুটারে লিংক হিসেবে দেখাবে, যেমন গোপনীয়তা নীতি, রিটার্ন ও ওয়ারেন্টি, আমাদের সম্পর্কে। সর্বোচ্চ ১০টি।</p>
  ${PG.map((p,i)=>`<div class="mb-3 rounded-2xl border border-gray-200 p-3">${inp("pt_"+i,"পেজের নাম","")}<label class="mt-2 block text-xs font-medium text-gray-600">লেখা<textarea id="pb_${i}" rows="6" class="${CL}"></textarea></label><button data-do="pgdel" data-i="${i}" class="mt-2 text-xs font-medium text-rose-600">এই পেজ মুছুন</button></div>`).join("")}
  ${PG.length<10?btn("pgadd","➕ নতুন পেজ","border border-gray-300"):""}<p id="err" class="mt-2 text-sm text-rose-600"></p>${btn("pgsave","পেজ সংরক্ষণ করুন")}`);
  PG.forEach((p,i)=>{$("pt_"+i).value=p.t;$("pb_"+i).value=p.b})}
function applyFooter(){const s=[["fb","Facebook"],["ig","Instagram"],["yt","YouTube"],["tt","TikTok"]].filter(([k])=>/^https:\/\//.test(CFG[k]||""));
  $("soc").innerHTML=s.map(([k,n])=>`<a href="${CFG[k]}" target="_blank" rel="noopener noreferrer" class="rounded-full border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700">${n}</a>`).join("");
  $("pgl").innerHTML=(ls("pages",[])||[]).map(p=>`<button data-pg="${p.id}" class="underline underline-offset-2">${p.t}</button>`).join("")}
$("pgl").onclick=e=>{const b=e.target.closest("[data-pg]");if(!b)return;const p=(ls("pages",[])||[]).find(x=>x.id===b.dataset.pg);if(!p)return;
  openSheet(`<h3 class="mb-3 text-lg font-bold">${p.t}</h3><div id="pgb" class="whitespace-pre-wrap text-sm leading-7 text-gray-700"></div>`);$("pgb").textContent=p.b}
// --- ক্যাটাগরি চিপ ---
function applyCats(){const c=[...new Set(P.map(p=>p.cat).filter(Boolean))],labels={"পুরুষ":"ছেলেদের পোশাক","মহিলা":"মেয়েদের পোশাক","শিশু":"শিশুদের পোশাক"},winter=P.some(p=>p.t==="jacket"||/শীত|জ্যাকেট|উইন্টার/i.test(p.b+" "+p.m));let h=`<button class="pill ${S.cat===""?"on":""}" data-k="">সব পণ্য</button>`;if(winter)h+=`<button class="pill ${S.cat==="__winter__"?"on":""}" data-k="__winter__">শীতের পোশাক</button>`;h+=c.map(x=>`<button class="pill ${S.cat===x?"on":""}" data-k="${x}">${labels[x]||x}</button>`).join("");$("cats").innerHTML=h}
$("cats").onclick=e=>{const b=e.target.closest("[data-k]");if(b){S.cat=S.cat===b.dataset.k?"":b.dataset.k;upd()}};
// --- ব্র্যান্ডিং ও সাজানো ভিউ-এর অবস্থা ---
let BL=null;
const OT={navy:["#0f172a","#1e293b","#fbbf24"],red:["#7f1d1d","#be123c","#fde68a"],green:["#064e3b","#047857","#fde68a"],purple:["#3b0764","#6d28d9","#fcd34d"],gold:["#fff7ed","#ffedd5","#b45309"]};
const OFR=Object.assign({on:"1",t:"🔥 ধামাকা অফার!",x:"সীমিত সময়ে বিশেষ ছাড় – শেষ হওয়ার আগেই কিনুন",btn:"অফার দেখুন",end:"",th:"red",c1:"#4c0519",c2:"#9f1239",ca:"#fcd34d",pop:"0"},ls("ofr",{}));
if(!OFR.popV){OFR.pop="0";OFR.popV="2"}
const offerEnd=()=>{if(OFR.end){const t=new Date(OFR.end).getTime();if(!isNaN(t))return t}const d=new Date();d.setDate(d.getDate()+3);d.setHours(23,59,59,0);return d.getTime()};
const offerOn=()=>String(OFR.on)!=="0"&&offerEnd()>Date.now();
const lum=h=>{const n=parseInt(String(h).slice(1),16)||0;return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255};
function applyOffer(){const L=P.filter(p=>p.o>p.p),mx=Math.max(0,...L.map(p=>Math.round((1-p.p/p.o)*100))),st=document.documentElement.style,lt=lum(OFR.c1)<.55;
  $("dealT").textContent=OFR.t;$("dealX").textContent=OFR.x+(mx?" · সর্বোচ্চ "+mx+"% ছাড়":"");
  st.setProperty("--db",`linear-gradient(135deg,${OFR.c1},${OFR.c2})`);st.setProperty("--oa",OFR.ca);st.setProperty("--ot",lt?"#fff":"#1f2937");st.setProperty("--os",lt?"#cbd5e1":"#4b5563");st.setProperty("--ob",lum(OFR.ca)>.55?"#1f2937":"#fff");
  $("deal").classList.toggle("hidden",!offerOn());$("offerSec").classList.toggle("hidden",!offerOn()||!!VIS.offerSec);$("dealBtn").textContent=S.deal?"সব পণ্য দেখুন":OFR.btn}
function tick(){const s=Math.max(0,Math.floor((offerEnd()-Date.now())/1000)),p=x=>x.toLocaleString("en-IN",{minimumIntegerDigits:2,useGrouping:false}),d=Math.floor(s/86400);
  $("cd").textContent=(d?d+" দিন  ":"")+`${p(Math.floor(s%86400/3600))} : ${p(Math.floor(s%3600/60))} : ${p(s%60)}`;$("deal").classList.toggle("hidden",!offerOn())}
function opv(){const v=id=>($(id)||{}).value||"";if(!$("opv"))return;const lt=lum(v("o_c1"))<.55;$("opv").style.background=`linear-gradient(135deg,${v("o_c1")},${v("o_c2")})`;$("opvT").textContent=v("o_t");$("opvT").style.color=v("o_ca");$("opvX").textContent=v("o_x");$("opvX").style.color=lt?"#e2e8f0":"#4b5563"}
$("sheetBody").addEventListener("input",e=>{const i=e.target.id;if(i==="o_th"&&OT[e.target.value]){const[a,b,c]=OT[e.target.value];$("o_c1").value=a;$("o_c2").value=b;$("o_ca").value=c}else if(i==="o_c1"||i==="o_c2"||i==="o_ca")$("o_th").value="custom";opv()});
function offerPop(){if(ADM||!offerOn()||String(OFR.pop)==="0")return;try{if(sessionStorage.getItem("pop"))return;sessionStorage.setItem("pop","1")}catch(e){}
  const L=P.filter(p=>p.o>p.p);if(!L.length)return;const mx=Math.max(...L.map(p=>Math.round((1-p.p/p.o)*100)));
  $("popT").textContent=OFR.t;$("popT").style.color="var(--oa)";$("popX").textContent=L.length+"টি পণ্যে বিশেষ ছাড় · সর্বোচ্চ "+mx+"% পর্যন্ত";$("popX").style.color="var(--os)";$("cd2").style.color="var(--ot)";
  $("pop").firstElementChild.style.background="var(--db)";const g=$("popGo");g.style.background="var(--oa)";g.style.color="var(--ob)";
  $("pop").classList.remove("hidden");$("pop").classList.add("flex")}
const popClose=()=>{$("pop").classList.add("hidden");$("pop").classList.remove("flex")};
$("pop").onclick=e=>{if(e.target.id==="pop"||e.target.closest("[data-x]"))popClose()};
$("popGo").onclick=()=>{popClose();S.deal=true;S.open=false;render();$("grid").scrollIntoView()};
setInterval(()=>{const c=$("cd2");if(c)c.textContent=$("cd").textContent},1000);
setTimeout(offerPop,700);
applySite();tick();setInterval(tick,1000);render();

})();
