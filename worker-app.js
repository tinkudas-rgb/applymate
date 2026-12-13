// ApplyMate, all in one Worker: it serves the app at / and answers /api.
// The Gemini key lives here on Cloudflare and never reaches the browser.
const GEMINI_KEY = "PASTE_YOUR_KEY_HERE";
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models/";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

const APP_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ApplyMate</title>
<style>
  :root{
    --bg:#040604; --panel:#0b100c; --panel-2:#101811; --line:#1d2b20;
    --text:#e8ffe8; --muted:#7e9a84; --accent:#39ff14; --accent-2:#00e08a;
    --good:#39ff14; --bad:#ff6b6b;
  }
  *{box-sizing:border-box}
  body{
    margin:0;color:var(--text);font-family:"Segoe UI",Roboto,Arial,sans-serif;
    background:radial-gradient(900px 500px at 12% -10%, #0a2a12 0%, transparent 60%),
      radial-gradient(800px 500px at 100% 0%, #06301c 0%, transparent 55%),var(--bg);
    min-height:100vh;
  }
  .app{display:grid;grid-template-columns:290px 1fr;min-height:100vh}
  @media (max-width:900px){ .app{grid-template-columns:1fr} .side{border-right:0;border-bottom:1px solid var(--line)} }
  .side{border-right:1px solid var(--line);padding:22px 18px;background:rgba(8,12,9,.6)}
  .brand{display:flex;align-items:center;gap:10px;margin-bottom:22px}
  .dot{width:11px;height:11px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent-2));box-shadow:0 0 16px rgba(57,255,20,.85)}
  .brand h1{font-size:19px;margin:0;letter-spacing:-.2px}
  .side h2{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:var(--muted);margin:0 0 10px;font-weight:600}
  .hist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
  .hist li{border:1px solid var(--line);border-radius:10px;padding:10px 11px;cursor:pointer;background:#080d09;transition:border-color .15s}
  .hist li:hover{border-color:var(--accent)}
  .hist li.active{border-color:var(--accent);box-shadow:0 0 0 1px rgba(57,255,20,.35) inset}
  .hist .t{font-size:13px;line-height:1.35;margin:0 0 6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .hist .m{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--muted)}
  .badge{font-weight:700;color:#04120a;background:var(--accent);border-radius:6px;padding:1px 6px;font-size:11px}
  .badge.low{background:#3b4a3f;color:var(--text)}
  .histEmpty{color:#5d7a63;font-size:12px;line-height:1.5;margin:0;border:1px dashed var(--line);border-radius:10px;padding:12px}
  .recheck{width:100%;margin-top:14px;font:inherit;font-size:12px;padding:9px 12px;border-radius:9px;border:1px solid var(--line);background:transparent;color:var(--text);cursor:pointer}
  .recheck:hover{border-color:var(--accent)}
  .recheck:disabled{opacity:.5;cursor:default}
  .sideFoot{margin-top:18px;font-size:11px;color:#4d6653;line-height:1.5}
  main{padding:34px 26px 70px;max-width:900px}
  .tag{color:var(--muted);margin:0 0 22px;font-size:15px;line-height:1.5;max-width:60ch}
  .proof{color:#5d7a63;font-size:12.5px;line-height:1.6;margin:-10px 0 18px;max-width:62ch}
  .example{font:inherit;font-size:13px;padding:9px 14px;border-radius:9px;border:1px dashed var(--line);background:transparent;color:var(--muted);cursor:pointer}
  .example:hover{border-color:var(--accent);color:var(--text)}
  .proxyRow{display:flex;gap:8px;align-items:center;margin-bottom:20px;padding:10px 12px;border:1px dashed var(--line);border-radius:10px;background:#070a07}
  .proxyRow label{font-size:12px;color:var(--muted);white-space:nowrap}
  .proxyRow input{flex:1;background:transparent;border:0;outline:none;color:var(--text);font:inherit;font-size:12px;min-width:0}
  .proxyRow button{font-size:12px;padding:6px 12px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--text);cursor:pointer}
  .proxyRow button:hover{border-color:var(--accent)}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  @media (max-width:760px){ .grid{grid-template-columns:1fr} }
  .panel{background:linear-gradient(180deg,var(--panel-2),var(--panel));border:1px solid var(--line);border-radius:14px;padding:16px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
  .panel h3{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:var(--muted);margin:0 0 10px;font-weight:600}
  textarea{width:100%;min-height:170px;background:#070a07;color:var(--text);border:1px solid var(--line);border-radius:10px;padding:13px;font:inherit;font-size:13.5px;line-height:1.55;resize:vertical;outline:none}
  textarea::placeholder{color:#4d6653}
  textarea:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(57,255,20,.15)}
  .actions{display:flex;align-items:center;gap:14px;margin-top:18px}
  button.primary{font:inherit;font-size:15px;font-weight:700;color:#04120a;border:0;border-radius:11px;padding:13px 26px;cursor:pointer;background:linear-gradient(135deg,var(--accent),var(--accent-2));box-shadow:0 8px 26px rgba(57,255,20,.3)}
  button.primary:hover{transform:translateY(-1px)}
  button.primary:disabled{opacity:.55;cursor:default;transform:none;box-shadow:none}
  .status{color:var(--muted);font-size:13px;margin:0}
  .result{margin-top:26px;display:none}
  .result.on{display:block}
  .scoreRow{display:flex;align-items:center;gap:20px;flex-wrap:wrap}
  .ring{width:110px;height:110px;border-radius:50%;display:grid;place-items:center;position:relative;flex:0 0 auto;background:conic-gradient(var(--accent) 0deg, var(--accent-2) 0deg, #182219 0deg)}
  .ring::after{content:"";position:absolute;inset:8px;border-radius:50%;background:var(--panel)}
  .ring span{position:relative;z-index:1;font-size:31px;font-weight:800}
  .verdict{font-size:17px;font-weight:700;margin:0}
  .verdictNote{color:var(--muted);font-size:13px;margin:6px 0 0;line-height:1.5}
  .cols{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:18px}
  @media (max-width:760px){ .cols{grid-template-columns:1fr} }
  .list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:8px}
  .list li{font-size:13px;line-height:1.5;padding:10px 12px;border-radius:9px;background:#070a07;border:1px solid var(--line)}
  .list.good li{border-left:3px solid var(--good)}
  .list.bad li{border-left:3px solid var(--bad)}
  .list .ev{display:block;color:#5d7a63;font-size:11.5px;margin-top:4px}
  .empty{color:var(--muted);font-size:13px}
  .emailBox{margin-top:18px}
  .emailHead{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}
  .emailHead h3{margin:0}
  button.ghost{font:inherit;font-size:12px;padding:7px 13px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--text);cursor:pointer}
  button.ghost:hover{border-color:var(--accent)}
  pre{margin:0;white-space:pre-wrap;font:inherit;font-size:13.5px;line-height:1.65;background:#070a07;border:1px solid var(--line);border-radius:10px;padding:15px}
</style>
</head>
<body>
<div class="app">
  <aside class="side">
    <div class="brand"><span class="dot"></span><h1>ApplyMate</h1></div>
    <h2>History</h2>
    <ul class="hist" id="hist"></ul>
    <button class="recheck" id="recheck">Recheck all with my current skills</button>
    <p class="sideFoot">Every analysis is saved. Update your skills, hit recheck, and see which jobs you have just become ready for.</p>
  </aside>

  <main>
    <p class="tag">Paste a listing and your profile. It reads the requirements, checks each claim against your own words, and writes the application email.</p>
    <p class="proof">Every line under "You meet" quotes a phrase from your own profile. Claims that cannot be quoted are removed before you see them.</p>

    <div class="proxyRow" id="proxyRow">
      <label for="proxy">Proxy URL</label>
      <input id="proxy" placeholder="https://script.google.com/macros/s/.../exec">
      <button id="saveProxy">Save</button>
    </div>

    <div class="grid">
      <div class="panel">
        <h3>Your profile</h3>
        <textarea id="profile" placeholder="Skills, projects, degree, year, what you have actually built"></textarea>
      </div>
      <div class="panel">
        <h3>Job listing</h3>
        <textarea id="listing" placeholder="Paste the whole job description here"></textarea>
      </div>
    </div>

    <div class="actions">
      <button class="primary" id="run">Analyse</button>
      <button class="example" id="example">Try an example</button>
      <p class="status" id="status"></p>
    </div>

    <section class="result" id="result">
      <div class="panel">
        <div class="scoreRow">
          <div class="ring" id="ring"><span id="score">0</span></div>
          <div>
            <p class="verdict" id="verdict">Match</p>
            <p class="verdictNote">Each line below survived a second pass that checks it against your profile. Anything it could not point to was dropped.</p>
          </div>
        </div>
      </div>
      <div class="cols">
        <div class="panel"><h3>You meet</h3><ul class="list good" id="meets"></ul></div>
        <div class="panel"><h3>You do not meet</h3><ul class="list bad" id="missing"></ul></div>
      </div>
      <div class="panel emailBox">
        <div class="emailHead"><h3>Application email</h3><button class="ghost" id="copy">Copy</button></div>
        <pre id="email"></pre>
      </div>
    </section>
  </main>
</div>

<script>
var LS_PROFILE = "am_profile", LS_ITEMS = "am_items", LS_PROXY = "am_proxy";
var PROXY_DEFAULT = "/api";  // paste your /exec URL here before you host this file for other people
function $(id){ return document.getElementById(id); }
function load(key, fb){ try{ var v = localStorage.getItem(key); return v ? JSON.parse(v) : fb; }catch(e){ return fb; } }
function save(key, v){ localStorage.setItem(key, JSON.stringify(v)); }
var items = load(LS_ITEMS, []), activeId = null;
function proxyUrl(){ return (localStorage.getItem(LS_PROXY) || PROXY_DEFAULT || "").trim(); }

function boot(){
  $("profile").value = load(LS_PROFILE, "");
  if(proxyUrl()){ $("proxy").value = proxyUrl(); $("proxyRow").style.display = "none"; }
  if(PROXY_DEFAULT){ $("proxyRow").style.display = "none"; }
  renderHistory();
}

$("saveProxy").addEventListener("click", function(){
  var url = $("proxy").value.trim();
  if(!url){ $("status").textContent = "Paste the /exec URL first."; return; }
  localStorage.setItem(LS_PROXY, url);
  $("proxyRow").style.display = "none";
  $("status").textContent = "Proxy saved.";
});

$("profile").addEventListener("input", function(){ save(LS_PROFILE, $("profile").value); });

$("run").addEventListener("click", async function(){
  var profile = $("profile").value.trim(), listing = $("listing").value.trim();
  if(!profile || !listing){ $("status").textContent = "Fill both boxes first."; return; }
  if(!proxyUrl()){ $("proxyRow").style.display = "flex"; $("status").textContent = "Save the proxy URL first."; return; }
  $("run").disabled = true;
  $("status").textContent = "Reading the listing, then checking every claim...";
  try{
    var data = await callProxy(profile, listing);
    if(data.error){ throw new Error(data.error); }
    var item = { id:String(Date.now()), title:firstLine(listing), listing:listing, score:data.score,
      meets:data.meets || [], missing:data.missing || [], email:data.email || "", at:new Date().toISOString() };
    items.unshift(item); items = items.slice(0,40); save(LS_ITEMS, items);
    activeId = item.id; renderHistory(); show(item); $("status").textContent = "";
  }catch(err){
    $("status").textContent = "Something broke: " + err.message;
  }finally{ $("run").disabled = false; }
});

$("recheck").addEventListener("click", async function(){
  var profile = $("profile").value.trim();
  if(!items.length){ $("status").textContent = "Nothing saved yet."; return; }
  if(!profile){ $("status").textContent = "Fill your profile first."; return; }
  if(!proxyUrl()){ $("proxyRow").style.display = "flex"; $("status").textContent = "Save the proxy URL first."; return; }
  $("recheck").disabled = true;
  var gained = 0;
  for(var i = 0; i < items.length; i++){
    $("status").textContent = "Rechecking " + (i + 1) + " of " + items.length + "...";
    try{
      var data = await callProxy(profile, items[i].listing);
      if(!data.error){
        var before = items[i].score;
        items[i].score = data.score;
        items[i].meets = data.meets || items[i].meets;
        items[i].missing = data.missing || items[i].missing;
        items[i].email = data.email || items[i].email;
        if(data.score >= 75 && before < 75){ gained++; }
      }
    }catch(e){}
    save(LS_ITEMS, items); renderHistory();
  }
  $("recheck").disabled = false;
  $("status").textContent = gained ? gained + " job" + (gained > 1 ? "s" : "") + " now a strong match that were not before." : "Rechecked. Nothing crossed into a strong match yet.";
});

async function callProxy(profile, listing){
  var res = await fetch(proxyUrl(), { method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body:JSON.stringify({profile:profile, listing:listing}) });
  return await res.json();
}

function renderHistory(){
  var el = $("hist");
  if(!items.length){ el.innerHTML = '<li class="histEmpty">Nothing yet. Your analyses will collect here.</li>'; return; }
  el.innerHTML = items.map(function(it){
    var cls = it.score >= 75 ? "badge" : "badge low";
    return '<li data-id="' + it.id + '" class="' + (it.id === activeId ? "active" : "") + '"><p class="t">' + esc(it.title) + '</p><div class="m"><span class="' + cls + '">' + it.score + '</span><span>' + when(it.at) + '</span></div></li>';
  }).join("");
  Array.prototype.forEach.call(el.querySelectorAll("li[data-id]"), function(li){
    li.addEventListener("click", function(){
      var it = items.filter(function(x){ return x.id === li.getAttribute("data-id"); })[0];
      if(it){ activeId = it.id; renderHistory(); show(it); }
    });
  });
}

function show(d){
  $("result").classList.add("on");
  var score = (d.score === undefined || d.score === null) ? 0 : Number(d.score);
  $("score").textContent = score;
  $("ring").style.background = "conic-gradient(var(--accent) 0deg, var(--accent-2) " + (score*3.6) + "deg, #182219 " + (score*3.6) + "deg)";
  $("verdict").textContent = score >= 75 ? "Strong match" : score >= 50 ? "Worth applying" : "Stretch";
  fill("meets", d.meets, "Nothing verified yet.");
  fill("missing", d.missing, "Nothing missing.");
  if(score < 35){
    $("email").textContent = "This listing is a stretch, so no application email was written. Read the gaps above first. If you still want one, make your profile stronger and run it again.";
  } else {
    $("email").textContent = d.email || "";
  }
}

function fill(id, arr, emptyText){
  var el = $(id);
  if(!arr || !arr.length){ el.innerHTML = '<li class="empty">' + emptyText + '</li>'; return; }
  el.innerHTML = arr.map(function(t){
    var parts = String(t).split("  \u2014  ");
    if(parts.length > 1){ return "<li>" + esc(parts[0]) + '<span class="ev">' + esc(parts.slice(1).join("  ")) + "</span></li>"; }
    return "<li>" + esc(t) + "</li>";
  }).join("");
}

$("copy").addEventListener("click", function(){
  navigator.clipboard.writeText($("email").textContent);
  $("copy").textContent = "Copied";
  setTimeout(function(){ $("copy").textContent = "Copy"; }, 1500);
});

function firstLine(text){ var t = text.replace(/\s+/g," ").trim(); return t.length > 90 ? t.slice(0,90) + "..." : t; }
function when(iso){ try{ var d = new Date(iso); return d.toLocaleDateString(undefined,{day:"numeric",month:"short"}) + " " + d.toLocaleTimeString(undefined,{hour:"2-digit",minute:"2-digit"}); }catch(e){ return ""; } }
function esc(s){ return String(s).replace(/[&<>]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c]; }); }

var SAMPLE_PROFILE = "Third year B.E. Robotics and Automation at Anna University MIT Campus, Chennai. I model parts in SolidWorks and CATIA V5, write Python for kinematics and control, and have run ROS 2 Jazzy nodes on Ubuntu. I built a differential drive robot that follows a line with PID control, and a MATLAB/Simulink model of a 2 wheel AMR. I have done PLC ladder logic on a Siemens S7-1200 and used Arduino and ESP32 for sensor work. Looking for a beginner remote or Chennai internship in robotics or automation.";

var SAMPLE_LISTING = "Robotics Prototyping Intern, Hyderabad, 6 months, stipend 8000 per month. You will help prototype mobile robots, wire sensors, and test navigation code. Requirements: Python, basic ROS, 3D printing for brackets, hands on with DC motors and motor drivers. Nice to have: OpenCV, Raspberry Pi, experience with simulation. On site, 5 days a week. Final year students or recent graduates.";

$("example").addEventListener("click", function(){
  $("profile").value = SAMPLE_PROFILE;
  $("listing").value = SAMPLE_LISTING;
  save(LS_PROFILE, SAMPLE_PROFILE);
  $("status").textContent = "Example loaded. Press Analyse.";
});

boot();
</script>
</body>
</html>
`;

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS });
    }

    const url = new URL(request.url);

    if (request.method === "GET") {
      if (url.pathname === "/" || url.pathname === "/index.html") {
        return new Response(APP_HTML, {
          headers: { "Content-Type": "text/html;charset=utf-8" }
        });
      }
      return new Response("Not found", { status: 404 });
    }

    if (request.method !== "POST") {
      return reply({ error: "POST only" });
    }

    try {
      const body = await request.json();
      const profile = String(body.profile || "").slice(0, 8000);
      const listing = String(body.listing || "").slice(0, 8000);
      if (!profile || !listing) {
        return reply({ error: "Profile and listing are both required." });
      }

      const models = await pickModels();
      const first = await askAny(models, READ_PROMPT(profile, listing), READ_SCHEMA);

      const claims = (first.meets || []).slice(0, 12);
      if (claims.length) {
        const check = await askAny(models, CHECK_PROMPT(profile, claims), CHECK_SCHEMA);
        const kept = [];
        for (const r of (check.results || [])) {
          if (r && r.evidence && String(r.evidence).trim().length > 0) {
            kept.push(r.claim + "  \u2014  \"" + String(r.evidence).trim() + "\"");
          }
        }
        first.meets = kept;
      }

      return reply({
        score: first.score,
        meets: first.meets || [],
        missing: first.missing || [],
        email: first.email || "",
        model: models[0]
      });
    } catch (err) {
      const raw = String(err && err.message ? err.message : err);
      if (raw.indexOf("503") !== -1 || raw.indexOf("UNAVAILABLE") !== -1) {
        return reply({ error: "The model is busy right now. Try again in a few seconds." });
      }
      return reply({ error: raw });
    }
  }
};

function reply(obj) {
  return new Response(JSON.stringify(obj), {
    headers: { ...CORS, "Content-Type": "application/json" }
  });
}

async function pickModels() {
  const res = await fetch(API_BASE + "?key=" + GEMINI_KEY);
  if (!res.ok) {
    throw new Error("Could not list models: " + (await res.text()).slice(0, 240));
  }
  const data = await res.json();
  const usable = (data.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
    .map((m) => String(m.name).replace("models/", ""));

  // Ordered so that if one model is overloaded the next one gets a turn.
  const preferred = ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-flash-latest", "gemini-3-flash"];
  const ordered = [];
  for (const name of preferred) {
    if (usable.includes(name) && !ordered.includes(name)) ordered.push(name);
  }
  const flash = usable.filter((n) =>
    n.includes("flash") && !n.includes("image") && !n.includes("tts") && !n.includes("embedding") && !n.includes("live") && !ordered.includes(n));
  for (const n of flash) ordered.push(n);
  for (const n of usable) {
    if (!ordered.includes(n)) ordered.push(n);
  }
  if (!ordered.length) throw new Error("No model with generateContent is available to this key.");
  return ordered.slice(0, 3);
}

async function askAny(models, prompt, schema) {
  let lastErr = null;
  for (const model of models) {
    try {
      return await ask(model, prompt, schema);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("Every available model failed.");
}

async function ask(model, prompt, schema) {
  const ctrl = new AbortController();
  const timer = setTimeout(function(){ ctrl.abort(); }, 25000);
  let res, text;
  try {
    res = await fetch(API_BASE + model + ":generateContent?key=" + GEMINI_KEY, {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
          responseSchema: schema
        }
      })
    });
    text = await res.text();
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    throw new Error(model + " said " + res.status + ": " + text.slice(0, 300));
  }
  const data = JSON.parse(text);
  const out = data.candidates[0].content.parts[0].text;
  return JSON.parse(out);
}

const READ_SCHEMA = {
  type: "OBJECT",
  properties: {
    score: { type: "INTEGER" },
    meets: { type: "ARRAY", items: { type: "STRING" } },
    missing: { type: "ARRAY", items: { type: "STRING" } },
    email: { type: "STRING" }
  },
  required: ["score", "meets", "missing", "email"]
};

const CHECK_SCHEMA = {
  type: "OBJECT",
  properties: {
    results: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          claim: { type: "STRING" },
          evidence: { type: "STRING" }
        },
        required: ["claim", "evidence"]
      }
    }
  },
  required: ["results"]
};

function READ_PROMPT(profile, listing) {
  return "You are helping a student apply for a job.\n\n" +
    "CANDIDATE PROFILE:\n" + profile + "\n\n" +
    "JOB LISTING:\n" + listing + "\n\n" +
    "Do four things.\n" +
    "1. score: an integer 0 to 100 for how well this candidate matches this listing. Be strict and realistic.\n" +
    "2. meets: up to 6 requirements from the listing that the candidate appears to satisfy. Each one a single short line, starting with the requirement.\n" +
    "3. missing: up to 6 requirements from the listing the candidate does not satisfy, or that the profile never mentions. Each one a single short line.\n" +
    "4. email: a short application email, plain text, first person, in the candidate's voice, using only facts from the profile. No placeholders like [Name]. Sign with the candidate's name if it appears in the profile, otherwise end with 'Best regards'.\n" +
    "Return only JSON matching the schema.";
}

function CHECK_PROMPT(profile, claims) {
  return "You are checking claims against a candidate profile. Be strict.\n\n" +
    "CANDIDATE PROFILE:\n" + profile + "\n\n" +
    "CLAIMS:\n" + claims.map((c, i) => (i + 1) + ". " + c).join("\n") + "\n\n" +
    "For each claim, find the exact short phrase in the profile that supports it and copy that phrase into evidence. " +
    "If the profile does not support the claim, return an empty string for evidence. Do not paraphrase the evidence, copy it.";
}
