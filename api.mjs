// বস্ত্র ভাবনা – সার্ভার-সাইড API (Netlify Functions v2 + Netlify Blobs)
// রুট: GET /api/state · PUT /api/state · POST /api/login · POST /api/logout · GET /api/me
//      POST /api/upload · GET /api/img/:id · GET /api/health
import { getStore } from "@netlify/blobs";
import { createHmac, createHash, timingSafeEqual, randomBytes, randomUUID, createSign } from "node:crypto";
import { MongoClient } from "mongodb";

export const config = { path: "/api/*" };

const env = (k) => (typeof Netlify !== "undefined" ? Netlify.env.get(k) : process.env[k]);
const J = (o, status = 200, headers = {}) =>
  new Response(JSON.stringify(o), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", ...headers },
  });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha = (s) => createHash("sha256").update(s).digest();
const safeEq = (a, b) => timingSafeEqual(sha(String(a)), sha(String(b)));
const SESSION_MS = 2 * 3600e3;
let mongoClientPromise;
async function mongoDb(){
  const uri=env("MONGODB_URI");
  if(!uri) throw new Error("MONGODB_URI not configured");
  if(!mongoClientPromise) mongoClientPromise=new MongoClient(uri,{serverSelectionTimeoutMS:8000,maxPoolSize:5}).connect().catch(e=>{mongoClientPromise=null;throw e});
  const client=await mongoClientPromise;
  return client.db(env("MONGODB_DB")||"বসরভবন");
}
const orderId=()=> "BSB-"+new Date().toISOString().slice(0,10).replace(/-/g,"")+"-"+randomBytes(3).toString("hex").toUpperCase();
const b64u=o=>Buffer.from(typeof o==="string"?o:JSON.stringify(o)).toString("base64url");
async function googleToken(){
  const email=env("GOOGLE_CLIENT_EMAIL"),key=String(env("GOOGLE_PRIVATE_KEY")||"").replace(/\\n/g,"\n"),sheet=env("GOOGLE_SHEET_ID");
  if(!email||!key||!sheet) throw new Error("Google Sheets credentials not configured");
  const now=Math.floor(Date.now()/1000),head=b64u({alg:"RS256",typ:"JWT"}),claim=b64u({iss:email,scope:"https://www.googleapis.com/auth/spreadsheets",aud:"https://oauth2.googleapis.com/token",iat:now,exp:now+3600});
  const unsigned=head+"."+claim,signer=createSign("RSA-SHA256");signer.update(unsigned);signer.end();
  const assertion=unsigned+"."+signer.sign(key,"base64url");
  const res=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion})});
  const data=await res.json().catch(()=>({}));
  if(!res.ok||!data.access_token)throw new Error(data.error_description||data.error||"Google token request failed");
  return data.access_token;
}
async function sheetAppend(order){
  const sheet=env("GOOGLE_SHEET_ID"),tab=env("GOOGLE_SHEET_TAB")||"Orders";
  if(!sheet)throw new Error("GOOGLE_SHEET_ID not configured");
  const token=await googleToken(),base="https://sheets.googleapis.com/v4/spreadsheets/"+encodeURIComponent(sheet)+"/values/";
  const headers=["Order ID","Created At","Status","Customer Name","Phone","Delivery Area","District","Subdistrict","Area","Address","Items","Subtotal","Note","Sheet Sync"];
  const h=await fetch(base+encodeURIComponent(tab+"!A1:N1"),{headers:{authorization:"Bearer "+token}});
  if(!h.ok)throw new Error("Google Sheet tab unavailable ("+h.status+")");
  const hv=await h.json();
  if(!hv.values||!hv.values.length){
    const put=await fetch(base+encodeURIComponent(tab+"!A1")+":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS",{method:"POST",headers:{authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify({values:[headers]})});
    if(!put.ok)throw new Error("Could not add sheet headers");
  }
  // Prevent duplicate rows if Sheets accepted an append but its response timed out.
  const ids=await fetch(base+encodeURIComponent(tab+"!A2:A"),{headers:{authorization:"Bearer "+token}});
  if(!ids.ok)throw new Error("Google Sheet order lookup failed ("+ids.status+")");
  const idRows=(await ids.json()).values||[];
  if(idRows.some(row=>String(row[0]||"")===order.orderId))return true;
  const itemText=order.items.map(x=>x.name+" / "+(x.size||"-")+" / "+(x.color||"-")+" × "+x.quantity+" = "+x.lineTotal).join(" | ");
  const row=[order.orderId,order.createdAt,order.status,order.customer.name,order.customer.phone,order.customer.deliveryArea,order.customer.district,order.customer.subdistrict,order.customer.area,order.customer.address,itemText,order.subtotal,order.customer.note||"", "SYNCED"];
  const res=await fetch(base+encodeURIComponent(tab+"!A:N")+":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS",{method:"POST",headers:{authorization:"Bearer "+token,"content-type":"application/json"},body:JSON.stringify({values:[row]})});
  if(!res.ok){const e=await res.json().catch(()=>({}));throw new Error(e.error?.message||"Google Sheets append failed ("+res.status+")")}
  return true;
}
async function syncOrderToSheet(db,order){
  try{await sheetAppend(order);await db.collection("orders").updateOne({orderId:order.orderId},{$set:{"sheetSync.status":"synced","sheetSync.syncedAt":new Date().toISOString(),"sheetSync.lastError":null}});return {status:"synced"}}
  catch(e){try{await db.collection("orders").updateOne({orderId:order.orderId},{$set:{"sheetSync.status":env("GOOGLE_SHEET_ID")?"pending":"not_configured","sheetSync.lastAttemptAt":new Date().toISOString(),"sheetSync.lastError":String(e.message).slice(0,300)}})}catch{}return {status:env("GOOGLE_SHEET_ID")?"pending":"not_configured",error:String(e.message).slice(0,180)}}
}
const cleanOrderCustomer=c=>({name:T(c?.name,100),phone:T(c?.phone,24),deliveryArea:T(c?.deliveryArea,40),district:T(c?.district,60),subdistrict:T(c?.subdistrict,80),area:T(c?.area,100),address:T(c?.address,500),note:TBODY(c?.note,500)});

// ---------- সেশন: সার্ভারে সংরক্ষিত (লগআউটে সত্যিই বাতিল হয়) + HMAC-সই করা HttpOnly কুকি ----------
const secret = () => {
  const s = env("SESSION_SECRET");
  if (!s || s.length < 32) throw new Error("SESSION_SECRET not configured");
  return s;
};
const mac = (id) => createHmac("sha256", secret()).update("sid:" + id).digest("base64url");
const sessions = () => getStore({ name: "sessions", consistency: "strong" });
async function createSession() {
  const id = randomBytes(24).toString("base64url"), csrf = randomBytes(24).toString("base64url");
  await sessions().setJSON(id, { csrf, exp: Date.now() + SESSION_MS });
  return { tok: id + "." + mac(id), csrf };
}
const getCookie = (req, name) => {
  for (const part of (req.headers.get("cookie") || "").split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i) === name) return part.slice(i + 1);
  }
  return "";
};
async function sessionOf(req) {
  try {
    const tok = getCookie(req, "sid");
    if (!tok || !tok.includes(".")) return null;
    const [id, sig] = tok.split(".");
    if (!/^[A-Za-z0-9_-]{20,64}$/.test(id)) return null;
    const a = Buffer.from(sig || ""), b = Buffer.from(mac(id));
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const s = await sessions().get(id, { type: "json" });
    if (!s) return null;
    if (s.exp < Date.now()) { await sessions().delete(id); return null; }
    return { id, ...s };
  } catch { return null; }
}
const setCookie = (v, maxAge) => `sid=${v}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;

const sameOrigin = (req) => {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).host === new URL(req.url).host; } catch { return false; }
};
// অ্যাডমিন যাচাই: বৈধ সেশন + (লেখার অনুরোধে) একই-অরিজিন + JSON কনটেন্ট-টাইপ + CSRF টোকেন
async function adminOf(req) {
  const s = await sessionOf(req);
  if (!s) return null;
  if (req.method !== "GET") {
    if (!sameOrigin(req)) return null;
    if (!(req.headers.get("content-type") || "").toLowerCase().startsWith("application/json")) return null;
    const t = Buffer.from(req.headers.get("x-csrf-token") || ""), c = Buffer.from(String(s.csrf));
    if (t.length !== c.length || !timingSafeEqual(t, c)) return null;
  }
  return s;
}
async function readJSON(req, max) {
  const text = await req.text();
  if (text.length > max) throw Object.assign(new Error("too large"), { status: 413 });
  try { return JSON.parse(text); } catch { throw Object.assign(new Error("bad json"), { status: 400 }); }
}

// ---------- ইনপুট স্যানিটাইজ (সার্ভারে, ক্লায়েন্টকে বিশ্বাস না করে) ----------
const T = (v, n = 200) => (typeof v === "string" ? v.replace(/[<>"'`\u0000-\u001f]/g, "").slice(0, n) : "");
const TBODY = (v, n) => (typeof v === "string" ? v.replace(/[<>`\u0000-\u0008\u000b-\u001f]/g, "").slice(0, n) : "");
const Nn = (v, lo = 0, hi = 1e9) => { const x = Number(v); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : 0; };
const HEX = (v, d) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : d);
const IMG = (u) => typeof u === "string" && (/^\/api\/img\/[0-9a-f-]{36}$/.test(u) || /^https:\/\/[^\s<>"'`]{1,500}$/.test(u));
const HTTPS = (u) => (typeof u === "string" && /^https:\/\/[^\s<>"'`]{4,300}$/.test(u) ? u : "");
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const FONTS = ["", "anek", "baloo", "noto", "tiro"];
const CARDS = ["std", "compact", "image"];
const SECTIONS = ["hero", "slider", "brandStory", "offerSec", "trust", "rows", "filters", "gridSec", "why", "loc", "customerReviews", "foot"];

const ART = ["tee", "shirt", "panjabi", "jeans", "saree", "dress", "kids", "jacket"];
const SZ = (s) => T(s, 120).split(",").map((x) => x.trim()).filter((x) => x && x.length <= 14).slice(0, 12).join(",");
const CLR = (s) => T(s, 400).split(",").map((x) => x.trim()).filter((x) => /^[^:]{1,30}:#[0-9a-fA-F]{6}$/.test(x)).slice(0, 12).join(",");
export function cleanProduct(p) {
  if (!p || typeof p !== "object" || !Number.isInteger(p.id) || p.id < 0 || p.id > 1e6) return null;
  const m = T(p.m, 80), price = Nn(p.p, 0, 1e8);
  if (!m || price <= 0) return null;
  const col = typeof p.col === "string" && (HEX(p.col, "") || IMG(p.col)) ? p.col : "#6b7280";
  const o = Nn(p.o, 0, 1e8);
  const sizes=SZ(p.sz).split(",").filter(Boolean), colors=CLR(p.clr).split(",").map(x=>x.slice(0,x.lastIndexOf(":")).trim()).filter(Boolean);
  const rawCimgs=obj(p.cimgs),cimgs={};
  for(const color of colors){const images=Array.isArray(rawCimgs[color])?rawCimgs[color].filter(IMG).slice(0,12):[];if(images.length)cimgs[color]=images;}
  let vstk=null;
  if(p.vstk&&typeof p.vstk==="object"&&!Array.isArray(p.vstk)){
    vstk={};
    for(const size of (sizes.length?sizes:["ফ্রি সাইজ"])) for(const color of (colors.length?colors:["ডিফল্ট"])){
      const key=size+"::"+color, value=Number(p.vstk[key]);
      vstk[key]=Number.isSafeInteger(value)?Math.min(1e6,Math.max(0,value)):0;
    }
  }
  return {
    id: p.id, b: T(p.b, 40) || "অন্যান্য", m, c: p.c === "sale" ? "sale" : "new", imp: !!p.imp, p: price, o: o > price ? o : 0,
    t: ART.includes(p.t) ? p.t : "tee", sz: SZ(p.sz), clr: CLR(p.clr), fab: T(p.fab, 80), fit: T(p.fit, 80), care: T(p.care, 200),
    stk: Math.floor(Nn(p.stk, -1, 1e6)), note: T(p.note, 600), cat: T(p.cat, 30), r: Nn(p.r, 0, 5), n: Nn(p.n, 0, 1e6), col,
    imgs: Array.isArray(p.imgs) ? p.imgs.filter(IMG).slice(0, 12) : [], cimgs, vstk, stockMode: ["double-banner", "double-stock", "one-stock", "color-slider"].includes(p.stockMode) ? p.stockMode : "double-stock",
  };
}
function cleanSite(s) {
  s = obj(s);
  const o = {};
  for (const k of ["name", "tag", "ht", "hs", "brands", "ranges", "cl", "bh", "uh", "gt"]) if (k in s) o[k] = T(s[k], 400);
  for (const k of ["ar", "rad", "fs", "sh", "col", "lim", "deal"]) if (k in s) o[k] = String(T(String(s[k]), 120)).replace(/[^0-9a-zA-Z .,()%/#-]/g, "");
  for (const k of ["bg", "ac", "dbc"]) if (k in s) o[k] = HEX(s[k], "#ffffff");
  if (s.story && typeof s.story === "object" && !Array.isArray(s.story)) {
    o.story = { kicker:T(s.story.kicker,60), title:T(s.story.title,100), tag:T(s.story.tag,160), text:TBODY(s.story.text,700), img:IMG(s.story.img) ? s.story.img : "" };
  }
  if (Array.isArray(s.hf)) o.hf = s.hf.map((x) => T(x, 12)).slice(0, 12);
  if (s.palette && typeof s.palette === "object" && !Array.isArray(s.palette)) {
    const d = { rose:"#9b3158", wine:"#68213e", paper:"#fff8f6", surface:"#fffdfc", blush:"#f7e4e9", line:"#efd5dc", ink:"#38252d", muted:"#826b73", gold:"#d9ad77" };
    o.palette = {};
    for (const k of Object.keys(d)) o.palette[k] = HEX(s.palette[k], d[k]);
  }
  if (Array.isArray(s.order)) o.order = s.order.map((x) => T(x, 12)).slice(0, 12);
  if (Array.isArray(s.off)) o.off = s.off.map((x) => T(x, 12)).slice(0, 12);
  if ("font" in s) o.font = FONTS.includes(s.font) ? s.font : "";
  if ("cs" in s) o.cs = CARDS.includes(s.cs) ? s.cs : "std";
  if ("logo" in s) o.logo = IMG(s.logo) ? s.logo : "";
  o.v = 2;
  return o;
}
function cleanOfr(s) {
  s = obj(s);
  const o = {};
  for (const k of ["t", "x", "btn"]) if (k in s) o[k] = T(s[k], 200);
  for (const k of ["on", "pop", "th"]) if (k in s) o[k] = T(String(s[k]), 12);
  if ("end" in s) o.end = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s.end) ? s.end : "";
  for (const k of ["c1", "c2", "ca"]) if (k in s) o[k] = HEX(s[k], "#0f172a");
  return o;
}
function cleanCfg(s) {
  s = obj(s);
  const o = {};
  if ("wa" in s) o.wa = String(s.wa).replace(/\D/g, "").slice(0, 20);
  if ("tel" in s) o.tel = String(s.tel).replace(/[^\d+ -]/g, "").slice(0, 24);
  if ("email" in s && /^[^\s@<>"']{1,64}@[^\s@<>"']{1,200}$/.test(s.email)) o.email = s.email;
  if ("addr" in s) o.addr = T(s.addr, 200);
  for (const k of ["fb", "ig", "yt", "tt"]) if (k in s) o[k] = HTTPS(s[k]);
  return o;
}
function cleanHero(s) {
  s = obj(s);
  const o = { on: s.on === "0" ? "0" : "1", th: T(String(s.th || ""), 10), c1: HEX(s.c1, "#e0e7ff"), c2: HEX(s.c2, "#ffffff"), img: IMG(s.img) ? s.img : "" };
  for (const k of ["p1", "p2"]) o[k] = /^\d{1,7}$/.test(String(s[k])) ? String(s[k]) : "auto";
  return o;
}
function cleanTxt(s) {
  const o = {};
  for (const [k, v] of Object.entries(obj(s)).slice(0, 80)) if (/^[a-z0-9.]{1,24}$/.test(k)) o[k] = T(v, 300);
  return o;
}
function cleanVis(s) {
  const o = {};
  for (const [k, v] of Object.entries(obj(s)).slice(0, 20)) if (/^[a-zA-Z]{1,12}$/.test(k)) o[k] = !!v;
  return o;
}
function cleanSlides(a) {
  return (Array.isArray(a) ? a : []).slice(0, 8).map((s) => {
    s = obj(s);
    if (!IMG(s.img)) return null;
    const link = s.link === "offer" || s.link === "all" ? s.link : HTTPS(s.link);
    const imgs = Array.isArray(s.imgs) ? s.imgs.filter(IMG).slice(0, 12) : [];
    return { img: s.img, img2: IMG(s.img2) ? s.img2 : "", imgs, cap: T(s.cap, 120), link };
  }).filter(Boolean);
}
function cleanPages(a) {
  const seen = new Set();
  return (Array.isArray(a) ? a : []).slice(0, 10).map((p) => {
    p = obj(p);
    const id = /^[a-z0-9]{1,12}$/.test(p.id) ? p.id : "";
    const t = T(p.t, 60);
    if (!id || !t || seen.has(id)) return null;
    seen.add(id);
    return { id, t, b: TBODY(p.b, 5000) };
  }).filter(Boolean);
}
function cleanState(b) {
  b = obj(b);
  const extra = (Array.isArray(b.extra) ? b.extra : []).slice(0, 500).map(cleanProduct).filter(Boolean);
  const pst = {};
  for (const [k, v] of Object.entries(obj(b.pst)).slice(0, 2000)) {
    if (/^\d{1,7}$/.test(k)) pst[k] = { s: !!obj(v).s, h: !!obj(v).h };
  }
  const catalog=(Array.isArray(b.catalog)?b.catalog:[]).slice(0,1000).map(cleanProduct).filter(Boolean);
  const ord = [...new Set((Array.isArray(b.ord) ? b.ord : []).filter((x) => SECTIONS.includes(x)))];
  return {
    extra, catalog,
    hide: (Array.isArray(b.hide) ? b.hide : []).filter((x) => Number.isInteger(x) && x >= 0 && x < 1e6).slice(0, 2000),
    pst, cfg: cleanCfg(b.cfg), site: cleanSite(b.site), ofr: cleanOfr(b.ofr), hero: cleanHero(b.hero), txt: cleanTxt(b.txt),
    vis: cleanVis(b.vis), slides: cleanSlides(b.slides), slidesLayout: ["single", "double", "colors"].includes(b.slidesLayout) ? b.slidesLayout : "double", pages: cleanPages(b.pages), ord, demo: b.demo === "0" ? "0" : "1",
  };
}

// ---------- রেট লিমিট (পাসওয়ার্ড ব্রুট-ফোর্স ঠেকাতে) ----------
const failState = async (store, key) => (await store.get(key, { type: "json" })) || { n: 0, t: 0, u: 0 };
const ipKey = (ip) => "rl/ip-" + sha(String(ip || "unknown")).toString("hex").slice(0, 24);

export default async (req, context) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, "");
  const method = req.method;
  try {
    if (path === "/api/health") {
      // শুধু true/false – কোনো গোপন মান দেখায় না। সেটআপ ঠিক হয়েছে কিনা মেলাতে।
      return J({ ok: true, configured: { ADMIN_PASSWORD: (env("ADMIN_PASSWORD") || "").trim().length >= 10, SESSION_SECRET: (env("SESSION_SECRET") || "").length >= 32 } });
    }

    // --- জনসাধারণ: দোকানের তথ্য ---
    if (path === "/api/state" && method === "GET") {
      const store = getStore({ name: "shop", consistency: "strong" });
      const data = (await store.get("state", { type: "json" })) || {};
      const isAdmin = !!(await sessionOf(req));
      if (!isAdmin && Array.isArray(data.extra)) {
        const hidden = new Set(Object.entries(data.pst || {}).filter(([, v]) => v && v.h).map(([k]) => Number(k)));
        data.extra = data.extra.filter((p) => !hidden.has(p.id));
      }
      return J(data);
    }
    if (path === "/api/me" && method === "GET") {
      const s = await sessionOf(req);
      return J({ admin: !!s, csrf: s ? s.csrf : "" });
    }
    if (path.startsWith("/api/img/") && method === "GET") {
      const id = path.slice(9);
      if (!/^[0-9a-f-]{36}$/.test(id)) return J({ error: "not found" }, 404);
      const r = await getStore("shop-images").getWithMetadata(id, { type: "arrayBuffer" });
      if (!r) return J({ error: "not found" }, 404);
      const type = ["image/jpeg", "image/png", "image/webp"].includes(r.metadata?.type) ? r.metadata.type : "application/octet-stream";
      return new Response(r.data, { headers: { "content-type": type, "x-content-type-options": "nosniff", "cache-control": "public, max-age=31536000, immutable", "content-security-policy": "default-src 'none'; sandbox" } });
    }

    // --- লগইন / লগআউট ---
    if (path === "/api/login" && method === "POST") {
      if (!sameOrigin(req)) return J({ error: "forbidden" }, 403);
      const want = (env("ADMIN_PASSWORD") || "").trim(); // Netlify-তে বসানোর সময় ভুলে বাড়তি ফাঁকা/নতুন লাইন চলে এলেও সমস্যা হবে না
      if (want.length < 10) return J({ error: "অ্যাডমিন পাসওয়ার্ড সার্ভারে সেট করা নেই (কমপক্ষে ১০ অক্ষর)" }, 503);
      if ((env("SESSION_SECRET") || "").length < 32) return J({ error: "SESSION_SECRET সার্ভারে সেট করা নেই (কমপক্ষে ৩২ অক্ষর)" }, 503);
      const store = getStore({ name: "shop", consistency: "strong" });
      const now = Date.now(), kIp = ipKey(context?.ip), kAll = "rl/global";
      const [ip, all] = [await failState(store, kIp), await failState(store, kAll)];
      if (ip.u > now) return J({ error: "locked", retry: Math.ceil((ip.u - now) / 1000) }, 429);
      if (all.u > now) return J({ error: "locked", retry: Math.ceil((all.u - now) / 1000) }, 429);
      const body = await readJSON(req, 2000);
      if (safeEq(String(body?.password || "").trim(), want)) {
        await store.delete(kIp);
        const { tok, csrf } = await createSession();
        return J({ ok: true, csrf }, 200, { "set-cookie": setCookie(tok, SESSION_MS / 1000) });
      }
      await sleep(700); // ধীর করে দেওয়া
      const n = (now - ip.t > 15 * 60e3 ? 0 : ip.n) + 1;
      const u = n >= 5 ? now + Math.min(3600e3, 2 ** (n - 5) * 5 * 60e3) : 0;
      await store.setJSON(kIp, { n, t: now, u });
      const gn = (now - all.t > 3600e3 ? 0 : all.n) + 1;
      await store.setJSON(kAll, { n: gn, t: now, u: gn >= 40 ? now + 10 * 60e3 : 0 });
      return J({ error: "bad", retry: u ? Math.ceil((u - now) / 1000) : 0 }, u ? 429 : 401);
    }
    if (path === "/api/logout" && method === "POST") {
      const s = await sessionOf(req);
      if (s) await sessions().delete(s.id); // সার্ভারে সেশন সত্যিই মুছে যায়
      return J({ ok: true }, 200, { "set-cookie": setCookie("", 0) });
    }

    // --- শুধু অ্যাডমিন ---
    if (path === "/api/state" && method === "PUT") {
      if (!(await adminOf(req))) return J({ error: "অনুমতি নেই বা সেশন শেষ" }, 401);
      const clean = cleanState(await readJSON(req, 900000));
      await getStore({ name: "shop", consistency: "strong" }).setJSON("state", clean);
      return J({ ok: true });
    }
    if (path === "/api/upload" && method === "POST") {
      if (!(await adminOf(req))) return J({ error: "অনুমতি নেই বা সেশন শেষ" }, 401);
      const b = await readJSON(req, 1400000);
      const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(b?.data || ""));
      if (!m) return J({ error: "শুধু jpg/png/webp ছবি" }, 400);
      const buf = Buffer.from(m[2], "base64");
      if (buf.length < 100 || buf.length > 900 * 1024) return J({ error: "ছবি ৯০০KB এর মধ্যে হতে হবে" }, 413);
      const okMagic =
        (m[1] === "jpeg" && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) ||
        (m[1] === "png" && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
        (m[1] === "webp" && buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP");
      if (!okMagic) return J({ error: "ফাইলের ধরন মেলেনি" }, 400);
      const id = randomUUID();
      await getStore("shop-images").set(id, buf, { metadata: { type: "image/" + m[1] } });
      return J({ url: "/api/img/" + id });
    }

    // --- Orders: MongoDB is the durable source; Google Sheets is a retryable mirror ---
    if(path==="/api/integrations"&&method==="GET"){
      if(!(await adminOf(req)))return J({error:"অনুমতি নেই"},401);
      let mongoConnected=false,pendingOrders=0,totalOrders=0;
      try{const db=await mongoDb();await db.command({ping:1});mongoConnected=true;const orders=db.collection("orders");[pendingOrders,totalOrders]=await Promise.all([orders.countDocuments({"sheetSync.status":{$in:["pending","not_configured"]}}),orders.countDocuments({})])}catch{}
      const googleConfigured=!!(env("GOOGLE_CLIENT_EMAIL")&&env("GOOGLE_PRIVATE_KEY")&&env("GOOGLE_SHEET_ID"));
      let googleConnected=false,googleError="";
      if(googleConfigured){try{const token=await googleToken(),tab=env("GOOGLE_SHEET_TAB")||"Orders",url="https://sheets.googleapis.com/v4/spreadsheets/"+encodeURIComponent(env("GOOGLE_SHEET_ID"))+"/values/"+encodeURIComponent(tab+"!A1");const r=await fetch(url,{headers:{authorization:"Bearer "+token}});if(!r.ok)throw new Error("Google Sheets API ("+r.status+")");googleConnected=true}catch(e){googleError=String(e.message).slice(0,160)}}
      return J({mongo:{configured:!!env("MONGODB_URI"),connected:mongoConnected,database:env("MONGODB_DB")||"বসরভবন",totalOrders,pendingOrders},googleSheets:{configured:googleConfigured,connected:googleConnected,spreadsheetConfigured:!!env("GOOGLE_SHEET_ID"),tab:env("GOOGLE_SHEET_TAB")||"Orders",error:googleError}});
    }
    if(path==="/api/orders"&&method==="POST"){
      const body=await readJSON(req,30000),customer=cleanOrderCustomer(body?.customer);
      if(!customer.name||!/^[0-9+() -]{10,20}$/.test(customer.phone)||!customer.deliveryArea||!customer.district||!customer.subdistrict||!customer.address)return J({error:"নাম, সঠিক মোবাইল ও সম্পূর্ণ ডেলিভারি ঠিকানা দিন"},400);
      if(!Array.isArray(body.items)||!body.items.length||body.items.length>20)return J({error:"অর্ডারে পণ্য যোগ করুন"},400);
      const state=(await getStore({name:"shop",consistency:"strong"}).get("state",{type:"json"}))||{};
      const catalog=Array.isArray(state.catalog)?state.catalog:[];
      if(!catalog.length)return J({error:"এই মুহূর্তে অর্ডার গ্রহণ করা যাচ্ছে না। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।"},503);
      const items=[];
      for(const raw of body.items){
        const id=Number(raw?.id),p=catalog.find(x=>x.id===id),quantity=Number(raw?.quantity),size=T(raw?.size,20),color=T(raw?.color,30);
        if(!Number.isSafeInteger(quantity)||quantity<1||quantity>9)return J({error:"পরিমাণ ১ থেকে ৯-এর মধ্যে দিন"},400);
        if(!p)return J({error:"একটি পণ্য আর পাওয়া যাচ্ছে না। পেজ রিফ্রেশ করে আবার চেষ্টা করুন"},409);
        const sizes=SZ(p.sz).split(",").filter(Boolean),colors=CLR(p.clr).split(",").map(x=>x.slice(0,x.lastIndexOf(":")).trim()).filter(Boolean);
        if(sizes.length&&!sizes.includes(size))return J({error:"পণ্যের সাইজ সঠিক নয়"},400);
        if(colors.length&&!colors.includes(color))return J({error:"পণ্যের রং সঠিক নয়"},400);
        const key=(size||"ফ্রি সাইজ")+"::"+(color||"ডিফল্ট"),stock=p.vstk&&Object.prototype.hasOwnProperty.call(p.vstk,key)?Number(p.vstk[key]):Number(p.stk);
        if(stock===0||(stock>0&&quantity>stock))return J({error:""+p.m+"-এর নির্বাচিত ভ্যারিয়েন্টে পর্যাপ্ত স্টক নেই"},409);
        items.push({productId:id,name:p.m,category:p.b,size,color,quantity,unitPrice:p.p,lineTotal:p.p*quantity});
      }
      const subtotal=items.reduce((n,x)=>n+x.lineTotal,0),db=await mongoDb(),orders=db.collection("orders");
      const requestId=typeof body.requestId==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.requestId)?body.requestId:"";
      await orders.createIndex({orderId:1},{unique:true});await orders.createIndex({createdAt:-1});
      if(requestId){
        await orders.createIndex({requestId:1},{unique:true,sparse:true});
        const previous=await orders.findOne({requestId});
        if(previous)return J({ok:true,confirmed:true,orderId:previous.orderId,status:previous.status||"received",message:"অর্ডারের অনুরোধ গ্রহণ করা হয়েছে"});
      }
      const order={orderId:orderId(),createdAt:new Date().toISOString(),status:"received",deliveryStatus:"pending_confirmation",source:"বস্ত্র ভাবনা-website",customer,items,subtotal,currency:"BDT",sheetSync:{status:"pending",lastAttemptAt:null,syncedAt:null,lastError:null},...(requestId?{requestId}:{})};
      try{await orders.insertOne(order)}
      catch(error){
        if(requestId&&error?.code===11000){
          const previous=await orders.findOne({requestId});
          if(previous)return J({ok:true,confirmed:true,orderId:previous.orderId,status:previous.status||"received",message:"অর্ডারের অনুরোধ গ্রহণ করা হয়েছে"});
        }
        throw error;
      }
      const sheet=await syncOrderToSheet(db,order);
      return J({ok:true,confirmed:true,orderId:order.orderId,status:"received",message:"অর্ডারের অনুরোধ গ্রহণ করা হয়েছে"});
    }
    if(path==="/api/orders"&&method==="GET"){
      if(!(await adminOf(req)))return J({error:"অনুমতি নেই"},401);
      const db=await mongoDb(),limit=Math.min(200,Math.max(1,Number(url.searchParams.get("limit"))||100));
      const rows=await db.collection("orders").find({}).sort({createdAt:-1}).limit(limit).toArray();
      return J({ok:true,orders:rows.map(({_id,...x})=>x)});
    }
    const statusMatch=path.match(/^\/api\/orders\/([A-Za-z0-9-]+)\/status$/);
    if(statusMatch&&method==="POST"){
      if(!(await adminOf(req)))return J({error:"অনুমতি নেই"},401);
      const body=await readJSON(req,2000),allowed=["pending_confirmation","confirmed","processing","ready_for_delivery","out_for_delivery","delivered","cancelled"],status=String(body.status||"");
      if(!allowed.includes(status))return J({error:"অবৈধ ডেলিভারি স্ট্যাটাস"},400);
      const db=await mongoDb(),result=await db.collection("orders").updateOne({orderId:statusMatch[1]},{$set:{deliveryStatus:status,updatedAt:new Date().toISOString()}});
      if(!result.matchedCount)return J({error:"অর্ডার পাওয়া যায়নি"},404);
      return J({ok:true,orderId:statusMatch[1],deliveryStatus:status});
    }
    if(path==="/api/orders/sync-pending"&&method==="POST"){
      if(!(await adminOf(req)))return J({error:"অনুমতি নেই"},401);
      const db=await mongoDb(),orders=db.collection("orders");
      const pending=await orders.find({"sheetSync.status":{$in:["pending","not_configured"]}}).sort({createdAt:1}).limit(50).toArray();
      let synced=0,failed=0;
      for(const order of pending){const result=await syncOrderToSheet(db,order);if(result.status==="synced")synced++;else failed++}
      return J({ok:true,checked:pending.length,synced,failed});
    }
    const syncMatch=path.match(/^\/api\/orders\/([A-Za-z0-9-]+)\/sync$/);
    if(syncMatch&&method==="POST"){
      if(!(await adminOf(req)))return J({error:"অনুমতি নেই"},401);
      const db=await mongoDb(),order=await db.collection("orders").findOne({orderId:syncMatch[1]});
      if(!order)return J({error:"অর্ডার পাওয়া যায়নি"},404);
      const result=await syncOrderToSheet(db,order);
      return J({ok:result.status==="synced",sheetSync:result.status,error:result.error||null},result.status==="synced"?200:503);
    }
    return J({ error: "not found" }, 404);
  } catch (e) {
    if(path==="/api/orders"&&method==="POST"){
      console.error("order submission failed:",e&&e.message);
      return J({error:"অর্ডারটি এখনই গ্রহণ করা যাচ্ছে না। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন অথবা ফোনে যোগাযোগ করুন।"},503);
    }
    if (e && e.status) return J({ error: e.message }, e.status);
    if (e && e.message === "MONGODB_URI not configured") return J({ error: "MongoDB Atlas সংযোগ সেট করা নেই" }, 503);
    console.error("api error:", e && e.message);
    return J({ error: "সার্ভারে সমস্যা" }, 500);
  }
};
