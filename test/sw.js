/* Pôle France Relève · service worker : notifications et mise en cache de la page */
var API='https://script.google.com/macros/s/AKfycbwEJZdvaUq8P9VKiMkxSoMMKKSonE9zxtJBG8oi1Tl1FOXPdxNWulTmz13SBLyEQJ0Y/exec',V='pfr-test-v68';
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(V).then(function(c){return c.addAll(['./','index.html','manifest.json','icon-192.png','badge.png','chart.umd.min.js']);}).catch(function(){}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(l){return Promise.all(l.filter(function(k){return k!==V&&k.indexOf(V.replace(/\d+$/,''))===0;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||/\.(mp4|mov)$/.test(u.pathname))return;
  e.respondWith(fetch(e.request).then(function(r){var c=r.clone();caches.open(V).then(function(x){x.put(e.request,c);});return r;}).catch(function(){return caches.match(e.request).then(function(r){return r||caches.match('index.html');});}));});
function montrer(t,o){o.icon='icon-192.png';o.badge='badge.png';return self.registration.showNotification(t,o);}
/* Réception d'une notification : le serveur envoie un simple « réveil », le téléphone va chercher ses messages.
   - les réveils sont traités UN PAR UN (file d'attente) : plus de message affiché deux fois quand plusieurs arrivent ensemble ;
   - chaque message garde sa propre étiquette (son identifiant) : un nouveau réveil ne remplace plus un message déjà affiché ;
   - le message d'attente (obligatoire sur iPhone) est silencieux et retiré dès que les vrais messages sont affichés. */
var FILE=Promise.resolve(),ATT='pfr-attente';
function lireCle(){return caches.open('pfr').then(function(c){return c.match('cle');}).then(function(r){return r?r.text():'';});}
function traiterReveil(){
  return montrer('Pôle France Relève',{body:'Nouveau message en cours de chargement…',tag:ATT,silent:true,data:{lien:'#notifs'}}).then(lireCle).then(function(k){
    /* le serveur Google peut mettre plusieurs secondes à se réveiller : deux essais (12 s puis 14 s) */
    function essai(ms){return Promise.race([fetch(API,{method:'POST',body:JSON.stringify({action:'api',fn:'mesNotifs',args:[k]})}).then(function(r){return r.json();}),new Promise(function(_,rej){setTimeout(function(){rej(new Error('lent'));},ms);})]);}
    return essai(12000).catch(function(){return essai(14000);});
  }).then(function(j){var l=(j&&j.ok)||[];
    return caches.open('pfr').then(function(c){return c.match('vus').then(function(r){return r?r.json():[];}).catch(function(){return [];}).then(function(vus){
      var lim=Date.now()-6*3600e3,neufs=l.filter(function(n){return vus.indexOf(n.id)<0&&(!n.t||n.t>lim);}).slice(0,6).reverse();
      vus=vus.concat(neufs.map(function(n){return n.id;})).slice(-400);
      return c.put('vus',new Response(JSON.stringify(vus))).then(function(){
        var pastille=!neufs.length?null:c.match('pastille').then(function(r){return r?r.text():'0';}).then(function(t){var v=(Number(t)||0)+neufs.length;return c.put('pastille',new Response(String(v))).then(function(){if(self.navigator&&self.navigator.setAppBadge)return self.navigator.setAppBadge(v).catch(function(){});});});
        return Promise.all(neufs.map(function(n){return montrer(n.titre,{body:n.corps,tag:'pfr-'+n.id,data:{lien:n.lien||'',id:n.id}});}).concat(pastille?[pastille]:[]));});});});
  }).then(function(){return self.registration.getNotifications({tag:ATT}).then(function(L){L.forEach(function(n){n.close();});});},
    function(){return montrer('Pôle France Relève',{body:'Vous avez un nouveau message (réseau lent) : touchez ici pour le lire.',tag:ATT,data:{lien:'#notifs'}});});
}
self.addEventListener('push',function(e){var p=FILE.then(traiterReveil,traiterReveil);FILE=p.catch(function(){});e.waitUntil(p.catch(function(){}));});
self.addEventListener('notificationclick',function(e){e.notification.close();var url=self.registration.scope+(e.notification.data&&e.notification.data.lien||'');
  var lien=e.notification.data&&e.notification.data.lien||'',nid=e.notification.data&&e.notification.data.id||'';if(nid)url=self.registration.scope+'?lu='+encodeURIComponent(nid)+lien;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){if(l.length){var c=l[0];c.postMessage({type:'ouvrir',lien:lien,id:nid});return c.focus?c.focus():c;}return self.clients.openWindow(url);}));});
