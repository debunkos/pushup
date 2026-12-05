/* Pushup 2.0 – Web, PWA und Android (Capacitor) aus derselben Codebasis */
"use strict";
const VERSION="2.2";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const N=window.Native||null;
const IS_NATIVE=!!(N&&N.Capacitor&&N.Capacitor.isNativePlatform&&N.Capacitor.isNativePlatform());
/* In der APK wird jeder Wert zusätzlich im dauerhaften Android-Speicher (Preferences) gesichert */
const rawSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}if(IS_NATIVE&&N.Preferences&&k!=="pu_diag")N.Preferences.set({key:k,value:v}).catch(()=>{})};
const Store={get(k,d){try{const v=localStorage.getItem("pu_"+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){rawSet("pu_"+k,JSON.stringify(v))}};

/* ---------- Sprache ---------- */
const LANG=(()=>{const s=Store.get("cfg_lang","auto");return s==="de"||s==="en"?s:/^de/i.test(navigator.language||"")?"de":"en"})();
const L=(de,en)=>LANG==="en"?en:de,LOC=LANG==="en"?"en-GB":"de-DE",TTSL=LANG==="en"?"en-US":"de-DE";
const n1=x=>LANG==="en"?x.toFixed(1):x.toFixed(1).replace(".",",");
document.documentElement.lang=LANG;
$$("[data-l]").forEach(e=>{const p=e.dataset.l.split("|");e.textContent=L(p[0],p[1]??p[0])});

/* ---------- Logo (3D-Emblem) ---------- */
const LOGO='<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64"><defs>'+
'<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#43f5c6"/><stop offset=".5" stop-color="#0ea982"/><stop offset="1" stop-color="#03543f"/></linearGradient>'+
'<radialGradient id="r" cx=".28" cy=".18" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient>'+
'<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
'<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#c6f4e4"/></linearGradient>'+
'<filter id="s" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="1.8" stdDeviation="1.3" flood-color="#012a20" flood-opacity=".6"/></filter></defs>'+
'<rect x="2" y="3.5" width="60" height="59" rx="15" fill="#012e23" opacity=".45"/>'+
'<rect x="2" y="1" width="60" height="60" rx="15" fill="url(#b)"/><rect x="2" y="1" width="60" height="60" rx="15" fill="url(#r)"/>'+
'<path d="M5 15C5 7.5 9 4 16.5 4h31C55 4 59 7.5 59 15v5C44 28 20 28 5 20z" fill="url(#h)"/>'+
'<rect x="2.6" y="1.6" width="58.8" height="58.8" rx="14.4" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.2"/>'+
'<g filter="url(#s)"><path d="M12 25l5-5 5 5M12 32l5-5 5 5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>'+
'<path d="M9 48h46" stroke="#fff" stroke-opacity=".6" stroke-width="2.6" stroke-linecap="round"/>'+
'<path d="M13 45L41.5 31M41.5 31V46.5" fill="none" stroke="url(#w)" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>'+
'<circle cx="48.5" cy="27" r="5.2" fill="url(#w)"/></g></svg>';
const ICON="data:image/svg+xml,"+encodeURIComponent(LOGO);
$$(".logo").forEach(i=>i.src=ICON);$("#fav").href=ICON;
(()=>{const im=new Image();im.onload=()=>{try{const c=document.createElement("canvas");c.width=c.height=180;c.getContext("2d").drawImage(im,0,0,180,180);$("#ati").href=c.toDataURL("image/png")}catch(e){}};im.src=ICON})();

/* ---------- Kern ---------- */
const Bus=(()=>{const h={};return{on:(e,f)=>(h[e]=h[e]||[]).push(f),emit:(e,d)=>(h[e]||[]).forEach(f=>f(d))}})();
const App={mode:"cam",type:"free",state:"idle",run:0,running:false,reps:0,t0:0,hr:[],cur:null,counters:{},target:null,q:[],qi:0,total:0,skip:false,unit:null,test:false,resume:null,tempos:[],sets:[],setRes:[],lastSess:null,pwa:false};
const Cfg={def:{},get(k){return Store.get("cfg_"+k,this.def[k])},set(k,v){Store.set("cfg_"+k,v)}};
const Settings={items:[],add(i){if(i.k)Cfg.def[i.k]=i.def;this.items.push(i)},
  render(){const box=$("#setList");box.innerHTML="";this.items.forEach(i=>{
    if(i.type==="head"){const h=document.createElement("div");h.className="grp";h.textContent=i.label;box.appendChild(h);return}
    const r=document.createElement("div"),hn=typeof i.hint==="function"?i.hint():i.hint;r.className="set";r.innerHTML='<div><span class="lb">'+i.label+"</span>"+(hn?"<small>"+hn+"</small>":"")+"</div>";let el,vl;
    if(i.type==="check"){el=document.createElement("input");el.type="checkbox";el.checked=Cfg.get(i.k);el.onchange=()=>{Cfg.set(i.k,el.checked);i.on&&i.on(el.checked)}}
    else if(i.type==="select"){el=document.createElement("select");el.innerHTML=i.opts.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join("");el.value=Cfg.get(i.k);el.onchange=()=>{Cfg.set(i.k,el.value);i.on&&i.on()}}
    else if(i.type==="btn"){el=document.createElement("button");el.className="chip";el.textContent=i.btn;el.onclick=i.on}
    else{el=document.createElement("input");el.type="range";el.min=i.min;el.max=i.max;el.step=i.step||1;el.value=Cfg.get(i.k);vl=document.createElement("span");vl.className="val";const u=()=>vl.textContent=el.value+(i.unit||"");u();el.oninput=()=>{Cfg.set(i.k,+el.value);u()};if(i.on)el.onchange=()=>i.on()}
    r.appendChild(el);vl&&r.appendChild(vl);box.appendChild(r)})}};
function applyTheme(){const t=Cfg.get("theme");t==="auto"?document.documentElement.removeAttribute("data-theme"):document.documentElement.setAttribute("data-theme",t)}
let ac,tt,voice=null;
function toast(t){const e=$("#toast");e.textContent=t;e.style.display="block";clearTimeout(tt);tt=setTimeout(()=>e.style.display="none",5000)}
const vib=n=>{if(Cfg.get("vib")&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};
const fmt=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const med=a=>{a=[...a].sort((x,y)=>x-y);return a[a.length>>1]||0};
const U=n=>"0000"+n.toString(16).padStart(4,"0")+"-0000-1000-8000-00805f9b34fb";

/* ---------- Plattform-Adapter: Browser/PWA oder Android (Capacitor) ---------- */
const WebBle={supported:()=>!!navigator.bluetooth,
  async request(mode,ns){const o=mode==="all"?{acceptAllDevices:true}:{filters:[{services:[U(0x180d)]},...ns.map(n=>({namePrefix:n}))]};o.optionalServices=[U(0x180d),U(0x180f)];
    const d=await navigator.bluetooth.requestDevice(o);return{id:d.id,name:d.name,raw:d}},
  async connect(dev,onData,onDisc){const d=dev.raw;if(!dev.l){dev.l=1;d.addEventListener("gattserverdisconnected",()=>onDisc())}
    const sv=await d.gatt.connect(),ch=await(await sv.getPrimaryService(U(0x180d))).getCharacteristic(U(0x2a37));await ch.startNotifications();ch.oncharacteristicvaluechanged=e=>onData(e.target.value);
    try{return(await(await(await sv.getPrimaryService(U(0x180f))).getCharacteristic(U(0x2a19))).readValue()).getUint8(0)}catch(e){return null}},
  disconnect(dev){try{dev.raw.gatt.disconnect()}catch(e){}}};
const NativeBle={ok:false,supported:()=>true,
  async init(){if(!this.ok){await N.BleClient.initialize({androidNeverForLocation:true});this.ok=true}},
  async request(mode){await this.init();const o=mode==="auto"?{services:[U(0x180d)],optionalServices:[U(0x180f)]}:{optionalServices:[U(0x180d),U(0x180f)]};const d=await N.BleClient.requestDevice(o);return{id:d.deviceId,name:d.name}},
  async connect(dev,onData,onDisc){await this.init();await N.BleClient.connect(dev.id,()=>onDisc());await N.BleClient.startNotifications(dev.id,U(0x180d),U(0x2a37),v=>onData(v));
    try{return(await N.BleClient.read(dev.id,U(0x180f),U(0x2a19))).getUint8(0)}catch(e){return null}},
  disconnect(dev){try{N.BleClient.disconnect(dev.id)}catch(e){}}};
const Platform={
  native:IS_NATIVE,ble:IS_NATIVE?NativeBle:WebBle,
  async speak(t,urgent){
    if(IS_NATIVE){try{await N.TextToSpeech.speak({text:t,lang:TTSL,rate:1.05,volume:1,queueStrategy:urgent?0:1})}catch(e){}return}
    if(!window.speechSynthesis)return;try{if(urgent&&(speechSynthesis.speaking||speechSynthesis.pending))speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=TTSL;if(voice)u.voice=voice;u.rate=1.08;u.volume=1;speechSynthesis.speak(u);if(speechSynthesis.paused)speechSynthesis.resume()}catch(e){}},
  canSpeak:()=>IS_NATIVE||!!window.speechSynthesis,
  async keepAwake(on){try{if(IS_NATIVE){on?await N.KeepAwake.keepAwake():await N.KeepAwake.allowSleep();return}
    if(on)App.wl=await navigator.wakeLock.request("screen");else{App.wl&&App.wl.release();App.wl=null}}catch(e){}},
  async saveFile(name,blob,mime,share){
    if(IS_NATIVE){const b64=await new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(",")[1]);f.onerror=j;f.readAsDataURL(blob)});
      const w=await N.Filesystem.writeFile({path:name,data:b64,directory:"CACHE"});try{await N.Share.share({title:name,files:[w.uri]})}catch(e){}return}
    const file=new File([blob],name,{type:mime});
    if(share&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:"Pushup"});return}catch(e){if(e.name==="AbortError")return}}
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)},
  async notifPermission(){
    if(IS_NATIVE){try{const p=await N.LocalNotifications.requestPermissions();return p.display==="granted"}catch(e){return false}}
    if(!("Notification"in window))return false;if(Notification.permission==="default"){try{await new Promise(r=>{let f=0;const cb=()=>{if(!f++)r()};const x=Notification.requestPermission(cb);x&&x.then&&x.then(cb)})}catch(e){}}
    return Notification.permission==="granted"},
  async notifyNow(title,body){try{if(IS_NATIVE)return;if("Notification"in window&&Notification.permission==="granted"){const o={body,icon:App.pwa?"icon-192.png":ICON,tag:"pushup-plan"},r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(r)r.showNotification(title,o);else new Notification(title,o)}}catch(e){}},
  async schedule(at,title,body){if(!IS_NATIVE)return;const LN=N.LocalNotifications;try{await LN.cancel({notifications:[{id:1}]})}catch(e){}if(at)try{await LN.schedule({notifications:[{id:1,title,body,schedule:{at,allowWhileIdle:true}}]})}catch(e){console.warn(e)}}
};
if(!IS_NATIVE&&"serviceWorker"in navigator&&/^https?:/.test(location.protocol)&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register("sw.js").then(()=>App.pwa=true).catch(()=>{});
if(IS_NATIVE&&N.Preferences)(async()=>{try{const{keys}=await N.Preferences.keys();let miss=0;
  for(const k of keys){if(k.startsWith("pu_")&&localStorage.getItem(k)===null){const{value}=await N.Preferences.get({key:k});if(value!==null){localStorage.setItem(k,value);miss++}}}
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith("pu_")&&k!=="pu_diag"&&!keys.includes(k))N.Preferences.set({key:k,value:localStorage.getItem(k)}).catch(()=>{})}
  if(miss&&Date.now()-(+sessionStorage.getItem("pu_hyd")||0)>10000){sessionStorage.setItem("pu_hyd",Date.now());location.reload()}}catch(e){}})();
if(IS_NATIVE&&N.CapApp){let lastBack=0;
  N.CapApp.addListener("backButton",()=>{const now=Date.now(),dbl=now-lastBack<2000;lastBack=now;
    if(!$("#resume").hidden){$("#resume").hidden=true;Live.clear();return}
    if(App.state!=="idle"){if(dbl)stop(false);else toast(L("Training läuft. Zum Beenden nochmal Zurück drücken.","Workout running. Press back again to stop."));return}
    const cur=$("nav button.on");if(cur&&cur.dataset.t!=="train"){$("nav button[data-t=train]").click();lastBack=0;return}
    if(dbl)N.CapApp.exitApp();else toast(L("Zum Schließen nochmal Zurück drücken.","Press back again to exit."))});
  N.CapApp.addListener("pause",()=>Live.save())}

/* ---------- Ton und Sprache ---------- */
function pickVoice(){try{const v=speechSynthesis.getVoices(),p=LANG==="en"?/^en/i:/^de/i;voice=v.find(x=>p.test(x.lang)&&/google|premium|enhanced|anna|helena|petra|katja|samantha/i.test(x.name))||v.find(x=>p.test(x.lang))||null}catch(e){}}
if(!IS_NATIVE&&window.speechSynthesis){pickVoice();try{speechSynthesis.onvoiceschanged=pickVoice}catch(e){}}
function unlockAudio(){
  try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=="running")ac.resume();const b=ac.createBuffer(1,1,22050),s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start(0)}catch(e){}
  try{if(!IS_NATIVE&&window.speechSynthesis&&!App.spk){const u=new SpeechSynthesisUtterance(" ");u.volume=0;speechSynthesis.speak(u);App.spk=1}}catch(e){}}
function beep(f=880,d=.12,v=.35){if(!Cfg.get("snd")||!ac)return;try{if(ac.state!=="running")ac.resume();const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type="triangle";o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.03)}catch(e){}}
function say(t,urgent,force){if(!Cfg.get("speak")&&!force)return;Platform.speak(t,urgent)}
function testSound(){unlockAudio();beep(880,.18);setTimeout(()=>beep(1320,.18),220);setTimeout(()=>say(L("Ton-Test. Eins, zwei, drei.","Sound test. One, two, three."),true,true),450);
  toast(Platform.canSpeak()?L("Nichts gehört? Lautstärke und Stummschalter prüfen.","Heard nothing? Check volume and mute switch."):L("Keine Sprachausgabe in diesem Browser, nur Signaltöne.","No speech output in this browser, beeps only."))}
const maxHR=()=>{const a=Cfg.get("age");return a?Math.round(208-.7*a):Cfg.get("maxhr")};

/* ---------- Einstellungen ---------- */
const FREEEX=[["std",L("Standard","Standard")],["close",L("Eng","Close-grip")],["wide",L("Weit","Wide")],["knee",L("Knie","Knee")],["decl",L("Decline","Decline")],["pike",L("Pike","Pike")]];
[{type:"head",label:L("Allgemein","General")},
 {k:"lang",type:"select",label:L("Sprache","Language"),opts:[["auto","Auto"],["de","Deutsch"],["en","English"]],def:"auto",on:()=>location.reload()},
 {k:"theme",type:"select",label:L("Design","Theme"),opts:[["auto",L("Automatisch","Automatic")],["light",L("Hell","Light")],["dark",L("Dunkel","Dark")]],def:"auto",on:()=>applyTheme()},
 {type:"head",label:L("Training","Workout")},
 {k:"cd",type:"range",label:L("Start-Timer","Start timer"),hint:L("Zeit zum Hinlegen","Time to get into position"),min:0,max:60,def:10,unit:" s"},
 {k:"freeEx",type:"select",label:L("Übung im freien Training","Exercise in free mode"),hint:L("Für die Auswertung pro Übung","For per-exercise stats"),opts:FREEEX,def:"std"},
 {k:"goal",type:"range",label:L("Ziel im freien Training","Goal in free mode"),hint:L("0 = aus","0 = off"),min:0,max:100,step:5,def:0},
 {k:"prox",type:"check",label:L("Näherungssensor im Touch-Modus","Proximity sensor in touch mode"),hint:()=>Prox.label(),def:true,on:()=>applyProx()},
 {k:"wgoal",type:"range",label:L("Wochenziel","Weekly goal"),hint:L("Wiederholungen pro Woche (0 = aus)","Reps per week (0 = off)"),min:0,max:2000,step:50,def:300},
 {k:"autostop",type:"range",label:L("Sicherheitsstopp","Safety stop"),hint:L("Ende nach so langer Zeit ohne Bewegung (0 = aus)","End after this long without movement (0 = off)"),min:0,max:120,step:15,def:45,unit:" s"},
 {type:"head",label:L("Kamera","Camera")},
 {k:"face",type:"check",label:L("Gesichtserkennung (KI)","Face detection (AI)"),hint:()=>L("Misst die Kopfnähe über die Gesichtsgröße. ","Measures head distance via face size. ")+Face.label(),def:true,on:v=>{if(v)Face.load()}},
 {type:"btn",label:L("Kalibrierung","Calibration"),hint:()=>Store.get("cal",null)?L("Kalibriert ✓ · neu mit 2 Probe-Liegestützen","Calibrated ✓ · redo with 2 test push-ups"):L("Erfolgt beim nächsten Kamera-Start","Runs at the next camera start"),btn:L("Neu","Redo"),on:()=>{Store.set("cal",null);Settings.render();toast(L("Wird beim nächsten Kamera-Start neu kalibriert.","Will recalibrate at the next camera start."))}},
 {k:"sens2",type:"range",label:L("Empfindlichkeit","Sensitivity"),hint:L("0 = träge, 20 = reagiert auf kleinste Bewegungen","0 = sluggish, 20 = reacts to tiny movements"),min:0,max:20,def:10},
 {k:"depth",type:"range",label:L("Tiefe","Depth"),hint:L("Wie nah der Kopf dem Display kommen muss","How close the head must get to the screen"),min:55,max:80,step:5,def:65,unit:" %"},
 {k:"diag",type:"check",label:L("Diagnose aufzeichnen","Record diagnostics"),hint:L("Speichert die Messkurve des letzten Kamera-Trainings","Saves the signal of the last camera workout"),def:false},
 {type:"btn",label:L("Diagnose exportieren","Export diagnostics"),hint:()=>{const d=Store.get("diag",null);return d?new Date(d.d).toLocaleString(LOC,{dateStyle:"short",timeStyle:"short"})+" · "+Math.round(d.f.length/30)+" s · "+d.reps+L(" Wdh."," reps"):L("Noch keine Aufzeichnung","No recording yet")},btn:"⤓",on:()=>{const d=Store.get("diag",null);if(!d)return toast(L("Noch keine Aufzeichnung.","No recording yet."));Platform.saveFile("pushup-diagnose-"+iso(new Date(d.d))+".json",new Blob([JSON.stringify(d)],{type:"application/json"}),"application/json",true)}},
 {type:"head",label:L("Plan","Plan")},
 {k:"adapt",type:"check",label:L("Plan passt sich an","Adaptive plan"),hint:L("Steigert bei Erfolg, wiederholt die Woche bei verpassten Zielen","Progresses on success, repeats the week on missed targets"),def:true,on:()=>{Plan.render();idleInfo()}},
 {k:"hrRest",type:"range",label:L("Pause bis Puls","Rest until HR"),hint:L("Pause endet früher, sobald der Puls darunter liegt (0 = aus)","Rest ends early once HR drops below (0 = off)"),min:0,max:150,step:5,def:0,unit:" bpm"},
 {type:"head",label:L("Ton und Sprache","Sound and voice")},
 {k:"snd",type:"check",label:L("Signaltöne","Beeps"),def:true},
 {k:"speak",type:"check",label:L("Sprachtrainer","Voice coach"),hint:L("Sagt Start, Sätze, Pausen und Ziel an","Announces start, sets, rests and goal"),def:true},
 {k:"speakReps",type:"check",label:L("Wiederholungen mitzählen","Count reps aloud"),def:true},
 {k:"vib",type:"check",label:L("Vibration","Vibration"),def:true},
 {type:"btn",label:L("Ton testen","Test sound"),btn:"▶ Test",on:testSound},
 {type:"head",label:L("Erinnerung","Reminder")},
 {k:"remind",type:"check",label:L("Trainings-Erinnerung","Workout reminder"),hint:()=>IS_NATIVE?L("Benachrichtigung am Trainingstag, auch bei geschlossener App","Notification on training days, even when closed"):L("Meldet die nächste Plan-Einheit am Trainingstag (bei geöffneter App)","Reminds you of the next session on training days (while the app is open)"),def:false,on:askNotif},
 {k:"remindH",type:"select",label:L("Uhrzeit","Time"),opts:Array.from({length:17},(_,i)=>[String(i+6),(i+6)+":00"]),def:"18",on:()=>Plan.render()},
 {type:"head",label:L("Puls","Heart rate")},
 {k:"age",type:"range",label:L("Alter","Age"),hint:()=>Cfg.get("age")?L("Maximalpuls ≈ ","Max HR ≈ ")+maxHR()+" bpm (Tanaka)":L("0 = Maximalpuls manuell","0 = set max HR manually"),min:0,max:90,def:0,on:()=>Settings.render()},
 {k:"maxhr",type:"range",label:L("Maximalpuls","Max heart rate"),hint:L("Für die Pulszonen, gilt nur bei Alter 0","For HR zones, only used when age is 0"),min:120,max:220,def:190,unit:" bpm"},
 {k:"allbt",type:"check",label:L("Alle Bluetooth-Geräte anzeigen","Show all Bluetooth devices"),hint:L("Falls dein Sensor in der Auswahl fehlt","If your sensor is missing"),def:false}].forEach(i=>Settings.add(i));
applyTheme();
const Modules={list:[],register(m){this.list.push(m);if(m.kind==="counter")App.counters[m.id]=m;try{m.init&&m.init()}catch(e){console.error(e)}}};
async function askNotif(on){if(on){const ok=await Platform.notifPermission();toast(ok?L("Erinnerung aktiv.","Reminder on."):L("Benachrichtigungen blockiert, die Erinnerung erscheint nur in der App.","Notifications blocked, the reminder only shows in the app."))}Plan.render()}

/* ---------- Haftungsausschluss ---------- */
const DISC=[
["<b>Keine medizinische Beratung.</b> Diese App ersetzt keine ärztliche Untersuchung, Diagnose oder Beratung. Lass vor Beginn von Krafttraining ärztlich abklären, ob du dafür gesundheitlich geeignet bist, insbesondere bei Herz-Kreislauf-, Gelenk-, Wirbelsäulen-, Augen- oder Atemwegsproblemen, Bluthochdruck, Schwangerschaft oder Medikamenteneinnahme.",
 "<b>No medical advice.</b> This app does not replace a medical examination, diagnosis or advice. Before starting strength training, have a doctor check whether you are fit for it, especially with cardiovascular, joint, spine, eye or respiratory problems, high blood pressure, pregnancy or medication."],
["<b>Erhebliche Verletzungsgefahr.</b> Bei diesem Aufbau befindet sich dein Gesicht unmittelbar über einem harten Gegenstand. Ein Abrutschen, Einknicken, Schwindel oder Kraftverlust kann zu schweren Verletzungen an Nase, Gesicht, Zähnen, Augen, Handgelenken und Schultern sowie zur Zerstörung des Geräts führen. Nutze nur einen ebenen, rutschfesten, freien Untergrund und halte stets ausreichend Abstand zum Gerät.",
 "<b>Significant risk of injury.</b> In this setup your face is directly above a hard object. Slipping, collapsing, dizziness or loss of strength can cause serious injuries to nose, face, teeth, eyes, wrists and shoulders and destroy the device. Only use a level, non-slip, clear surface and always keep enough distance from the device."],
["<b>Abbruch bei Beschwerden.</b> Beende das Training sofort bei Schmerzen, Schwindel, Übelkeit, Atemnot, Brustenge, Sehstörungen oder Unwohlsein und suche bei Bedarf ärztliche Hilfe. Bei Notfällen wähle den Notruf 112.",
 "<b>Stop if you feel unwell.</b> Stop immediately in case of pain, dizziness, nausea, shortness of breath, chest tightness, visual disturbances or discomfort and seek medical help if needed. In an emergency call 112 (EU) or your local emergency number."],
["<b>Keine zuverlässigen Messwerte.</b> Wiederholungszählung und Pulsanzeige können falsch, unvollständig oder verzögert sein. Die App ist kein Medizinprodukt und darf nicht zur Diagnose, Überwachung, Therapie oder Leistungsbewertung mit Folgen herangezogen werden. Verlasse dich nie allein auf die angezeigten Werte, besonders nicht beim Puls.",
 "<b>No reliable measurements.</b> Rep counting and heart rate may be wrong, incomplete or delayed. The app is not a medical device and must not be used for diagnosis, monitoring, therapy or consequential performance assessment. Never rely solely on the displayed values, especially heart rate."],
["<b>Eigenverantwortung.</b> Du nutzt die App vollständig auf eigene Gefahr und trägst die Verantwortung für Übungsausführung, Belastung, Umgebung, Geräte und Sensoren. Minderjährige dürfen die App nur unter Aufsicht Erziehungsberechtigter nutzen.",
 "<b>Own responsibility.</b> You use the app entirely at your own risk and are responsible for exercise form, load, environment, devices and sensors. Minors may only use the app under the supervision of a parent or guardian."],
["<b>Haftungsausschluss.</b> Soweit gesetzlich zulässig, ist jede Haftung des Anbieters für Schäden jeder Art ausgeschlossen, die aus der Nutzung oder Nichtnutzbarkeit der App entstehen (z. B. Personen-, Sach- oder Datenschäden). Unberührt bleibt die zwingende gesetzliche Haftung, etwa bei Vorsatz oder grober Fahrlässigkeit sowie bei der Verletzung von Leben, Körper oder Gesundheit. Die App wird ohne jede Gewähr bereitgestellt.",
 "<b>Limitation of liability.</b> To the extent permitted by law, the provider accepts no liability for damage of any kind arising from the use or unavailability of the app (e.g. personal injury, property damage or data loss). Mandatory statutory liability, e.g. for intent or gross negligence and for injury to life, body or health, remains unaffected. The app is provided without any warranty."],
["<b>Kamera und Daten.</b> Kamerabilder werden nur live auf deinem Gerät ausgewertet und weder gespeichert noch übertragen. Dein Verlauf liegt ausschließlich lokal auf deinem Gerät und geht verloren, wenn du die App-Daten löschst. Pulsdaten werden nur lokal verarbeitet.",
 "<b>Camera and data.</b> Camera images are analysed live on your device only and are neither stored nor transmitted. Your history is stored only locally on your device and is lost if you clear the app data. Heart rate data is processed locally only."]];
$("#discA").innerHTML=$("#discB").innerHTML=DISC.map(t=>"<li>"+L(t[0],t[1])+"</li>").join("");
if(!Store.get("ack1",false))$("#gate").hidden=false;
$("#ack").onchange=e=>$("#ackBtn").disabled=!e.target.checked;
$("#ackBtn").onclick=()=>{Store.set("ack1",true);$("#gate").hidden=true;unlockAudio();setTimeout(checkReminder,800);setTimeout(checkLive,300)};

/* ---------- Training ---------- */
function setMode(m){if(App.state!=="idle")return;App.mode=m;Store.set("mode",m);$$("#modeSeg button").forEach(b=>b.classList.toggle("on",b.dataset.m===m));$("#camBox").hidden=m!=="cam";$("#pad").classList.toggle("tap",m==="touch");applyProx();idleInfo()}
function setType(y){if(App.state!=="idle")return;App.type=y;Store.set("type",y);if(y==="plan")App.test=false;$$("#typeSeg button").forEach(b=>b.classList.toggle("on",b.dataset.y===y));idleInfo()}
$$("#modeSeg button").forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$$("#typeSeg button").forEach(b=>b.onclick=()=>setType(b.dataset.y));
function paint(force){const p=$("#pad");let bg="",fg="";
  if(force==="done"){bg="#22c55e";fg="#04120d"}
  else if(App.state==="rest"){bg="var(--infob)";fg="var(--info)"}
  else if(App.state==="run"&&App.target){const rem=App.target-App.reps;
    if(rem<=0){bg="#22c55e";fg="#04120d"}else if(rem===1){bg="#bbf7d0";fg="#065f46"}
    else{const h=Math.round(4+Math.min(1,App.reps/App.target)*68);bg=`hsl(${h} 92% 84%)`;fg="#1f2937"}}
  p.style.background=bg;p.style.color=fg;p.classList.toggle("lit",!!bg)}
function pop(){const p=$("#pad");p.classList.remove("pop");void p.offsetWidth;p.classList.add("pop")}
function btns(){const s=App.state,g=$("#go"),a=$("#aux");
  g.textContent=s==="idle"?(App.type==="plan"?L("Einheit starten","Start session"):App.test?L("Max-Test starten","Start max test"):"Start"):s==="count"||s==="cal"?L("Abbrechen","Cancel"):L("Stopp","Stop");
  g.classList.toggle("stop",s!=="idle");const ci=App.q[App.qi];$("#pad").classList.toggle("adjon",s==="run"&&!(ci&&ci.hold));
  const plan=App.type==="plan"&&(s==="run"||s==="rest"),share=s==="idle"&&!!App.lastSess;a.hidden=!(plan||share);a.classList.toggle("share",share);
  if(plan)a.textContent=s==="rest"?(App.resume?L("Weiter","Continue"):L("Pause überspringen","Skip rest")):L("Satz fertig","Set done");
  else if(share)a.textContent=L("↗ Teilen","↗ Share")}
function idleInfo(){if(App.state!=="idle")return;const pi=$("#pinfo");
  if(App.type==="plan"){pi.hidden=false;const nu=Plan.next();
    if(nu){const du=Plan.due(nu.k),ex=nu.day.ex(Plan.base(nu.k),nu.w);$("#pTag").textContent=L("Als Nächstes · ","Up next · ")+du.label;$("#pUnit").textContent=nu.day.n;$("#pEx").textContent=exSum(ex[0])+(ex.length>1?" · +"+(ex.length-1)+L(" weitere"," more"):"");$("#pSet").innerHTML=L("Woche","Week")+"<br><b>"+(nu.w+1)+"</b>"}
    else{$("#pTag").textContent=L("Zyklus geschafft","Cycle complete");$("#pUnit").textContent=L("Neuer Max-Test empfohlen","New max test recommended");$("#pEx").textContent=L("Im Plan-Tab testen, dann startet ein neuer Zyklus","Test in the Plan tab, then a new cycle starts");$("#pSet").innerHTML=""}}
  else pi.hidden=true;
  if(!App.lastSess)$("#sub").textContent=App.test?L("Max-Test bereit","Max test ready"):App.type==="plan"?L("Bereit für die Einheit","Ready for the session"):L("Bereit","Ready");
  btns()}
async function wait(sec,id,onTick,stopIf){for(let t=sec;t>0;t--){onTick&&onTick(t);for(let k=0;k<10;k++){await sleep(100);if(App.run!==id)return false;if(App.skip){App.skip=false;return true}if(stopIf&&stopIf()){say(L("Puls erholt. Weiter.","Heart rate recovered. Go on."),true);return true}}}return App.run===id}
const touchHint=()=>Prox.on?L("Nase aufs Display oder nah heran","Nose on the screen or close to it"):L("Tippe mit der Nase aufs Display","Tap the screen with your nose");
function subRun(){if(App.flT)return;const t=App.target,r=t?t-App.reps:null;let s=App.paused?L("Kamera sieht nichts · pausiert","Camera sees nothing · paused"):App.test?L("Max-Test","Max test"):t?(r>0?L("Noch ","")+r+L(""," to go"):L("Geschafft!","Done!")):App.mode==="cam"?L("Zählt …","Counting …"):touchHint();
  if(App.tempo&&!App.paused)s+=" · ⏱ "+n1(App.tempo)+" s";$("#sub").textContent=s}
function flash(t){const s=$("#sub");s.textContent=t;s.classList.add("fl");clearTimeout(App.flT);App.flT=setTimeout(()=>{App.flT=0;s.classList.remove("fl");if(App.state==="run")subRun()},1300)}
Bus.on("half",()=>{if(!App.running||App.paused)return;beep(330,.2);vib([40,40,40]);flash(L("Tiefer! Halbe Wdh. nicht gezählt","Deeper! Half rep not counted"));say(L("Tiefer!","Deeper!"),true)});
Bus.on("camlost",()=>{if(App.state!=="run")return;beep(330,.3);say(L("Pausiert. Kamera sieht nichts.","Paused. Camera sees nothing."),true);subRun()});
Bus.on("camok",()=>{if(App.state!=="run")return;beep(990,.15);say(L("Weiter.","Go on."),true);subRun()});
Bus.on("rep",m=>{if(!App.running||App.paused)return;const now=Date.now();App.lastAct=now;
  if(!(m&&m.manual)){if(App.lastRep){const dt=(now-App.lastRep)/1000;if(dt<8){App.tempo=dt;App.tempos.push(dt)}}App.lastRep=now}
  App.reps++;$("#reps").textContent=App.reps;vib(30);beep();
  const t=App.target,rem=t?t-App.reps:null,one=L("Noch eine!","One more!");
  if(Cfg.get("speakReps"))say(App.reps+(rem===1?". "+one:""),true);else if(rem===1)say(one,true);
  paint();pop();Live.save();if(!(m&&m.manual)&&App.tempo&&App.tempo<.55&&App.mode==="cam"&&now-(App.lastFast||0)>4000){App.lastFast=now;flash(L("Kontrolliert! ⏱ ","Control it! ⏱ ")+n1(App.tempo)+" s")}else subRun();
  if(t&&App.reps===t){if(App.type==="plan"){App.running=false;beep(1200,.3);const id=App.run;setTimeout(()=>endSet(id),350)}
    else if(!App.test){setTimeout(()=>beep(1200,.4),150);toast(L("Ziel erreicht, stark!","Goal reached, great!"));say(L("Ziel erreicht!","Goal reached!"))}}});
Bus.on("hr",b=>{App.lastHr=b;App.hrT=Date.now();$("#hr").textContent=b;$("#hrPill").textContent="♥ "+b;const q=b/maxHR();$("#hrz").textContent=L("Puls","HR")+" · Z"+(q<.6?1:q<.7?2:q<.8?3:q<.9?4:5);
  if(App.state!=="idle"){App.hr.push(b);$("#hrAvg").textContent=Math.round(App.hr.reduce((a,c)=>a+c,0)/App.hr.length)}});

const Live={save(){if(!["run","rest"].includes(App.state))return;const it=App.q[App.qi];
    Store.set("live",{ts:Date.now(),el:Date.now()-App.t0,type:App.type,mode:App.mode,test:App.test,reps:App.state==="run"?App.reps:0,total:App.total,sets:App.sets,tempos:App.tempos.slice(-60),setRes:App.setRes,hr:App.hr.slice(-900),key:App.unit?App.unit.key:null,uname:App.unit?App.unit.day.n:null,qi:App.qi,cc:it?it.c:Cfg.get("freeEx"),hold:!!(it&&it.hold)})},
  clear(){Store.set("live",null)}};
function checkLive(){const v=Store.get("live",null);if(!v||App.state!=="idle"||!Store.get("ack1",false))return;const tot=(v.type==="plan"?v.total:0)+v.reps;
  if(Date.now()-v.ts>12*36e5||tot<=0){Live.clear();return}
  const nu=v.type==="plan"?Plan.next():null,can=v.type==="free"||(nu&&nu.key===v.key),ago=Math.max(1,Math.round((Date.now()-v.ts)/6e4));
  $("#resTxt").textContent=(v.type==="plan"?"Plan · "+v.uname:v.test?L("Max-Test","Max test"):L("Freies Training","Free workout"))+" · "+tot+L(" Wdh. · vor "," reps · ")+(ago<60?ago+" min":Math.round(ago/60)+" h")+L(""," ago");
  $("#resGo").hidden=!can;$("#resume").hidden=false;
  $("#resGo").onclick=()=>{$("#resume").hidden=true;setMode(v.mode);setType(v.type);start(v)};
  $("#resSave").onclick=()=>{$("#resume").hidden=true;const sets=[...(v.sets||[])];let total=v.type==="plan"?v.total:0;if(v.reps>0&&!v.hold){sets.push({c:v.cc,r:v.reps});total+=v.reps}
    const h=v.hr||[];if(total>0)Bus.emit("session",{d:v.ts,reps:total,dur:Math.round(v.el/1000),mode:v.mode,unit:v.uname?v.uname+L(" (unterbrochen)"," (interrupted)"):null,sets,tAvg:v.tempos&&v.tempos.length?Math.round(med(v.tempos)*10)/10:null,hrAvg:h.length?Math.round(h.reduce((a,c)=>a+c,0)/h.length):null,hrMax:h.length?Math.max(...h):null});
    Live.clear();toast(L("Training gespeichert.","Workout saved."))};
  $("#resDrop").onclick=()=>{$("#resume").hidden=true;Live.clear()}}
async function start(res){
  unlockAudio();let nu=null;
  if(App.type==="plan"){nu=Plan.next();if(!nu){toast(L("Zyklus abgeschlossen. Mach einen neuen Max-Test im Plan-Tab.","Cycle complete. Do a new max test in the Plan tab."));return}}
  const c=App.counters[App.mode];$("#go").disabled=true;const ok=await c.start();$("#go").disabled=false;if(!ok)return;
  const id=++App.run;
  Object.assign(App,{state:"count",cur:c,reps:0,hr:[],total:0,skip:false,unit:nu,q:nu?Plan.queue(nu):[],qi:0,resume:null,tempos:[],sets:[],setRes:[],paused:false,lastRep:0,lastFast:0,tempo:null,lastSess:null,tk:0,resReps:0,resEl:0});
  if(res)Object.assign(App,{total:res.total||0,sets:res.sets||[],tempos:res.tempos||[],setRes:res.setRes||[],hr:res.hr||[],qi:res.qi||0,test:!!res.test,resReps:res.reps||0,resEl:res.el||0});
  $("#modeSeg").classList.add("lock");$("#typeSeg").classList.add("lock");$("#hrAvg").textContent="–";$("#tm").textContent="0:00";btns();paint();
  Platform.keepAwake(true);
  const cd=Cfg.get("cd");
  if(cd>0){say(nu?nu.day.n+". "+L("Geh in Position.","Get into position."):L("Geh in Position.","Get into position."));
    const ok2=await wait(cd,id,t=>{$("#reps").textContent=t;$("#sub").textContent=L("Geh in Position …","Get into position …");beep(t<=3?1000:600,.1,.25);if(t<=3)say(String(t),true)});if(!ok2)return}
  if(App.run!==id)return;
  if(App.mode==="cam"&&!Store.get("cal",null)){App.state="cal";btns();say(L("Kalibrierung. Mach zwei langsame, tiefe Liegestütze.","Calibration. Do two slow, deep push-ups."),true);c.calStart();
    const ok3=await wait(8,id,t=>{$("#reps").textContent=t;$("#sub").textContent=L("Kalibrierung: 2 langsame, tiefe Liegestütze","Calibration: 2 slow, deep push-ups")});if(!ok3)return;
    const amp=c.calEnd();toast(amp?L("Kamera kalibriert ✓","Camera calibrated ✓"):L("Kalibrierung unsicher, Standardwerte aktiv. Beim nächsten Start neuer Versuch.","Calibration uncertain, defaults active. Will retry next start."));Settings.render()}
  c.begin&&c.begin();beep(1300,.3);vib(200);say(L("Los!","Go!"));
  App.t0=Date.now()-App.resEl;App.resEl=0;App.tick=setInterval(()=>{$("#tm").textContent=fmt((Date.now()-App.t0)/1000);if(++App.tk%20===0)Live.save();const as=Cfg.get("autostop"),it=App.q[App.qi];
    if(as&&App.state==="run"&&!(it&&it.hold)&&Date.now()-App.lastAct>as*1000){toast(L("Sicherheitsstopp: ","Safety stop: ")+(App.paused?L("Kamera erkennt nichts.","camera sees nothing."):L("keine Bewegung erkannt.","no movement detected.")));say(L("Training automatisch beendet.","Workout ended automatically."),true);stop(false)}},250);
  startSet(id);
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){if(App.state!=="idle")Platform.keepAwake(true);checkReminder()}});
function startSet(id){
  if(App.run!==id)return;const it=App.q[App.qi]||null;
  App.reps=App.resReps||0;App.resReps=0;App.state="run";App.setT=App.lastAct=Date.now();App.lastRep=0;App.tempo=null;App.target=it?it.target:(App.test?null:Cfg.get("goal")||null);
  $("#reps").textContent=App.reps;
  if(it){$("#pinfo").hidden=false;$("#pTag").textContent=L("Läuft · ","Running · ")+App.unit.day.n;$("#pUnit").textContent=it.name;$("#pEx").textContent=it.hold?L("Halten: ","Hold: ")+it.hold+" s":it.target?L("Ziel: ","Target: ")+it.target+L(" Wdh. · "," reps · ")+it.info:it.info;$("#pSet").innerHTML=L("Satz","Set")+"<br><b>"+it.no+"</b>/"+it.of;
    $("#sub").textContent=it.hold?L("Halten","Hold"):it.target?L("Noch ","")+(it.target-App.reps)+L(""," to go"):"";
    say((it.no===1?it.name+". ":"")+L("Satz ","Set ")+it.no+L(" von "," of ")+it.of+(it.hold?". "+L("Halten, ","Hold, ")+it.hold+L(" Sekunden."," seconds."):it.target?". "+it.target+L(" Wiederholungen."," reps."):"."));
    if(it.hold){App.running=false;holdSet(id,it)}else App.running=true}
  else{App.running=true;subRun()}
  btns();paint();
}
async function holdSet(id,it){const ok=await wait(it.hold,id,t=>{$("#reps").textContent=t;if(t===10&&it.hold>12)say(L("Noch zehn Sekunden","Ten seconds left"));if(t<=3)beep(1000,.1)});if(ok&&App.run===id&&App.state==="run")endSet(id)}
async function endSet(id){
  if(App.state!=="run"||App.run!==id)return;
  const it=App.q[App.qi];App.running=false;App.total+=it&&it.hold?0:App.reps;App.qi++;App.resume=null;
  if(it&&!it.hold&&App.reps>0)App.sets.push({c:it.c,r:App.reps});
  if(it&&it.target&&!it.hold)App.setRes.push(App.reps>=it.target);
  if(App.qi>=App.q.length){App.reps=0;finishUnit();return}
  const nx=App.q[App.qi];let sec=it.rest;
  if(sec==="emom")sec=Math.max(5,Math.round(60-(Date.now()-App.setT)/1000));
  App.state="rest";Live.save();paint();beep(660,.15);vib(80);
  $("#pTag").textContent=L("Pause · ","Rest · ")+App.unit.day.n;$("#pUnit").textContent=L("Als Nächstes: ","Next: ")+nx.name;$("#pEx").textContent=nx.hold?L("Halten: ","Hold: ")+nx.hold+" s":nx.target?L("Ziel: ","Target: ")+nx.target+L(" Wdh."," reps"):nx.info;$("#pSet").innerHTML=L("Satz","Set")+"<br><b>"+nx.no+"</b>/"+nx.of;
  if(sec==null){$("#reps").textContent="✓";$("#sub").textContent=L("Pause nach Bedarf, dann „Weiter“","Rest as needed, then “Continue”");say(L("Satz geschafft. Pause nach Bedarf.","Set done. Rest as needed."));
    const pr=new Promise(r=>App.resume=r);btns();await pr;if(App.run!==id)return}
  else{btns();say(L("Satz geschafft. ","Set done. ")+sec+L(" Sekunden Pause."," seconds rest."));
    const thr=Cfg.get("hrRest"),rs=Date.now(),hs=thr&&it.rest!=="emom"?()=>App.lastHr&&Date.now()-App.hrT<5000&&App.lastHr<=thr&&Date.now()-rs>=Math.min(20000,sec*300):null;
    const ok=await wait(sec,id,t=>{$("#reps").textContent=fmt(t);$("#sub").textContent=L("Pause","Rest")+(hs&&App.lastHr&&Date.now()-App.hrT<5000?L(" · bis ♥ "," · until ♥ ")+thr+L(" (jetzt "," (now ")+App.lastHr+")":"");if(t===10&&sec>15)say(L("Noch zehn Sekunden","Ten seconds left"));if(t<=3){beep(1000,.1);say(String(t),true)}},hs);if(!ok)return}
  if(App.run!==id)return;beep(1300,.25);vib(150);startSet(id);
}
function finishUnit(){const nu=App.unit,msg=Plan.markDone(nu,App.setRes);beep(1200,.4);say(L("Einheit geschafft. Stark!","Session complete. Great work!")+(msg?" "+msg:""));toast(nu.day.n+L(" abgeschlossen ✓"," complete ✓")+(msg?" "+msg:""));stop(true)}
function stop(fin){
  const was=App.state==="run"||App.state==="rest",dur=Math.round((Date.now()-App.t0)/1000),h=App.hr;
  if(App.state==="run"){if(App.type==="plan"){App.total+=App.reps;const it=App.q[App.qi];if(it&&!it.hold&&App.reps>0)App.sets.push({c:it.c,r:App.reps})}else if(App.reps>0)App.sets.push({c:Cfg.get("freeEx"),r:App.reps})}
  const total=App.type==="plan"?App.total:App.reps,unit=App.unit;Live.clear();
  App.run++;App.state="idle";App.running=false;App.paused=false;clearTimeout(App.flT);App.flT=0;$("#sub").classList.remove("fl");if(App.resume){const r=App.resume;App.resume=null;r()}
  App.cur&&App.cur.stop();clearInterval(App.tick);Platform.keepAwake(false);
  if(was&&total>0){const s={d:Date.now(),reps:total,dur,mode:App.mode,unit:unit?unit.day.n+(fin===true?"":L(" (abgebrochen)"," (stopped)")):null,sets:App.sets,tAvg:App.tempos.length?Math.round(med(App.tempos)*10)/10:null,hrAvg:h.length?Math.round(h.reduce((a,c)=>a+c,0)/h.length):null,hrMax:h.length?Math.max(...h):null};
    App.lastSess=s;Bus.emit("session",s)}
  const tst=App.test;App.test=false;if(tst&&was&&App.reps>0)Bus.emit("maxtest",App.reps);
  $("#modeSeg").classList.remove("lock");$("#typeSeg").classList.remove("lock");App.target=null;App.unit=null;
  if(was&&total>0){$("#reps").textContent=total;$("#sub").textContent=(fin===true?L("Einheit geschafft: ","Session complete: "):L("Fertig: ","Done: "))+total+L(" Wiederholungen"," reps")}else{$("#reps").textContent=0;App.lastSess=null}
  paint(fin===true?"done":null);idleInfo();
}
["#plus","#minus"].forEach(id=>$(id).addEventListener("pointerdown",e=>e.stopPropagation()));
$("#plus").onclick=()=>{if(App.state==="run")Bus.emit("rep",{manual:true})};
$("#minus").onclick=()=>{if(App.state!=="run"||App.reps<=0)return;App.reps--;$("#reps").textContent=App.reps;vib(20);beep(440,.08);paint();subRun();Live.save()};
$("#go").onclick=()=>{if(App.state==="idle"){App.lastSess=null;start()}else stop(false)};
$("#aux").onclick=()=>{if(App.state==="run"){const it=App.q[App.qi];if(it&&it.hold)App.skip=true;else endSet(App.run)}
  else if(App.state==="rest"){if(App.resume){const r=App.resume;App.resume=null;r()}else App.skip=true}
  else if(App.state==="idle"&&App.lastSess)shareImg(App.lastSess)};
$$("nav button").forEach(b=>b.onclick=()=>{if(App.test&&App.state==="idle"&&b.dataset.t!=="train"){App.test=false;idleInfo()}
  $$("nav button").forEach(x=>x.classList.toggle("on",x===b));$$(".tab").forEach(t=>t.classList.toggle("on",t.id==="t-"+b.dataset.t));
  if(b.dataset.t==="train")idleInfo();if(b.dataset.t==="hist")Bus.emit("histchg");if(b.dataset.t==="set")Settings.render()});

/* ---------- Gesichtserkennung (MediaPipe, lokal gebündelt oder CDN) ---------- */
const MP_CDN="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14",MP_MODEL="https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";
const Face={st:"off",det:null,lastT:0,
  label(){return{off:"",loading:L("Lädt …","Loading …"),ready:L("Aktiv ✓","Active ✓"),fail:L("Nicht verfügbar, Bildvergleich aktiv.","Unavailable, image matching active.")}[this.st]},
  async load(){if(this.st==="loading"||this.st==="ready")return;this.st="loading";
    const srcs=[["vendor/mediapipe/vision_bundle.mjs","vendor/mediapipe/wasm","vendor/mediapipe/blaze_face_short_range.tflite"],[MP_CDN+"/vision_bundle.mjs",MP_CDN+"/wasm",MP_MODEL]];
    for(const[m,w,f]of srcs){try{const abs=u=>new URL(u,location.href).href,mp=await import(abs(m)),fs=await mp.FilesetResolver.forVisionTasks(abs(w));
      for(const dl of["GPU","CPU"]){try{this.det=await mp.FaceDetector.createFromOptions(fs,{baseOptions:{modelAssetPath:abs(f),delegate:dl},runningMode:"VIDEO",minDetectionConfidence:.5});break}catch(e){}}
      if(this.det){this.st="ready";return}}catch(e){}}
    this.st="fail"},
  detect(v){if(this.st!=="ready"||!v.videoWidth)return null;try{let t=performance.now();if(t<=this.lastT)t=this.lastT+1;this.lastT=t;const r=this.det.detectForVideo(v,t);let w=0;for(const d of r.detections||[])w=Math.max(w,d.boundingBox.width);return w?w/v.videoWidth:null}catch(e){return null}}};

/* ---------- Modul: Kamera-Zähler ---------- */
Modules.register({id:"cam",kind:"counter",name:L("Kamerazählung","Camera counter"),desc:L("Gesichtsgröße (KI) mit Bildvergleich als Rückfall, Kalibrierung, adaptives Tempo","Face size (AI) with image matching fallback, calibration, adaptive pace"),W:56,H:42,S:[.87,.9,.94,.97,.985,1,1.015,1.03,1.06,1.1,1.15],
  async start(){
    try{this.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:320},height:{ideal:240}},audio:false})}
    catch(e){toast(L("Kein Kamerazugriff. Bitte Berechtigung erlauben oder den Touch-Modus nutzen.","No camera access. Allow the permission or use touch mode."));return false}
    const v=$("#vid");v.srcObject=this.stream;try{await v.play()}catch(e){}
    if(Cfg.get("face"))Face.load();
    this.cv=document.createElement("canvas");this.cv.width=this.W;this.cv.height=this.H;this.cx=this.cv.getContext("2d",{willReadFrequently:true});
    this.rec=Cfg.get("diag")?[]:null;this.ev=[];this.rec0=Date.now();
    this.prev=null;this.calBuf=null;this.begin();this.ema=15;this.on=true;
    const loop=()=>{if(!this.on)return;const t=performance.now();try{this.step()}catch(e){console.error(e)}const dt=performance.now()-t;this.ema+=.1*(dt-this.ema);
      this.timer=setTimeout(loop,Math.max(4,Math.min(70,Math.max(33,this.ema*1.4))-dt))};loop();return true;
  },
  begin(){Object.assign(this,{x:0,xk:0,xs:0,foff:null,win:[],st:"up",last:0,tDown:0,rmin:0,rmax:0,sw:[],du:[],pd:0,peak:0,lastHalf:0,darkT:0,actRef:0,cal:Store.get("cal",null)})},
  calStart(){this.calBuf=[]},
  calEnd(){const b=(this.calBuf||[]).sort((a,c)=>a-c);this.calBuf=null;if(b.length<60)return 0;const amp=b[Math.floor(b.length*.95)]-b[Math.floor(b.length*.05)];if(amp<.12)return 0;Store.set("cal",Math.round(amp*1000)/1000);this.cal=amp;return amp},
  emit(e){if(this.rec)this.ev.push([Date.now()-this.rec0,e]);Bus.emit(e)},
  stop(){this.on=false;clearTimeout(this.timer);clearInterval(this.timer);this.stream&&this.stream.getTracks().forEach(t=>t.stop());$("#vid").srcObject=null;$("#fill").style.width="0";$("#bar").classList.remove("dn");
    if(this.rec&&this.rec.length>30){Store.set("diag",{app:"pushup",v:VERSION,d:Date.now(),ua:navigator.userAgent,cal:this.cal,sens:Cfg.get("sens2"),depth:Cfg.get("depth"),face:Face.st,reps:App.reps,cols:["t_ms","xs","pv","down","face","dark"],f:this.rec,ev:this.ev})}this.rec=null},
  gray(){const{W,H}=this;this.cx.drawImage($("#vid"),0,0,W,H);const d=this.cx.getImageData(0,0,W,H).data,g=new Float32Array(W*H);for(let i=0;i<W*H;i++)g[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];return g},
  faceW(){if(!Cfg.get("face"))return null;this.fi=(this.fi||0)+1;if(this.ema>22&&this.fi%2&&Date.now()-(this.lfT||0)<150)return this.lfw;const f=Face.detect($("#vid"));this.lfw=f;this.lfT=Date.now();return f},
  step(){
    const{W,H}=this,g=this.gray(),now=Date.now();let mean=0;for(let i=0;i<g.length;i++)mean+=g[i];mean/=g.length;this.dark=mean<10;for(let i=0;i<g.length;i++)g[i]-=mean;
    if(this.dark){if(!this.darkT)this.darkT=now;if(now-this.darkT>2500&&!App.paused&&App.state==="run"){App.paused=true;this.emit("camlost")}}
    else{this.darkT=0;if(App.paused){App.paused=false;App.lastAct=now;this.emit("camok")}}
    const fw=this.dark?null:this.faceW();
    if(this.prev){
      let lb=0;
      if(fw){const xf=Math.log(fw);if(this.foff===null)this.foff=this.x-xf;this.x=xf+this.foff;this.prev=g;this.xk=this.x}
      else{const cx=W/2,cy=H/2,p=this.prev;let b=1,bs=1e18,s0=1e18;
        const sh=this.ema>25?0:1;for(const s of this.S)for(let dy=-sh;dy<=sh;dy++)for(let dx=-sh;dx<=sh;dx++){let sad=0;
          for(let y=6;y<H-6;y++)for(let x=6;x<W-6;x++)sad+=Math.abs(g[y*W+x]-p[Math.round(cy+(y-cy)/s+dy)*W+Math.round(cx+(x-cx)/s+dx)]);
          if(s===1&&!dx&&!dy)s0=sad;if(sad<bs){bs=sad;b=s}}
        lb=bs<s0*.96?Math.log(b):0;this.x=this.xk+lb;
        if(Math.abs(lb)>=.04){this.prev=g;this.xk=this.x}
        else if(!this.ktT||now-this.ktT>1500){this.ktT=now;if(Math.abs(lb)<.02){this.prev=g;this.xk=this.x}}}
      this.xs+=.7*(this.x-this.xs);const w=this.win;w.push([now,this.xs]);while(w[0][0]<now-15000)w.shift();
      if(this.calBuf)this.calBuf.push(this.xs);
      let lo=1e9,hi=-1e9;for(const q of w){if(q[1]<lo)lo=q[1];if(q[1]>hi)hi=q[1]}
      const sens=Cfg.get("sens2"),ms=this.cal?this.cal*(.6-.02*sens):.6-.025*sens,span=hi-lo,ok=span>=ms;
      if(Math.abs(this.xs-this.actRef)>ms*.3){this.actRef=this.xs;if(App.state==="run"&&!App.paused)App.lastAct=now}
      this.pd+=.8*((this.xs-lo)/Math.max(span,ms)-this.pd);const pv=Math.max(0,Math.min(1,this.pd));
      const dn=Cfg.get("depth")/100,up=Math.min(.45,1-dn),gap=this.du.length>=3?Math.max(300,Math.min(650,.45*med(this.du))):420;
      if(this.st==="up"){this.rmin=Math.min(this.rmin,this.xs);this.peak=Math.max(this.peak,pv);
        if(ok&&pv>=dn){this.st="down";this.tDown=now;this.rmax=this.xs;this.peak=0}
        else if(pv<=up){if(this.peak>=Math.max(dn*.5,up+.07)&&this.sw.length>=2&&now-this.lastHalf>1200){this.lastHalf=now;this.emit("half")}this.peak=0}}
      else{this.rmax=Math.max(this.rmax,this.xs);
        if(pv<=up){this.st="up";const sw=this.rmax-this.rmin;
          if(now-this.tDown>=60&&now-this.last>=gap&&sw>=ms*.8){
            if(this.sw.length>=3&&sw<med(this.sw)*.5){if(now-this.lastHalf>1200){this.lastHalf=now;this.emit("half")}}
            else{if(this.last)this.du.push(now-this.last);if(this.du.length>8)this.du.shift();this.last=now;this.sw.push(sw);if(this.sw.length>8)this.sw.shift();this.emit("rep")}}
          this.rmin=this.xs;this.peak=0}}
      if(this.rec&&this.rec.length<9000)this.rec.push([now-this.rec0,Math.round(this.xs*1000)/1000,Math.round(pv*100)/100,this.st==="down"?1:0,fw?1:0,this.dark?1:0]);
      $("#fill").style.width=pv*100+"%";$("#bar").classList.toggle("dn",this.st==="down");$("#mkD").style.left=dn*100+"%";$("#mkU").style.left=up*100+"%";
      $("#near").textContent=this.dark?L("Zu dunkel","Too dark"):(fw?"☺ ":"")+L("Nähe ","Near ")+Math.round(pv*100)+" % · "+(this.st==="down"?L("unten","down"):L("oben","up"));
    }
    if(!this.prev){this.prev=g;this.xk=this.x}
  }
});

/* ---------- Modul: Nasen-/Touch-Zähler ---------- */
/* Näherungssensor (nur Android-App, eigenes Plugin) */
const Prox={avail:IS_NATIVE&&N&&N.Proximity?null:false,on:false,near:false,info:null,h:null,
  async init(){if(this.avail===false)return;try{this.info=await N.Proximity.info();this.avail=!!this.info.available}catch(e){this.avail=false}applyProx()},
  label(){return !IS_NATIVE?L("Nur in der Android-App verfügbar","Only available in the Android app"):this.avail===null?L("Prüfe Sensor …","Checking sensor …"):!this.avail?L("Dieses Handy hat keinen nutzbaren Sensor","This phone has no usable sensor"):L("Zählt, sobald der Kopf nah ans Display kommt","Counts when your head gets close to the screen")+(this.info&&this.info.name?" · "+this.info.name:"")},
  async start(){if(this.on||!this.avail)return;this.on=true;proxInd();try{this.h=await N.Proximity.addListener("change",e=>{const n=!!e.near;if(n!==this.near){this.near=n;Bus.emit("prox",n)}});await N.Proximity.start()}catch(e){this.on=false}proxInd()},
  async stop(){if(!this.on)return;this.on=false;this.near=false;proxInd();try{await N.Proximity.stop();this.h&&this.h.remove();this.h=null}catch(e){}}};
function applyProx(){if(App.mode==="touch"&&Cfg.get("prox")&&Prox.avail)Prox.start();else Prox.stop();if(App.state==="idle")idleInfo()}
function proxInd(){const e=$("#proxInd");e.hidden=!Prox.on;e.textContent=Prox.near?L("● Sensor: nah","● Sensor: near"):L("○ Sensor: fern","○ Sensor: far");e.classList.toggle("near",Prox.near)}
/* ---------- Modul: Touch + Näherungssensor ----------
   Zählt eine Wiederholung pro Annäherung: Berührung ODER Sensor "nah". Kommt beides zusammen, zählt es einmal. */
Modules.register({id:"touch",kind:"counter",name:L("Touch + Näherungssensor","Touch + proximity"),desc:L("Nasenberührung oder Annäherung, ohne Doppelzählung","Nose touch or proximity, no double counting"),last:0,src:"",phase:false,
  init(){$("#pad").addEventListener("pointerdown",()=>{if(!App.running||App.mode!=="touch")return;const n=Date.now();
      if(Prox.on&&Prox.near&&this.phase)return;if(n-this.last<250)return;this.hit("touch",n)});
    Bus.on("prox",near=>{proxInd();if(!near){this.phase=false;return}if(!App.running||App.mode!=="touch")return;const n=Date.now();
      if(this.src==="touch"&&n-this.last<500){this.phase=true;return}if(n-this.last<300)return;this.hit("prox",n)});
    setTimeout(()=>Prox.init(),0)},
  hit(src,n){this.last=n;this.src=src;this.phase=true;Bus.emit("rep")},
  async start(){this.last=0;this.src="";this.phase=Prox.near;return true},stop(){}});

/* ---------- Modul: Pulssensor (Bluetooth LE, Standardprofil 0x180D) ---------- */
const HRDB=[
 {b:L("Automatisch erkennen","Auto-detect"),t:["Alle bekannten Sensoren","All known sensors"],ns:null,how:["Sucht alle Geräte mit Standard-Pulsprofil und bekannte Marken. Wähle dein Modell für gezielte Hilfe.","Finds all devices with the standard heart rate profile and known brands. Pick your model for specific help."]},
 {b:"Huawei Watch / Watch GT / Watch Fit / Band",t:["Sportuhr","Sports watch"],ns:["HUAWEI","Huawei","HW","WATCH GT","Watch GT","WATCH FIT","Watch Fit","WATCH 4","WATCH 5","WATCH D","HONOR","Honor","Band"],how:["1) Herzfrequenz-Übertragung einschalten: je nach Modell auf der Uhr unter Einstellungen › Workout-Einstellungen oder in der Huawei-Health-App unter Geräte › deine Uhr › Workout-Einstellungen („Herzfrequenzdaten übertragen“). 2) Auf der Uhr ein Workout starten, z. B. Krafttraining, viele Modelle senden nur dann. 3) „♥ Verbinden“ tippen und die Uhr wählen. Verfügbarkeit hängt von Modell und Firmware ab.","1) Turn on heart rate broadcasting: depending on the model on the watch under Settings › Workout settings or in the Huawei Health app under Devices › your watch › Workout settings (“Broadcast heart rate”). 2) Start a workout on the watch, e.g. strength training, many models only send then. 3) Tap “♥ Connect” and choose the watch. Availability depends on model and firmware."]},
 {b:"Polar H10, H9, OH1, Verity Sense",t:["Brustgurt / Armband","Chest strap / armband"],ns:["Polar","H10","H9"],how:["Standard-Bluetooth, funktioniert direkt. Gurt befeuchten, Polar-Apps schließen.","Standard Bluetooth, works directly. Moisten the strap, close Polar apps."]},
 {b:"Polar Vantage, Grit X, Ignite, Pacer",t:["Uhr","Watch"],ns:["Polar"],how:["„Herzfrequenz teilen“ in den Uhr-Einstellungen aktivieren.","Enable “Share heart rate” in the watch settings."]},
 {b:"Garmin HRM-Dual, HRM-Pro, HRM-Run",t:["Brustgurt","Chest strap"],ns:["HRM","Garmin"],how:["Bluetooth-Modus, Garmin-Apps ggf. schließen.","Bluetooth mode, close Garmin apps if needed."]},
 {b:"Garmin Forerunner, Fenix, Venu, Instinct",t:["Uhr","Watch"],ns:["Forerunner","fenix","Fenix","Venu","Instinct","vivo"],how:["„Herzfrequenz übertragen“ in den Sensor-Einstellungen aktivieren.","Enable “Broadcast heart rate” in the sensor settings."]},
 {b:"Wahoo TICKR, TICKR X, TICKR Fit",t:["Brustgurt / Armband","Chest strap / armband"],ns:["TICKR","Wahoo"],how:["Standard-Bluetooth, funktioniert direkt.","Standard Bluetooth, works directly."]},
 {b:"COOSPO H6, H808S, H9Z, HW9",t:["Brustgurt / Armband","Chest strap / armband"],ns:["COOSPO","CooSpo","H6","H808"],how:["Standard-Bluetooth, funktioniert direkt.","Standard Bluetooth, works directly."]},
 {b:"Magene H64, H303",t:["Brustgurt","Chest strap"],ns:["Magene","H64","H303"],how:["Standard-Bluetooth, funktioniert direkt.","Standard Bluetooth, works directly."]},
 {b:"Moofit",t:["Brustgurt / Armband","Chest strap / armband"],ns:["Moofit","MOOFIT"],how:["Standard-Bluetooth, funktioniert direkt.","Standard Bluetooth, works directly."]},
 {b:"Suunto Smart Sensor / Belt",t:["Brustgurt","Chest strap"],ns:["Suunto"],how:["Standard-Bluetooth. Suunto-Uhren: Übertragung je Modell prüfen.","Standard Bluetooth. Suunto watches: check broadcasting per model."]},
 {b:"Scosche Rhythm+, Rhythm24",t:["Armband","Armband"],ns:["Rhythm","Scosche"],how:["Standard-Bluetooth, funktioniert direkt.","Standard Bluetooth, works directly."]},
 {b:"Decathlon / Geonaute Dual HR",t:["Brustgurt","Chest strap"],ns:["Geonaute","Decathlon","Dual HR"],how:["Standard-Bluetooth, funktioniert direkt.","Standard Bluetooth, works directly."]},
 {b:"Amazfit / Zepp",t:["Uhr","Watch"],ns:["Amazfit","Zepp"],how:["Je nach Modell Herzfrequenz senden in der Zepp-App oder auf der Uhr aktivieren.","Depending on model, enable heart rate sharing in the Zepp app or on the watch."]},
 {b:"Xiaomi / Redmi Smart Band",t:["Armband","Band"],ns:["Xiaomi","Redmi","Smart Band"],how:["Bei einigen Modellen in der Xiaomi-App aktivierbar.","Can be enabled in the Xiaomi app on some models."]},
 {b:"WHOOP 4.0",t:["Armband","Band"],ns:["WHOOP","Whoop"],how:["In der WHOOP-App „HR Broadcast“ aktivieren.","Enable “HR Broadcast” in the WHOOP app."]},
 {b:"COROS",t:["Uhr","Watch"],ns:["COROS","Coros"],how:["HR-Übertragung in den Uhr-Einstellungen, modellabhängig.","HR broadcast in the watch settings, model dependent."]},
 {b:"Samsung Galaxy Watch",t:["Uhr","Watch"],ns:["Galaxy","Samsung"],how:["Sendet nicht von sich aus, nur mit Zusatz-Apps.","Does not broadcast by itself, only with add-on apps."]},
 {b:"Apple Watch",t:["Uhr","Watch"],ns:[],how:["Sendet nicht von sich aus, nur mit Drittanbieter-Apps.","Does not broadcast by itself, only with third-party apps."]},
 {b:"Fitbit",t:["Uhr / Armband","Watch / band"],ns:[],how:["In der Regel nicht unterstützt.","Usually not supported."]},
 {b:L("Anderes Gerät","Other device"),t:["Allgemein","General"],ns:[],how:["Alles mit Standard-Herzfrequenzprofil (Service 0x180D) funktioniert. Sonst „Alle Bluetooth-Geräte anzeigen“ aktivieren.","Anything with the standard heart rate profile (service 0x180D) works. Otherwise enable “Show all Bluetooth devices”."]}];
const HR={id:"hr",kind:"sensor",name:L("Pulssensor (Bluetooth)","Heart rate (Bluetooth)"),desc:L("Geräteauswahl, Huawei, Wiederverbinden, Akkustand, Zonen","Device picker, Huawei, reconnect, battery, zones"),dev:null,manual:false,
  init(){const o=HRDB.map((d,i)=>`<option value="${i}">${d.b}</option>`).join("");$("#devSel").innerHTML=$("#devSel2").innerHTML=o;
    const set=i=>{i=Math.max(0,Math.min(HRDB.length-1,+i||0));Store.set("dev",i);$("#devSel").value=$("#devSel2").value=i;$("#devHow").innerHTML="<b>"+L(...HRDB[i].t)+"</b> · "+L(...HRDB[i].how)};
    $("#devSel").onchange=e=>{set(e.target.value);if(+e.target.value>0)toast(L(...HRDB[+e.target.value].how))};$("#devSel2").onchange=e=>set(e.target.value);set(Store.get("dev",0));
    $("#btNote").textContent=IS_NATIVE?L("Verbinden im Training über „♥ Verbinden“.","Connect in the workout screen via “♥ Connect”."):L("Verbinden im Training über „♥ Verbinden“. Im Browser nur Chrome oder Edge auf Android bzw. Desktop, Safari auf dem iPhone unterstützt kein Web Bluetooth.","Connect in the workout screen via “♥ Connect”. In the browser only Chrome or Edge on Android or desktop, Safari on iPhone does not support Web Bluetooth.");
    this.reset();$("#hrBtn").onclick=()=>this.dev?this.disconnect():this.connect()},
  onData(v){Bus.emit("hr",v.getUint8(0)&1?v.getUint16(1,true):v.getUint8(1))},
  async link(){const bat=await Platform.ble.connect(this.dev,v=>this.onData(v),()=>this.lost());$("#hrBtn").textContent="✓ "+(this.dev.name||"Sensor")+(bat!=null?" "+bat+" %":"")},
  async lost(){const d=this.dev;if(!d||this.manual){this.reset();return}$("#hrBtn").textContent=L("Getrennt, verbinde neu …","Disconnected, reconnecting …");
    for(let i=1;i<=5;i++){await sleep(2000*i);if(this.dev!==d||this.manual)return;try{await this.link();return}catch(e){}}this.dev=null;this.reset()},
  disconnect(){this.manual=true;const d=this.dev;this.dev=null;Platform.ble.disconnect(d);this.reset()},
  reset(){$("#hrBtn").textContent=L("♥ Verbinden","♥ Connect");$("#hrPill").textContent="♥ –";$("#hr").textContent="–"},
  async connect(){
    if(!Platform.ble.supported()){toast(L("Web Bluetooth wird hier nicht unterstützt. Nutze Chrome oder Edge auf Android bzw. Desktop oder die Android-App.","Web Bluetooth is not supported here. Use Chrome or Edge on Android/desktop or the Android app."));return}
    const i=+Store.get("dev",0),sel=HRDB[i]||HRDB[0],mode=Cfg.get("allbt")?"all":i===0?"auto":"brand",ns=sel.ns===null?[...new Set(HRDB.flatMap(d=>d.ns||[]))]:sel.ns;
    let d;try{d=await Platform.ble.request(mode,ns)}catch(e){if(!/notfound|cancel/i.test((e.name||"")+(e.message||"")))toast(L("Bluetooth-Auswahl nicht möglich: ","Bluetooth picker failed: ")+(e.message||e));return}
    this.dev=d;this.manual=false;$("#hrBtn").textContent=L("Verbinde …","Connecting …");
    try{await this.link()}catch(e){this.dev=null;this.reset();
      const hw=/huawei|honor|watch|hw|band/i.test(d.name||"")||i===1;
      toast(hw?L("Die Uhr sendet keinen Puls. Herzfrequenz-Übertragung in den Workout-Einstellungen aktivieren und ein Workout auf der Uhr starten, dann erneut verbinden.","The watch sends no heart rate. Enable heart rate broadcasting in the workout settings and start a workout on the watch, then reconnect."):L("Dieses Gerät sendet keinen Standard-Puls. Aktiviere die Herzfrequenz-Übertragung (siehe Optionen).","This device sends no standard heart rate. Enable heart rate broadcasting (see Settings)."))}
  }};
Modules.register(HR);

/* ---------- Trainingsplan ---------- */
const EX={std:["Standard-Liegestütze","Standard push-ups","std"],stdInc:["Standard-Liegestütze, Hände erhöht","Incline push-ups (hands elevated)","std"],
 close:["Enge Liegestütze","Close-grip push-ups","close"],closeK:["Enge Liegestütze (Knie erlaubt)","Close-grip push-ups (knees allowed)","close"],closeInc:["Enge Liegestütze, Hände erhöht","Close-grip incline push-ups","close"],diamond:["Enge Liegestütze (Diamant)","Diamond push-ups","close"],
 neg:["Langsames Absenken","Slow negatives","neg"],plank:["Unterarmstütz","Forearm plank","plank"],ladder:["Leiter Standard-Liegestütze","Standard push-up ladder","std"],
 wide:["Weite Liegestütze","Wide push-ups","wide"],pike:["Pike-Liegestütze","Pike push-ups","pike"],emom:["EMOM Standard-Liegestütze","EMOM standard push-ups","std"],
 decl:["Füße erhöht (Decline), optional Weste","Decline push-ups, optional vest","decl"],expl:["Explosive Liegestütze","Explosive push-ups","expl"],
 dens:["Dichte-Sätze Standard-Liegestütze","Density sets, standard push-ups","std"],densC:["Dichte-Sätze eng","Density sets, close-grip","close"],
 archer:["Archer-Liegestütze","Archer push-ups","archer"],tempo:["Standard-Liegestütze, Tempo 3-0-1","Standard push-ups, tempo 3-0-1","std"],cluster:["Cluster Standard-Liegestütze","Cluster standard push-ups","std"],
 plyo:["Klatsch- oder Plyo-Liegestütze","Clap or plyo push-ups","expl"],planche:["Pseudo-Planche-Liegestütze","Pseudo planche push-ups","planche"],scap:["Schulterblatt-Liegestütze","Scapular push-ups","scap"]};
const CAT={std:["Standard","Standard"],close:["Eng","Close-grip"],wide:["Weit","Wide"],knee:["Knie","Knee"],pike:["Pike","Pike"],decl:["Decline","Decline"],expl:["Explosiv","Explosive"],archer:["Archer","Archer"],planche:["Planche","Planche"],scap:["Schulterblatt","Scapular"],neg:["Absenken","Negatives"]};
const exName=k=>EX[k][LANG==="en"?1:0];
const R=(M,p)=>Math.max(1,Math.round(M*p));
const E=(key,s,r,p,i,o)=>Object.assign({key,s,r,p,i},o);
const fmtRest=p=>p==="emom"?L("Rest der Minute","rest of the minute"):p==null?L("nach Bedarf","as needed"):p>=120?(p%60?n1(p/60):p/60)+" min":p+" s";
const PLAN={
 beg:{name:L("Anfänger","Beginner"),freq:L("3 Einheiten pro Woche (Mo/Mi/Fr)","3 sessions per week (Mon/Wed/Fri)"),def:6,days:[
  {n:L("Einheit A · Technik und Volumen","Session A · Technique and volume"),f:L("Standard und eng, saubere Ausführung","Standard and close-grip, clean form"),ex:(M,w)=>[E(M<5?"stdInc":"std",[4,4,5,3][w],R(M,[.5,.55,.6,.4][w]),90,"RIR 2–3"),E(M<5?"closeInc":"closeK",[2,3,3,2][w],R(M,[.35,.4,.45,.3][w]),90,"RIR 2–3",{note:L("Hände unter den Schultern, Ellenbogen eng am Körper","Hands under the shoulders, elbows close to the body")})]},
  {n:L("Einheit B · Kontrolle","Session B · Control"),f:L("Exzentrische Kraft und Rumpf","Eccentric strength and core"),ex:(M,w)=>[E("neg",[3,4,4,2][w],"3–5",90,"RIR 2",{g:5,note:L("3 s kontrolliert absenken, Knie dürfen helfen","Lower for 3 s, knees may assist")}),E("plank",[3,3,3,2][w],null,45,L("Körper gerade","Body straight"),{hold:[20,25,30,20][w]})]},
  {n:L("Einheit C · Leiter","Session C · Ladder"),f:L("Viele kurze, frische Sätze","Many short, fresh sets"),ex:(M,w)=>{const n=Math.max(2,R(M,.3));return[E("ladder",[2,2,3,1][w],L("1 bis "+n+" und zurück","1 to "+n+" and back"),60,"RIR 3",{g:n*n,note:L("Je Runde 1, 2 … "+n+" … 2, 1 Wdh. mit kurzen Atempausen","Each round 1, 2 … "+n+" … 2, 1 reps with short breaths")}),E("closeK",2,R(M,.3),60,"RIR 3")]}}]},
 trn:{name:L("Trainiert","Trained"),freq:L("3 Einheiten pro Woche (Mo/Mi/Fr)","3 sessions per week (Mon/Wed/Fri)"),def:15,days:[
  {n:L("Einheit A · Kraftausdauer","Session A · Strength endurance"),f:L("Standard und eng als Hauptvolumen","Standard and close-grip as main volume"),ex:(M,w)=>[E("std",[4,4,5,3][w],R(M,[.6,.65,.65,.5][w]),75,"RIR 2"),E("close",[3,3,4,2][w],R(M,[.45,.5,.5,.35][w]),75,"RIR 2")]},
  {n:L("Einheit B · Variationen","Session B · Variations"),f:L("Andere Winkel und Schulterfokus","Other angles and shoulder focus"),ex:(M,w)=>{const q=[.4,.45,.5,.35][w],s=[2,3,3,2][w];return[E("wide",s,R(M,q),60,"RIR 2"),E("close",s,R(M,q),60,"RIR 2"),E("pike",s,R(M,q*.6),60,"RIR 2")]}},
  {n:L("Einheit C · EMOM","Session C · EMOM"),f:L("Jede Minute ein Satz Standard-Liegestütze","One set of standard push-ups every minute"),ex:(M,w)=>{const m=[8,10,12,6][w],g=R(M,.4);return[E("emom",0,0,"emom","RIR 3",{emom:m,g,l:m+L(" Min. · je "," min · ")+g+L(" Wdh. pro Minute"," reps per minute")})]}}]},
 spo:{name:L("Sportler","Athlete"),freq:L("4 Einheiten pro Woche (Mo/Di/Do/Sa)","4 sessions per week (Mon/Tue/Thu/Sat)"),def:32,days:[
  {n:L("Einheit A · Kraft","Session A · Strength"),f:L("Höhere Last durch erhöhte Füße","More load with elevated feet"),ex:(M,w)=>[E("decl",[4,5,5,3][w],R(M,[.3,.3,.35,.25][w]),120,"RIR 1–2")]},
  {n:L("Einheit B · Volumen","Session B · Volume"),f:L("Standard und eng mit hohem Volumen","Standard and close-grip, high volume"),ex:(M,w)=>[E("std",[4,5,5,3][w],R(M,[.65,.65,.7,.5][w]),75,"RIR 1–2"),E("close",[3,4,4,2][w],R(M,[.5,.5,.55,.4][w]),75,"RIR 1–2")]},
  {n:L("Einheit C · Power","Session C · Power"),f:L("Schnellkraft, Qualität vor Ermüdung","Explosiveness, quality over fatigue"),ex:(M,w)=>[E("expl",[5,6,6,3][w],"3–5",120,L("maximal schnell, nicht bis zum Versagen","maximally fast, not to failure"),{g:5})]},
  {n:L("Einheit D · Dichte","Session D · Density"),f:L("Kurze Pausen, viele saubere Wiederholungen","Short rests, many clean reps"),ex:(M,w)=>[E("dens",[5,6,7,4][w],R(M,.5),45,"RIR 2"),E("densC",[2,3,3,2][w],R(M,.35),45,"RIR 2")]}]},
 pro:{name:L("Profi","Pro"),freq:L("5 Einheiten pro Woche (Mo/Di/Mi/Fr/Sa)","5 sessions per week (Mon/Tue/Wed/Fri/Sat)"),def:50,days:[
  {n:L("Einheit A · Maximalkraft","Session A · Max strength"),f:L("Schwere einarmig-nahe Varianten","Heavy near one-arm variations"),ex:(M,w)=>[E("archer",[5,5,6,3][w],L("3–5 je Seite","3–5 per side"),150,"RIR 1",{g:10,note:L("Alternativ Weste mit 5–15 % Körpergewicht","Alternatively a vest with 5–15 % body weight")})]},
  {n:L("Einheit B · Volumen","Session B · Volume"),f:L("Standard und eng mit kontrolliertem Tempo","Standard and close-grip with controlled tempo"),ex:(M,w)=>[E("tempo",[5,6,6,3][w],R(M,[.55,.6,.6,.45][w]),60,"RIR 1"),E("diamond",[3,4,4,2][w],R(M,[.45,.5,.5,.35][w]),60,"RIR 1")]},
  {n:L("Einheit C · Cluster","Session C · Cluster"),f:L("Viele Wiederholungen bei hoher Qualität","Many reps with high quality"),ex:(M,w)=>{const c=R(M,.25);return[E("cluster",[4,4,5,3][w],"3 × "+c,150,"RIR 1–2",{g:3*c,note:L("Je Satz 3 Mini-Sätze à "+c+", dazwischen 15–20 s Pause","Per set 3 mini sets of "+c+", 15–20 s rest between")})]}},
  {n:L("Einheit D · Power","Session D · Power"),f:L("Schnellkraft","Explosiveness"),ex:(M,w)=>[E("plyo",[6,6,8,4][w],"4–6",120,L("explosiv, nicht bis zum Versagen","explosive, not to failure"),{g:6})]},
  {n:L("Einheit E · Skill und Schulter","Session E · Skill and shoulders"),f:L("Schulterstabilität und Körperspannung","Shoulder stability and body tension"),ex:(M,w)=>[E("planche",[4,4,5,3][w],R(M,[.2,.25,.25,.2][w]),90,"RIR 2"),E("scap",3,10,45,"RIR 3")]}]}};
const DAYS={beg:[1,3,5],trn:[1,3,5],spo:[1,2,4,6],pro:[1,2,3,5,6]},WD=LANG==="en"?["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]:["So","Mo","Di","Mi","Do","Fr","Sa"];
const exVol=e=>e.l||(e.hold?e.s+" × "+e.hold+" s":e.s+" × "+e.r);
function exSum(e){return exName(e.key)+" · "+exVol(e)}
function norm(e){if(e.emom)return{sets:e.emom,target:e.g,hold:null,rest:"emom"};if(e.hold)return{sets:e.s,target:null,hold:e.hold,rest:e.p};return{sets:e.s,target:e.g!==undefined?e.g:typeof e.r==="number"?e.r:null,hold:null,rest:e.p}}
const Plan={id:"plan",kind:"feature",name:L("Trainingsplan","Training plan"),desc:L("4-Wochen-Periodisierung, Satzführung, adaptiv, Erinnerung","4-week periodisation, set guidance, adaptive, reminder"),
  get M(){return Store.get("plan_max",null)},
  auto(M){return M===null||M<10?"beg":M<25?"trn":M<45?"spo":"pro"},
  level(){const s=Store.get("plan_lvl","auto");return s==="auto"?this.auto(this.M):s},
  adj(){return Cfg.get("adapt")?Store.get("plan_adj",1):1},
  base(k){const M=this.M;return Math.max(1,Math.round((M===null?PLAN[k].def:Math.max(M,1))*this.adj()))},
  addMax(v){const h=Store.get("plan_maxh",[]);h.push({d:Date.now(),v});Store.set("plan_maxh",h.slice(-10));Store.set("plan_adj",1);Store.set("plan_res",{})},
  next(){const k=this.level(),P=PLAN[k],d=Store.get("plan_done",{});for(let w=0;w<4;w++)for(let i=0;i<P.days.length;i++)if(!d[k+"-"+w+"-"+i])return{k,w,i,P,day:P.days[i],key:k+"-"+w+"-"+i};return null},
  due(k){const now=new Date(),o0=Store.get("plan_last",null)===iso(now)?1:0;
    for(let o=o0;o<9;o++){const d=new Date(now);d.setDate(now.getDate()+o);if(DAYS[k].includes(d.getDay()))return{o,d,label:o===0?L("Heute","Today"):o===1?L("Morgen","Tomorrow"):WD[d.getDay()]+", "+d.toLocaleDateString(LOC,{day:"numeric",month:"numeric"})}}return{o:0,d:now,label:L("Heute","Today")}},
  queue(nu){const q=[];nu.day.ex(this.base(nu.k),nu.w).forEach(e=>{const n=norm(e),info=exVol(e);for(let s=1;s<=n.sets;s++)q.push({name:exName(e.key),c:EX[e.key][2],no:s,of:n.sets,target:n.target,hold:n.hold,rest:n.rest,info})});return q},
  markDone(nu,res){const d=Store.get("plan_done",{});d[nu.key]=true;Store.set("plan_done",d);Store.set("plan_last",iso(new Date()));let msg=null;
    if(Cfg.get("adapt")&&res&&res.length){const hit=res.filter(Boolean).length/res.length,rs=Store.get("plan_res",{});rs[nu.key]=hit;Store.set("plan_res",rs);
      let a=Store.get("plan_adj",1);if(hit===1){a=Math.min(1.3,a+.03);msg=L("Alle Ziele erreicht, der Plan wird leicht gesteigert.","All targets hit, the plan gets slightly harder.")}else if(hit<.7){a=Math.max(.7,a-.05);msg=L("Einige Ziele verpasst, der Plan wird etwas leichter.","Some targets missed, the plan gets a little easier.")}Store.set("plan_adj",Math.round(a*100)/100);
      const keys=nu.P.days.map((_,i)=>nu.k+"-"+nu.w+"-"+i);
      if(keys.every(x=>d[x])&&keys.some(x=>rs[x]!==undefined&&rs[x]<.7)){keys.forEach(x=>{delete d[x];delete rs[x]});Store.set("plan_done",d);Store.set("plan_res",rs);msg=L("Ziele verpasst, Woche "+(nu.w+1)+" wird wiederholt.","Targets missed, week "+(nu.w+1)+" will be repeated.")}}
    const n=this.next();if(n){this.wk=n.w;Store.set("plan_wk",n.w)}this.render();return msg},
  init(){
    const n=this.next();this.wk=n?n.w:Store.get("plan_wk",0);$("#lvl").value=Store.get("plan_lvl","auto");$("#maxIn").placeholder=L("Max. Wiederholungen","Max reps");
    $("#sciList").innerHTML=[[L("Niveau (Maximum)","Level (maximum)"),L("Anfänger bis 9, Trainiert 10 bis 24, Sportler 25 bis 44, Profi ab 45 Wiederholungen. Grobe Richtwerte.","Beginner up to 9, trained 10 to 24, athlete 25 to 44, pro 45+ reps. Rough guide values.")],
      [L("Standard und eng","Standard and close-grip"),L("Jedes Niveau kombiniert Standard-Liegestütze (Brust, Schulter) mit engen Liegestützen (mehr Trizeps).","Every level combines standard push-ups (chest, shoulders) with close-grip push-ups (more triceps).")],
      [L("Progressive Überlastung","Progressive overload"),L("Volumen und Intensität steigen über die Wochen (ACSM-Positionspapier zu Progressionsmodellen).","Volume and intensity increase over the weeks (ACSM position stand on progression models).")],
      [L("Autoregulation","Autoregulation"),L("Erreichte Ziele steigern die Vorgaben leicht, verpasste senken sie. Bei vielen verpassten Zielen wird die Woche wiederholt.","Hit targets raise the plan slightly, missed ones lower it. With many misses the week is repeated.")],
      [L("Periodisierung","Periodisation"),L("3 Wochen Aufbau, 1 Woche Entlastung. Danach neuer Max-Test.","3 build weeks, 1 deload week. Then a new max test.")],
      ["RIR",L("RIR 2 heißt, 2 saubere Wiederholungen wären noch möglich (Zourdos et al., 2016).","RIR 2 means 2 more clean reps would have been possible (Zourdos et al., 2016).")],
      [L("Erholung","Recovery"),L("Mindestens 48 h zwischen fordernden Einheiten derselben Muskulatur.","At least 48 h between demanding sessions for the same muscles.")],
      [L("Ausgleich","Balance"),L("Zugübungen mindestens 1:1 zum Drücken schützen die Schultern.","Pulling exercises at least 1:1 to pushing protect the shoulders.")],
      [L("Hinweis","Note"),L("Allgemeine Orientierung, keine individuelle Trainingsberatung. Der Haftungsausschluss gilt uneingeschränkt.","General guidance, not individual coaching. The disclaimer applies in full.")]].map(x=>`<li><b>${x[0]}:</b> ${x[1]}</li>`).join("");
    $("#lvl").onchange=e=>{Store.set("plan_lvl",e.target.value);const n=this.next();if(n)this.wk=n.w;this.render();idleInfo()};
    $("#maxSave").onclick=()=>{const v=parseInt($("#maxIn").value,10);if(!(v>=0&&v<=300)){toast(L("Bitte eine Zahl von 0 bis 300 eingeben.","Please enter a number from 0 to 300."));return}Store.set("plan_max",v);this.addMax(v);this.render();idleInfo();Bus.emit("histchg");toast(L("Maximum gespeichert.","Maximum saved."))};
    $("#maxTest").onclick=()=>{if(App.state!=="idle"){toast(L("Beende erst das laufende Training.","Finish the current workout first."));return}setType("free");App.test=true;App.lastSess=null;$("nav button[data-t=train]").click();toast(L("Max-Test: so viele saubere Wiederholungen wie möglich, Stopp bei Technikverlust.","Max test: as many clean reps as possible, stop when form breaks."))};
    Bus.on("maxtest",v=>{Store.set("plan_max",v);this.addMax(v);Bus.emit("histchg");Store.set("plan_done",{});const n=this.next();this.wk=n?n.w:0;this.render();$("nav button[data-t=plan]").click();toast(L("Neues Maximum: ","New maximum: ")+v+L(". Neuer Zyklus startet.",". New cycle starts."))});
    $("#wkSeg").onclick=e=>{const v=e.target.dataset.w;if(v!==undefined){this.wk=+v;Store.set("plan_wk",this.wk);this.render()}};
    $("#t-plan").addEventListener("click",e=>{const a=e.target.closest("[data-act]");if(!a)return;
      if(a.dataset.act==="go"){if(App.state!=="idle"){toast(L("Training läuft bereits.","A workout is already running."));return}setType("plan");App.lastSess=null;$("nav button[data-t=train]").click()}
      if(a.dataset.act==="rem"){const on=!Cfg.get("remind");Cfg.set("remind",on);askNotif(on)}});
    $("#planOut").onchange=e=>{const k=e.target.dataset.k;if(k){const d=Store.get("plan_done",{});d[k]=e.target.checked;Store.set("plan_done",d);this.render();idleInfo()}};
    this.render();
  },
  render(){
    const M=this.M,al=this.auto(M),k=this.level(),P=PLAN[k],base=this.base(k),w=this.wk,done=Store.get("plan_done",{}),nu=this.next(),aj=this.adj();
    $("#planMax").textContent="Max "+(M===null?"–":M);if(M!==null)$("#maxIn").value=M;
    $("#lvlHint").textContent=(M===null?L("Ohne Max-Test: Richtwerte für ","Without max test: guide values for ")+P.name:L("Dein Maximum entspricht: ","Your maximum matches: ")+PLAN[al].name)+(aj!==1?L(" · Anpassung "," · Adjustment ")+(aj>1?"+":"")+Math.round((aj-1)*100)+" %":"");
    $("#planFreq").textContent=P.freq+" · "+[L("Woche 1: Einstieg","Week 1: Start"),L("Woche 2: Steigerung","Week 2: Build"),L("Woche 3: Höhepunkt","Week 3: Peak"),L("Woche 4: Entlastung","Week 4: Deload")][w];
    $("#wkSeg").innerHTML=[0,1,2,3].map(i=>`<button data-w="${i}" class="${i===w?"on":""}">${L("W","W")}${i+1}</button>`).join("");
    const rem=Cfg.get("remind")?"🔔 "+Cfg.get("remindH")+":00":"🔕 "+L("Erinnerung aus","Reminder off");
    $("#planNext").innerHTML=nu?`<div class="card nextc"><small>${L("Als Nächstes · ","Up next · ")+this.due(k).label}</small><b>${nu.day.n}</b><div class="fx">${L("Woche ","Week ")+(nu.w+1)} · ${nu.day.f}</div><div class="row" style="margin-top:10px"><button class="btn sm" data-act="go">${L("Jetzt trainieren","Train now")}</button><button class="chip" data-act="rem">${rem}</button></div></div>`
      :`<div class="card nextc"><small>${L("Zyklus geschafft","Cycle complete")}</small><b>${L("Neuer Max-Test empfohlen","New max test recommended")}</b><div class="fx">${L("Danach startet automatisch ein neuer 4-Wochen-Zyklus.","A new 4-week cycle then starts automatically.")}</div></div>`;
    $("#planOut").innerHTML=P.days.map((d,i)=>{const key=k+"-"+w+"-"+i,isN=nu&&nu.key===key,dn=!!done[key];
      return`<div class="card unit${isN?" next":""}${dn?" done":""}"><div class="uh"><span class="un">${dn?"✓ ":""}${d.n}</span><label><input type="checkbox" data-k="${key}" ${dn?"checked":""}> ${L("erledigt","done")}</label></div><div class="uf">${d.f}</div>`+
      d.ex(base,w).map(e=>`<div class="ex"><div class="exn">${exName(e.key)}</div><div class="exm"><span class="v">${exVol(e)}</span><span class="p">${L("Pause ","Rest ")+fmtRest(e.p)}</span><span class="i">${e.i}</span></div>${e.note?`<div class="nt">${e.note}</div>`:""}</div>`).join("")+"</div>"}).join("");
    Reminder.sync();
  }};

/* ---------- Erinnerung ---------- */
const Reminder={t:0,sync(){if(!IS_NATIVE)return;clearTimeout(this.t);this.t=setTimeout(()=>{
    const nu=Plan.next();if(!Cfg.get("remind")||!nu){Platform.schedule(null);return}
    const h=+Cfg.get("remindH"),now=new Date();let du=Plan.due(nu.k),d=new Date(du.d);d.setHours(h,0,0,0);
    if(d<=now)for(let o=du.o+1;o<9;o++){const x=new Date(now);x.setDate(x.getDate()+o);if(DAYS[nu.k].includes(x.getDay())){d=x;d.setHours(h,0,0,0);break}}
    Platform.schedule(d,L("Training heute fällig","Workout due today"),nu.day.n+" · "+L("Woche ","Week ")+(nu.w+1))},300)}};
function checkReminder(){if(IS_NATIVE||!Cfg.get("remind")||App.state!=="idle"||!Store.get("ack1",false))return;const nu=Plan.next();if(!nu||Plan.due(nu.k).o!==0)return;
  const now=new Date(),t=iso(now);if(now.getHours()<+Cfg.get("remindH")||Store.get("rem_day",null)===t)return;
  Store.set("rem_day",t);const ti=L("Training heute fällig","Workout due today"),bo=nu.day.n+" · "+L("Woche ","Week ")+(nu.w+1);vib([120,80,120]);beep(990,.2);toast(ti+": "+bo);Platform.notifyNow(ti,bo)}
setInterval(checkReminder,30000);

/* ---------- Verlauf ---------- */
const History={id:"history",kind:"feature",name:L("Verlauf","History"),desc:L("Wochenvolumen, Serie, Übungen, Backup","Weekly volume, streak, exercises, backup"),
  init(){
    Bus.on("session",s=>{const l=Store.get("hist",[]);l.unshift(s);Store.set("hist",l.slice(0,500));this.render()});
    Bus.on("histchg",()=>this.render());
    $("#clr").onclick=()=>{const c=$("#clr");if(c.dataset.s){Store.set("hist",[]);this.render();c.textContent=L("Löschen","Delete");delete c.dataset.s}else{c.dataset.s=1;c.textContent=L("Sicher?","Sure?");setTimeout(()=>{if(c.dataset.s){delete c.dataset.s;c.textContent=L("Löschen","Delete")}},4000)}};
    $("#exp").onclick=async()=>{try{const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith("pu_")&&k!=="pu_diag")data[k]=localStorage.getItem(k)}
      await Platform.saveFile("pushup-backup-"+iso(new Date())+".json",new Blob([JSON.stringify({app:"pushup",v:VERSION,date:new Date().toISOString(),data},null,1)],{type:"application/json"}),"application/json",IS_NATIVE)}catch(e){toast(L("Export nicht möglich: ","Export failed: ")+e.message)}};
    $("#imp").onclick=()=>$("#impF").click();
    $("#impF").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;try{const j=JSON.parse(await f.text());if(j.app!=="pushup"||!j.data)throw 0;
      Object.entries(j.data).forEach(([k,v])=>{if(k.startsWith("pu_")&&typeof v==="string")rawSet(k,v)});toast(L("Backup geladen, App startet neu …","Backup loaded, restarting …"));setTimeout(()=>location.reload(),900)}catch(x){toast(L("Keine gültige Pushup-Sicherung.","Not a valid Pushup backup."))}};
    this.render();
  },
  ws(t){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()},
  week(l){l=l||Store.get("hist",[]);const wg=Cfg.get("wgoal"),by={};l.forEach(s=>{const k=this.ws(s.d);by[k]=(by[k]||0)+s.reps});
    const cur=this.ws(Date.now()),wk=[];for(let i=7;i>=0;i--){const d=new Date(cur);d.setDate(d.getDate()-7*i);wk.push({d,v:by[d.getTime()]||0})}
    const okW=v=>wg?v>=wg:v>0,t=new Date(cur);let st=0;if(!okW(by[cur]||0))t.setDate(t.getDate()-7);while(okW(by[t.getTime()]||0)){st++;t.setDate(t.getDate()-7)}
    return{wg,wk,tw:wk[7].v,st}},
  exStats(l){const now=Date.now(),D=864e5,agg={};
    l.forEach(s=>{const sets=s.sets||(!s.unit?[{c:"std",r:s.reps}]:[]),age=(now-s.d)/D;
      sets.forEach(x=>{if(!CAT[x.c])return;const a=agg[x.c]||(agg[x.c]={sum:0,best:0,r2:0,p2:0});if(age<28)a.sum+=x.r;a.best=Math.max(a.best,x.r);if(age<14)a.r2+=x.r;else if(age<28)a.p2+=x.r})});
    return Object.entries(agg).filter(e=>e[1].sum>0).sort((a,b)=>b[1].sum-a[1].sum)},
  render(){
    const l=Store.get("hist",[]),{wg,wk,tw,st}=this.week(l);
    $("#kWeek").textContent=tw;$("#kWeekL").textContent=wg?L("von "+wg+" diese Woche","of "+wg+" this week"):L("diese Woche","this week");$("#kProgB").hidden=!wg;$("#kProg").style.width=wg?Math.min(100,tw/wg*100)+"%":"0";
    $("#kStreak").textContent=st;$("#kRec").textContent=Math.max(0,...l.flatMap(s=>s.sets?s.sets.map(x=>x.r):!s.unit?[s.reps]:[]));
    $("#total").textContent=l.reduce((a,s)=>a+s.reps,0)+L(" gesamt"," total");
    const mx=Math.max(10,wg,...wk.map(x=>x.v))*1.12,Y=v=>96-v/mx*80;
    let svg=wk.map((x,i)=>{const X=i*40+7,h=Math.max(x.v?2:0,96-Y(x.v)),c=i===7;
      return`<rect x="${X}" y="${96-h}" width="26" height="${h}" rx="4" style="fill:var(--ac);opacity:${c?1:.4}"/>`+(x.v?`<text x="${X+13}" y="${92-h}" text-anchor="middle" style="fill:var(--tx);font-size:10px;font-weight:700">${x.v}</text>`:"")+
      `<text x="${X+13}" y="112" text-anchor="middle" style="fill:var(--mu);font-size:9px">${c?L("Diese","This"):x.d.getDate()+"."+(x.d.getMonth()+1)+"."}</text>`}).join("");
    $("#chart").innerHTML=`<line x1="0" x2="320" y1="96.5" y2="96.5" style="stroke:var(--ln)"/>`+(wg?`<line x1="0" x2="320" y1="${Y(wg)}" y2="${Y(wg)}" style="stroke:var(--info);stroke-dasharray:4 4"/><text x="318" y="${Y(wg)-3}" text-anchor="end" style="fill:var(--info);font-size:9px;font-weight:700">${L("Ziel ","Goal ")+wg}</text>`:"")+svg;
    const mh=Store.get("plan_maxh",[]);$("#maxH").innerHTML=mh.length?"<span>"+L("Max-Verlauf","Max history")+"</span>"+mh.map(m=>{const d=new Date(m.d);return`<span class="chip">${m.v} · ${d.getDate()}.${d.getMonth()+1}.</span>`}).join(""):"";
    const es=this.exStats(l);$("#exCard").hidden=!es.length;
    $("#exList").innerHTML=`<div class="exr hd"><span>${L("Übung","Exercise")}</span><b>${L("Wdh.","Reps")}</b><span>${L("Best","Best")}</span><i>${L("Trend","Trend")}</i></div>`+es.map(([c,a])=>{const tr=a.p2?Math.round((a.r2-a.p2)/a.p2*100):null;
      return`<div class="exr"><span>${L(...CAT[c])}</span><b>${a.sum}</b><span>${a.best}</span><i class="${tr===null||tr>=0?"up":"dn"}">${tr===null?L("neu","new"):(tr>=0?"▲ +":"▼ ")+tr+" %"}</i></div>`}).join("");
    $("#histList").innerHTML=l.length?l.slice(0,50).map(s=>`<div class="item"><div><b>${s.reps}</b> <span class="tg">${s.unit?"Plan · "+s.unit:L("Frei","Free")+" · "+(s.sets&&s.sets[0]&&CAT[s.sets[0].c]?L(...CAT[s.sets[0].c])+" · ":"")+(s.mode==="cam"?L("Kamera","Camera"):"Touch")}</span><div class="mu">${fmt(s.dur)}${s.tAvg?" · ⏱ "+n1(s.tAvg)+L(" s/Wdh."," s/rep"):""} · ${new Date(s.d).toLocaleString(LOC,{dateStyle:"medium",timeStyle:"short"})}</div></div><div class="mu hrx" style="text-align:right">${s.hrAvg?"Ø "+s.hrAvg+" bpm<br>max "+s.hrMax:""}</div></div>`).join(""):'<span class="mu">'+L("Noch keine Trainings.","No workouts yet.")+"</span>";
  }};

/* ---------- Ergebnis als Bild teilen ---------- */
async function shareImg(s){try{
  const c=document.createElement("canvas");c.width=1080;c.height=1350;const q=c.getContext("2d"),F="system-ui,-apple-system,Segoe UI,Roboto,sans-serif";
  const g=q.createLinearGradient(0,0,1080,1350);g.addColorStop(0,"#0f3a2f");g.addColorStop(.55,"#0b1512");g.addColorStop(1,"#0b0d10");q.fillStyle=g;q.fillRect(0,0,1080,1350);
  const im=new Image();im.src=ICON;try{await im.decode();q.drawImage(im,80,80,120,120)}catch(e){}
  q.fillStyle="#f3f4f6";q.font="800 64px "+F;q.fillText("Pushup",224,162);
  q.fillStyle="#94a3b8";q.font="600 34px "+F;q.textAlign="right";q.fillText(new Date(s.d).toLocaleDateString(LOC,{day:"numeric",month:"long",year:"numeric"}),1000,155);
  q.textAlign="center";q.fillStyle="#2dd4a7";q.font="800 380px "+F;q.fillText(String(s.reps),540,650);
  q.fillStyle="#f3f4f6";q.font="700 58px "+F;q.fillText(L("Liegestütze","Push-ups"),540,740);
  q.fillStyle="#60a5fa";q.font="600 40px "+F;const lab=s.unit?s.unit:s.sets&&s.sets[0]&&CAT[s.sets[0].c]?L("Freies Training · ","Free workout · ")+L(...CAT[s.sets[0].c]):L("Freies Training","Free workout");q.fillText(lab.length>44?lab.slice(0,43)+"…":lab,540,812);
  [[fmt(s.dur),L("Zeit","Time")],[s.tAvg?n1(s.tAvg)+" s":"–",L("Tempo / Wdh.","Pace / rep")],[s.hrAvg?s.hrAvg+" bpm":"–",L("Ø Puls","Avg HR")]].forEach((x,i)=>{const X=200+i*340;
    q.fillStyle="rgba(255,255,255,.06)";q.beginPath();q.roundRect(X-150,880,300,170,28);q.fill();q.fillStyle="#f3f4f6";q.font="800 62px "+F;q.fillText(x[0],X,972);q.fillStyle="#94a3b8";q.font="600 32px "+F;q.fillText(x[1],X,1020)});
  const w=History.week();q.fillStyle="#f3f4f6";q.font="700 40px "+F;q.fillText(L("Diese Woche: ","This week: ")+w.tw+(w.wg?" / "+w.wg:"")+"   ·   "+L("Serie: ","Streak: ")+w.st+(LANG==="en"?" wk":" Wo."),540,1140);
  if(w.wg){q.fillStyle="rgba(255,255,255,.1)";q.beginPath();q.roundRect(140,1175,800,22,11);q.fill();q.fillStyle="#2dd4a7";q.beginPath();q.roundRect(140,1175,Math.max(22,800*Math.min(1,w.tw/w.wg)),22,11);q.fill()}
  q.fillStyle="#64748b";q.font="500 28px "+F;q.fillText(L("Gezählt mit Pushup","Counted with Pushup"),540,1290);
  const b=await new Promise(r=>c.toBlob(r,"image/png"));await Platform.saveFile("pushup-"+iso(new Date(s.d))+".png",b,"image/png",true)}catch(e){toast(L("Teilen nicht möglich: ","Sharing failed: ")+(e.message||e))}}

/* ---------- Start ---------- */
Modules.register(Plan);Modules.register(History);
$("#infoTxt").innerHTML=[
 [L("Frei","Free"),L("Zählen ohne Vorgabe, optional mit Ziel. Die Übung für die Auswertung stellst du unter Optionen ein.","Count without targets, optionally with a goal. Set the exercise for stats in Settings.")],
 [L("Plan","Plan"),L("Die nächste fällige Einheit ist blau. Die App führt Satz für Satz, zählt bis zum Ziel, startet die Pause und sagt alles an. Der Plan passt sich deinen Ergebnissen an.","The next due session is blue. The app guides you set by set, counts to the target, starts the rest and announces everything. The plan adapts to your results.")],
 [L("Zählerfarbe","Counter colour"),L("Von Rot über Gelb nach Grün, je weniger fehlen. Letzte Wiederholung hellgrün, Ziel kräftig grün, Pause blau.","From red via yellow to green as fewer remain. Last rep light green, goal bright green, rest blue.")],
 [L("Kamera","Camera"),L("Die KI-Gesichtserkennung misst die Gesichtsgröße und damit die Nähe zum Display. Ohne erkanntes Gesicht übernimmt der Bildvergleich. Alles läuft nur auf dem Gerät.","AI face detection measures face size and thus the distance to the screen. Without a detected face, image matching takes over. Everything runs on the device only.")],
 [L("Kalibrierung","Calibration"),L("Beim ersten Kamera-Training 2 langsame, tiefe Probe-Liegestütze. Neu unter Optionen.","On the first camera workout, 2 slow, deep test push-ups. Redo in Settings.")],
 [L("Tempo und Qualität","Pace and quality"),L("⏱ zeigt die Zeit pro Wiederholung. Halbe Wiederholungen werden nicht gezählt („Tiefer!“), sehr schnelle gemeldet („Kontrolliert!“).","⏱ shows time per rep. Half reps are not counted (“Deeper!”), very fast ones are flagged (“Control it!”).")],
 [L("Touch + Sensor","Touch + sensor"),L("In der Android-App zählt der Touch-Modus auch, wenn dein Kopf dem Näherungssensor oben am Display nah kommt (meist 3 bis 5 cm). Berührung und Sensor zusammen zählen nur einmal. Oben im Zähler siehst du live „nah“ oder „fern“.","In the Android app, touch mode also counts when your head comes close to the proximity sensor at the top of the screen (usually 3 to 5 cm). Touch and sensor together count once. The counter shows “near” or “far” live.")],
 [L("Sicherheitsstopp","Safety stop"),L("Sieht die Kamera nichts, pausiert die Zählung. Ohne Bewegung endet das Training automatisch.","If the camera sees nothing, counting pauses. Without movement the workout ends automatically.")],
 [L("Diagnose","Diagnostics"),L("Unter Optionen einschalten, dann ein Training machen und die Messkurve exportieren. Hilft, die Erkennung für dein Gerät abzustimmen.","Enable in Settings, do a workout, then export the signal. Helps tune detection for your device.")],
 [L("Teilen","Share"),L("Nach dem Training „↗ Teilen“ tippen für ein Ergebnisbild.","After a workout tap “↗ Share” for a result image.")],
 [L("Sprachtrainer","Voice coach"),L("Startet nach dem ersten Tippen auf Start. Test unter Optionen.","Starts after the first tap on Start. Test in Settings.")]].map(x=>`<p><b>${x[0]}:</b> ${x[1]}</p>`).join("");
$("#modList").innerHTML=Modules.list.map(m=>`<div class="item"><div><b style="font-size:15px;color:var(--tx)">${m.name}</b><div class="mu">${m.desc}</div></div><span class="tg">${m.kind}</span></div>`).join("");
$("#ver").textContent="Pushup · "+L("Version ","Version ")+VERSION+" · "+(IS_NATIVE?"Android":App.pwa||/^https?:/.test(location.protocol)?"Web":L("Datei","File"));
Settings.render();
setMode(Store.get("mode","cam"));setType(Store.get("type","free"));
setTimeout(checkReminder,1500);setTimeout(checkLive,400);
