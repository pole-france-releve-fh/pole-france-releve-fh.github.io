/* =====================================================================
 * JEU DE L'OIE DE NOËL (lundi 14/12/2026, 16h30) — vue « noel »
 * Grand écran (maître du jeu = staff) + téléphones (inscription avec avatar, mon match, saisie de mon score)
 * Équipes par chapeaux (classement national senior), tours de matchs en 5 touches sur 10 pistes :
 * chaque équipe avance du total des touches mises par ses tireurs + un dé, puis l'effet de la case s'applique.
 * ===================================================================== */
var JEU={s:null,poll:null,ecran:false,anim:false,son:true,vue:null,slide:0,chrono:null,saisie:{}};
var JEU_AV=['🎅','🤶','🧝','🧝‍♀️','⛄','🦌','🐻‍❄️','🐧','🦊','🐺','🦁','🐯','🐼','🐨','🦉','🦅','🐉','🦄','🥷','🦸','🧙','🤖','👽','👻','🦈','🐊','🦖','🐝','🐸','🐵','🦩','🐳','🍪','🎁','🔔','🧦'];
var JEU_EQ=[['Rennes Riposteurs','#c4122f','🦌'],['Lutins de la Flèche','#1f8a4c','🧝'],['Bonshommes en Garde','#1f6fd1','⛄'],['Étoiles du Contre','#d99a00','⭐'],['Pères Noël Parade','#7a3fc4','🎅'],['Sapins Fendeurs','#0f766e','🎄'],['Ours Polaires','#475569','🐻‍❄️'],['Pingouins Patineurs','#ea580c','🐧']];
var JEU_CASES={n:{i:'',l:'Case'},chance:{i:'🎁',l:'Carte chance',c:'#fde68a'},piste:{i:'⚡',l:'Carte piste',c:'#bfdbfe'},echelle:{i:'🪜',l:'Échelle',c:'#bbf7d0'},tobog:{i:'🛷',l:'Toboggan',c:'#c7d2fe'},jaune:{i:'🟨',l:'Carton jaune',c:'#fef08a'},rouge:{i:'🟥',l:'Carton rouge',c:'#fecaca'},noir:{i:'⬛',l:'Carton noir',c:'#a1a1aa'},pass:{i:'❓',l:'Passerelle cachée',c:'#e9d5ff'},vest:{i:'🧊',l:'Vestiaire',c:'#cffafe'},kine:{i:'🩹',l:'Pause kiné',c:'#fbcfe8'},pere:{i:'🎅',l:'Père Noël',c:'#fee2e2'},dep:{i:'🏁',l:'Départ',c:'#e2e8f0'},arr:{i:'🏆',l:'Arrivée',c:'#fde68a'}};
var JEU_CHANCE=[
  {t:'Flèche de Noël ! Avancez de 5 cases.',av:5},
  {t:'Vidéo-arbitrage en votre faveur : avancez de 8 cases.',av:8},
  {t:'Remise en garde ! Reculez de 3 cases.',av:-3,pen:1},
  {t:'Tenue non réglementaire : reculez de 5 cases.',av:-5,pen:1},
  {t:'Lame cassée en plein assaut : reculez de 10 cases.',av:-10,pen:1},
  {t:'Le traîneau du Père Noël vous dépose sur la case de l\'équipe de tête.',tete:1},
  {t:'Échangez votre place avec l\'équipe juste devant vous.',swap:1},
  {t:'Relancez le dé et avancez d\'autant.',de:1},
  {t:'Joker vidéo : gardez cette carte, elle annulera votre prochaine pénalité.',joker:1},
  {t:'Dé double au prochain tour !',mod:'de2'},
  {t:'Cadeau empoisonné : l\'équipe de tête recule de 5 cases.',tetem:5},
  {t:'Chocolat chaud pour tout le monde : toutes les équipes avancent de 2 cases.',tous:2}];
var JEU_PISTE=[
  {t:'Au prochain tour, vos tireurs commencent leurs matchs à 2-0.',c:'Départ à 2-0'},
  {t:'Au prochain tour, vos tireurs commencent leurs matchs à 0-2.',c:'Départ à 0-2'},
  {t:'Au prochain tour, pas de coup lancé pour vos tireurs.',c:'Pas de coup lancé'},
  {t:'Au prochain tour, une touche marquée un pied derrière la ligne de fond compte double.',c:'Pied derrière la ligne de fond ×2'},
  {t:'Au prochain tour, vos touches comptent double pour avancer !',c:'Touches ×2 pour avancer',mod:'x2'},
  {t:'Au prochain tour, vos touches comptent moitié pour avancer.',c:'Touches ÷2 pour avancer',mod:'demi'},
  {t:'Au prochain tour, une touche en contre-attaque compte double.',c:'Contre-attaque ×2'},
  {t:'Au prochain tour, une touche en parade-riposte compte double.',c:'Parade-riposte ×2'},
  {t:'Au prochain tour, interdiction de reculer derrière la ligne de mise en garde.',c:'Pas derrière la mise en garde'},
  {t:'Au prochain tour, un de vos tireurs (au choix de l\'équipe) tire main faible.',c:'Un tireur main faible'}];

function jeuE(){return JEU.s&&JEU.s.etat;}
function jeuMJ(){return !!(JEU.s&&JEU.s.staff)&&!JEU.joueur;}
function jeuRnd(n){var a=new Uint32Array(1);(window.crypto||window.msCrypto).getRandomValues(a);return a[0]%n;}
function jeuMele(L){L=L.slice();for(var i=L.length-1;i>0;i--){var j=jeuRnd(i+1),t=L[i];L[i]=L[j];L[j]=t;}return L;}
function jeuJ(nom){var e=jeuE();return (e&&e.joueurs||[]).filter(function(j){return j.nom===nom;})[0]||(JEU.s&&JEU.s.inscrits||[]).filter(function(j){return j.nom===nom;})[0]||{nom:nom,av:'🤺'};}
function jeuCourt(nom){var j=jeuJ(nom);if(j.surnom)return j.surnom;var p=String(nom).split(' ');return p.length>1?p.slice(1).join(' ')+' '+p[0].charAt(0)+'.':nom;}
function jeuEqDe(nom){var e=jeuE();if(!e||!e.equipes)return -1;for(var i=0;i<e.equipes.length;i++)if(e.equipes[i].m.indexOf(nom)>=0)return i;return -1;}
function jeuAvH(nom,cl,coul){var j=jeuJ(nom),i=jeuEqDe(nom),c=coul||(i>=0?jeuE().equipes[i].coul:'#94a3b8');return '<span class="jav '+(cl||'')+'" style="--c:'+c+'">'+esc(j.av||'🤺')+'</span>';}
/* enregistrements en file : jamais deux envois en même temps (sinon conflit de version), on envoie toujours l'état le plus récent */
function jeuSauver(){var s=JEU.s;JEU.sale=1;if(!JEU.saveP)JEU.saveP=(async function(){while(JEU.sale){JEU.sale=0;try{s.v=await runReseau('saveJeu',[KEY,JSON.parse(JSON.stringify(s.etat)),s.v]);}catch(e){if(!/réseau|fetch|injoignable/i.test(e.message)){alert('Partie non enregistrée : '+e.message);break;}JEU.sale=1;await jAttendre(3000);}}JEU.saveP=null;})();return JEU.saveP;}

/* ---------- sons (synthétisés, aucun fichier) et voix ---------- */
var JSND=null;
function jSon(type){if(!JEU.son)return;try{var A=JSND=JSND||new (window.AudioContext||window.webkitAudioContext)(),t=A.currentTime;
  function bip(f,d,w,v,f2,t0){var o=A.createOscillator(),g=A.createGain();o.type=w||'sine';o.frequency.setValueAtTime(f,t+(t0||0));if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+(t0||0)+d);g.gain.setValueAtTime(v||.2,t+(t0||0));g.gain.exponentialRampToValueAtTime(.001,t+(t0||0)+d);o.connect(g);g.connect(A.destination);o.start(t+(t0||0));o.stop(t+(t0||0)+d+.02);}
  if(type==='pas')bip(660,.07,'triangle',.12);
  else if(type==='de'){for(var i=0;i<8;i++)bip(180+jeuRnd(300),.05,'square',.05,null,i*.07);}
  else if(type==='buzz'){bip(220,.9,'square',.18);bip(330,.9,'square',.12);}
  else if(type==='monte'){[523,659,784,1047].forEach(function(f,i){bip(f,.18,'triangle',.18,null,i*.1);});}
  else if(type==='descend')bip(900,.9,'sawtooth',.12,120);
  else if(type==='carte')bip(300,.25,'sine',.15,1200);
  else if(type==='mal'){bip(300,.25,'square',.12);bip(200,.4,'square',.12,null,.25);}
  else if(type==='cloche'){[1568,1318,1568,1318,1047].forEach(function(f,i){bip(f,.5,'sine',.15,null,i*.16);});}
  else if(type==='fanfare'){[[523,0],[659,.15],[784,.3],[1047,.45],[784,.7],[1047,.85]].forEach(function(x){bip(x[0],.35,'triangle',.2,null,x[1]);});}
  else if(type==='jingle'){var n=[659,659,659,0,659,659,659,0,659,784,523,587,659];n.forEach(function(f,i){if(f)bip(f,.2,'triangle',.16,null,i*.16);});}
}catch(e){}}
function jDire(txt){if(!JEU.son||!window.speechSynthesis)return;try{var u=new SpeechSynthesisUtterance(String(txt).replace(/[^\wÀ-ÿ'’,.!?:;\- ]/g,' '));u.lang='fr-FR';u.rate=1.02;var v=speechSynthesis.getVoices().filter(function(x){return /^fr/i.test(x.lang);})[0];if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
function jAttendre(ms){return new Promise(function(ok){setTimeout(ok,ms);});}

/* ---------- vue ---------- */
function vNoel(){
  if(!JEU.s){$('app').innerHTML=loading('Ouverture du jeu de Noël…');runReseau('getJeu',[KEY]).then(function(s){JEU.s=s;if(VIEW==='noel')vNoel();}).catch(function(e){$('app').innerHTML='<div class="card err">'+esc(e.message)+'</div>';});return;}
  jeuPollOn();
  var e=jeuE(),ph=e?e.phase:'inscription';
  document.body.classList.toggle('jecran',JEU.ecran);
  var h='<div class="jeu'+(JEU.ecran?' big':'')+'">';
  h+='<div class="jtop"><div class="jtit">🎄 Le grand jeu de l\'oie de Noël <span>du Pôle France Relève</span></div>';
  if(jeuMJ())h+='<div class="jbt"><button class="btn sm" id="jSon" title="Son">'+(JEU.son?'🔊':'🔇')+'</button><button class="btn sm" id="jEcr">'+(JEU.ecran?'Quitter le grand écran':'⛶ Grand écran')+'</button>'+(ph!=='inscription'?'<button class="btn sm" id="jMenu">⋯</button>':'')+'</div>';
  h+='</div><div id="jcorps"></div></div><div id="jov" class="jov hide"></div>';
  $('app').innerHTML=h;
  if($('jSon'))$('jSon').onclick=function(){JEU.son=!JEU.son;vNoel();};
  if($('jEcr'))$('jEcr').onclick=function(){JEU.ecran=!JEU.ecran;try{if(JEU.ecran&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen();else if(!JEU.ecran&&document.fullscreenElement)document.exitFullscreen();}catch(x){}vNoel();};
  if($('jMenu'))$('jMenu').onclick=jeuMenuMJ;
  if(!jeuMJ())return jeuTel();
  if(ph==='inscription')jeuInscriptionMJ();
  else if(ph==='equipes')jeuEquipesMJ();
  else if(ph==='regles')jeuRegles();
  else if(ph==='jeu')jeuPartie();
  else jeuPodium();
  jeuNeige();
}
function jeuPollOn(){if(JEU.poll)return;JEU.poll=setInterval(jeuPoll,jeuMJ()?5000:6000);}
function jeuPoll(){
  if(VIEW!=='noel'){clearInterval(JEU.poll);JEU.poll=null;document.body.classList.remove('jecran');return;}
  if(document.hidden||JEU.anim||JEU.req)return;JEU.req=1;
  runReseau('getJeu',[KEY]).then(function(s){JEU.req=0;var a=JEU.s,ch=JSON.stringify([a.inscrits,a.scores])!==JSON.stringify([s.inscrits,s.scores]);
    if(jeuMJ()){if(s.v>a.v){JEU.s=s;ch=true;}else{a.inscrits=s.inscrits;a.scores=s.scores;}}else{if(s.v!==a.v)ch=true;JEU.s=s;}
    if(!ch||JEU.anim||($('modal')&&$('modal').innerHTML))return;var f=document.activeElement;if(f&&/INPUT|SELECT|TEXTAREA/.test(f.tagName))return;
    var e=jeuE();if(jeuMJ()&&e&&e.phase==='jeu'&&e.tour&&e.tour.etape==='scores'){jeuScoresMaj();return;}
    if(jeuMJ()&&e&&(e.phase==='equipes'||e.phase==='regles'||e.phase==='fin'))return;
    if(jeuMJ()&&e&&e.phase==='jeu'){jeuRecus();return;}
    vNoel();}).catch(function(){JEU.req=0;});}
function jeuMenuMJ(){
  var e=jeuE();
  $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:420px"><div class="row sp"><h3 style="margin:0">Maître du jeu</h3><button class="btn sm" id="jmX">Fermer</button></div><div class="col" style="gap:8px;margin-top:10px">'
   +(e.phase==='jeu'?'<button class="btn" data-a="regles">Revoir les règles</button><button class="btn" data-a="absent">Absent / blessé…</button><button class="btn" data-a="pos">Corriger la position d\'une équipe…</button><button class="btn" data-a="fin">Terminer la partie maintenant</button>':'')
   +(e.phase==='regles'||e.phase==='jeu'?'<button class="btn" data-a="equipes">Revenir aux équipes</button>':'')
   +(e.phase==='fin'?'<button class="btn" data-a="rejouer">Revenir à la partie</button>':'')
   +'<button class="btn" data-a="raz" style="color:var(--bad)">Tout recommencer (garde les inscriptions)</button></div></div></div>';
  $('jmX').onclick=function(){$('modal').innerHTML='';};
  [].forEach.call($('modal').querySelectorAll('[data-a]'),function(b){b.onclick=function(){var a=b.dataset.a;$('modal').innerHTML='';
    if(a==='regles'){e.voirRegles=1;JEU.slide=0;e.phaseAv='jeu';e.phase='regles';jeuSauver();vNoel();}
    else if(a==='equipes'){if(!confirm('Revenir aux équipes ? La partie en cours sera effacée.'))return;e.phase='equipes';delete e.tour;delete e.plateau;e.equipes.forEach(function(q){q.pos=0;q.mods=[];q.joker=0;});e.hist=[];jeuSauver();vNoel();}
    else if(a==='fin'){if(!confirm('Terminer la partie et afficher le podium ?'))return;e.phase='fin';jeuSauver();vNoel();}
    else if(a==='rejouer'){e.phase='jeu';jeuSauver();vNoel();}
    else if(a==='raz'){if(!confirm('Effacer la partie (équipes, plateau, scores) ? Les inscriptions et avatars sont gardés.'))return;JEU.s.etat={phase:'inscription',cfg:e.cfg};jeuSauver();vNoel();}
    else if(a==='absent')jeuAbsents();
    else if(a==='pos')jeuCorrigePos();};});
}
function jeuAbsents(){var e=jeuE(),A=e.absents||[];
  $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:480px"><div class="row sp"><h3 style="margin:0">Absents / blessés</h3><button class="btn sm" id="jaX">OK</button></div><div class="mut sm" style="margin:6px 0">Les personnes cochées ne sont plus mises sur les pistes à partir du prochain tirage. Leur équipe garde le même nombre de matchs si elle a assez de tireurs.</div>'
   +e.equipes.map(function(q){return '<div class="b" style="margin-top:8px;color:'+q.coul+'">'+q.emb+' '+esc(q.nom)+'</div>'+q.m.map(function(n){return '<label class="row" style="gap:8px;margin:4px 0"><input type="checkbox" style="width:auto" data-n="'+esc(n)+'"'+(A.indexOf(n)>=0?' checked':'')+'>'+jeuAvH(n)+' '+esc(n)+'</label>';}).join('');}).join('')+'</div></div>';
  $('jaX').onclick=function(){e.absents=[].filter.call($('modal').querySelectorAll('input[data-n]'),function(c){return c.checked;}).map(function(c){return c.dataset.n;});$('modal').innerHTML='';jeuSauver();vNoel();};}
function jeuCorrigePos(){var e=jeuE();
  $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:420px"><div class="row sp"><h3 style="margin:0">Positions</h3><button class="btn sm" id="jpX">Enregistrer</button></div>'+e.equipes.map(function(q,i){return '<label class="row" style="gap:8px;margin:6px 0"><span style="flex:1;color:'+q.coul+'">'+q.emb+' '+esc(q.nom)+'</span><input type="number" min="0" max="'+e.cfg.cases+'" value="'+q.pos+'" data-i="'+i+'" style="width:90px"></label>';}).join('')+'</div></div>';
  $('jpX').onclick=function(){[].forEach.call($('modal').querySelectorAll('input[data-i]'),function(x){e.equipes[+x.dataset.i].pos=Math.max(0,Math.min(e.cfg.cases,+x.value||0));});$('modal').innerHTML='';jeuSauver();vNoel();};}

/* ---------- 1. inscriptions ---------- */
function jeuCfgDefaut(n){var nbEq=Math.max(2,Math.min(8,Math.round((n||25)/5)));return {nbEq:nbEq,tours:12,pistes:10,minutes:10};}
function jeuCasesPour(cfg,nbJ){var T=cfg.nbEq,size=Math.floor((nbJ||25)/T)||1,b=Math.min(size,Math.floor(2*cfg.pistes/T));if(T*b%2)b--;b=Math.max(1,b);return Math.max(40,Math.round(cfg.tours*(b*3.9+3.5)*0.88/10)*10);}
function jeuInscriptionMJ(){
  var s=JEU.s,e=s.etat||(s.etat={phase:'inscription'}),I=s.inscrits||[];e.cfg=e.cfg||jeuCfgDefaut(I.length);var c=e.cfg;
  var h='<div class="jpan"><div class="jh2">Inscriptions <span class="jcnt">'+I.length+'</span></div><div class="mut">Chacun ouvre l\'appli › 🎄 Jeu de Noël, choisit son avatar et son surnom. La liste se met à jour toute seule.</div><div class="jins">'
    +I.map(function(j){return '<div class="jin">'+jeuAvH(j.nom,'',  '#1f3f94')+'<div><b>'+esc(j.surnom||jeuCourt(j.nom))+'</b><small>'+esc(j.nom)+'</small></div><button class="jx" data-x="'+esc(j.nom)+'" title="Retirer">×</button></div>';}).join('')+'</div>'
    +'<button class="btn sm" id="jAdd">+ Inscrire quelqu\'un</button></div>';
  h+='<div class="jpan"><div class="jh2">Réglages</div><div class="jcfg">'
    +'<label>Équipes<select id="cEq">'+[2,3,4,5,6,7,8].map(function(n){return '<option'+(n===c.nbEq?' selected':'')+'>'+n+'</option>';}).join('')+'</select></label>'
    +'<label>Tours<input id="cTo" type="number" min="1" max="30" value="'+c.tours+'"></label>'
    +'<label>Pistes<input id="cPi" type="number" min="1" max="20" value="'+c.pistes+'"></label>'
    +'<label>Minutes par tour<input id="cMi" type="number" min="1" max="30" value="'+c.minutes+'"></label></div>'
    +'<div class="mut sm">'+I.length+' inscrits en '+c.nbEq+' équipes : environ '+Math.floor(I.length/c.nbEq)+' par équipe. Plateau de '+jeuCasesPour(c,I.length)+' cases (calculé pour finir vers le '+(c.tours-1)+'<sup>e</sup> tour).</div>'
    +'<button class="go" id="jForm"'+(I.length<c.nbEq*2?' disabled':'')+'>Former les équipes par chapeaux ›</button></div>';
  $('jcorps').innerHTML='<div class="jcol2">'+h+'</div>';
  function cfgLire(){c.nbEq=+$('cEq').value;c.tours=Math.max(1,+$('cTo').value||12);c.pistes=Math.max(1,+$('cPi').value||10);c.minutes=Math.max(1,+$('cMi').value||10);jeuSauver();jeuInscriptionMJ();}
  ['cEq','cTo','cPi','cMi'].forEach(function(id){$(id).onchange=cfgLire;});
  [].forEach.call(document.querySelectorAll('[data-x]'),function(b){b.onclick=function(){if(!confirm('Retirer '+b.dataset.x+' du jeu ?'))return;runReseau('jeuInscrire',[KEY,null,'',b.dataset.x]).then(function(){s.inscrits=s.inscrits.filter(function(j){return j.nom!==b.dataset.x;});jeuInscriptionMJ();});};});
  $('jAdd').onclick=jeuAjoutMJ;
  $('jForm').onclick=function(){jeuFormer();};
}
function jeuAjoutMJ(){
  if(!D.tireurs){$('modal').innerHTML='<div class="modal"><div class="card">'+loading('Lecture de la liste des tireurs…')+'</div></div>';runReseau('getData',[KEY]).then(function(d){D.tireurs=d.tireurs||[];jeuAjoutMJ();}).catch(function(e){$('modal').innerHTML='';alert(e.message);});return;}
  var s=JEU.s,deja={};(s.inscrits||[]).forEach(function(j){deja[j.nom]=1;});
  var L=(D.tireurs||[]).map(function(t){return t.nom+' '+t.prenom;}).filter(function(n){return !deja[n];});
  $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:480px"><div class="row sp"><h3 style="margin:0">Inscrire</h3><button class="btn sm" id="jiX">Fermer</button></div><div class="mut sm" style="margin:6px 0">Pour ceux qui n\'ont pas leur téléphone : un avatar est tiré au hasard (ils pourront le changer).</div>'
   +L.map(function(n){return '<label class="row" style="gap:8px;margin:4px 0"><input type="checkbox" style="width:auto" data-n="'+esc(n)+'">'+esc(n)+'</label>';}).join('')
   +'<span class="lab">Autre personne (nom et prénom)</span><input id="jiA" placeholder="ex. VOLTZ Tom"><button class="go" id="jiOk">Inscrire</button></div></div>';
  $('jiX').onclick=function(){$('modal').innerHTML='';};
  $('jiOk').onclick=function(){var N=[].filter.call($('modal').querySelectorAll('input[data-n]'),function(c){return c.checked;}).map(function(c){return c.dataset.n;});var a=$('jiA').value.trim();if(a)N.push(a);if(!N.length)return;this.disabled=true;this.textContent='Inscription…';
    var pr=Promise.resolve();N.forEach(function(n){pr=pr.then(function(){var av=JEU_AV[jeuRnd(JEU_AV.length)];return runReseau('jeuInscrire',[KEY,av,'',n]).then(function(){s.inscrits.push({nom:n,av:av,surnom:''});});});});
    pr.then(function(){$('modal').innerHTML='';jeuInscriptionMJ();}).catch(function(e){alert(e.message);$('modal').innerHTML='';jeuInscriptionMJ();});};
}

/* ---------- 2. équipes par chapeaux (classement national senior) ---------- */
function jeuFormer(){
  var s=JEU.s,e=s.etat,c=e.cfg;$('jcorps').innerHTML=loading('Lecture du classement national senior…');
  run('getResultats',KEY,'Senior FH').then(function(r){
    var rk={};(r.lignes||[]).forEach(function(l){var v=parseInt(l[7],10);if(v>0)rk[norm(l[2]+' '+l[3])]=v;});
    var J=s.inscrits.map(function(j){return {nom:j.nom,av:j.av,surnom:j.surnom,rang:rk[norm(j.nom)]||null};});
    J=jeuMele(J).sort(function(a,b){return (a.rang||9999)-(b.rang||9999);});
    var T=c.nbEq,ch=[];for(var i=0;i<J.length;i+=T)ch.push(J.slice(i,i+T));
    var eqs=JEU_EQ.slice(0,T).map(function(x){return {nom:x[0],coul:x[1],emb:x[2],m:[],pos:0,mods:[],joker:0};});
    var tirage=[];ch.forEach(function(pot,k){var ordre=jeuMele(eqs.map(function(_,i){return i;}));
      /* le dernier chapeau incomplet va d'abord aux équipes les moins nombreuses */
      if(pot.length<T)ordre.sort(function(a,b){return eqs[a].m.length-eqs[b].m.length;});
      jeuMele(pot).forEach(function(j,i){eqs[ordre[i]].m.push(j.nom);tirage.push({ch:k,nom:j.nom,eq:ordre[i]});});});
    e.joueurs=J;e.equipes=eqs;e.chapeaux=ch.map(function(p){return p.map(function(j){return j.nom;});});e.tirage=tirage;e.phase='equipes';e.anime=1;
    c.cases=jeuCasesPour(c,J.length);
    jeuSauver().then(function(){vNoel();});
  }).catch(function(x){alert(x.message);jeuInscriptionMJ();});
}
function jeuEquipesHtml(vides){var e=jeuE();return '<div class="jeqs">'+e.equipes.map(function(q,i){return '<div class="jeq" style="--c:'+q.coul+'"><div class="jeqh"><span class="jemb">'+q.emb+'</span><b>'+esc(q.nom)+'</b></div><div class="jeqm" id="jq'+i+'">'+(vides?'':q.m.map(function(n){return jeuMembre(n);}).join(''))+'</div></div>';}).join('')+'</div>';}
function jeuMembre(n){var j=jeuJ(n);return '<div class="jmb">'+jeuAvH(n)+'<span>'+esc(j.surnom||jeuCourt(n))+(j.rang?' <small>n°'+j.rang+'</small>':'')+'</span></div>';}
function jeuEquipesMJ(){
  var e=jeuE();
  var h='<div class="jh2">Les équipes <span class="mut" style="font-size:.6em">tirage par chapeaux d\'après le classement national senior</span></div><div id="jpots" class="jpots"></div>'+jeuEquipesHtml(e.anime)
    +'<div class="row wrap" style="gap:8px;margin-top:12px"><button class="btn" id="jRe">↻ Refaire le tirage</button><button class="btn" id="jEch">⇄ Échanger deux tireurs</button><button class="btn" id="jNoms">✎ Noms des équipes</button><button class="go" id="jReg" style="width:auto">Présenter les règles ›</button></div>';
  $('jcorps').innerHTML=h;
  $('jRe').onclick=function(){if(confirm('Refaire le tirage au sort des équipes ?'))jeuFormer();};
  $('jEch').onclick=jeuEchange;$('jNoms').onclick=jeuNomsEq;
  $('jReg').onclick=function(){e.phase='regles';JEU.slide=0;jeuSauver();vNoel();};
  if(e.anime)jeuTirageAnim();
}
async function jeuTirageAnim(){
  var e=jeuE(),T=e.tirage,P=$('jpots');JEU.anim=true;var vite=false;
  P.innerHTML=e.chapeaux.map(function(p,k){return '<div class="jpot" id="jpo'+k+'"><div class="jpoh">Chapeau '+(k+1)+'</div>'+p.map(function(n){return '<div class="jpn" data-n="'+esc(n)+'">'+jeuAvH(n,'','#64748b')+' '+esc(jeuCourt(n))+'</div>';}).join('')+'</div>';}).join('')+'<button class="btn sm" id="jVite">Passer l\'animation</button>';
  $('jVite').onclick=function(){vite=true;};
  jSon('jingle');jDire('Tirage au sort des équipes, par chapeaux.');await jAttendre(1800);
  for(var i=0;i<T.length;i++){if(VIEW!=='noel')break;var t=T[i],pot=$('jpo'+t.ch);[].forEach.call(document.querySelectorAll('.jpot'),function(x){x.classList.toggle('on',x===pot);});
    var el=pot&&pot.querySelector('[data-n="'+CSS.escape(t.nom)+'"]');
    if(!vite&&el){var autres=[].slice.call(pot.querySelectorAll('.jpn:not(.pris)'));for(var k=0;k<8;k++){autres.forEach(function(x){x.classList.remove('flash');});autres[jeuRnd(autres.length)].classList.add('flash');jSon('pas');await jAttendre(70+k*12);}autres.forEach(function(x){x.classList.remove('flash');});el.classList.add('flash');await jAttendre(350);}
    if(el)el.classList.add('pris');var box=$('jq'+t.eq);if(box){box.insertAdjacentHTML('beforeend',jeuMembre(t.nom));var nv=box.lastElementChild;nv.classList.add('arrive');}
    if(!vite){jSon('carte');await jAttendre(450);}}
  JEU.anim=false;e.anime=0;jeuSauver();jSon('fanfare');setTimeout(function(){if(P)P.innerHTML='';},800);
}
function jeuEchange(){var e=jeuE(),L=[];e.equipes.forEach(function(q){q.m.forEach(function(n){L.push(n);});});
  $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:420px"><h3 style="margin-top:0">Échanger deux tireurs</h3><select id="je1">'+opts(L,'—')+'</select><select id="je2" style="margin-top:8px">'+opts(L,'—')+'</select><div class="row" style="gap:8px;margin-top:10px"><button class="btn" id="jeX">Annuler</button><button class="go" id="jeOk" style="width:auto">Échanger</button></div></div></div>';
  $('jeX').onclick=function(){$('modal').innerHTML='';};
  $('jeOk').onclick=function(){var a=$('je1').value,b=$('je2').value;if(!a||!b||a===b)return;var ia=jeuEqDe(a),ib=jeuEqDe(b),qa=e.equipes[ia].m,qb=e.equipes[ib].m;qa[qa.indexOf(a)]=b;qb[qb.indexOf(b)]=a;$('modal').innerHTML='';jeuSauver();vNoel();};}
function jeuNomsEq(){var e=jeuE();
  $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:460px"><h3 style="margin-top:0">Noms des équipes</h3>'+e.equipes.map(function(q,i){return '<div class="row" style="gap:6px;margin:6px 0"><input value="'+esc(q.emb)+'" data-e="'+i+'" style="width:60px;text-align:center"><input value="'+esc(q.nom)+'" data-n="'+i+'"></div>';}).join('')+'<button class="go" id="jnOk">Enregistrer</button></div></div>';
  $('jnOk').onclick=function(){[].forEach.call($('modal').querySelectorAll('[data-n]'),function(x){e.equipes[+x.dataset.n].nom=x.value.trim()||e.equipes[+x.dataset.n].nom;});[].forEach.call($('modal').querySelectorAll('[data-e]'),function(x){e.equipes[+x.dataset.e].emb=x.value.trim()||e.equipes[+x.dataset.e].emb;});$('modal').innerHTML='';jeuSauver();vNoel();};}

/* ---------- 3. règles (diapositives lues à voix haute) ---------- */
function jeuSlides(){var e=jeuE(),c=e.cfg,T=e.equipes.length,b=jeuBouts(e);
  return [
    ['🎄','Bienvenue au grand jeu de l\'oie de Noël !',T+' équipes, '+c.tours+' tours, un plateau de '+c.cases+' cases. La première équipe sur la case 🏆 '+c.cases+' gagne. Sinon, après le '+c.tours+'<sup>e</sup> tour, c\'est l\'équipe la plus avancée.'],
    ['🤺','Chaque tour : des matchs en 5 touches','Sur les '+c.pistes+' pistes en même temps, environ '+c.minutes+' minutes. Chaque équipe tire '+b+' matchs, contre des équipes différentes. Votre piste et votre adversaire s\'affichent ici et sur votre téléphone. Ceux qui ne tirent pas se reposent : ça tourne à chaque tour.'],
    ['➕','Vos touches font avancer votre équipe','On additionne toutes les touches mises par les tireurs de l\'équipe pendant le tour. Puis on lance le dé 🎲 : touches + dé = le nombre de cases à avancer.'],
    ['📱','Saisissez votre score','À la fin de votre match, entrez le score dans l\'appli (vos touches, puis celles de l\'adversaire). Le maître du jeu contrôle tout à l\'écran avant de faire avancer les pions.'],
    ['🪜','Échelles et toboggans','🪜 Une échelle vous fait monter plus loin. 🛷 Un toboggan vous fait redescendre. Les flèches sur le plateau montrent où ils mènent.'],
    ['🟨','Les cartons','🟨 Carton jaune : 5 cases en arrière. 🟥 Carton rouge : 15 cases en arrière. ⬛ Carton noir : 40 cases en arrière !'],
    ['❓','Les passerelles cachées','Certaines cases ont l\'air ordinaires… mais cachent une passerelle. Elle se révèle quand une équipe tombe dessus : elle peut vous propulser en avant… ou en arrière.'],
    ['🎁','Les cartes','🎁 Carte chance : on avance, on recule, on échange sa place, on rejoue… ⚡ Carte piste : une règle spéciale pour vos matchs du tour suivant : départ à 2-0, départ à 0-2, pas de coup lancé, touche pied derrière la ligne de fond comptée double…'],
    ['🧊','Vestiaire, kiné et Père Noël','🧊 Vestiaire : vos touches comptent moitié au tour suivant. 🩹 Pause kiné : pas de dé au tour suivant. 🎅 Père Noël : un dé en cadeau, tout de suite.'],
    ['⚔️','L\'embuscade','Si votre pion s\'arrête sur la case d\'une autre équipe : duel d\'une touche entre les deux capitaines ! Le gagnant avance de 5 cases, le perdant recule de 5.'],
    ['🏆','À vous de jouer !','Fair-play, bonne humeur et joyeux Noël. En garde !']];}
function jeuRegles(){
  var S=jeuSlides(),i=Math.max(0,Math.min(S.length-1,JEU.slide)),x=S[i],e=jeuE();
  $('jcorps').innerHTML='<div class="jsl"><div class="jsli">'+x[0]+'</div><div class="jslt">'+x[1]+'</div><div class="jslx">'+x[2]+'</div><div class="jsld">'+S.map(function(_,k){return '<i'+(k===i?' class="on"':'')+'></i>';}).join('')+'</div>'
    +'<div class="row" style="gap:10px;justify-content:center;margin-top:18px"><button class="btn" id="jsP"'+(i?'':' disabled')+'>‹ Précédent</button><button class="btn" id="jsL">🔈 Lire</button>'+(i<S.length-1?'<button class="go" id="jsN" style="width:auto">Suivant ›</button>':'<button class="go" id="jsGo" style="width:auto">'+(e.phaseAv==='jeu'?'Reprendre la partie ›':'Commencer la partie ›')+'</button>')+'</div></div>';
  function lire(){jDire(x[1]+'. '+x[2].replace(/<[^>]+>/g,''));}
  $('jsL').onclick=lire;if($('jsP'))$('jsP').onclick=function(){JEU.slide=i-1;jeuRegles();};if($('jsN'))$('jsN').onclick=function(){JEU.slide=i+1;jeuRegles();lireApres();};
  function lireApres(){var y=jeuSlides()[JEU.slide];jDire(y[1]+'. '+y[2].replace(/<[^>]+>/g,''));}
  if($('jsGo'))$('jsGo').onclick=function(){if(e.phaseAv==='jeu'){e.phase='jeu';delete e.phaseAv;jeuSauver();vNoel();return;}jeuDemarrer();};
  if(i===0&&!JEU.lu){JEU.lu=1;setTimeout(lire,300);}
}

/* ---------- 4. la partie ---------- */
function jeuBouts(e){var T=e.equipes.length,A=e.absents||[],min=Math.min.apply(null,e.equipes.map(function(q){return q.m.filter(function(n){return A.indexOf(n)<0;}).length;}));var b=Math.min(min,Math.floor(2*e.cfg.pistes/T));if(T*b%2)b--;return Math.max(1,b);}
function jeuPlateau(N){
  var P=[];for(var i=0;i<=N;i++)P.push({t:'n'});P[0]={t:'dep'};P[N]={t:'arr'};
  var libres=[];for(i=6;i<=N-4;i++)libres.push(i);libres=jeuMele(libres);var k=0;
  function pose(t,n,f){for(var j=0;j<n&&k<libres.length;j++){var x=libres[k++],c={t:t};if(f)f(c,x);P[x]=c;}}
  var r=N/200;
  pose('echelle',Math.round(7*r),function(c,x){c.v=Math.min(N-2,x+10+jeuRnd(18));});
  pose('tobog',Math.round(7*r),function(c,x){c.v=Math.max(1,x-10-jeuRnd(18));});
  pose('pass',Math.round(8*r),function(c,x){c.cache=1;c.v=jeuRnd(2)?Math.min(N-2,x+8+jeuRnd(22)):Math.max(1,x-8-jeuRnd(22));});
  pose('chance',Math.round(16*r));pose('piste',Math.round(16*r));
  pose('jaune',Math.round(7*r));pose('rouge',Math.round(3*r));pose('noir',1);
  pose('vest',Math.max(1,Math.round(3*r)));pose('kine',Math.max(1,Math.round(3*r)));pose('pere',Math.round(4*r));
  /* une échelle/un toboggan ne mène jamais sur une autre case spéciale */
  P.forEach(function(c,x){if(c.v!=null){var v=c.v,pas=c.v>x?1:-1;while(v>0&&v<N&&P[v].t!=='n')v+=pas;if(v>0&&v<N)c.v=v;}});
  return P;
}
function jeuDemarrer(){var e=jeuE();e.plateau=jeuPlateau(e.cfg.cases);e.equipes.forEach(function(q){q.pos=0;q.mods=[];q.joker=0;});e.hist=[];e.stats={};e.pioche={chance:jeuMele(JEU_CHANCE.map(function(_,i){return i;})),piste:jeuMele(JEU_PISTE.map(function(_,i){return i;}))};e.phase='jeu';e.tourFini=0;jeuNouveauTour();jSon('cloche');}
/* tirage des matchs d'un tour : chaque équipe tire b matchs, contre des équipes aussi variées que possible ; les tireurs tournent */
function jeuTirage(e){
  var T=e.equipes.length,b=jeuBouts(e),A=e.absents||[],H=e.renc||(e.renc={}),st=e.stats||(e.stats={});
  function cle(a,b){return a<b?a+'-'+b:b+'-'+a;}
  var best=null,bs=1e9;
  for(var essai=0;essai<1500;essai++){var deg=e.equipes.map(function(){return 0;}),paires=[],P=[];for(var i=0;i<T;i++)for(var j=i+1;j<T;j++)for(var r=0;r<b;r++)P.push([i,j,r]);
    P=jeuMele(P).sort(function(x,y){return (x[2]-y[2])||((H[cle(x[0],x[1])]||0)-(H[cle(y[0],y[1])]||0));});
    P.forEach(function(p){if(deg[p[0]]<b&&deg[p[1]]<b){deg[p[0]]++;deg[p[1]]++;paires.push([p[0],p[1]]);}});
    if(deg.some(function(d){return d!==b;}))continue;
    var sc=0,cnt={};paires.forEach(function(p){var k=cle(p[0],p[1]);cnt[k]=(cnt[k]||0)+1;sc+=Math.pow((H[k]||0)+cnt[k],2);});
    if(sc<bs){bs=sc;best=paires;}}
  if(!best){best=[];for(var i2=0;i2<T;i2+=2)if(i2+1<T)best.push([i2,i2+1]);}
  /* tireurs : ceux qui ont le moins tiré passent d'abord */
  var choisis=e.equipes.map(function(q,qi){var dispo=jeuMele(q.m.filter(function(n){return A.indexOf(n)<0;})).sort(function(x,y){return ((st[x]||{}).m||0)-((st[y]||{}).m||0);});var nb=best.filter(function(p){return p[0]===qi||p[1]===qi;}).length;return dispo.slice(0,nb);});
  var bestM=null,bm=1e9,R=e.vus||(e.vus={});
  for(var t=0;t<300;t++){var pile=choisis.map(function(l){return jeuMele(l);}),M=best.map(function(p){return {ea:p[0],eb:p[1],a:pile[p[0]].pop(),b:pile[p[1]].pop()};}),s2=0;M.forEach(function(m){s2+=(R[cle(m.a,m.b)]||0)*10;});if(s2<bm){bm=s2;bestM=M;}if(!bm)break;}
  var pistes=jeuMele(bestM.map(function(_,i){return i+1;}));bestM.forEach(function(m,i){m.p=pistes[i];});bestM.sort(function(x,y){return x.p-y.p;});
  var tirent={};bestM.forEach(function(m){tirent[m.a]=1;tirent[m.b]=1;});
  var repos=[];e.equipes.forEach(function(q){q.m.forEach(function(n){if(!tirent[n])repos.push(n);});});
  return {matchs:bestM,repos:repos};
}
function jeuNouveauTour(){var e=jeuE(),n=(e.tourFini||0)+1,t=jeuTirage(e);
  e.tour={n:n,matchs:t.matchs,repos:t.repos,etape:'matchs',mods:e.equipes.map(function(q){var m=q.mods||[];q.mods=[];return m;})};
  jeuSauver();vNoel();}
function jeuModsTxt(e,qi){return (e.tour.mods[qi]||[]).map(function(m){return m.c||m.t;});}
function jeuPartie(){
  var e=jeuE(),t=e.tour,et=t.etape;
  var h='<div class="jgame"><div class="jboard" id="jboard"></div><div class="jside">';
  h+='<div class="jtour">Tour <b>'+t.n+'</b> / '+e.cfg.tours+'</div>'+jeuClassementH(e);
  h+='<div class="jstep">';
  if(et==='matchs')h+='<div class="jrecu" id="jrecu"></div><button class="go" id="jVoirM">📋 Afficher les pistes</button><button class="btn" id="jChrono" style="width:100%;margin-top:6px">⏱ Chrono '+e.cfg.minutes+' min</button><button class="go" id="jSc" style="margin-top:6px">Saisir les scores ›</button>';
  else if(et==='scores')h+='<button class="go" id="jSc2">Contrôler les scores ›</button>';
  else if(et==='controle')h+='<button class="go" id="jGo">🎲 Lancer les dés et avancer</button>';
  else if(et==='bouge')h+='<button class="go" id="jGo">▶ Reprendre les déplacements</button>';
  else if(et==='fini')h+=(t.n>=e.cfg.tours||e.gagnant!=null?'<button class="go" id="jFin">🏆 Podium ›</button>':'')+(t.n<e.cfg.tours?'<button class="'+(e.gagnant!=null?'btn':'go')+'" id="jNext" style="width:100%;margin-top:6px">Tour suivant ›</button>':'');
  h+='</div></div></div>';
  $('jcorps').innerHTML=h;
  jeuBoardDessin();
  jeuRecus();
  if(et==='matchs'){$('jVoirM').onclick=function(){jeuPistesOv();};$('jChrono').onclick=jeuChrono;$('jSc').onclick=function(){t.etape='scores';jeuSauver();jeuPartie();};if(!JEU.vuM||JEU.vuM!==t.n){JEU.vuM=t.n;jeuPistesOv();}}
  if(et==='scores'){jeuScoresOv();$('jSc2').onclick=jeuScoresOv;}
  if(et==='controle'){jeuControleOv();$('jGo').onclick=jeuDeplacements;}
  if(et==='bouge')$('jGo').onclick=jeuDeplacements;
  if($('jNext'))$('jNext').onclick=function(){jeuNouveauTour();};
  if($('jFin'))$('jFin').onclick=function(){e.phase='fin';jeuSauver();vNoel();};
}
function jeuRecus(){var e=jeuE(),t=e&&e.tour,el=$('jrecu');if(!t||!el)return;var n=0;t.matchs.forEach(function(_,k){if(JEU.s.scores[t.n+'|'+k])n++;});el.textContent='📱 '+n+' / '+t.matchs.length+' scores reçus';}
function jeuClassementH(e){var L=e.equipes.map(function(q,i){return {q:q,i:i};}).sort(function(a,b){return b.q.pos-a.q.pos;});
  return '<div class="jcls">'+L.map(function(x,r){var q=x.q,m=(q.mods||[]).map(function(m){return m.c||'';}).filter(Boolean);return '<div class="jcl" style="--c:'+q.coul+'"><span class="jr">'+(r+1)+'</span><span class="jemb">'+q.emb+'</span><span class="jn">'+esc(q.nom)+(q.joker?' <small title="Joker vidéo">🃏</small>':'')+(m.length?'<small class="jmod">⚡ '+esc(m.join(' · '))+'</small>':'')+'</span><b>'+q.pos+'</b></div>';}).join('')+'</div>';}
/* plateau en serpentin, flèches des échelles/toboggans/passerelles révélées, pions */
function jeuGeo(N,W,H){var M=N+1,best=null;for(var C=6;C<=40;C++){var R=Math.ceil(M/C),s=Math.min(W/C,H/R);if(!best||s>best.s)best={C:C,R:R,s:Math.floor(s)};}return best;}
function jeuXY(i,g){var r=Math.floor(i/g.C),c=r%2?g.C-1-(i%g.C):i%g.C;return {x:c*g.s,y:(g.R-1-r)*g.s};}
function jeuBoardDessin(){
  var e=jeuE(),B=$('jboard');if(!B||!e.plateau)return;var N=e.cfg.cases,P=e.plateau;
  var W=B.clientWidth||800,H=Math.max(360,window.innerHeight-(JEU.ecran?80:110));
  var g=jeuGeo(N,W,H);JEU.g=g;B.style.height=(g.R*g.s)+'px';
  var h='<div class="jgrid" style="width:'+(g.C*g.s)+'px;height:'+(g.R*g.s)+'px;--s:'+g.s+'px">';
  P.forEach(function(c,i){var p=jeuXY(i,g),T=c.cache&&!(e.revele&&e.revele[i])?JEU_CASES.n:JEU_CASES[c.t]||JEU_CASES.n;h+='<div class="jc'+(c.t==='arr'?' jarr':'')+'" id="jc'+i+'" style="left:'+p.x+'px;top:'+p.y+'px;'+(T.c?'background:'+T.c:'')+'" title="'+esc(T.l)+'"><small>'+i+'</small>'+(T.i?'<span>'+T.i+'</span>':'')+'</div>';});
  var sv='<svg class="jsvg" width="'+(g.C*g.s)+'" height="'+(g.R*g.s)+'"><defs><marker id="jah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="context-stroke"/></marker></defs>';
  P.forEach(function(c,i){if(c.v==null)return;if(c.cache&&!(e.revele&&e.revele[i]))return;var a=jeuXY(i,g),b=jeuXY(c.v,g),s2=g.s/2,col=c.t==='echelle'?'#16a34a':c.t==='tobog'?'#4f46e5':'#9333ea',mx=(a.x+b.x)/2+(a.y-b.y)*0.12,my=(a.y+b.y)/2-(b.x-a.x)*0.06;
    sv+='<path d="M'+(a.x+s2)+','+(a.y+s2)+' Q'+(mx+s2)+','+(my+s2)+' '+(b.x+s2)+','+(b.y+s2)+'" stroke="'+col+'" stroke-width="'+Math.max(2,g.s/16)+'" fill="none" stroke-dasharray="'+(c.t==='echelle'?'':'6 4')+'" marker-end="url(#jah)" opacity=".6"/>';});
  h+=sv+'</svg>';
  e.equipes.forEach(function(q,i){h+='<div class="jpi" id="jpi'+i+'" style="--c:'+q.coul+'">'+q.emb+'</div>';});
  B.innerHTML=h+'</div>';
  e.equipes.forEach(function(q,i){jeuPionPlace(i,q.pos,true);});
}
function jeuPionPlace(i,pos,sansAnim){var e=jeuE(),g=JEU.g,el=$('jpi'+i);if(!g||!el)return;var p=jeuXY(pos,g),meme=e.equipes.map(function(q,k){return k;}).filter(function(k){return (k===i?pos:e.equipes[k].posAff!=null?e.equipes[k].posAff:e.equipes[k].pos)===pos;}),r=meme.indexOf(i),n=meme.length,sz=g.s*(n>1?0.5:0.7);
  e.equipes[i].posAff=pos;
  var ox=n>1?(r%2)*(g.s*0.48)+g.s*0.02:(g.s-sz)/2,oy=n>1?Math.floor(r/2)*(g.s*0.48)+g.s*0.04:(g.s-sz)/2;if(n>4){ox=(r%3)*(g.s*0.32);oy=Math.floor(r/3)*(g.s*0.32);sz=g.s*0.34;}
  if(sansAnim)el.style.transition='none';el.style.width=el.style.height=sz+'px';el.style.fontSize=(sz*0.62)+'px';el.style.transform='translate('+(p.x+ox)+'px,'+(p.y+oy)+'px)';if(sansAnim){void el.offsetWidth;el.style.transition='';}}
async function jeuMarche(i,de,a){var pas=a>de?1:-1,n=Math.abs(a-de),dt=n>25?70:n>12?110:160;for(var p=de+pas;pas>0?p<=a:p>=a;p+=pas){jeuPionPlace(i,p);var el=$('jpi'+i);if(el){el.classList.remove('hop');void el.offsetWidth;el.classList.add('hop');}jSon('pas');await jAttendre(dt);}}
async function jeuGlisse(i,a){var el=$('jpi'+i);if(el)el.classList.add('vole');jeuPionPlace(i,a);await jAttendre(900);if(el)el.classList.remove('vole');}

/* superpositions (pistes, scores, contrôle, dés, cartes) */
function jOv(html,cl){var o=$('jov');if(!o)return;o.className='jov '+(cl||'');o.innerHTML='<div class="jovc">'+html+'</div>';o.onclick=function(ev){if(ev.target===o&&!JEU.anim)jOvFerme();};}
function jOvFerme(){var o=$('jov');if(o){o.className='jov hide';o.innerHTML='';}}
function jeuPistesH(e,moi){var t=e.tour;return '<div class="jpis">'+t.matchs.map(function(m,k){var qa=e.equipes[m.ea],qb=e.equipes[m.eb],ma=jeuModsTxt(e,m.ea),mb=jeuModsTxt(e,m.eb),me=moi&&(m.a===moi||m.b===moi);
    return '<div class="jpm'+(me?' moi':'')+'"><div class="jpno">Piste '+m.p+'</div><div class="jpt" style="--c:'+qa.coul+'">'+jeuAvH(m.a)+'<div><b>'+esc(jeuCourt(m.a))+'</b><small>'+qa.emb+' '+esc(qa.nom)+'</small>'+(ma.length?'<em>⚡ '+esc(ma.join(' · '))+'</em>':'')+'</div></div><div class="jvs">⚔</div><div class="jpt" style="--c:'+qb.coul+'">'+jeuAvH(m.b)+'<div><b>'+esc(jeuCourt(m.b))+'</b><small>'+qb.emb+' '+esc(qb.nom)+'</small>'+(mb.length?'<em>⚡ '+esc(mb.join(' · '))+'</em>':'')+'</div></div></div>';}).join('')+'</div>'
  +(t.repos.length?'<div class="jrep">😴 Au repos : '+t.repos.map(function(n){return jeuAvH(n,'sm')+' '+esc(jeuCourt(n));}).join(' · ')+'</div>':'');}
function jeuPistesOv(){var e=jeuE();jOv('<div class="jovt">Tour '+e.tour.n+' · les matchs</div>'+jeuPistesH(e)+'<div class="row" style="gap:8px;justify-content:center;margin-top:14px"><button class="btn" id="joC">⏱ Chrono '+e.cfg.minutes+' min</button><button class="btn" id="joX">Voir le plateau</button></div>','large');
  $('joX').onclick=jOvFerme;$('joC').onclick=jeuChrono;jSon('cloche');}
function jeuChrono(){var e=jeuE(),fin=Date.now()+e.cfg.minutes*60000;clearInterval(JEU.chrono);jSon('buzz');jDire('Allez !');
  jOv('<div class="jovt">Tour '+e.tour.n+'</div><div class="jchr" id="jchr"></div><div class="row" style="gap:8px;justify-content:center"><button class="btn" id="jcP">Pistes</button><button class="btn" id="jcS">Stop</button></div>','large');
  function maj(){var r=Math.max(0,fin-Date.now()),el=$('jchr');if(!el){clearInterval(JEU.chrono);return;}el.textContent=Math.floor(r/60000)+':'+('0'+Math.floor(r/1000)%60).slice(-2);el.classList.toggle('fin',r<60000);if(r<=0){clearInterval(JEU.chrono);jSon('buzz');jDire('Halte ! Fin du tour.');}}
  maj();JEU.chrono=setInterval(maj,500);$('jcS').onclick=function(){clearInterval(JEU.chrono);jOvFerme();};$('jcP').onclick=function(){jeuPistesOv();};}
function jeuScoresOv(){var e=jeuE(),t=e.tour,S=JEU.s.scores||{};
  jOv('<div class="jovt">Tour '+t.n+' · scores <span class="mut" style="font-size:.6em">les scores saisis sur les téléphones arrivent tout seuls</span></div><div class="jsct">'+t.matchs.map(function(m,k){var v=t.sc&&t.sc[k]||S[t.n+'|'+k]||null;return '<div class="jscr" data-k="'+k+'"><span class="jpno">P'+m.p+'</span><span class="jsn" style="--c:'+e.equipes[m.ea].coul+'">'+jeuAvH(m.a,'sm')+esc(jeuCourt(m.a))+'</span><input type="number" min="0" max="20" inputmode="numeric" data-s="a" value="'+(v?v[0]:'')+'"><span>–</span><input type="number" min="0" max="20" inputmode="numeric" data-s="b" value="'+(v?v[1]:'')+'"><span class="jsn r" style="--c:'+e.equipes[m.eb].coul+'">'+esc(jeuCourt(m.b))+jeuAvH(m.b,'sm')+'</span><small class="jsrc">'+(v&&v[2]?'📱':'')+'</small></div>';}).join('')+'</div><div class="msg" id="jscM"></div><div class="row" style="gap:8px;justify-content:center;margin-top:10px"><button class="btn" id="jscX">Fermer</button><button class="go" id="jscOk" style="width:auto">Valider les scores ›</button></div>','large');
  $('jscX').onclick=jOvFerme;
  [].forEach.call(document.querySelectorAll('.jscr input'),function(x){x.oninput=function(){var r=x.closest('.jscr'),k=+r.dataset.k;t.sc=t.sc||{};t.sc[k]=[r.querySelector('[data-s=a]').value,r.querySelector('[data-s=b]').value,''];};});
  $('jscOk').onclick=function(){var L=[],man=0;[].forEach.call(document.querySelectorAll('.jscr'),function(r){var a=r.querySelector('[data-s=a]').value,b=r.querySelector('[data-s=b]').value;if(a===''||b==='')man++;L.push([+a||0,+b||0]);});
    if(man&&!confirm(man+' match'+(man>1?'s':'')+' sans score (compté'+(man>1?'s':'')+' 0-0). Continuer ?'))return;
    t.sc=L;t.etape='controle';jeuSauver();jeuPartie();};}
function jeuScoresMaj(){var e=jeuE(),t=e.tour,S=JEU.s.scores||{};[].forEach.call(document.querySelectorAll('.jscr'),function(r){var k=+r.dataset.k,v=S[t.n+'|'+k],a=r.querySelector('[data-s=a]'),b=r.querySelector('[data-s=b]');if(v&&a.value===''&&b.value===''){a.value=v[0];b.value=v[1];r.querySelector('.jsrc').textContent='📱';r.classList.add('neuf');}});}
function jeuTotaux(e){var t=e.tour,R=e.equipes.map(function(q,i){var mods=(t.mods[i]||[]).map(function(m){return m.mod;});return {i:i,t:0,v:0,m:0,x2:mods.indexOf('x2')>=0,demi:mods.indexOf('demi')>=0,de2:mods.indexOf('de2')>=0,sansde:mods.indexOf('sansde')>=0};});
  t.matchs.forEach(function(m,k){var s=t.sc[k]||[0,0];R[m.ea].t+=s[0];R[m.eb].t+=s[1];R[m.ea].m++;R[m.eb].m++;if(s[0]>s[1])R[m.ea].v++;else if(s[1]>s[0])R[m.eb].v++;});
  R.forEach(function(r){r.av=r.x2?r.t*2:r.demi?Math.ceil(r.t/2):r.t;});return R;}
function jeuControleOv(){var e=jeuE(),R=jeuTotaux(e);
  jOv('<div class="jovt">Tour '+e.tour.n+' · contrôle</div><div class="jctl">'+R.map(function(r){var q=e.equipes[r.i];return '<div class="jctr" style="--c:'+q.coul+'"><span class="jemb">'+q.emb+'</span><b>'+esc(q.nom)+'</b><span>'+r.v+' victoire'+(r.v>1?'s':'')+' / '+r.m+'</span><span class="jbig">'+r.t+' touches</span>'+(r.x2?'<em>×2 → '+r.av+'</em>':r.demi?'<em>÷2 → '+r.av+'</em>':'')+(r.de2?'<em>🎲🎲</em>':r.sansde?'<em>pas de dé</em>':'')+'</div>';}).join('')+'</div>'
    +'<details style="margin-top:10px"><summary class="mut sm">Détail des matchs</summary>'+e.tour.matchs.map(function(m,k){var s=e.tour.sc[k];return '<div class="sm">P'+m.p+' · '+esc(jeuCourt(m.a))+' <b>'+s[0]+'-'+s[1]+'</b> '+esc(jeuCourt(m.b))+'</div>';}).join('')+'</details>'
    +'<div class="row" style="gap:8px;justify-content:center;margin-top:12px"><button class="btn" id="jcoB">‹ Corriger les scores</button><button class="go" id="jcoG" style="width:auto">🎲 Lancer les dés et avancer</button></div>','large');
  $('jcoB').onclick=function(){e.tour.etape='scores';jeuSauver();jeuPartie();};$('jcoG').onclick=jeuDeplacements;}
function jeuDeHtml(){return '<div class="jdes"><div class="jde" id="jde"><i class="f1">⚀</i><i class="f2">⚁</i><i class="f3">⚂</i><i class="f4">⚃</i><i class="f5">⚄</i><i class="f6">⚅</i></div></div>';}
async function jeuLanceDe(lib){var v=jeuRnd(6)+1;jOv('<div class="jovt">'+lib+'</div>'+jeuDeHtml()+'<div class="jdv" id="jdv"></div>');jSon('de');var d=$('jde');d.classList.add('roule');await jAttendre(1100);
  var rot={1:'rotateX(0) rotateY(0)',2:'rotateY(-90deg)',3:'rotateY(180deg)',4:'rotateY(90deg)',5:'rotateX(-90deg)',6:'rotateX(90deg)'};d.classList.remove('roule');d.style.transform=rot[v];await jAttendre(500);$('jdv').textContent=v;return v;}
function jeuCarte(type,qi){var e=jeuE(),pi=e.pioche[type];if(!pi.length)pi=e.pioche[type]=jeuMele((type==='chance'?JEU_CHANCE:JEU_PISTE).map(function(_,i){return i;}));return (type==='chance'?JEU_CHANCE:JEU_PISTE)[pi.shift()];}
async function jeuMontreCarte(type,c,q){jSon('carte');jOv('<div class="jcarte '+type+'"><div class="jcin"><div class="jcd">'+(type==='chance'?'🎁':'⚡')+'</div><div class="jcf"><div class="jck">'+(type==='chance'?'Carte chance':'Carte piste')+'</div><div class="jctx">'+esc(c.t).replace(/(\d)-(\d)/g,'$1&#8209;$2')+'</div><div class="jcq" style="color:'+q.coul+'">'+q.emb+' '+esc(q.nom)+'</div></div></div></div>');await jAttendre(60);var x=document.querySelector('.jcarte');if(x)x.classList.add('tourne');jDire(c.t);await jAttendre(3600);}
async function jeuAnnonce(html,ms,dire){jOv(html);if(dire)jDire(dire);await jAttendre(ms||2200);}
function jeuPen(q){if(q.joker){q.joker=0;return true;}return false;}
async function jeuDeplacements(){
  if(JEU.anim)return;var e=jeuE(),t=e.tour,N=e.cfg.cases,P=e.plateau,R=jeuTotaux(e);JEU.anim=true;
  if(t.etape!=='bouge'){t.etape='bouge';t.fait=[];t.res={};}
  var ordre=e.equipes.map(function(q,i){return i;}).sort(function(a,b){return e.equipes[a].pos-e.equipes[b].pos;});
  try{for(var oi=0;oi<ordre.length;oi++){var i=ordre[oi];if(t.fait.indexOf(i)>=0)continue;var q=e.equipes[i],r=R[i],dep=q.pos,ev=[];
    if(VIEW!=='noel')break;
    await jeuAnnonce('<div class="jeqan" style="--c:'+q.coul+'"><span class="jemb">'+q.emb+'</span><b>'+esc(q.nom)+'</b><div class="jbig">'+r.t+' touches'+(r.x2?' ×2':r.demi?' ÷2':'')+'</div></div>',1500,q.nom+' : '+r.av+' touches');
    var de=0;if(r.sansde){await jeuAnnonce('<div class="jovt">🩹 Pause kiné</div><div>Pas de dé pour '+esc(q.nom)+'</div>',1500);}else{de=await jeuLanceDe('🎲 '+esc(q.nom));await jAttendre(700);if(r.de2){var d2=await jeuLanceDe('🎲 Deuxième dé');de+=d2;await jAttendre(600);}}
    var tot=r.av+de;jOv('<div class="jeqan" style="--c:'+q.coul+'"><span class="jemb">'+q.emb+'</span><b>'+esc(q.nom)+'</b><div class="jbig">'+r.av+' + '+de+' = '+tot+' cases</div></div>');jDire('Plus '+de+'. '+tot+' cases.');await jAttendre(1300);jOvFerme();
    var a=Math.min(N,dep+tot);await jeuMarche(i,dep,a);q.pos=a;ev.push('+'+tot);
    if(a<N)await jeuEffet(i,ev,0);
    if(q.pos>=N&&e.gagnant==null){e.gagnant=i;jSon('fanfare');jeuConfettis();await jeuAnnonce('<div class="jovt">🏆 '+esc(q.nom)+' a atteint l\'arrivée !</div>',3500,q.nom+' a gagné !');}
    t.res[i]={de:de,t:r.t,av:r.av,a:dep,b:q.pos,ev:ev};t.fait.push(i);
    (t.matchs||[]).forEach(function(m,k){var s=t.sc[k];if(!t.statOk){[['a',0,1],['b',1,0]].forEach(function(z){var n=m[z[0]],S=e.stats[n]=e.stats[n]||{m:0,v:0,t:0,r:0};S.m++;S.t+=s[z[1]];S.r+=s[z[2]];if(s[z[1]]>s[z[2]])S.v++;});
        var cl=m.a<m.b?m.a+'-'+m.b:m.b+'-'+m.a;e.vus[cl]=(e.vus[cl]||0)+1;var ck=m.ea<m.eb?m.ea+'-'+m.eb:m.eb+'-'+m.ea;e.renc[ck]=(e.renc[ck]||0)+1;}});
    t.statOk=1;
    jeuSauver();var side=document.querySelector('.jcls');if(side)side.outerHTML=jeuClassementH(e);
  }
  if(t.fait.length===e.equipes.length){t.etape='fini';e.tourFini=t.n;e.hist=e.hist||[];e.hist.push({n:t.n,res:t.res});await jeuSauver();
    jeuRecapOv();}
  }finally{JEU.anim=false;}
  if(t.etape==='fini')jeuPartieSansOv();
}
function jeuPartieSansOv(){var o=$('jov'),keep=o&&o.innerHTML;var html=o?o.innerHTML:'',cl=o?o.className:'';jeuPartie();if(keep){o=$('jov');o.innerHTML=html;o.className=cl;o.onclick=function(ev){if(ev.target===o)jOvFerme();};var b=$('jrOk');if(b)b.onclick=jOvFerme;}}
function jeuRecapOv(){var e=jeuE(),t=e.tour;
  jOv('<div class="jovt">Fin du tour '+t.n+'</div><div class="jctl">'+e.equipes.map(function(q,i){var r=t.res[i]||{};return '<div class="jctr" style="--c:'+q.coul+'"><span class="jemb">'+q.emb+'</span><b>'+esc(q.nom)+'</b><span>'+r.t+' touches + 🎲 '+r.de+'</span><span>'+r.a+' → <b>'+r.b+'</b></span><em>'+esc((r.ev||[]).slice(1).join(' · '))+'</em></div>';}).join('')+'</div><div class="row" style="justify-content:center;margin-top:12px"><button class="go" id="jrOk" style="width:auto">OK</button></div>','large');
  $('jrOk').onclick=jOvFerme;}
async function jeuEffet(i,ev,prof){
  var e=jeuE(),q=e.equipes[i],N=e.cfg.cases,c=e.plateau[q.pos],T=JEU_CASES[c.t]||{},p=q.pos;
  if(c.t==='echelle'){jSon('monte');await jeuAnnonce('<div class="jovt">🪜 Échelle !</div><div>'+esc(q.nom)+' monte à la case '+c.v+'</div>',1600,'Échelle !');jOvFerme();await jeuGlisse(i,c.v);q.pos=c.v;ev.push('🪜 '+p+'→'+c.v);}
  else if(c.t==='tobog'){jSon('descend');await jeuAnnonce('<div class="jovt">🛷 Toboggan !</div><div>'+esc(q.nom)+(q.joker?' utilise son joker vidéo 🃏':' redescend à la case '+c.v)+'</div>',1800,'Toboggan !');jOvFerme();if(!jeuPen(q)){await jeuGlisse(i,c.v);q.pos=c.v;ev.push('🛷 '+p+'→'+c.v);}else ev.push('🃏 joker');}
  else if(c.t==='pass'){e.revele=e.revele||{};e.revele[p]=1;jeuBoardDessin();var av=c.v>p;jSon(av?'monte':'descend');await jeuAnnonce('<div class="jovt">❓ Passerelle cachée !</div><div style="font-size:1.3em">'+(av?'Elle vous propulse':'Elle vous renvoie')+' à la case <b>'+c.v+'</b></div>',2200,'Passerelle cachée !');jOvFerme();if(av||!jeuPen(q)){await jeuGlisse(i,c.v);q.pos=c.v;ev.push('❓ '+p+'→'+c.v);}else ev.push('🃏 joker');}
  else if(c.t==='jaune'||c.t==='rouge'||c.t==='noir'){var n=c.t==='jaune'?5:c.t==='rouge'?15:40;jSon('mal');await jeuAnnonce('<div class="jovt" style="font-size:3em">'+T.i+'</div><div class="jovt">'+T.l+' !</div><div>'+(q.joker?esc(q.nom)+' utilise son joker vidéo 🃏':n+' cases en arrière')+'</div>',2000,T.l);jOvFerme();if(!jeuPen(q)){var b=Math.max(0,p-n);await jeuMarche(i,p,b);q.pos=b;ev.push(T.i+' −'+n);}else ev.push('🃏 joker');}
  else if(c.t==='vest'){q.mods.push({mod:'demi',c:'Vestiaire : touches ÷2'});jSon('mal');await jeuAnnonce('<div class="jovt">🧊 Vestiaire</div><div>Au prochain tour, les touches de '+esc(q.nom)+' comptent moitié.</div>',2200,'Vestiaire');ev.push('🧊');}
  else if(c.t==='kine'){q.mods.push({mod:'sansde',c:'Pause kiné : pas de dé'});await jeuAnnonce('<div class="jovt">🩹 Pause kiné</div><div>Pas de dé pour '+esc(q.nom)+' au prochain tour.</div>',2200,'Pause kiné');ev.push('🩹');}
  else if(c.t==='pere'&&!prof){jSon('cloche');await jeuAnnonce('<div class="jovt">🎅 Ho ho ho !</div><div>Le Père Noël offre un dé à '+esc(q.nom)+'</div>',1600,'Ho ho ho ! Un dé en cadeau.');var d=await jeuLanceDe('🎅 Dé cadeau');await jAttendre(600);jOvFerme();var a=Math.min(N,p+d);await jeuMarche(i,p,a);q.pos=a;ev.push('🎅 +'+d);}
  else if(c.t==='chance'){var k=jeuCarte('chance',i);await jeuMontreCarte('chance',k,q);jOvFerme();ev.push('🎁 '+k.t);await jeuChance(i,k,ev);}
  else if(c.t==='piste'){var k2=jeuCarte('piste',i);await jeuMontreCarte('piste',k2,q);jOvFerme();q.mods.push(k2);ev.push('⚡ '+(k2.c||k2.t));}
  /* embuscade : on s'arrête sur la case d'une autre équipe */
  var autres=e.equipes.map(function(_,k){return k;}).filter(function(k){return k!==i&&e.equipes[k].pos===q.pos;});
  if(autres.length&&q.pos>0&&q.pos<N&&!prof){var o=autres[0],qo=e.equipes[o];jSon('buzz');
    var g=await new Promise(function(ok){jOv('<div class="jovt">⚔️ Embuscade !</div><div style="margin-bottom:12px">Duel d\'une touche entre les capitaines de <b style="color:'+q.coul+'">'+esc(q.nom)+'</b> et <b style="color:'+qo.coul+'">'+esc(qo.nom)+'</b>. Qui a gagné ?</div><div class="row" style="gap:10px;justify-content:center"><button class="go" id="jem1" style="width:auto;background:'+q.coul+'">'+q.emb+' '+esc(q.nom)+'</button><button class="go" id="jem2" style="width:auto;background:'+qo.coul+'">'+qo.emb+' '+esc(qo.nom)+'</button></div>');jDire('Embuscade ! Duel d\'une touche entre les capitaines.');$('jem1').onclick=function(){ok(i);};$('jem2').onclick=function(){ok(o);};});
    jOvFerme();var perd=g===i?o:i,G=e.equipes[g],Pe=e.equipes[perd];jSon('fanfare');
    var ga=Math.min(N,G.pos+5),pb=Math.max(0,Pe.pos-5);await jeuMarche(g,G.pos,ga);G.pos=ga;await jeuMarche(perd,Pe.pos,pb);Pe.pos=pb;ev.push('⚔️ '+(g===i?'gagnée +5':'perdue −5'));var tr=e.tour.res&&e.tour.res[o];if(tr)tr.ev.push('⚔️ '+(g===o?'gagnée +5':'perdue −5'));}
}
async function jeuChance(i,k,ev){var e=jeuE(),q=e.equipes[i],N=e.cfg.cases,p=q.pos;
  if(k.av){if(k.av<0&&jeuPen(q)){await jeuAnnonce('<div class="jovt">🃏 Joker vidéo utilisé !</div>',1500);return;}var a=Math.max(0,Math.min(N,p+k.av));await jeuMarche(i,p,a);q.pos=a;}
  else if(k.tete){var m=Math.max.apply(null,e.equipes.map(function(x){return x.pos;}));if(m>p){await jeuGlisse(i,m);q.pos=m;}}
  else if(k.swap){var dev=e.equipes.map(function(x,j){return j;}).filter(function(j){return e.equipes[j].pos>p;}).sort(function(a,b){return e.equipes[a].pos-e.equipes[b].pos;})[0];if(dev!=null){var Q=e.equipes[dev],pp=Q.pos;Q.pos=p;q.pos=pp;jeuPionPlace(dev,p);await jeuGlisse(i,pp);}}
  else if(k.de){var d=await jeuLanceDe('🎲 Relance');await jAttendre(500);jOvFerme();var a2=Math.min(N,p+d);await jeuMarche(i,p,a2);q.pos=a2;}
  else if(k.joker){q.joker=1;}
  else if(k.mod){q.mods.push({mod:k.mod,c:k.mod==='de2'?'Dé double':k.t});}
  else if(k.tetem){var mx=Math.max.apply(null,e.equipes.map(function(x){return x.pos;}));for(var j=0;j<e.equipes.length;j++){var x=e.equipes[j];if(x.pos===mx&&mx>0){if(jeuPen(x))continue;var b=Math.max(0,x.pos-k.tetem);await jeuMarche(j,x.pos,b);x.pos=b;}}}
  else if(k.tous){for(var j2=0;j2<e.equipes.length;j2++){var y=e.equipes[j2],b2=Math.min(N,y.pos+k.tous);jeuPionPlace(j2,b2);y.pos=b2;}jSon('monte');await jAttendre(700);}
  if(q.pos<N&&q.pos!==p&&e.plateau[q.pos].t!=='n'&&!k.tete&&!k.swap)await jeuEffet(i,ev,1);
}

/* ---------- 5. podium ---------- */
function jeuPodium(){var e=jeuE(),L=e.equipes.map(function(q,i){return {q:q,i:i};}).sort(function(a,b){return (b.i===e.gagnant)-(a.i===e.gagnant)||b.q.pos-a.q.pos;}),S=e.stats||{};
  var J=Object.keys(S).map(function(n){return {n:n,s:S[n]};});
  function top(f,lib){var x=J.slice().sort(function(a,b){return f(b.s)-f(a.s);})[0];return x?'<div class="jaw">'+jeuAvH(x.n)+'<div><small>'+lib+'</small><b>'+esc(jeuCourt(x.n))+'</b><span>'+f(x.s)+'</span></div></div>':'';}
  var h='<div class="jpod">'+[1,0,2].map(function(r){var x=L[r];if(!x)return '<div></div>';return '<div class="jpd p'+(r+1)+'" style="--c:'+x.q.coul+'"><div class="jemb">'+x.q.emb+'</div><b>'+esc(x.q.nom)+'</b><div class="jmbs">'+x.q.m.map(function(n){return jeuAvH(n,'sm');}).join('')+'</div><div class="jmar">'+(r+1)+'</div><small>case '+x.q.pos+'</small></div>';}).join('')+'</div>';
  h+=(L.length>3?'<div class="jcls" style="max-width:520px;margin:10px auto">'+L.slice(3).map(function(x,r){return '<div class="jcl" style="--c:'+x.q.coul+'"><span class="jr">'+(r+4)+'</span><span class="jemb">'+x.q.emb+'</span><span class="jn">'+esc(x.q.nom)+'</span><b>'+x.q.pos+'</b></div>';}).join('')+'</div>':'');
  h+='<div class="jaws">'+top(function(s){return s.t;},'Le plus de touches mises')+top(function(s){return s.v;},'Le plus de victoires')+top(function(s){return s.m?Math.round((s.t-s.r)/s.m*10)/10:0;},'Meilleur indice par match')+'</div>';
  $('jcorps').innerHTML=h;if(!JEU.podium){JEU.podium=1;jSon('fanfare');jeuConfettis();jDire('Bravo aux '+L[0].q.nom+' ! Joyeux Noël à tous !');}}

/* ---------- téléphones des tireurs ---------- */
function jeuTel(){
  var s=JEU.s,e=s.etat,moi=s.moi,ins=(s.inscrits||[]).filter(function(j){return j.nom===moi;})[0],ph=e?e.phase:'inscription',h='';
  if(!ins&&ph==='inscription'||JEU.chAv){var cur=ins||{av:'',surnom:''},av=JEU.avSel||cur.av;
    h+='<div class="jpan"><div class="jh2">'+(ins?'Mon avatar':'Inscrivez-vous !')+'</div><div class="mut">Lundi 14 décembre, 16h30 : grand jeu de l\'oie de Noël, par équipes, avec des matchs en 5 touches. Choisissez votre avatar :</div><div class="javs">'+JEU_AV.map(function(a){return '<button class="'+(a===av?'on':'')+'" data-a="'+a+'">'+a+'</button>';}).join('')+'</div>'
      +'<span class="lab">Votre surnom pour le jeu (facultatif)</span><input id="jSur" maxlength="20" value="'+esc(cur.surnom||'')+'" placeholder="'+esc(jeuCourt(moi))+'"><button class="go" id="jIns">'+(ins?'Enregistrer':'Je m\'inscris')+'</button><div class="msg" id="jInsM"></div></div>';
    $('jcorps').innerHTML=h;
    [].forEach.call(document.querySelectorAll('.javs button'),function(b){b.onclick=function(){JEU.avSel=b.dataset.a;[].forEach.call(document.querySelectorAll('.javs button'),function(x){x.classList.toggle('on',x===b);});};});
    $('jIns').onclick=function(){var a=JEU.avSel||cur.av;if(!a){$('jInsM').className='msg err';$('jInsM').textContent='Choisissez un avatar.';return;}var b=this;b.disabled=true;
      runReseau('jeuInscrire',[KEY,a,$('jSur').value.trim()]).then(function(){JEU.chAv=false;JEU.avSel=null;s.inscrits=(s.inscrits||[]).filter(function(j){return j.nom!==moi;}).concat([{nom:moi,av:a,surnom:$('jSur').value.trim()}]);jSon('cloche');vNoel();}).catch(function(x){b.disabled=false;$('jInsM').className='msg err';$('jInsM').textContent=x.message;});};
    return;}
  if(ph==='inscription'){h+='<div class="jpan jc1">'+jeuAvH(moi,'xl','#1f3f94')+'<div class="jh2">Vous êtes inscrit !</div><div class="mut">'+esc(ins.surnom||jeuCourt(moi))+' · rendez-vous lundi 14 décembre à 16h30. Les équipes seront tirées au sort par chapeaux (classement national senior).</div><button class="btn sm" id="jChg">Changer d\'avatar</button></div>'
     +'<div class="jpan"><div class="jh2">Déjà inscrits <span class="jcnt">'+s.inscrits.length+'</span></div><div class="jins">'+s.inscrits.map(function(j){return '<div class="jin">'+jeuAvH(j.nom,'','#1f3f94')+'<div><b>'+esc(j.surnom||jeuCourt(j.nom))+'</b></div></div>';}).join('')+'</div></div>';
    $('jcorps').innerHTML=h;$('jChg').onclick=function(){JEU.chAv=true;vNoel();};return;}
  var qi=jeuEqDe(moi),q=qi>=0?e.equipes[qi]:null;
  if(q)h+='<div class="jpan jmyeq" style="--c:'+q.coul+'"><div class="jeqh"><span class="jemb">'+q.emb+'</span><b>'+esc(q.nom)+'</b>'+(e.plateau?'<span class="jcase">case '+q.pos+' / '+e.cfg.cases+'</span>':'')+'</div><div class="jmbs">'+q.m.map(function(n){return '<span>'+jeuAvH(n,'sm')+' '+esc(jeuCourt(n))+'</span>';}).join('')+'</div></div>';
  if(ph==='jeu'&&e.tour){var t=e.tour,k=-1;t.matchs.forEach(function(m,j){if(m.a===moi||m.b===moi)k=j;});
    if(k>=0&&t.etape!=='fini'){var m=t.matchs[k],jeA=m.a===moi,adv=jeA?m.b:m.a,qa=e.equipes[jeA?m.eb:m.ea],sc=s.scores[t.n+'|'+k],mods=jeuModsTxt(e,jeA?m.ea:m.eb),modsA=jeuModsTxt(e,jeA?m.eb:m.ea);
      h+='<div class="jpan jmon"><div class="jh2">Tour '+t.n+' · <span class="jpbig">Piste '+m.p+'</span></div><div class="jvsl">'+jeuAvH(moi,'lg')+'<span>contre</span>'+jeuAvH(adv,'lg')+'</div><div class="jc1"><b>'+esc(adv)+'</b><div class="mut">'+qa.emb+' '+esc(qa.nom)+'</div></div>'
        +(mods.length?'<div class="jmod2">⚡ Pour votre équipe : '+esc(mods.join(' · '))+'</div>':'')+(modsA.length?'<div class="jmod2 adv">⚡ Pour l\'adversaire : '+esc(modsA.join(' · '))+'</div>':'');
      if(t.etape==='matchs'||t.etape==='scores'){var v=sc?(jeA?[sc[0],sc[1]]:[sc[1],sc[0]]):['',''];h+='<div class="jh3">Score du match</div><div class="jsaisie"><label>Moi<input type="number" id="jsM" min="0" max="20" inputmode="numeric" value="'+v[0]+'"></label><span>–</span><label>'+esc(jeuCourt(adv))+'<input type="number" id="jsA" min="0" max="20" inputmode="numeric" value="'+v[1]+'"></label></div><button class="go" id="jsOk">'+(sc?'Corriger le score':'Envoyer le score')+'</button><div class="msg'+(sc?' okm':'')+'" id="jsMsg">'+(sc?'Score reçu ✓ ('+(jeA?sc[0]+'-'+sc[1]:sc[1]+'-'+sc[0])+')':'')+'</div>';}
      else h+='<div class="mut" style="margin-top:8px">Scores en cours de contrôle à l\'écran.</div>';
      h+='</div>';}
    else if(t.etape!=='fini'&&qi>=0)h+='<div class="jpan jc1"><div style="font-size:42px">😴</div><div class="jh2">Au repos pour le tour '+t.n+'</div><div class="mut">Encouragez votre équipe !</div></div>';
    else h+='<div class="jpan jc1"><div class="jh2">Tour '+t.n+' terminé</div><div class="mut">Regardez le grand écran : le prochain tirage arrive.</div></div>';
    h+='<div class="jpan"><div class="jh2">Classement</div>'+jeuClassementH(e)+'</div>';}
  else if(ph==='equipes'||ph==='regles')h+='<div class="jpan jc1"><div class="mut">Regardez le grand écran : présentation des équipes et des règles.</div></div>';
  else if(ph==='fin'){var L=e.equipes.slice().sort(function(a,b){return b.pos-a.pos;});h+='<div class="jpan jc1"><div style="font-size:42px">🏆</div><div class="jh2">Bravo aux '+esc((e.gagnant!=null?e.equipes[e.gagnant]:L[0]).nom)+' !</div><div class="mut">Joyeux Noël à tous 🎄</div></div><div class="jpan">'+jeuClassementH(e)+'</div>';}
  $('jcorps').innerHTML=h;
  if($('jsOk'))$('jsOk').onclick=function(){var a=$('jsM').value,b=$('jsA').value;if(a===''||b===''){$('jsMsg').className='msg err';$('jsMsg').textContent='Entrez les deux scores.';return;}var t=e.tour,k=-1;t.matchs.forEach(function(m,j){if(m.a===moi||m.b===moi)k=j;});var m=t.matchs[k],jeA=m.a===moi,sa=jeA?+a:+b,sb=jeA?+b:+a,bt=this;bt.disabled=true;
    runReseau('jeuScore',[KEY,t.n,k,sa,sb]).then(function(){s.scores[t.n+'|'+k]=[sa,sb,moi];$('jsMsg').className='msg okm';$('jsMsg').textContent='Score reçu ✓';bt.disabled=false;bt.textContent='Corriger le score';}).catch(function(x){bt.disabled=false;$('jsMsg').className='msg err';$('jsMsg').textContent=x.message;});};
}

/* ---------- décor : neige sur le grand écran, confettis ---------- */
function jeuNeige(){if(!JEU.ecran||$('jsnow'))return;var c=document.createElement('canvas');c.id='jsnow';c.className='jsnow';document.body.appendChild(c);var x=c.getContext('2d'),F=[];for(var i=0;i<90;i++)F.push({x:Math.random(),y:Math.random(),r:1+Math.random()*3,v:.0006+Math.random()*.0015,d:Math.random()*6});
  (function boucle(){if(!JEU.ecran||VIEW!=='noel'){c.remove();return;}c.width=innerWidth;c.height=innerHeight;x.fillStyle='rgba(255,255,255,.85)';F.forEach(function(f){f.y+=f.v;f.d+=.01;if(f.y>1)f.y=0;x.beginPath();x.arc((f.x+Math.sin(f.d)*.01)*c.width,f.y*c.height,f.r,0,7);x.fill();});requestAnimationFrame(boucle);})();}
function jeuConfettis(){var c=document.createElement('canvas');c.className='jsnow';c.style.zIndex=90;document.body.appendChild(c);var x=c.getContext('2d'),P=[],col=['#c4122f','#1f8a4c','#d99a00','#1f6fd1','#7a3fc4','#fff'];for(var i=0;i<180;i++)P.push({x:innerWidth/2,y:innerHeight/3,vx:(Math.random()-.5)*16,vy:-Math.random()*14-4,c:col[i%col.length],r:Math.random()*6,s:4+Math.random()*6});var t0=Date.now();
  (function b(){c.width=innerWidth;c.height=innerHeight;P.forEach(function(p){p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore();});if(Date.now()-t0<4500)requestAnimationFrame(b);else c.remove();})();}
