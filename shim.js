// Hace que el sistema funcione fuera de Claude: usa Firebase (base de datos + login)
(function(){
var cfg=window.FB_CONFIG,dbP=null;
function loginUi(auth){return new Promise(function(res){
 var d=document.createElement("div");
 d.style.cssText="position:fixed;inset:0;z-index:99999;background:#f4f7fb;display:flex;align-items:center;justify-content:center;padding:20px;font-family:-apple-system,sans-serif";
 d.innerHTML='<form style="background:#fff;border:1px solid #dbe3ee;border-radius:14px;padding:22px;width:100%;max-width:340px"><h2 style="margin:0 0 4px">Pedidos mayorista</h2><p style="margin:0 0 14px;color:#5d6b7e">Entrá con tu mail y contraseña</p><input id="lm" type="email" autocomplete="username" placeholder="Mail" style="width:100%;box-sizing:border-box;padding:12px;margin-bottom:8px;font-size:16px;border:1px solid #dbe3ee;border-radius:8px"><input id="lp" type="password" autocomplete="current-password" placeholder="Contraseña" style="width:100%;box-sizing:border-box;padding:12px;margin-bottom:8px;font-size:16px;border:1px solid #dbe3ee;border-radius:8px"><div id="le" style="color:#b4430c;min-height:20px;font-size:14px"></div><button style="width:100%;padding:13px;font-size:16px;border:0;border-radius:8px;background:#17866a;color:#fff;font-weight:700">Entrar</button></form>';
 document.body.appendChild(d);
 d.querySelector("form").onsubmit=function(e){e.preventDefault();var b=d.querySelector("button");b.disabled=true;
  auth.signInWithEmailAndPassword(d.querySelector("#lm").value.trim(),d.querySelector("#lp").value).then(function(){d.remove();res()}).catch(function(){b.disabled=false;d.querySelector("#le").textContent="Mail o contraseña incorrectos"})}})}
function getDb(){
 if(dbP)return dbP;
 dbP=new Promise(function(resolve){
  if(!cfg||!window.firebase){resolve(null);return}
  firebase.initializeApp(cfg);
  var auth=firebase.auth(),fs=firebase.firestore();
  try{fs.enablePersistence({synchronizeTabs:true}).catch(function(){})}catch(e){}
  var done=false;
  auth.onAuthStateChanged(function(u){
   if(u){if(!done){done=true;resolve(fs)}}
   else{if(!done)loginUi(auth).then(function(){})}});
 });
 return dbP}
var DLS={save:function(o){return new Promise(function(res){var u=URL.createObjectURL(o.data),a=document.createElement("a");a.href=u;a.download=o.filename;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u)},4000);res()})}};
window.claude={use:function(n){
 if(n==="db")return getDb();
 if(n==="downloads")return Promise.resolve(DLS);
 return Promise.resolve(null)}};
if("serviceWorker" in navigator)window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});
})();
