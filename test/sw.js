/* Pôle France Relève · service worker : notifications et mise en cache de la page */
var API='https://script.google.com/macros/s/AKfycbwEJZdvaUq8P9VKiMkxSoMMKKSonE9zxtJBG8oi1Tl1FOXPdxNWulTmz13SBLyEQJ0Y/exec',V='pfr-test-v132';
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(V).then(function(c){return c.addAll(['./','index.html','manifest.json','icon-192.png','badge.png','chart.umd.min.js']);}).catch(function(){}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(l){return Promise.all(l.filter(function(k){return k!==V&&k.indexOf(V.replace(/\d+$/,''))===0;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/\.(mp4|mov)$/.test(u.pathname))return;
  /* vitesse (v130) : la page et ses fichiers sont servis tout de suite depuis le téléphone, puis remis à jour en arrière-plan
     (une nouvelle version est signalée par le bandeau « Nouvelle version »). Avant : on attendait le réseau à chaque ouverture. */
  var nav=e.request.mode==='navigate',cle=nav?new Request(new URL('index.html',self.registration.scope).href):e.request;
  e.respondWith(caches.open(V).then(function(x){return x.match(cle,{ignoreSearch:nav}).then(function(en){
    var maj=fetch(e.request).then(function(r){if(r&&r.ok)x.put(cle,r.clone());return r;});
    if(en){e.waitUntil(maj.catch(function(){}));return en;}
    return maj.catch(function(){return caches.match('index.html');});});}));});
function montrer(t,o){o.icon='icon-192.png';o.badge='badge.png';return self.registration.showNotification(t,o);}
/* Réception d'une notification : le serveur envoie un simple « réveil », le téléphone va chercher ses messages.
   - les réveils sont traités UN PAR UN (file d'attente) : plus de message affiché deux fois quand plusieurs arrivent ensemble ;
   - chaque message garde sa propre étiquette (son identifiant) : un nouveau réveil ne remplace plus un message déjà affiché ;
   - le message d'attente (obligatoire sur iPhone) est silencieux et retiré dès que les vrais messages sont affichés. */
var FILE=Promise.resolve(),ATT='pfr-attente';
/* Réception : le contenu arrive chiffré DANS la notification ({m:[{id,t,b,l,d}]}) et s'affiche aussitôt.
   Ancien format (réveil vide) : le téléphone va chercher ses messages, sans afficher de message d'attente.
   Chaque message garde son étiquette (son identifiant) ; les réveils sont traités un par un (pas de doublon). */
function lireCle(){return caches.open('pfr').then(function(c){return c.match('cle');}).then(function(r){return r?r.text():'';});}
function afficher(l){
  return caches.open('pfr').then(function(c){return c.match('vus').then(function(r){return r?r.json():[];}).catch(function(){return [];}).then(function(vus){
    var lim=Date.now()-6*3600e3,neufs=l.filter(function(n){return vus.indexOf(n.id)<0&&(!n.t||n.t>lim);}).slice(0,6).reverse();
    /* rien de neuf (message déjà affiché) : on réaffiche le plus récent sous la même étiquette, sans bruit (l'iPhone exige une notification par réveil) */
    if(!neufs.length)return l.length?montrer(l[0].titre,{body:l[0].corps,tag:'pfr-'+l[0].id,silent:true,data:{lien:l[0].lien||'',id:l[0].id}}):montrer('Pôle France Relève',{body:'Touchez ici pour voir vos notifications.',tag:ATT,silent:true,data:{lien:'#notifs'}});
    vus=vus.concat(neufs.map(function(n){return n.id;})).slice(-400);
    return c.put('vus',new Response(JSON.stringify(vus))).then(function(){
      var pastille=c.match('pastille').then(function(r){return r?r.text():'0';}).then(function(t){var v=(Number(t)||0)+neufs.length;return c.put('pastille',new Response(String(v))).then(function(){if(self.navigator&&self.navigator.setAppBadge)return self.navigator.setAppBadge(v).catch(function(){});});});
      return Promise.all(neufs.map(function(n){return montrer(n.titre,{body:n.corps,tag:'pfr-'+n.id,data:{lien:n.lien||'',id:n.id}});}).concat([pastille]));});});});
}
function traiterReveil(data){
  var p;
  if(data&&data.m&&data.m.length)p=afficher(data.m.map(function(x){return {id:x.id,titre:x.t,corps:x.b,lien:x.l,t:x.d};}).reverse());
  else p=lireCle().then(function(k){
    function essai(ms){return Promise.race([fetch(API,{method:'POST',body:JSON.stringify({action:'api',fn:'mesNotifs',args:[k]})}).then(function(r){return r.json();}),new Promise(function(_,rej){setTimeout(function(){rej(new Error('lent'));},ms);})]);}
    return essai(12000).catch(function(){return essai(12000);});
  }).then(function(j){return afficher((j&&j.ok)||[]);});
  return p.then(function(){return self.registration.getNotifications({tag:ATT}).then(function(L){L.forEach(function(n){if(n.body!=='Touchez ici pour voir vos notifications.')n.close();});});},
    function(){return montrer('Pôle France Relève',{body:'Nouvelles notifications : touchez ici pour les lire.',tag:ATT,data:{lien:'#notifs'}});});
}
self.addEventListener('push',function(e){var d=null;try{d=e.data?e.data.json():null;}catch(x){}var p=FILE.then(function(){return traiterReveil(d);},function(){return traiterReveil(d);});FILE=p.catch(function(){});e.waitUntil(p.catch(function(){}));});
self.addEventListener('notificationclick',function(e){e.notification.close();var url=self.registration.scope+(e.notification.data&&e.notification.data.lien||'');
  var lien=e.notification.data&&e.notification.data.lien||'',nid=e.notification.data&&e.notification.data.id||'';if(nid)url=self.registration.scope+'?lu='+encodeURIComponent(nid)+lien;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){if(l.length){var c=l[0];c.postMessage({type:'ouvrir',lien:lien,id:nid});return c.focus?c.focus():c;}return self.clients.openWindow(url);}));});
