/* =====================================================================
 * CATALOGUE du jeu de Noël (…/noel/?catalogue=1) : toutes les animations et tous les écrans,
 * numérotés, pour les passer en revue un par un. Aucune donnée réelle, rien n'est enregistré :
 * le serveur est simulé ici, avec des tireurs fictifs.
 * ===================================================================== */
var CAT={gen:0,i:0,base:null};
/* serveur simulé */
var CAT_NOMS=['Léo MARTIN','Hugo BERNARD','Nathan PETIT','Louis DURAND','Gabriel LEROY','Jules MOREAU','Raphaël FOURNIER','Adam GIRARD','Noé BONNET','Sacha LAMBERT','Ethan FONTAINE','Paul ROUSSEAU','Axel VINCENT','Victor MULLER','Robin LEFÈVRE','Basile FAURE','Martin ANDRÉ','Côme MERCIER','Oscar BLANC','Marius GUÉRIN','Elio BOYER','Timéo GARNIER','Lenny CHEVALIER','Aaron FRANÇOIS','Maël LEGRAND'];
var CAT_COACHS=['Guy','Mathieu Luis','Sébastien Geng','Anthony Aurey','Tom Voltz'];
var CAT_S={staff:true,moi:'Guy',v:1,scores:{},etat:null,
  inscrits:CAT_NOMS.map(function(n,i){return {nom:n,av:JEU_AV[i%JEU_AV.length],surnom:''};}).concat(CAT_COACHS.map(function(n,i){return {nom:n,av:JEU_AV[(i*7+3)%JEU_AV.length],surnom:''};}))};
runReseau=function(fn,a){
  if(fn==='getJeu')return Promise.resolve(CAT_S);
  if(fn==='saveJeu')return Promise.resolve(++CAT_S.v);
  if(fn==='getResultats')return Promise.resolve({maj:'23/11/2026',lignes:CAT_NOMS.map(function(n,i){var p=jeuNP(n);return [i+1,'0',p.nom,p.prenom,2006,'S','Club',String(12+i*6)];})});
  return Promise.resolve({});};
/* interrompre proprement la scène précédente : toute attente en cours s'arrête */
jAttendre=function(ms){var g=CAT.gen;return new Promise(function(ok,ko){setTimeout(function(){if(g===CAT.gen)ok();else ko(new Error('stop'));},ms);});};
window.addEventListener('unhandledrejection',function(ev){if(ev.reason&&ev.reason.message==='stop')ev.preventDefault();});

function catClone(){return JSON.parse(CAT.base);}
function catE(){var e=catClone();JEU.s.etat=e;return e;}
/* place l'équipe i sur une case du type voulu (en crée une s'il n'y en a pas) */
function catCase(e,t,f){var P=e.plateau,N=e.cfg.cases;for(var x=30;x<N-25;x++)if(P[x].t===t&&(!f||f(P[x],x)))return x;var x2=60;P[x2]={t:t};return x2;}
function catJeu(e){e.phase='jeu';JEU.vuM=e.tour.n;VIEW='noel';vNoel();}
function catNomPos(e){return e.equipes.map(function(q,i){return i;});}
async function catEffet(t,f,av){var e=catE();var x=catCase(e,t,f);if(t==='pass'){e.plateau[x].v=av?Math.min(e.cfg.cases-2,x+14):Math.max(1,x-9);var P=e.plateau,v=e.plateau[x].v;while(P[v].t!=='n')v+=av?1:-1;P[x].v=v;}
  e.equipes.forEach(function(q,i){q.pos=8+i*3;});var q=e.equipes[0];q.pos=Math.max(0,x-5);catJeu(e);await jAttendre(700);
  await jeuMarche(0,q.pos,x);q.pos=x;await jeuEffet(0,[],0);await jAttendre(1200);jOvFerme();}

var CAT_SC=[];
function catScenes(){CAT_SC=[
 ['Le teasing (avant le jour J)',null],
 ['Épisode 1 (dimanche) : « La carte bleue du pôle a été volée » — envoyée par notification',function(){catVid('../teaser/carte-bleue.mp4','Épisode 1 · dimanche soir · notification de l\'appli + sondage WhatsApp');}],
 ['Épisode 2 (lundi 7h30) : les traces',function(){catVid('videos/cat-teaser2.mp4','Épisode 2 · lundi 7h30');}],
 ['Épisode 3 (lundi 16h15) : l\'ombre',function(){catVid('videos/cat-teaser3.mp4','Épisode 3 · lundi 16h15, juste avant la révélation');}],
 ['Avant le jeu',null],
 ['Inscriptions (écran du maître du jeu)',function(){var e=catE();JEU.s.etat={phase:'inscription',cfg:e.cfg};vNoel();}],
 ['Vérification du classement national',function(){var e=catE();JEU.s.etat={phase:'inscription',cfg:e.cfg};vNoel();jeuFormer();}],
 ['Tirage au sort par chapeaux (animation)',function(){var e=catE();e.phase='equipes';e.anime=1;delete e.plateau;vNoel();}],
 ['Les équipes choisissent leur nom et leur pion (grand écran)',function(){var e=catE();e.phase='equipes';e.anime=0;e.tid=1;delete e.plateau;JEU.s.scores={'eq|1-1':['Les Fines Lames de Noël','m06','x'],'eq|1-3':['Les Bottes Secrètes','','x']};vNoel();}],
 ['Téléphone d\'un tireur : baptiser son équipe',function(){var e=catE();e.phase='equipes';e.anime=0;e.tid=1;delete e.plateau;JEU.choix=null;JEU.s.scores={'eq|1-1':['Les Fines Lames de Noël','m06','x']};JEU.joueur=true;JEU.s.moi=e.equipes[0].m[0];document.body.classList.add('cat-tel');vNoel();}],
 ['Téléphone d\'un tireur : inscription',function(){var e=catE();JEU.joueur=true;JEU.s.moi=CAT_NOMS[3];var I=JEU.s.inscrits;JEU.s.inscrits=I.filter(function(j){return j.nom!==CAT_NOMS[3];});JEU.s.etat={phase:'inscription',cfg:e.cfg};document.body.classList.add('cat-tel');vNoel();JEU.s.inscrits=I;}],
 ['Téléphone d\'un vainqueur : sa récompense et sa vidéo souvenir',function(){var e=catE();e.phase='fin';e.gagnant=0;var n=e.equipes[0].m[0];e.stats=e.stats||{};e.stats[n]={m:8,v:6,t:34,r:21};JEU.joueur=true;JEU.s.moi=n;document.body.classList.add('cat-tel');vNoel();}],
 ['Téléphone d\'un tireur : mon match',function(){var e=catE();var m=e.tour.matchs[0];JEU.joueur=true;JEU.s.moi=m.a;document.body.classList.add('cat-tel');catJeu(e);}],
 ['L\'intro et les règles',null],
 ['Intro : Cocotte s\'enfuit du château',function(){var e=catE();e.phase='equipes';e.anime=0;vNoel();jeuIntro();}]
].concat((function(){var e0=JSON.parse(CAT.baseTmp),S;JEU.s.etat=e0;S=jeuSlides();return S.map(function(x,k){return ['Règle '+(k+1)+' : '+x[0].replace(/<[^>]+>/g,''),function(){var e=catE();e.phase='regles';JEU.slide=k;JEU.lu=1;vNoel();setTimeout(function(){var y=jeuSlides()[k];jDire(y[0]+'. '+y[1],'coc');},300);}];});})()).concat([
 ['Pendant un tour',null],
 ['La carte des six mondes (plateau de jeu)',function(){var e=catE();e.equipes.forEach(function(q,i){q.pos=[34,51,27,62,45,40][i]||10;});catJeu(e);}],
 ['Affichage des pistes du tour',function(){var e=catE();catJeu(e);jeuPistesOv();}],
 ['Chrono du tour (la Mère Noël bâille)',function(){var e=catE();catJeu(e);jeuChrono();}],
 ['Chrono : dernière minute (la Mère Noël sursaute)',function(){var e=catE();e.cfg.minutes=0.95;catJeu(e);jeuChrono();}],
 ['Saisie des scores (écran du maître du jeu)',function(){var e=catE();e.tour.etape='scores';e.tour.matchs.forEach(function(m,k){if(k%2)JEU.s.scores[e.tour.n+'|'+k]=[5,k%5,m.a];});catJeu(e);}],
 ['Contrôle des scores avant d\'avancer',function(){var e=catE();e.tour.etape='controle';e.tour.sc=e.tour.matchs.map(function(m,k){return k%2?[5,k%4]:[k%5,5];});catJeu(e);}],
 ['Une équipe avance : touches, dé, déplacement',async function(){var e=catE();e.equipes.forEach(function(q,i){q.pos=10+i*4;});catJeu(e);await jAttendre(600);var q=e.equipes[0];
   await jeuAnnonce('<div class="jeqan" style="--c:'+q.coul+'"><span class="jemb">'+jeuEmb(q)+'</span><b>'+esc(q.nom)+'</b><div class="jbig">12 touches</div></div>',1500,q.nom+' : 12 touches','coc:malice');
   var de=await jeuLanceDe('🎲 '+esc(q.nom));await jAttendre(700);var tot=12+de;jOv('<div class="jeqan" style="--c:'+q.coul+'"><span class="jemb">'+jeuEmb(q)+'</span><b>'+esc(q.nom)+'</b><div class="jbig">12 + '+de+' = '+tot+' cases</div></div>');jDire('Plus '+de+'. '+tot+' cases.');await jAttendre(1300);jOvFerme();await jeuMarche(0,q.pos,q.pos+tot);}],
 ['Cocotte animée : elle picore, glousse quand une équipe approche, puis saute de case en case',async function(){var e=catE();e.equipes.forEach(function(q,i){q.pos=12+i*2;q.posAff=null;});var q=e.equipes[0];q.pos=30;catJeu(e);JEU.cocK=null;JEU.cocD=null;
   await jAttendre(800);await jeuVue(1);await jAttendre(600);jmPouleMaj();await jAttendre(3500);var K=JEU.cocK||36;await jeuMarche(0,q.pos,K-1);q.pos=K-1;await jAttendre(4000);var K2=JEU.cocK;await jeuMarche(0,q.pos,K2-1);q.pos=K2-1;}],
 ['Les cases spéciales',null],
 ['Guirlande-liane (on grimpe)',function(){return catEffet('echelle');}],
 ['Œuf pourri (on redescend)',function(){return catEffet('tobog');}],
 ['Terrier de Cocotte qui propulse',function(){return catEffet('pass',null,1);}],
 ['Terrier de Cocotte qui renvoie en bas',function(){return catEffet('pass',null,0);}],
 ['Fiente petite',function(){jeuCharbon('sac');return catEffet('jaune');}],
 ['Fiente grosse',function(){jeuCharbon('sac');return catEffet('rouge');}],
 ['Fiente énorme',function(){jeuCharbon('sac');return catEffet('noir');}],
 ['Englués dans le nid (touches ÷2 au tour suivant)',function(){return catEffet('vest');}],
 ['Infirmerie des lutins (pas de dé au tour suivant)',function(){return catEffet('kine');}],
 ['Renfort du Père Noël (un dé en cadeau)',function(){return catEffet('pere');}],
 ['Cadeau de la Mère Noël (carte)',function(){return catEffet('chance');}],
 ['Farce de Cocotte (carte)',function(){return catEffet('piste');}],
 ['Embuscade : duel des capitaines',async function(){var e=catE();var x=catCase(e,'n',function(c,i){return i>40;});e.equipes.forEach(function(q,i){q.pos=10+i*3;});e.equipes[1].pos=x;var q=e.equipes[0];q.pos=x-6;catJeu(e);await jAttendre(700);await jeuMarche(0,q.pos,x);q.pos=x;await jeuEffet(0,[],0);}],
 ['Cocotte presque coincée (dernières cases)',async function(){var e=catE(),N=e.cfg.cases,q=e.equipes[0];e.equipes.forEach(function(q,i){q.pos=40+i*5;});q.pos=N-26;catJeu(e);await jAttendre(600);await jeuMarche(0,q.pos,N-18);q.pos=N-18;jSon('mal');await jeuAnnonce('<div class="jovt">Elle est presque coincée !</div><div>Cocotte se réfugie dans mon château… Plus que <b>'+(N-q.pos)+' cases</b> pour les '+esc(q.nom)+' !</div>',3600,'Elle est presque coincée ! Plus que '+(N-q.pos)+' cases pour les '+q.nom+' !','coc:surprise');jOvFerme();}],
 ['Fin de tour : Cocotte nargue l\'équipe de tête',async function(){var e=catE();e.equipes.forEach(function(q,i){q.pos=20+i*6;});catJeu(e);await jAttendre(500);var tt=e.equipes[e.equipes.length-1],ph=JEU_FOU[0].replace('{e}',tt.nom);await jeuAnnonce('<div class="jfoutx">'+esc(ph)+'</div>',Math.max(3500,ph.length*70),ph,'poule:moque');jOvFerme();}],
 ['Fin de tour : le récapitulatif',function(){var e=catE(),t=e.tour;t.etape='fini';t.res={};e.equipes.forEach(function(q,i){var a=10+i*4,b=a+12+i;q.pos=b;t.res[i]={de:3+i%3,t:9+i,av:9+i,a:a,b:b,ev:['+'+(b-a)].concat(i===1?['🪜 '+(b-8)+'→'+b]:i===3?['🪨 −3']:[])};});catJeu(e);jeuRecapOv();}],
 ['La fin',null],
 ['Cocotte attrapée : POUF ! et l\'œuf d\'or',async function(){var e=catE(),N=e.cfg.cases;e.equipes.forEach(function(q,i){q.pos=100+i*6;});e.equipes[0].pos=N-4;catJeu(e);await jAttendre(600);await jeuMarche(0,N-4,N);e.equipes[0].pos=N;e.gagnant=0;await jeuDelivrance(0);}],
 ['Podium et trophées',function(){var e=catE();e.phase='fin';e.gagnant=0;e.equipes.forEach(function(q,i){q.pos=i?150-i*12:160;});e.stats={};CAT_NOMS.forEach(function(n,i){e.stats[n]={m:6,v:i%6,t:10+(i*7)%20,r:12};});JEU.podium=0;vNoel();}],
 ['Les récompenses',null],
 ['Message personnel de la Mère Noël au vainqueur (prénom dit à voix haute, bulles)',function(){var e=catE();e.phase='fin';e.gagnant=0;jeuMessage(e,e.equipes[0].m[0]);}],
 ['Exemple de vidéo souvenir téléchargée par un vainqueur',function(){catVid('videos/cat-souvenir.mp4','Vidéo souvenir · fabriquée sur le téléphone du vainqueur');}],
 ['Les voix',null],
 ['Banc d\'essai des voix japonaises (doublage de la Mère Noël)',function(){catVoix();}]
]);}

function catVoix(){var e=catE();e.phase='equipes';e.anime=0;vNoel();
  var V=jVoixFr();
  var RC=[['A',1.45,1.04],['B',1.2,1],['C',1,1.05]],RF=[['A',.45,.92],['B',.7,.85],['C',.9,.8]];
  var h='<div class="jpan catv"><div class="jh2">Banc d\'essai des voix japonaises</div><div class="mut">La Mère Noël parle japonais comme dans un anime, les bulles restent en français (sous-titres). Les voix dépendent de l\'appareil : essayez sur l\'ordinateur du grand écran. Touchez un bouton pour écouter, puis dites-moi par exemple « Cocotte : voix 2, réglage B ».</div>';
  if(!V.length)h+='<div class="msg err">Aucune voix japonaise sur cet appareil. Sur un PC Windows, ouvrez le jeu dans Microsoft Edge (voix Nanami) ; sur Chrome, la voix « Google 日本語 » est en général présente.</div>';
  h+='<table class="catvt"><tr><th>Voix</th><th>Mère Noël</th><th>Autre voix (plus utilisée)</th></tr>'+V.map(function(v,k){return '<tr><td><b>'+(k+1)+'.</b> '+esc(v.name)+'</td><td>'+RC.map(function(r){return '<button class="btn sm" data-q="coc" data-v="'+k+'" data-p="'+r[1]+'" data-r="'+r[2]+'">'+r[0]+'</button>';}).join(' ')+'</td><td>'+RF.map(function(r){return '<button class="btn sm" data-q="fou" data-v="'+k+'" data-p="'+r[1]+'" data-r="'+r[2]+'">'+r[0]+'</button>';}).join(' ')+'</td></tr>';}).join('')+'</table>'
    +'<div class="mut sm" id="catvc">'+catVoixTxt()+'</div><div class="mut sm">Réglage A = actuel. Mère Noël : A très aiguë, B un peu aiguë, C naturelle. Fouettard : A très grave, B grave, C grave et lente.</div></div>';
  $('jcorps').innerHTML=h;
  [].forEach.call(document.querySelectorAll('.catvt button'),function(b){b.onclick=function(){var q=b.dataset.q,v=V[+b.dataset.v];JEU_VOIX[q]={pitch:+b.dataset.p,rate:+b.dataset.r,nom:v.name};$('catvc').innerHTML=catVoixTxt();jDire(q==='coc'?'Au secours ! Le Père Fouettard m\'a enfermée tout en haut du sapin. Venez vite me délivrer !':'Niark niark niark ! Cocotte est à moi ! Personne ne pourra jamais la délivrer !',q);};});}

function catVoixTxt(){function f(v,R){var r=R.filter(function(x){return x[1]===v.pitch&&x[2]===v.rate;})[0];return (v.nom||'voix par défaut')+' · réglage '+(r?r[0]:'?');}
  return 'Choix en cours (gardé pour tout le catalogue) : <b>Mère Noël</b> = '+esc(f(JEU_VOIX.coc,[['A',1.45,1.04],['B',1.2,1],['C',1,1.05]]))+' ; <b>Fouettard</b> = '+esc(f(JEU_VOIX.fou,[['A',.45,.92],['B',.7,.85],['C',.9,.8]]));}
/* barre de navigation du catalogue */
function catNums(){var n=0;return CAT_SC.map(function(x){return x[1]?++n:0;});}
function catVid(src,txt){var d=document.createElement('div');d.id='catvid';d.innerHTML='<video src="'+src+'" autoplay playsinline loop></video><div class="catvt">'+txt+'</div>';document.body.appendChild(d);var v=d.querySelector('video');var p=v.play();if(p&&p.catch)p.catch(function(){v.muted=true;v.play();});}
function catAller(i){if(i<0||i>=CAT_SC.length)return;while(CAT_SC[i]&&!CAT_SC[i][1])i++;if(!CAT_SC[i])return;CAT.gen++;CAT.i=i;
  try{if(window.speechSynthesis)speechSynthesis.cancel();}catch(x){}
  [].forEach.call(document.querySelectorAll('.jsuite'),function(x){x.remove();});
  [].forEach.call(document.querySelectorAll('.jcine,.jsnow,#catvid,#jmsg'),function(x){x.remove();});clearInterval(JEU.chrono);jOvFerme();if($('modal'))$('modal').innerHTML='';
  JEU.anim=false;JEU.chronoFin=0;JEU.musFixe=null;JEU.joueur=false;JEU.s.moi='Guy';JEU.s.scores={};JEU.podium=1;document.body.classList.remove('cat-tel');jeuCharbon('sac');
  try{history.replaceState(null,'','#'+catNums()[i]);}catch(x){}
  catBarre();var r=CAT_SC[i][1]();if(r&&r.catch)r.catch(function(){});}
function catBarre(){var b=$('catb');if(!b){b=document.createElement('div');b.id='catb';document.body.appendChild(b);}
  var N=catNums(),tot=N.filter(Boolean).length,i=CAT.i;
  b.innerHTML='<button class="btn sm" id="catP" aria-label="Précédent">‹</button><div class="catt"><b>'+N[i]+'</b><span>'+esc(CAT_SC[i][0])+'</span><small>'+N[i]+' / '+tot+'</small></div><button class="btn sm" id="catR" title="Rejouer">↻ Rejouer</button><button class="btn sm" id="catL">Liste</button><button class="go" id="catN" aria-label="Suivant">›</button>';
  $('catP').onclick=function(){var k=i-1;while(k>=0&&!CAT_SC[k][1])k--;if(k>=0)catAller(k);};
  $('catN').onclick=function(){catAller(i+1);};$('catR').onclick=function(){catAller(i);};$('catL').onclick=catListe;}
function catListe(){var N=catNums();$('modal').innerHTML='<div class="modal"><div class="card catl"><div class="row sp"><h3 style="margin:0">Catalogue du jeu de Noël</h3><button class="btn sm" id="catX">Fermer</button></div><div class="mut sm">Touchez un numéro pour l\'afficher. Dites-moi ensuite ce qu\'on garde et ce qu\'on modifie (« 12 : bulle trop petite », « 23 : supprimer »…).</div>'
  +CAT_SC.map(function(x,k){return x[1]?'<button class="catli'+(k===CAT.i?' on':'')+'" data-k="'+k+'"><b>'+N[k]+'</b> '+esc(x[0])+'</button>':'<div class="catsec">'+esc(x[0])+'</div>';}).join('')+'</div></div>';
  $('catX').onclick=function(){$('modal').innerHTML='';};
  [].forEach.call(document.querySelectorAll('.catli'),function(b){b.onclick=function(){$('modal').innerHTML='';catAller(+b.dataset.k);};});}
document.addEventListener('keydown',function(ev){if(!CAT.base||$('modal').innerHTML||document.querySelector('.jcine'))return;var t=ev.target;if(t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName))return;
  if(ev.key==='PageDown'||(ev.key==='ArrowRight'&&ev.altKey)){$('catN').click();}else if(ev.key==='PageUp'||(ev.key==='ArrowLeft'&&ev.altKey)){$('catP').click();}});

/* préparation : une partie fictive complète (équipes, plateau, premier tour), puis la scène demandée */
function catDemarre(){
  JEU.s=CAT_S;var c=jeuCfgDefaut();JEU.s.etat={phase:'inscription',cfg:c};JEU.son=false;
  var rg={};CAT_NOMS.forEach(function(n,i){rg[n]=12+i*6;});
  var vn=vNoel;vNoel=function(){};var sv=jeuSauver;jeuSauver=function(){return Promise.resolve();};
  jeuTirer(rg);var e=jeuE();e.anime=0;CAT.baseTmp=JSON.stringify(e);jeuDemarrer();e=jeuE();
  vNoel=vn;jeuSauver=sv;clearInterval(JEU.poll);JEU.poll=1;
  CAT.base=JSON.stringify(e);catScenes();
  var h=parseInt((location.hash||'').slice(1),10)||1,N=catNums(),k=N.indexOf(h);
  /* les voix ne peuvent parler qu'après un premier geste : écran d'accueil */
  vNoel();
  $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:520px;text-align:center"><h3 style="margin-top:0">Catalogue du jeu « Attrapez Cocotte ! »</h3><p>Tous les écrans et toutes les animations, numérotés, avec des tireurs fictifs. Rien n\'est enregistré.</p><p class="mut sm">Allumez le son. Boutons en bas : ‹ › pour passer d\'un écran à l\'autre, « Rejouer », « Liste ».</p><button class="go" id="catGo">Commencer ›</button></div></div>';
  $('catGo').onclick=function(){JEU.son=true;try{if(JSND)JSND.resume();}catch(x){}$('modal').innerHTML='';catAller(k>=0?k:0);};
}
