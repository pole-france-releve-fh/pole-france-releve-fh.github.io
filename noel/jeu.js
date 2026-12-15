/* =====================================================================
 * JEU DE L'OIE DE NOËL (lundi 14/12/2026, 16h30) — vue « noel »
 * Grand écran (maître du jeu = staff) + téléphones (inscription avec avatar, mon match, saisie de mon score)
 * Équipes par chapeaux (classement national senior), tours de matchs en 5 touches sur 10 pistes :
 * chaque équipe avance du total des touches mises par ses tireurs + un dé, puis l'effet de la case s'applique.
 * ===================================================================== */
var JEU={s:null,poll:null,ecran:false,anim:false,son:true,mus:(function(){try{return localStorage.getItem('noel_mus')!=='0';}catch(x){return true;}})(),vue:null,slide:0,chrono:null,saisie:{}};
var JEU_AV=['a01','a02','a03','a04','a05','a06','a07','a08','a09','a10','a11','a12','a13','a14','a15','a16','a17','a18','a19','a20','a21','a22','a23','a24','a25','a26','a27','a28','a29','a30','a31','a32','a33','a34','a35','a36'];
var JEU_EQ=[['Rennes de la Riposte','#c4122f','🦌'],['Lutins en Garde','#1f8a4c','🧝'],['Casse-Noisettes de la Parade','#7a1f2b','💂'],['Bonshommes de la Fente','#1f6fd1','⛄'],['Sapins de la Contre-Attaque','#0f766e','🎄'],['Étoiles du Coulé','#d99a00','⭐'],['Pingouins Patinando','#ea580c','🐧'],['Ours de la Prime','#475569','🐻‍❄️'],['Anges de l\'Octave','#0891b2','👼'],['Grelots du Battement','#a16207','🔔'],['Traîneaux de la Flèche','#9f1239','🛷'],['Sucres d\'Orge Corps-à-Corps','#db2777','🍭'],['Biscuits de la Botte Secrète','#92400e','🍪'],['Chaussettes de la Prise de Fer','#4d7c0f','🧦'],['Pères Noël du Coup Double','#7a3fc4','🎅']];

/* pions 3D (pions/p01..p16.webp, même ordre que JEU_EQ, p16 = maîtres d'armes) */
var JEU_PION={};JEU_EQ.forEach(function(x,i){var k=(i<9?'0':'')+(i+1);JEU_PION[x[2]]=(k==='09'?'p':'m')+k;});JEU_PION['🎓']='m16';
var JEU_PIONS=[['p01','Renne'],['p02','Lutin'],['p03','Casse-noisette'],['p04','Bonhomme de neige'],['p05','Sapin'],['p06','Étoile'],['p07','Pingouin'],['p08','Ours polaire'],['p09','Ange'],['p10','Grelot'],['p11','Traîneau'],['p12','Sucre d\'orge'],['p13','Biscuit'],['p14','Chaussette'],['p15','Père Noël'],['p16','Vieux maître'],
  ['m01','Renne'],['m02','Lutin'],['m03','Casse-noisette'],['m04','Bonhomme de neige'],['m05','Sapin'],['m06','Étoile'],['m07','Pingouin'],['m08','Ourse polaire'],['m10','Grelot'],['m11','Traîneau'],['m12','Sucre d\'orge'],['m13','Biscuit masqué'],['m14','Chaussette'],['m15','Père Noël'],['m16','Vieux maître']];
/* figurines manga : une vidéo où elles tournent sur elles-mêmes (videos/tour-mXX.mp4) */
function jeuPionVid(p){return /^m\d\d$/.test(p||'')?'videos/tour-'+p+'.mp4':'';}
function jeuPionGrand(p,cl){var v=jeuPionVid(p);return v?'<video class="jpvid '+(cl||'')+'" src="'+v+'" poster="pions/'+p+'.webp" autoplay loop muted playsinline></video>':'<img class="jembi '+(cl||'')+'" src="pions/'+p+'.webp" alt="">';}
function jeuPionDe(q){return q&&(q.pion||JEU_PION[q.emb])||'';}
function jeuEmb(q){var p=jeuPionDe(q);return p?'<img class="jembi" src="pions/'+p+'.webp" alt="">':esc(q&&q.emb||'');}
var JEU_CASES={n:{i:'',l:'Case'},chance:{i:'🎁',l:'Cadeau de la Mère Noël',c:'#ffe08a'},piste:{i:'🐔',l:'Farce de Cocotte',c:'#dccbff'},echelle:{i:'🪜',l:'Guirlande-liane',c:'#c4f1d0'},tobog:{i:'🥚',l:'Œuf pourri',c:'#d8efc0'},jaune:{i:'💩',l:'Petite fiente de Cocotte',c:'#ece6f0',k:'S'},rouge:{i:'💩',l:'Grosse fiente de Cocotte',c:'#d2c6dc',k:'M'},noir:{i:'💩',l:'Énorme fiente de Cocotte',c:'#a596b2',k:'XL'},pass:{i:'🕳️',l:'Terrier de Cocotte',c:'#ffd6c4'},vest:{i:'🪶',l:'Englués dans le nid',c:'#d2f4ff'},kine:{i:'🩹',l:'Infirmerie des lutins',c:'#ffd9ea'},pere:{i:'🎅',l:'Renfort du Père Noël',c:'#ffe3e3'},dep:{i:'🏁',l:'Départ',c:'#fff'},arr:{i:'',l:'Le sommet du château : on attrape Cocotte',c:'#ffd66b'}};
/* Cocotte (la « poule de Noël ») : illustration découpée en morceaux (corps, bras à l'épée, tête) pour l'animer ; coordonnées dans une image de 750 × 1000 */
var COC={tete:[277,0,172,164],bras:[127,162,189,838],pt:[393.75,162.5],pb:[287.5,181.25],bo:[395,133.5],ye:[[377,100.5],[415.5,105]]};
/* fin de tour : Cocotte nargue l'équipe de tête, la Mère Noël traduit ({e} = équipe de tête) */
var JEU_FOU=['Cot cot ! Elle dit que les {e} courent comme des pingouins.','Elle vous a laissé un œuf, les {e}… Ne l\'ouvrez surtout pas.','Elle dit : « Même pas cap de m\'attraper, les {e} ! »','Elle vient de picorer mon bonnet de Noël. Rattrapez-la, les {e} !','Elle fait des grimaces aux {e} depuis le pont !','Elle a mangé le goûter des lutins. Tout le goûter. Rattrapez-la, les {e} !','Les {e}, elle vous trouve presque rapides. Presque.','Elle s\'est déguisée en boule de Noël. Regardez bien les sapins, les {e} !','Cot cot codêêêt ! Ça veut dire : « trop lents, les {e} ! »','Elle ralentit devant les {e}… Non, c\'était un piège.','Je la vois, je la vois ! Elle est juste devant les {e} !','Dernier tour ! C\'est maintenant ou jamais, les {e} !'];
var JEU_PEN={jaune:3,rouge:6,noir:10};
/* voix (synthèse du navigateur) : réglables ; nom = voix française choisie (sinon la première) */
var JEU_VOIX={coc:{pitch:1.35,rate:1.12,nom:''},fou:{pitch:.45,rate:.92,nom:''},mj:{pitch:1,rate:1,nom:''}};
/* charbon : 'sac' = sacs S / M / XL ; 'chiffre' = le nombre de cases à reculer est écrit sur la case (−3, −8, −15) */
var JEU_CHARBON='sac';
function jeuCharbon(m){JEU_CHARBON=m;var c=m==='chiffre';
  JEU_CASES.jaune=c?{i:'−'+JEU_PEN.jaune,l:'Fiente de Cocotte',c:'#4a4150',k:''}:{i:'💩',l:'Petite fiente de Cocotte',c:'#ece6f0',k:'',z:.65};
  JEU_CASES.rouge=c?{i:'−'+JEU_PEN.rouge,l:'Fiente de Cocotte',c:'#2f2836',k:''}:{i:'💩',l:'Grosse fiente de Cocotte',c:'#d2c6dc',k:'',z:1};
  JEU_CASES.noir=c?{i:'−'+JEU_PEN.noir,l:'Fiente de Cocotte',c:'#141016',k:''}:{i:'💩',l:'Énorme fiente de Cocotte',c:'#a596b2',k:'',z:1.5};
  document.body&&document.body.classList.toggle('chb-chiffre',c);}
/* équipe des coachs : toujours ensemble. n = nom dans l'onglet Accès (pour saisir son score sur son téléphone), l = nom affiché.
   Règle spéciale (départ 3-0, non valable adverse = −1 pour l'adversaire) : Mathieu Luis seulement. */
var JEU_COACHS=[{n:'Guy',l:'Guy de Lamballerie',re:/^GUY( DE LAMBALLERIE)?$/},{n:'Mathieu Luis',l:'Mathieu Luis',re:/^MATHIEU (LUIS|LOUIS)$/,spe:1},{n:'Sébastien Geng',l:'Sébastien Geng',re:/^SEBASTIEN GENG$/},{n:'Anthony Aurey',l:'Anthony Aurey',re:/^ANTHONY AUREY$/},{n:'Tom Voltz',l:'Tom Voltz',re:/^TOM VOLTZ$/}];
var JEU_CHANCE=[
  {t:'Flèche de Noël ! Avancez de 5 cases.',av:5},
  {t:'Vidéo-arbitrage en votre faveur : avancez de 8 cases.',av:8},
  {t:'Remise en garde ! Reculez de 3 cases.',av:-3,pen:1},
  {t:'Tenue non réglementaire : reculez de 5 cases.',av:-5,pen:1},
  {t:'Lame cassée en plein assaut : reculez de 6 cases.',av:-6,pen:1},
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
/* vidéo d'introduction, en plein écran, avant de commencer */
function jeuVideoIntro(){var o=document.createElement('div');o.id='jvintro';o.innerHTML='<video src="videos/intro.mp4?v=2" autoplay playsinline controls></video><button title="Fermer">✕</button>';document.body.appendChild(o);
  var v=o.querySelector('video'),fin=function(){try{v.pause();}catch(e){}o.remove();document.removeEventListener('keydown',k);JEU.musFixe=null;jeuMusAuto();};function k(e){if(e.key==='Escape')fin();}
  JEU.musFixe='-';jeuMusAuto();v.onended=fin;o.querySelector('button').onclick=fin;document.addEventListener('keydown',k);try{o.requestFullscreen&&!document.fullscreenElement&&o.requestFullscreen();}catch(e){}}
function jeuMJ(){return !!(JEU.s&&(JEU.s.mj!=null?JEU.s.mj:JEU.s.staff))&&!JEU.joueur;}
/* avatars déjà pris par d'autres (un avatar par personne) */
function jeuAvPris(sauf){var P={};((JEU.s&&JEU.s.inscrits)||[]).forEach(function(j){if(j.nom!==sauf&&j.av)P[j.av]=j.nom;});return P;}
function jeuAvLibre(){var P=jeuAvPris(),L=JEU_AV.filter(function(a){return !P[a];});return L.length?L[jeuRnd(L.length)]:JEU_AV[jeuRnd(JEU_AV.length)];}
function jeuRnd(n){var a=new Uint32Array(1);(window.crypto||window.msCrypto).getRandomValues(a);return a[0]%n;}
function jeuMele(L){L=L.slice();for(var i=L.length-1;i>0;i--){var j=jeuRnd(i+1),t=L[i];L[i]=L[j];L[j]=t;}return L;}
function jeuJ(nom){var e=jeuE();return (e&&e.joueurs||[]).filter(function(j){return j.nom===nom;})[0]||(JEU.s&&JEU.s.inscrits||[]).filter(function(j){return j.nom===nom;})[0]||{nom:nom,av:'🤺'};}
/* noms : NOM en capitales (même composé : « GAVEN MARY », « LISBOA DE SOUSA »), prénom en minuscules, dans n'importe quel ordre */
function jeuNP(nom){var t=String(nom||'').trim().split(/\s+/),N=[],P=[];t.forEach(function(x){(x.length>1&&x===x.toUpperCase()&&/[A-Za-zÀ-ÿ]/.test(x)?N:P).push(x);});if(!N.length&&P.length>1){N=P.slice(1);P=P.slice(0,1);}return {nom:N.join(' '),prenom:P.join(' ')};}
function jeuCle(x){return norm(x).replace(/ /g,'');}
function jeuLev(a,b){var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=0;j<=b.length;j++)d[0][j]=j;for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length];}
function jeuMeme(a,b){if(a===b)return true;var x=jeuNP(a),y=jeuNP(b),xn=jeuCle(x.nom),yn=jeuCle(y.nom),xp=jeuCle(x.prenom),yp=jeuCle(y.prenom);if(!xn||xn!==yn)return false;return xp===yp||(!!xp&&!!yp&&jeuLev(xp,yp)<=2);}
function jeuCoachDe(nom){var k=norm(nom);return JEU_COACHS.filter(function(c){return c.re.test(k);})[0]||null;}
function jeuTitre(x){return String(x).toLowerCase().replace(/(^|[\s\-'])([a-zà-ÿ])/g,function(m,a,b){return a+b.toUpperCase();});}
/* « Thibaut GAVEN MARY » */
function jeuLong(nom){var c=jeuCoachDe(nom);if(c)return c.l;var p=jeuNP(nom);return (p.prenom?p.prenom+' ':'')+p.nom||String(nom);}
/* nom court sur les pistes et le plateau : « Thibaut G. », complet si deux personnes ont le même (« Maxime Despois » / « Maxime Dubreuil ») */
function jeuCourtBrut(nom){var c=jeuCoachDe(nom);if(c)return c.l.split(' ')[0];var p=jeuNP(nom);if(!p.prenom)return jeuTitre(p.nom);return p.prenom+(p.nom?' '+p.nom.charAt(0)+'.':'');}
function jeuNomU(n){return String(jeuNP(n).nom||'').toUpperCase().replace(/[^A-ZÀ-Ÿ]/g,'');}
function jeuCourt(nom){var j=jeuJ(nom);if(j.surnom)return j.surnom;if(jeuCoachDe(nom))return jeuCourtBrut(nom);var p=jeuNP(nom);if(!p.prenom)return jeuTitre(p.nom);
  var U=jeuNomU(nom),P=p.prenom.toLowerCase(),T=((JEU.s&&JEU.s.inscrits)||[]).filter(function(x){return x.nom!==nom&&!x.surnom&&!jeuCoachDe(x.nom)&&jeuNP(x.nom).prenom.toLowerCase()===P;}).map(function(x){return jeuNomU(x.nom);});
  var k=1;while(k<U.length&&T.some(function(o){return o.slice(0,k)===U.slice(0,k);}))k++;return p.prenom+(U?' '+U.slice(0,k):'');}
function jeuEqDe(nom){var e=jeuE();if(!e||!e.equipes)return -1;for(var i=0;i<e.equipes.length;i++)if(e.equipes[i].m.indexOf(nom)>=0)return i;return -1;}
function jeuAvH(nom,cl,coul){var j=jeuJ(nom),i=jeuEqDe(nom),c=coul||(i>=0?jeuE().equipes[i].coul:'#94a3b8');return '<span class="jav '+(cl||'')+'" style="--c:'+c+'">'+jeuAvImg(j.av)+'</span>';}
function jeuAvImg(a){return /^a\d\d$/.test(a||'')?'<img src="avatars/'+a+'.webp" alt="" loading="lazy">':esc(a||'🤺');}
/* enregistrements en file : jamais deux envois en même temps (sinon conflit de version), on envoie toujours l'état le plus récent */
function jeuSauver(){var s=JEU.s;JEU.sale=1;if(!JEU.saveP)JEU.saveP=(async function(){while(JEU.sale){JEU.sale=0;try{s.v=await runReseau('saveJeu',[KEY,JSON.parse(JSON.stringify(s.etat)),s.v]);}catch(e){if(!/réseau|fetch|injoignable/i.test(e.message)){alert('Partie non enregistrée : '+e.message);break;}JEU.sale=1;await jAttendre(3000);}}JEU.saveP=null;})();return JEU.saveP;}

/* ---------- sons (synthétisés, aucun fichier) et voix ---------- */
var JSND=null;
function jSon(type){if(!JEU.son)return;if(JEU_SONA[type])type=JEU_SONA[type];if(JEU_SONOK[type]){jAudio(type);return;}try{var A=JSND=JSND||new (window.AudioContext||window.webkitAudioContext)(),t=A.currentTime;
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
  else if(type==='blip')bip(980,.035,'square',.035);
  else if(type==='jingle'){var n=[659,659,659,0,659,659,659,0,659,784,523,587,659];n.forEach(function(f,i){if(f)bip(f,.2,'triangle',.16,null,i*.16);});}
}catch(e){}}
function jParle(on,qui){[].forEach.call(document.querySelectorAll(qui==='fou'?'.jfou,.jfp':'.jcoc,.jpose:not(.jfp)'),function(x){x.classList.toggle('parle',on);});if(!on)[].forEach.call(document.querySelectorAll('.jfou,.jcoc,.jpose'),function(x){x.classList.remove('parle');});}
/* voix : Cocotte aiguë, le Fouettard grave ; renvoie une promesse tenue quand la phrase est dite (ou au bout d'un temps estimé) */
function jVoixFr(){return jVoixJa();}
/* voix japonaises, de la plus naturelle à la plus robotique (Edge : Nanami ; Chrome : Google 日本語 ; Apple : Kyoko) */
function jVoixJa(){var V=window.speechSynthesis?speechSynthesis.getVoices():[];function sc(x){var n=x.name,p=0;if(/natural|online|neural/i.test(n))p+=10;if(/google/i.test(n))p+=6;if(/premium|enhanced/i.test(n))p+=4;if(/nanami|aoi|mayu|shiori|kyoko|o-ren|haruka|ayumi|sayaka/i.test(n))p+=3;return p;}
  return V.filter(function(x){return /^ja/i.test(x.lang);}).sort(function(a,b){return sc(b)-sc(a);});}
/* « doublage » façon anime : des phrases japonaises choisies d'après le texte français (même texte = même phrase), de longueur comparable */
var JEU_JA={joie:['やったー！','すごい、すごい！','えへへ〜','よくできました！','さすがだね！','ばんざーい！'],colere:['もう〜っ！','ココット！','ゆるさないよ！','こらっ！','だめでしょう！'],peur:['えええっ？！','うそでしょう？','たいへん、たいへん！','どうしよう〜！'],triste:['うえ〜ん…','ひどいよ…','かなしいな…'],neutre:['ねえ、みんな！','ココットちゃんをさがして！','いくよ！','がんばって！','こっちだよ！','まって、まって！','はやく、はやく！','よし、つぎ！','クリスマスだよ！','たまごはどこ？','レストランにいきたいな！','ほら、みて！','そうだね！','いっしょにがんばろう！','ふふふ…','ちょっとまってね！']};
function jJapon(T){var h=0;for(var i=0;i<T.length;i++)h=(h*31+T.charCodeAt(i))>>>0;var t=T.toLowerCase(),cat=/bravo|merci|joyeux|gagn|hi hi|cadeau|bien jou|ho ho|grimp|attrap/.test(t)?'joie':/reviens|beurk|fiente|colère|oh non/.test(t)?'colere':/halte|presque|embuscade|surprise|vite|au secours|partie|envole/.test(t)?'peur':/pleur|vide|infirmerie|perdu|épuisée/.test(t)?'triste':'neutre';
  var n=Math.max(1,Math.min(5,Math.round(T.length/26))),L=[JEU_JA[cat][h%JEU_JA[cat].length]];for(var k=1;k<n;k++){h=(Math.imul(h,1103515245)+12345)>>>0;var c=k===n-1&&cat!=='neutre'?cat:'neutre';L.push(JEU_JA[c][h%JEU_JA[c].length]);}return L.join(' ');}
/* sons et voix enregistrés (Runway) : dossier sons/ */
/* fichiers présents dans sons/ ; JEU_SONA : bruit de synthèse remplacé par un fichier */
var JEU_SONF={};['fanfare','chrono-fin','resto','embuscade','pouf','de','cadeau','farce','nid','terrier','guirlande','glissade','oeuf-pourri','fiente','fiente-ploc','cot-clin','cot-pond','cot-fuite','cot-colere','cot-content','cot-joie','cot-moque','cot-peur','cot-effroi','cot-triste'].forEach(function(n){JEU_SONF[n]=1;});
var JEU_SONA={monte:'guirlande',descend:'glissade'};
/* cri de Cocotte selon sa pose (si le fichier existe) */
var JEU_COT={moque:'cot-moque',clin:'cot-clin',oeufdor:'cot-pond',boude:'cot-triste',colere:'cot-colere',fuite:'cot-fuite',rit:'cot-joie',surprise:'cot-effroi',attrapee:'cot-effroi',garde:'cot-content'};
var JEU_SONOK={};['fanfare','chrono-fin','resto','embuscade','pouf','de','cadeau','farce','nid','terrier','guirlande','glissade','oeuf-pourri','fiente','fiente-ploc','cot-clin','cot-pond','cot-fuite','cot-colere','cot-triste','cot-effroi','cot-peur','cot-moque','cot-joie','cot-content'].forEach(function(n){JEU_SONOK[n]=1;});
function jNorm(t){return String(t).toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');}
function jAudio(nom){return new Promise(function(ok){var fait=false,f=function(){if(!fait){fait=true;ok();}};try{var a=new Audio('sons/'+nom+'.mp3');a.volume=nom==='pas'?0.5:0.7;JEU.audio=a;a.onended=a.onerror=f;var pr=a.play();if(pr&&pr.catch)pr.catch(f);setTimeout(f,15000);}catch(e){f();}});}
function jDire(txt,qui){return jDireTTS(txt,qui);}
function jDireTTS(txt,qui){qui=String(qui||'').split(':')[0];var T=String(txt).replace(/<[^>]+>/g,''),est=900+T.length*62;
  return new Promise(function(ok){var fini=false,f=function(){if(fini)return;fini=true;jParle(false,qui);ok();};
    if(!JEU.son||!window.speechSynthesis){jParle(true,qui);setTimeout(f,Math.min(est,6000));return;}
    try{var u=new SpeechSynthesisUtterance(jJapon(T)),VR=JEU_VOIX[qui]||JEU_VOIX.mj;u.lang='ja-JP';u.rate=VR.rate;u.pitch=VR.pitch;u.onstart=function(){jParle(true,qui);};u.onend=u.onerror=f;var FR=jVoixJa();if(!FR.length){jParle(true,qui);setTimeout(f,Math.min(est,6000));return;}var v=FR.filter(function(x){return VR.nom&&x.name===VR.nom;})[0]||FR[0];if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u);setTimeout(f,est+4000);}catch(e){f();}});}
function jAttendre(ms){return new Promise(function(ok){setTimeout(ok,ms);});}
/* pause de lecture : en mode « au clic », on attend un clic (ou Espace / Entrée / →) ; en mode auto, le délai, qu'un clic peut écourter */
JEU.clic=(function(){try{return localStorage.getItem('noel_clic')!=='0';}catch(x){return true;}})();
function jPause(ms){return new Promise(function(ok){var fini=false,t0=Date.now(),h=null,to=null;
  function f(ev){if(fini)return;if(ev){if(ev.type==='keydown'&&[' ','Enter','ArrowRight'].indexOf(ev.key)<0)return;if(Date.now()-t0<400)return;if(ev.target&&ev.target.closest&&ev.target.closest('.jbt,#catb,.modal,button'))return;if(ev.type==='keydown')ev.preventDefault();}
    fini=true;clearTimeout(to);document.removeEventListener('pointerdown',f,true);document.removeEventListener('keydown',f,true);if(h)h.remove();ok();}
  if(JEU.clic&&!JEU.test){h=document.createElement('div');h.className='jsuite';h.textContent='Cliquez pour continuer ▶';document.body.appendChild(h);}else to=setTimeout(f,ms);
  document.addEventListener('pointerdown',f,true);document.addEventListener('keydown',f,true);});}

/* ---------- vue ---------- */
function vNoel(){
  if(!JEU.s){$('app').innerHTML=loading('Ouverture du jeu de Noël…');runReseau('getJeu',[KEY]).then(function(s){JEU.s=s;if(VIEW==='noel')vNoel();}).catch(function(e){$('app').innerHTML='<div class="card err">'+esc(e.message)+'</div>';});return;}
  jeuPollOn();
  var e=jeuE(),ph=e?e.phase:'inscription';
  setTimeout(jeuMusAuto,0);
  document.body.classList.toggle('jecran',JEU.ecran);
  var h='<div class="jeu'+(JEU.ecran?' big':'')+'">';
  var secret=!jeuMJ()&&ph==='inscription';try{document.title=secret?'Mission de Noël · Pôle France Relève':'Attrapez Cocotte ! · Jeu de Noël du Pôle France Relève';}catch(x){}
  h+='<div class="jtop"><div class="jtit">'+(secret?'Mission de Noël <span>Pôle France Relève · lundi 14 décembre, 16h30</span>':'Attrapez Cocotte ! <span>Le jeu de l\'oie de Noël du Pôle France Relève</span>')+'</div>';
  if(jeuMJ())h+='<div class="jbt"><button class="btn sm" id="jSon" title="Son">'+(JEU.son?'🔊':'🔇')+'</button><button class="btn sm'+(JEU.mus&&JEU.son?'':' off')+'" id="jMus" title="Musique">🎵</button><button class="btn sm'+(JEU.clic?' on':'')+'" id="jClic" title="Les animations attendent un clic pour continuer">'+(JEU.clic?'👆 Au clic':'⏩ Auto')+'</button><button class="btn sm" id="jEcr">'+(JEU.ecran?'Quitter le grand écran':'⛶ Grand écran')+'</button>'+(ph==='inscription'||ph==='equipes'?'<button class="btn sm" id="jIntroV" title="Vidéo d\'introduction">🎬 Intro</button>':'')+(ph==='fin'?'<a class="btn sm" id="jRejeu" href="?rejeu=1">🎬 Revoir la partie</a>':'')+(ph!=='inscription'?'<button class="btn sm" id="jMenu">⋯</button>':'')+'</div>';
  h+='</div><div id="jcorps"></div></div><div id="jov" class="jov hide"></div>';
  $('app').innerHTML=h;
  if($('jSon'))$('jSon').onclick=function(){JEU.son=!JEU.son;vNoel();};
  if($('jClic'))$('jClic').onclick=function(){JEU.clic=!JEU.clic;try{localStorage.setItem('noel_clic',JEU.clic?'1':'0');}catch(x){}this.textContent=JEU.clic?'👆 Au clic':'⏩ Auto';this.classList.toggle('on',JEU.clic);};
  if($('jMus'))$('jMus').onclick=function(){if(!JEU.son){JEU.son=true;JEU.mus=true;}else JEU.mus=!JEU.mus;try{localStorage.setItem('noel_mus',JEU.mus?'1':'0');}catch(x){}vNoel();};
  if($('jEcr'))$('jEcr').onclick=function(){JEU.ecran=!JEU.ecran;try{if(JEU.ecran&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen();else if(!JEU.ecran&&document.fullscreenElement)document.exitFullscreen();}catch(x){}vNoel();};
  if($('jMenu'))$('jMenu').onclick=jeuMenuMJ;
  if($('jIntroV'))$('jIntroV').onclick=jeuVideoIntro;
  if(!jeuMJ())return jeuTel();
  if(ph==='inscription')jeuInscriptionMJ();
  else if(ph==='equipes')jeuEquipesMJ();
  else if(ph==='regles')jeuRegles();
  else if(ph==='jeu')jeuPartie();
  else jeuPodium();
  jeuNeige();
}
function jeuPollOn(){if(JEU.poll)return;JEU.poll=setInterval(jeuPoll,jeuMJ()?5000:6000);}
/* choix du nom et du pion faits sur les téléphones (scores['eq|<tirage>-<équipe>'] = [nom, pion, par]) */
function jeuChoixApplique(e,s){if(!e||!e.equipes||!s||!s.scores)return false;var ch=false;e.equipes.forEach(function(q,i){var c=s.scores['eq|'+(e.tid||0)+'-'+i];if(!c||q.mj)return;if(c[0]&&c[0]!==q.nom){q.nom=c[0];ch=true;}if(c[1]&&c[1]!==q.pion){q.pion=c[1];ch=true;}});return ch;}
function jeuChoixFait(e,i){var s=JEU.s;return !!(e.equipes[i]&&e.equipes[i].mj)||!!(s&&s.scores&&s.scores['eq|'+(e.tid||0)+'-'+i]);}
function jeuPoll(){
  if(VIEW!=='noel'){clearInterval(JEU.poll);JEU.poll=null;jMusique('');document.body.classList.remove('jecran');return;}
  if(document.hidden||JEU.anim||JEU.req)return;JEU.req=1;
  runReseau('getJeu',[KEY]).then(function(s){JEU.req=0;var a=JEU.s,ch=JSON.stringify([a.inscrits,a.scores])!==JSON.stringify([s.inscrits,s.scores]);
    if(jeuMJ()){a.inscrits=s.inscrits;a.scores=s.scores;}else{if(s.v!==a.v)ch=true;JEU.s=s;}
    if(!ch||JEU.anim||($('modal')&&$('modal').innerHTML))return;var f=document.activeElement;if(f&&/INPUT|SELECT|TEXTAREA/.test(f.tagName))return;
    var e=jeuE();if(jeuMJ()&&e&&e.phase==='jeu'&&e.tour&&e.tour.etape==='scores'){jeuScoresMaj();return;}
    if(jeuMJ()&&e&&(e.phase==='equipes'||e.phase==='regles')&&jeuChoixApplique(e,JEU.s)){jeuSauver();if(e.phase==='equipes'&&!JEU.anim)vNoel();return;}
    if(jeuMJ()&&e&&(e.phase==='equipes'||e.phase==='regles'||e.phase==='fin'))return;
    if(jeuMJ()&&e&&e.phase==='jeu'){jeuRecus();return;}
    vNoel();}).catch(function(){JEU.req=0;});}
function jeuMenuMJ(){
  var e=jeuE();
  $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:420px"><div class="row sp"><h3 style="margin:0">Maître du jeu</h3><button class="btn sm" id="jmX">Fermer</button></div><div class="col" style="gap:8px;margin-top:10px">'
   +(e.phase==='jeu'||e.phase==='regles'?'<button class="btn" data-a="intro">Rejouer l\'intro (enlèvement)</button>':'')+(e.phase==='jeu'?'<button class="btn" data-a="regles">Revoir les règles</button><button class="btn" data-a="absent">Absent / blessé…</button><button class="btn" data-a="pos">Corriger la position d\'une équipe…</button><button class="btn" data-a="fin">Terminer la partie maintenant</button>':'')
   +(e.phase==='regles'||e.phase==='jeu'?'<button class="btn" data-a="equipes">Revenir aux équipes</button>':'')
   +(e.phase==='fin'?'<button class="btn" data-a="rejouer">Revenir à la partie</button>':'')
   +'<button class="btn" data-a="raz" style="color:var(--bad)">Tout recommencer (garde les inscriptions)</button></div></div></div>';
  $('jmX').onclick=function(){$('modal').innerHTML='';};
  [].forEach.call($('modal').querySelectorAll('[data-a]'),function(b){b.onclick=function(){var a=b.dataset.a;$('modal').innerHTML='';
    if(a==='intro'){jeuIntro();}
    else if(a==='regles'){e.voirRegles=1;JEU.slide=0;e.phaseAv='jeu';e.phase='regles';jeuSauver();vNoel();}
    else if(a==='equipes'){if(!confirm('Revenir aux équipes ? La partie en cours sera effacée.'))return;e.phase='equipes';delete e.tour;delete e.plateau;e.equipes.forEach(function(q){q.pos=0;q.mods=[];q.joker=0;});e.hist=[];jeuSauver();vNoel();}
    else if(a==='fin'){if(!confirm('Terminer la partie et afficher le podium ?'))return;e.phase='fin';jeuSauver();vNoel();}
    else if(a==='rejouer'){e.phase='jeu';jeuSauver();vNoel();}
    else if(a==='raz'){if(!confirm('Effacer la partie (équipes, plateau, scores) ? Les inscriptions et avatars sont gardés.'))return;JEU.s.etat={phase:'inscription',cfg:e.cfg};jeuSauver();vNoel();}
    else if(a==='absent')jeuAbsents();
    else if(a==='pos')jeuCorrigePos();};});
}
function jeuAbsents(){var e=jeuE(),A=e.absents||[];
  $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:480px"><div class="row sp"><h3 style="margin:0">Absents / blessés</h3><button class="btn sm" id="jaX">OK</button></div><div class="mut sm" style="margin:6px 0">Les personnes cochées ne sont plus mises sur les pistes à partir du prochain tirage. Leur équipe garde le même nombre de matchs si elle a assez de tireurs.</div>'
   +e.equipes.map(function(q){return '<div class="b" style="margin-top:8px;color:'+q.coul+'">'+jeuEmb(q)+' '+esc(q.nom)+'</div>'+q.m.map(function(n){return '<label class="row" style="gap:8px;margin:4px 0"><input type="checkbox" style="width:auto" data-n="'+esc(n)+'"'+(A.indexOf(n)>=0?' checked':'')+'>'+jeuAvH(n)+' '+esc(n)+'</label>';}).join('');}).join('')+'</div></div>';
  $('jaX').onclick=function(){e.absents=[].filter.call($('modal').querySelectorAll('input[data-n]'),function(c){return c.checked;}).map(function(c){return c.dataset.n;});$('modal').innerHTML='';jeuSauver();vNoel();};}
function jeuCorrigePos(){var e=jeuE();
  $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:420px"><div class="row sp"><h3 style="margin:0">Positions</h3><button class="btn sm" id="jpX">Enregistrer</button></div>'+e.equipes.map(function(q,i){return '<label class="row" style="gap:8px;margin:6px 0"><span style="flex:1;color:'+q.coul+'">'+jeuEmb(q)+' '+esc(q.nom)+'</span><input type="number" min="0" max="'+e.cfg.cases+'" value="'+q.pos+'" data-i="'+i+'" style="width:90px"></label>';}).join('')+'</div></div>';
  $('jpX').onclick=function(){[].forEach.call($('modal').querySelectorAll('input[data-i]'),function(x){e.equipes[+x.dataset.i].pos=Math.max(0,Math.min(e.cfg.cases,+x.value||0));});$('modal').innerHTML='';jeuSauver();vNoel();};}

/* ---------- 1. inscriptions ---------- */
var JEU_INTER=5;/* minutes entre deux tours : scores, dé, déplacements, annonces */
function jeuCfgDefaut(n){return {tours:11,pistes:10,minutes:4,auto:true,debut:'17:00',fin:'19:00',pistesDispo:10,mode:'moy'};}
var JEU_FIXE=18;/* minutes hors tours : tirage, intro, règles, délivrance, podium */
function jeuMin(h){var m=/^(\d{1,2})[:h](\d{2})$/.exec(String(h||'').trim());return m?(+m[1])*60+(+m[2]):null;}
function jeuHM(t){t=Math.round(t);return Math.floor(t/60)+'h'+('0'+(t%60)).slice(-2);}
/* composition des maîtres d'armes (cfg) : coMode 'eq' = une équipe à part (complétée par coRenf tireurs du pôle ; -1 = automatique, à la taille des autres équipes ; coAvec = renforts choisis)
   ou 'rep' = répartis dans les équipes tirées au sort. Renvoie la taille de l'équipe des maîtres (0 s'il n'y en a pas). */
function jeuRenfN(n,C,E,c){if(!C||c.coMode==='rep')return 0;var r=c.coRenf==null||c.coRenf<0?Math.max(0,Math.round(n/(E+1))-C):c.coRenf;r=Math.max(r,(c.coAvec||[]).length);return Math.max(0,Math.min(r,n-C-2*E));}
function jeuCoTaille(n,C,E,c){if(!C||c.coMode==='rep')return 0;return C+jeuRenfN(n,C,E,c);}
/* répartition des tireurs en E équipes (tailles) + équipe des coachs */
function jeuTailles(n,C,E){var t=n-C,b=Math.floor(t/E),r=t%E,L=[];for(var i=0;i<E;i++)L.push(b+(i<r?1:0));if(C)L.push(C);return L;}
/* matchs minimum garantis par personne */
function jeuMatchsMin(n,C,E,P,tours,mode){var S=jeuSlots(n,P),L=jeuTailles(n,C,E),T=L.length;if(mode==='egal'){var k=S/T;return Math.floor(tours*k/Math.max.apply(null,L));}return Math.floor(S*tours/n);}
/* toutes les façons d'organiser la partie, de la meilleure à la moins bonne */
function jeuPlanOptions(n,C0,c,A){A=(A||0)-(jeuSpecial()?1:0);var d0=jeuMin(c.debut)||1020,d1=jeuMin(c.fin)||1140,dispo=d1-d0-JEU_FIXE,O=[];if(n<4)return O;
  for(var P=1;P<=(c.pistesDispo||10);P++)for(var E=2;E<=8;E++){var C=jeuCoTaille(n,C0,E,c),L=jeuTailles(n,C,E),T=L.length,S=jeuSlots(n,P),moy=(n-C)/E;if(!S||moy<3||moy>7)continue;
    ['moy','egal'].forEach(function(mode){var k=S/T;if(mode==='egal'&&(k!==Math.floor(k)||k>Math.min.apply(null,L)))return;
      for(var M=10;M>=4;M--){var tours=mode==='egal'?Math.ceil(M*Math.max.apply(null,L)/k):Math.ceil(M*n/S),mi=Math.min(6,Math.floor(dispo/tours-JEU_INTER));if(mi<3)continue;
        var mm=jeuMatchsMin(n,C,E,P,tours,mode),arb=n-S+A>=S/2,sc=Math.min(mm,8)*1000+Math.max(0,mm-8)*60+(arb?300:0)+(mode==='egal'?120:0)+Math.min(mi,5)*80-Math.abs(moy-4.5)*30-tours-P;
        O.push({P:P,E:E,mode:mode,tours:tours,minutes:mi,mm:mm,mx:Math.ceil(S*tours/n),arb:arb,parTour:S/2,fin:d0+JEU_FIXE+tours*(mi+JEU_INTER),sc:sc,tailles:L,S:S});}});}
  O.sort(function(a,b){return b.sc-a.sc;});
  var vus={},R=[];O.forEach(function(o){var k=o.S+'|'+o.mode+'|'+o.minutes;if(!vus[k]&&R.length<3){vus[k]=1;R.push(o);}});return R;}
function jeuPlanTexte(o){return '<b>'+o.P+' piste'+(o.P>1?'s':'')+'</b>, '+o.E+' équipes'+(o.tailles.length>o.E?' + coachs':'')+' · <b>'+o.tours+' tours</b> de '+o.minutes+' min · chacun tire <b>'+(o.mode==='egal'||o.mm===o.mx?'au moins '+o.mm:o.mm+' à '+o.mx)+' matchs</b> · '+(o.arb?'un arbitre sur chaque match':'quelques matchs sans arbitre')+' · '+(o.mode==='egal'?'chaque équipe a le même nombre de matchs à chaque tour (vraies touches)':'touches ramenées à la moyenne par match')+' · fin vers <b>'+jeuHM(o.fin)+'</b>';}
function jeuPlanAppliquer(c,o){c.pistes=o.P;c.nbEq=o.E;c.tours=o.tours;c.minutes=o.minutes;c.mode=o.mode;}
/* places de tireurs par tour : toutes les pistes, sauf s'il n'y a pas assez de tireurs */
function jeuSlots(nbJ,pistes){return 2*Math.min(pistes,Math.floor(nbJ/2));}
/* plan pour que chacun tire au moins `mini` matchs en `dispo` minutes : 18 min fixes (intro, règles, fin) et ~3 min par tour pour les scores et les déplacements */
function jeuPlan(nbJ,pistes,mini,dispo){var sl=jeuSlots(nbJ,pistes)||1,tours=Math.ceil(mini*nbJ/sl),min=Math.max(3,Math.min(12,Math.floor((dispo-18)/tours-JEU_INTER)));return {tours:tours,minutes:min};}
function jeuHeure(h0,m){var t=h0*60+m;return Math.floor(t/60)+'h'+('0'+t%60).slice(-2);}
/* nombre d'équipes tirées au sort : choisi par le maître du jeu, sinon environ 5 tireurs par équipe (coachs à part) */
function jeuNbEq(c){var n=jeuNbTireurs();return c.nbEq||Math.max(2,Math.min(8,Math.round(((n||25)-(c.coMode==='rep'?0:jeuCoachs().length))/5)));}
/* arbitres seulement : inscrits, mais dans aucune équipe ; ils arbitrent à chaque tour (cfg.arbs) */
function jeuArbs(){var I=(JEU.s&&JEU.s.inscrits)||[],A=((jeuE()||{}).cfg||{}).arbs||[];return I.filter(function(j){return A.indexOf(j.nom)>=0;}).map(function(j){return j.nom;});}
function jeuEstArb(n){return jeuArbs().indexOf(n)>=0;}
function jeuNbTireurs(){return ((JEU.s&&JEU.s.inscrits)||[]).length-jeuArbs().length;}
function jeuCoachs(){var I=(JEU.s&&JEU.s.inscrits)||[];return I.filter(function(j){return jeuCoachDe(j.nom)&&!jeuEstArb(j.nom);}).map(function(j){return j.nom;});}
function jeuSpecial(){var I=(JEU.s&&JEU.s.inscrits)||[];var x=I.filter(function(j){var c=jeuCoachDe(j.nom);return c&&c.spe&&!jeuEstArb(j.nom);})[0];return x?x.nom:'';}
function jeuCasesPour(cfg,nbJ){var nc=jeuCoTaille(nbJ||25,jeuCoachs().length,jeuNbEq(cfg),cfg),T=jeuNbEq(cfg)+(nc?1:0),b=jeuSlots(nbJ||25,cfg.pistes)/T;return Math.max(40,Math.round(cfg.tours*(b*3.9+3.5)*0.88/10)*10);}
function jeuCompoTxt(c,NT){var C=jeuCoachs().length,E=jeuNbEq(c),Ct=jeuCoTaille(NT,C,E,c),L=jeuTailles(NT,Ct,E),Lt=L.slice(0,E),mi=Math.min.apply(null,Lt),mx=Math.max.apply(null,Lt);
  return E+' équipes tirées au sort de '+(mi===mx?mi:mi+' ou '+mx)+' tireurs'+(c.coMode==='rep'&&C?' (les '+C+' maîtres d\'armes répartis dedans)':'')+(Ct?' + l\'équipe des maîtres d\'armes ('+C+' maître'+(C>1?'s':'')+(Ct>C?' + '+(Ct-C)+' tireur'+(Ct-C>1?'s':'')+' du pôle':'')+')':'');}
function jeuInscriptionMJ(){
  var s=JEU.s,e=s.etat||(s.etat={phase:'inscription'}),I=s.inscrits||[];e.cfg=e.cfg||jeuCfgDefaut(I.length);var c=e.cfg;
  var AR=jeuArbs(),NT=I.length-AR.length;
  var h='<div class="jpan"><div class="jh2">Inscriptions <span class="jcnt">'+NT+'</span>'+(AR.length?' <span class="jcnt jcarb">+ '+AR.length+' 🟨</span>':'')+'</div><div class="mut">Inscrivez les participants avec « + Inscrire quelqu\'un » (un avatar leur est donné au hasard).</div><div class="jins">'
    +I.map(function(j){var ab=AR.indexOf(j.nom)>=0;return '<div class="jin'+(ab?' jinarb':'')+'">'+jeuAvH(j.nom,'',ab?'#a16207':'#1f3f94')+'<div><b>'+esc(jeuLong(j.nom))+'</b><small>'+(ab?'🟨 arbitre seulement':(j.surnom?'« '+esc(j.surnom)+' » <button class="jsx" data-sx="'+esc(j.nom)+'" title="Effacer ce surnom">effacer</button>':esc(jeuCourt(j.nom))))+'</small></div><button class="jab'+(ab?' on':'')+'" data-ab="'+esc(j.nom)+'" title="'+(ab?'Remettre comme tireur':'Arbitre seulement (ne tire pas, n\'est dans aucune équipe)')+'">🟨</button><button class="jx" data-x="'+esc(j.nom)+'" title="Retirer">×</button></div>';}).join('')+'</div>'
    +'<div class="mut sm" style="margin-top:6px">🟨 sur une personne : arbitre seulement. Elle ne tire pas, n\'est dans aucune équipe et arbitre à chaque tour.</div>'
    +'<button class="btn sm" id="jAdd">+ Inscrire quelqu\'un</button> <button class="btn sm" id="jMoi">'+(I.some(function(j){return j.nom===s.moi;})?'Changer mon avatar':'M\'inscrire et choisir mon avatar')+'</button></div>';
  h+='<div class="jpan"><div class="jh2">Réglages</div><div class="jcfg">'
    +'<label>Équipes<select id="cEq">'+[2,3,4,5,6,7,8].map(function(n){return '<option'+(n===jeuNbEq(c)?' selected':'')+'>'+n+'</option>';}).join('')+'</select></label>'
    +'<label>Tours<input id="cTo" type="number" min="1" max="30" value="'+c.tours+'"></label>'
    +'<label>Pistes<input id="cPi" type="number" min="1" max="20" value="'+c.pistes+'"></label>'
    +'<label>Minutes par tour<input id="cMi" type="number" min="1" max="30" value="'+c.minutes+'"></label></div>'
    +(function(){var C=jeuCoachs().length,O=jeuPlanOptions(NT,C,c,AR.length);
      return '<div class="jplan"><label class="row" style="gap:8px;align-items:center"><input type="checkbox" id="cAuto" style="width:auto"'+(c.auto!==false?' checked':'')+'> <b>Réglage automatique</b> d\'après les '+NT+' tireurs inscrits (coachs compris)'+(AR.length?' et '+AR.length+' arbitre'+(AR.length>1?'s':''):'')+'</label>'
      +'<div class="jcfg" style="margin-top:8px"><label>Début<input id="cDe" value="'+esc(c.debut||'17:00')+'"></label><label>Fin au plus tard<input id="cFi" value="'+esc(c.fin||'19:00')+'"></label><label>Pistes disponibles<input id="cPd" type="number" min="1" max="20" value="'+(c.pistesDispo||10)+'"></label></div>'
      +(O.length?'<div class="jopts">'+O.map(function(o,k){var on=o.P===c.pistes&&o.E===jeuNbEq(c)&&o.tours===c.tours&&o.minutes===c.minutes&&o.mode===(c.mode||'moy');return '<button class="jopt'+(on?' on':'')+'" data-o="'+k+'">'+(k===0?'<span class="jreco">Conseillé</span> ':'')+jeuPlanTexte(o)+'</button>';}).join('')+'</div>':'<div class="mut">Pas assez d\'inscrits pour proposer un plan.</div>')
      +'<div class="mut sm">On compte '+JEU_INTER+' min entre les tours (scores, dé, déplacements) et '+JEU_FIXE+' min pour le tirage, les règles et le podium. Cocotte ne peut être attrapée qu\'aux 2 derniers tours : la partie va toujours jusqu\'au bout, à l\'heure.</div></div>';})()
    +'<div class="mut sm">'+NT+' tireurs : '+jeuCompoTxt(c,NT)+(AR.length?', '+AR.length+' arbitre'+(AR.length>1?'s':'')+' à part':'')+'. Plateau de '+jeuCasesPour(c,NT)+' cases : Cocotte ne peut être attrapée qu\'aux tours '+(c.tours-1)+' et '+c.tours+'.</div>'
    +'<button class="go" id="jForm"'+(NT<jeuNbEq(c)*2?' disabled':'')+'>Former les équipes par chapeaux ›</button></div>';
  var CO=jeuCoachs();
  var EQ=jeuNbEq(c),RN=jeuRenfN(NT,CO.length,EQ,c),AV=(c.coAvec||[]).filter(function(n){return I.some(function(j){return j.nom===n;})&&CO.indexOf(n)<0&&AR.indexOf(n)<0;});
  h+='<div class="jpan"><div class="jh2">🎓 Les maîtres d\'armes</div><div class="mut sm">Cochez ceux qui tirent. Un maître présent qui ne tire pas : touchez 🟨 à côté de son nom dans les inscriptions (il arbitrera seulement).</div><div class="jcoa">'
    +JEU_COACHS.map(function(k,i){var n=CO.filter(function(x){return jeuCoachDe(x)===k;})[0];return '<label class="jcoal'+(n?' on':'')+'"><input type="checkbox" data-co="'+i+'"'+(n?' checked':'')+'>'+(n?jeuAvH(n,'sm','#b8860b'):'<span class="jav sm" style="--c:#475569">·</span>')+'<span>'+esc(k.l)+(k.spe?' <b class="jstar">⭐ règle spéciale</b>':'')+'</span></label>';}).join('')+'</div>'
    +'<div class="mut sm">⭐ Mathieu Luis part à 3-0 dans tous ses matchs, et chaque touche non valable de son adversaire compte −1 pour l\'adversaire.</div>'
    +(CO.length?'<div class="jh3" style="margin-top:12px">Composition</div><div class="jcomp"><label><input type="radio" name="coM" value="eq"'+(c.coMode!=='rep'?' checked':'')+'> Une équipe des maîtres d\'armes</label><label><input type="radio" name="coM" value="rep"'+(c.coMode==='rep'?' checked':'')+'> Maîtres répartis dans les équipes tirées au sort</label></div>'
      +(c.coMode!=='rep'?'<div class="jcfg" style="margin-top:8px"><label>Renfort de tireurs du pôle<select id="coR"><option value="-1"'+(c.coRenf==null||c.coRenf<0?' selected':'')+'>Automatique ('+jeuRenfN(NT,CO.length,EQ,Object.assign({},c,{coRenf:-1,coAvec:[]}))+')</option>'+[0,1,2,3,4].map(function(k){return '<option value="'+k+'"'+(c.coRenf===k?' selected':'')+'>'+k+'</option>';}).join('')+'</select></label>'
        +'<label>Renfort choisi (sinon tiré au sort)<select id="coA"><option value="">+ ajouter…</option>'+I.filter(function(j){return CO.indexOf(j.nom)<0&&AR.indexOf(j.nom)<0&&AV.indexOf(j.nom)<0;}).map(function(j){return '<option>'+esc(j.nom)+'</option>';}).join('')+'</select></label></div>'
        +(AV.length?'<div class="jcav">'+AV.map(function(n){return '<span>'+jeuAvH(n,'sm','#b8860b')+' '+esc(jeuLong(n))+' <button data-cav="'+esc(n)+'">×</button></span>';}).join('')+'</div>':'')
        +'<div class="mut sm">Équipe des maîtres : '+CO.length+' maître'+(CO.length>1?'s':'')+(RN?' + '+RN+' tireur'+(RN>1?'s':'')+' du pôle'+(RN>AV.length?' ('+(AV.length?AV.length+' choisi'+(AV.length>1?'s':'')+', ':'')+(RN-AV.length)+' tiré'+(RN-AV.length>1?'s':'')+' au sort)':''):'')+'. « Automatique » la met à la taille des autres équipes.</div>'
      :'<div class="mut sm">Chaque équipe tirée au sort reçoit d\'abord un maître d\'armes (premier chapeau), puis les tireurs.</div>'):'')
    +'</div>';
  $('jcorps').innerHTML='<div class="jcol2">'+h+'</div>';
  var O0=jeuPlanOptions(NT,jeuCoachs().length,c,AR.length);
  if(c.auto!==false&&O0.length){var o0=O0[0];if(o0.P!==c.pistes||o0.E!==jeuNbEq(c)||o0.tours!==c.tours||o0.minutes!==c.minutes||o0.mode!==c.mode){jeuPlanAppliquer(c,o0);jeuSauver();jeuInscriptionMJ();return;}}
  [].forEach.call(document.querySelectorAll('.jopt'),function(b){b.onclick=function(){var o=O0[+b.dataset.o];if(!o)return;jeuPlanAppliquer(c,o);c.auto=+b.dataset.o===0;jeuSauver();jeuInscriptionMJ();};});
  $('cAuto').onchange=function(){c.auto=this.checked;jeuSauver();jeuInscriptionMJ();};
  ['cDe','cFi','cPd'].forEach(function(id){$(id).onchange=function(){if(jeuMin($('cDe').value)!=null)c.debut=$('cDe').value.trim();if(jeuMin($('cFi').value)!=null)c.fin=$('cFi').value.trim();c.pistesDispo=Math.max(1,+$('cPd').value||10);jeuSauver();jeuInscriptionMJ();};});
  function cfgLire(){c.auto=false;c.nbEq=+$('cEq').value;c.tours=Math.max(1,+$('cTo').value||12);c.pistes=Math.max(1,+$('cPi').value||10);c.minutes=Math.max(1,+$('cMi').value||10);jeuSauver();jeuInscriptionMJ();}
  ['cEq','cTo','cPi','cMi'].forEach(function(id){$(id).onchange=cfgLire;});
  [].forEach.call(document.querySelectorAll('[data-sx]'),function(b){b.onclick=function(){var n=b.dataset.sx,j=s.inscrits.filter(function(x){return x.nom===n;})[0];if(!j||!confirm('Effacer le surnom « '+j.surnom+' » ?'))return;runReseau('jeuInscrire',[KEY,j.av,'',n]).then(function(){j.surnom='';jeuInscriptionMJ();}).catch(function(e){alert(e.message);});};});
  [].forEach.call(document.querySelectorAll('[data-x]'),function(b){b.onclick=function(){if(!confirm('Retirer '+b.dataset.x+' du jeu ?'))return;runReseau('jeuInscrire',[KEY,null,'',b.dataset.x]).then(function(){s.inscrits=s.inscrits.filter(function(j){return j.nom!==b.dataset.x;});jeuInscriptionMJ();});};});
  [].forEach.call(document.querySelectorAll('[data-ab]'),function(b){b.onclick=function(){var n=b.dataset.ab,A=c.arbs||(c.arbs=[]),k=A.indexOf(n);if(k>=0)A.splice(k,1);else A.push(n);jeuSauver();jeuInscriptionMJ();};});
  $('jAdd').onclick=jeuAjoutMJ;$('jMoi').onclick=function(){JEU.retMJ=true;JEU.joueur=true;JEU.chAv=true;JEU.avSel=null;vNoel();};
  [].forEach.call(document.querySelectorAll('[data-co]'),function(x){x.onchange=function(){var k=JEU_COACHS[+x.dataset.co],n=jeuCoachs().filter(function(y){return jeuCoachDe(y)===k;})[0];x.disabled=true;
    if(x.checked&&!n){var av=jeuAvLibre();runReseau('jeuInscrire',[KEY,av,'',k.n]).then(function(){s.inscrits.push({nom:k.n,av:av,surnom:''});jeuInscriptionMJ();}).catch(function(e){alert(e.message);jeuInscriptionMJ();});}
    else if(!x.checked&&n){runReseau('jeuInscrire',[KEY,null,'',n]).then(function(){s.inscrits=s.inscrits.filter(function(j){return j.nom!==n;});jeuInscriptionMJ();}).catch(function(e){alert(e.message);jeuInscriptionMJ();});}
    else jeuInscriptionMJ();};});
  $('jForm').onclick=function(){jeuFormer();};
  [].forEach.call(document.querySelectorAll('[name=coM]'),function(x){x.onchange=function(){c.coMode=x.value;jeuSauver();jeuInscriptionMJ();};});
  if($('coR'))$('coR').onchange=function(){c.coRenf=+this.value;jeuSauver();jeuInscriptionMJ();};
  if($('coA'))$('coA').onchange=function(){if(!this.value)return;c.coAvec=(c.coAvec||[]).concat([this.value]);jeuSauver();jeuInscriptionMJ();};
  [].forEach.call(document.querySelectorAll('[data-cav]'),function(b){b.onclick=function(){c.coAvec=(c.coAvec||[]).filter(function(n){return n!==b.dataset.cav;});jeuSauver();jeuInscriptionMJ();};});
}
function jeuAjoutMJ(){
  if(!D.tireurs){$('modal').innerHTML='<div class="modal"><div class="card">'+loading('Lecture de la liste des tireurs…')+'</div></div>';runReseau('getData',[KEY]).then(function(d){D.tireurs=d.tireurs||[];jeuAjoutMJ();}).catch(function(e){$('modal').innerHTML='';alert(e.message);});return;}
  var s=JEU.s,deja={};(s.inscrits||[]).forEach(function(j){deja[j.nom]=1;});
  var I=s.inscrits||[],L=(D.tireurs||[]).map(function(t){return (t.nom+' '+(t.prenom||'')).trim();}).filter(function(n){return !I.some(function(j){return jeuMeme(j.nom,n);});});
  $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:480px"><div class="row sp"><h3 style="margin:0">Inscrire</h3><button class="btn sm" id="jiX">Fermer</button></div><div class="mut sm" style="margin:6px 0">Pour ceux qui n\'ont pas leur téléphone : un avatar est tiré au hasard (ils pourront le changer).</div>'
   +L.map(function(n){return '<label class="row" style="gap:8px;margin:4px 0"><input type="checkbox" style="width:auto" data-n="'+esc(n)+'">'+esc(jeuLong(n))+'</label>';}).join('')
   +'<span class="lab">Autre personne (nom et prénom)</span><input id="jiA" placeholder="NOM Prénom (nom en capitales)"><button class="go" id="jiOk">Inscrire</button></div></div>';
  $('jiX').onclick=function(){$('modal').innerHTML='';};
  $('jiOk').onclick=function(){var N=[].filter.call($('modal').querySelectorAll('input[data-n]'),function(c){return c.checked;}).map(function(c){return c.dataset.n;});var a=$('jiA').value.trim();if(a)N.push(a);if(!N.length)return;this.disabled=true;this.textContent='Inscription…';
    var pr=Promise.resolve();N.forEach(function(n){pr=pr.then(function(){var av=jeuAvLibre();return runReseau('jeuInscrire',[KEY,av,'',n]).then(function(){s.inscrits.push({nom:n,av:av,surnom:''});});});});
    pr.then(function(){$('modal').innerHTML='';jeuInscriptionMJ();}).catch(function(e){alert(e.message);$('modal').innerHTML='';jeuInscriptionMJ();});};
}

/* ---------- 2. équipes par chapeaux (classement national senior) ---------- */
/* classement national senior (fichier résultats du pôle, onglet Senior FH, colonne « Clt Senior 26/27 ») :
   on retrouve chaque inscrit par son NOM (même composé) puis son prénom (accents et 1-2 lettres de différence tolérés) */
function jeuRangTrouve(idx,nom){var p=jeuNP(nom),C=idx[jeuCle(p.nom)]||[],pr=jeuCle(p.prenom);if(!C.length)return null;if(!pr)return C.length===1?C[0]:null;
  var x=C.filter(function(c){return c.p===pr;});if(x.length===1)return x[0];x=C.filter(function(c){return jeuLev(c.p,pr)<=2;});return x.length===1?x[0]:null;}
function jeuFormer(){
  var s=JEU.s,e=s.etat,c=e.cfg;$('modal').innerHTML='<div class="modal"><div class="card">'+loading('Lecture du classement national senior…')+'</div></div>';
  run('getResultats',KEY,'Senior FH').then(function(r){
    var idx={};(r.lignes||[]).forEach(function(l){var v=parseInt(l[7],10);if(!(v>0))return;var k=jeuCle(l[2]);(idx[k]=idx[k]||[]).push({p:jeuCle(l[3]),r:v,lib:(l[3]+' '+l[2]).trim(),club:l[6]});});
    var CO=jeuCoachs(),R=c.rangs||{};
    var AR=jeuArbs(),L=s.inscrits.filter(function(j){return CO.indexOf(j.nom)<0&&AR.indexOf(j.nom)<0;}).map(function(j){var m=jeuRangTrouve(idx,j.nom);return {nom:j.nom,m:m,r:R[j.nom]!=null?R[j.nom]:(m?m.r:'')};})
      .sort(function(a,b){return (+a.r||9999)-(+b.r||9999)||jeuLong(a.nom).localeCompare(jeuLong(b.nom));});
    var nt=L.filter(function(x){return !x.m;}).length;
    $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:640px"><div class="row sp"><h3 style="margin:0">Classement national senior</h3><button class="btn sm" id="jkX">Annuler</button></div>'
      +'<div class="mut sm" style="margin:6px 0 10px">Rangs « Clt Senior 26/27 » du fichier résultats du pôle (mis à jour le '+esc(r.maj||'?')+'). Vérifiez, corrigez si besoin, puis lancez le tirage. '+(nt?'<b style="color:#b45309">'+nt+' non trouvé'+(nt>1?'s':'')+'</b> : ils iront dans le dernier chapeau si vous ne mettez pas de rang.':'Tout le monde a été retrouvé.')+'</div>'
      +'<table class="jrk"><tr><th>Inscrit</th><th>Trouvé dans le classement</th><th>Rang</th></tr>'+L.map(function(x,i){return '<tr'+(x.m?'':' class="nt"')+'><td><b>'+esc(jeuLong(x.nom))+'</b></td><td class="sm">'+(x.m?esc(x.m.lib)+' · n°'+x.m.r:'⚠ non trouvé')+'</td><td><input type="number" min="1" data-r="'+i+'" value="'+esc(x.r)+'"></td></tr>';}).join('')+'</table>'
      +'<button class="go" id="jkOk" style="margin-top:12px">Valider et tirer au sort les équipes ›</button></div></div>';
    $('jkX').onclick=function(){$('modal').innerHTML='';};
    $('jkOk').onclick=function(){var rg={},ov={};[].forEach.call($('modal').querySelectorAll('input[data-r]'),function(x){var y=L[+x.dataset.r],v=parseInt(x.value,10)||null;rg[y.nom]=v;if(v!==(y.m?y.m.r:null))ov[y.nom]=v;});c.rangs=ov;$('modal').innerHTML='';jeuTirer(rg);};
  }).catch(function(x){$('modal').innerHTML='';alert(x.message);jeuInscriptionMJ();});
}
function jeuTirer(rg){
  var s=JEU.s,e=s.etat,c=e.cfg;
  var CO=jeuCoachs(),SP=jeuSpecial(),TOUS=s.inscrits.map(function(j){return {nom:j.nom,av:j.av,surnom:j.surnom,rang:rg[j.nom]||null};});
  /* tri par rang ; les non classés sont mélangés à la fin */
  var AR=jeuArbs(),J=jeuMele(TOUS.filter(function(j){return CO.indexOf(j.nom)<0&&AR.indexOf(j.nom)<0;})).sort(function(a,b){return (a.rang||9999)-(b.rang||9999);});
  c.nbEq=jeuNbEq(c);var T=c.nbEq,ch=[],rep=c.coMode==='rep'&&CO.length>0,REN=[];
  /* renforts de l'équipe des maîtres : ceux choisis, puis tirés au sort */
  if(!rep&&CO.length){var nR=jeuRenfN(J.length+CO.length,CO.length,T,c);(c.coAvec||[]).forEach(function(n){var k=J.findIndex(function(j){return j.nom===n;});if(k>=0&&REN.length<nR){REN.push(n);J.splice(k,1);}});
    while(REN.length<nR&&J.length>2*T){var k2=jeuRnd(J.length);REN.push(J[k2].nom);J.splice(k2,1);}}
  /* maîtres répartis : premier chapeau = les maîtres d'armes */
  if(rep){var M=jeuMele(CO.map(function(n){return TOUS.filter(function(j){return j.nom===n;})[0];}));for(var i0=0;i0<M.length;i0+=T)ch.push(M.slice(i0,i0+T));}
  for(var i=0;i<J.length;i+=T)ch.push(J.slice(i,i+T));
  var eqs=jeuMele(JEU_EQ).slice(0,T).map(function(x){return {nom:x[0],coul:x[1],emb:x[2],pion:JEU_PION[x[2]],m:[],pos:0,mods:[],joker:0};});
  (function(){var M=JEU_PIONS.filter(function(p){return /^m(0\d|1[0-5])$/.test(p[0]);}).map(function(p){return p[0];}),pris={};eqs.forEach(function(q){if(/^m/.test(q.pion))pris[q.pion]=1;});eqs.forEach(function(q){if(!/^m/.test(q.pion)){var l=M.filter(function(p){return !pris[p];})[0];if(l){q.pion=l;pris[l]=1;}}});})();e.tid=Date.now();JEU.choix=null;
  var tirage=[];ch.forEach(function(pot,k){var ordre=jeuMele(eqs.map(function(_,i){return i;}));
    /* le dernier chapeau incomplet va d'abord aux équipes les moins nombreuses */
    ordre.sort(function(a,b){return eqs[a].m.length-eqs[b].m.length;});
    jeuMele(pot).forEach(function(j,i){eqs[ordre[i]].m.push(j.nom);tirage.push({ch:k,nom:j.nom,eq:ordre[i]});});});
  if(CO.length&&!rep)eqs.push({nom:'Maîtres d\'armes',coul:'#b8860b',emb:'🎓',pion:'m16',m:CO.concat(REN),pos:0,mods:[],joker:0,fixe:1,renf:REN});
  e.special=SP||'';
  e.joueurs=TOUS;e.arbs=AR;e.equipes=eqs;e.chapeaux=ch.map(function(p){return p.map(function(j){return j.nom;});});e.tirage=tirage;e.phase='equipes';e.anime=1;
  c.cases=jeuCasesPour(c,TOUS.length-AR.length);
  jeuSauver().then(function(){vNoel();});
}
function jeuEquipesHtml(vides){var e=jeuE();return '<div class="jeqs">'+e.equipes.map(function(q,i){return '<div class="jeq" style="--c:'+q.coul+'"><div class="jeqh"><span class="jemb">'+jeuEmb(q)+'</span><b>'+esc(q.nom)+'</b></div><div class="jeqm" id="jq'+i+'">'+(vides&&!q.fixe?'':q.m.map(function(n){return jeuMembre(n);}).join(''))+'</div></div>';}).join('')+'</div>';}
function jeuMembre(n){var j=jeuJ(n);return '<div class="jmb">'+jeuAvH(n)+'<span>'+esc(jeuLong(n))+(j.rang||j.surnom?' <small>'+(j.rang?'n°'+j.rang:'')+(j.surnom?(j.rang?' · ':'')+'« '+esc(j.surnom)+' »':'')+'</small>':'')+'</span></div>';}
function jeuEquipesMJ(){
  var e=jeuE();
  jeuChoixApplique(e,JEU.s);var nc=e.equipes.filter(function(q,i){return jeuChoixFait(e,i);}).length;
  var h='<div class="jh2">Les équipes <span class="mut" style="font-size:.6em">tirage par chapeaux d\'après le classement national senior</span></div><div id="jpots" class="jpots"></div>'+(e.anime?'':'<div class="jchx">✎ Cliquez sur une équipe pour choisir son nom et son pion. <b>'+nc+' / '+e.equipes.length+'</b> équipes baptisées.</div>')+jeuEquipesHtml(e.anime)+((e.arbs||[]).length?'<div class="jchx">🟨 Arbitres (ne tirent pas) : '+e.arbs.map(function(n){return jeuAvH(n,'sm')+' '+esc(jeuCourt(n));}).join(' · ')+'</div>':'')
    +'<div class="row wrap" style="gap:8px;margin-top:12px"><button class="btn" id="jRe">↻ Refaire le tirage</button><button class="btn" id="jEch">⇄ Échanger deux tireurs</button><button class="btn" id="jNoms">✎ Nom et pion des équipes</button><button class="go" id="jReg" style="width:auto">Présenter les règles ›</button></div>';
  $('jcorps').innerHTML=h;
  $('jRe').onclick=function(){if(confirm('Refaire le tirage au sort des équipes ?'))jeuFormer();};
  $('jEch').onclick=jeuEchange;$('jNoms').onclick=function(){var k=e.equipes.findIndex(function(q,i){return !jeuChoixFait(e,i);});jeuBaptiserMJ(k<0?0:k);};
  if(!e.anime)[].forEach.call(document.querySelectorAll('.jeq'),function(el,i){el.classList.add('clic');el.title='Choisir le nom et le pion';el.onclick=function(){jeuBaptiserMJ(i);};});
  $('jReg').onclick=function(){jeuChoixApplique(e,JEU.s);jeuIntro().then(function(){e.phase='regles';JEU.slide=0;JEU.lu=0;jeuSauver();vNoel();});};
  if(e.anime)jeuTirageAnim();
}
async function jeuTirageAnim(){
  var e=jeuE(),T=e.tirage,P=$('jpots');JEU.anim=true;var vite=false;
  P.innerHTML=e.chapeaux.map(function(p,k){return '<div class="jpot" id="jpo'+k+'"><div class="jpoh">Chapeau '+(k+1)+'</div>'+p.map(function(n){var j=jeuJ(n);return '<div class="jpn" data-n="'+esc(n)+'">'+jeuAvH(n,'','#64748b')+' '+esc(jeuLong(n))+(j.rang?' <small>n°'+j.rang+'</small>':'')+'</div>';}).join('')+'</div>';}).join('')+'<button class="btn sm" id="jVite">Passer l\'animation</button>';
  $('jVite').onclick=function(){vite=true;};
  jDire('Tirage au sort des équipes, par chapeaux.');await jAttendre(1800);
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
  $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:460px"><h3 style="margin-top:0">Noms des équipes</h3>'+e.equipes.map(function(q,i){return '<div class="row" style="gap:6px;margin:6px 0"><select data-e="'+i+'" style="width:150px">'+JEU_PIONS.map(function(p){return '<option value="'+p[0]+'"'+(jeuPionDe(q)===p[0]?' selected':'')+'>'+esc(p[1])+'</option>';}).join('')+'</select><input value="'+esc(q.nom)+'" data-n="'+i+'"></div>';}).join('')+'<button class="go" id="jnOk">Enregistrer</button></div></div>';
  $('jnOk').onclick=function(){[].forEach.call($('modal').querySelectorAll('[data-n]'),function(x){e.equipes[+x.dataset.n].nom=x.value.trim()||e.equipes[+x.dataset.n].nom;});[].forEach.call($('modal').querySelectorAll('[data-e]'),function(x){e.equipes[+x.dataset.e].pion=x.value;});$('modal').innerHTML='';jeuSauver();vNoel();};}

/* ---------- 3. règles (diapositives lues à voix haute) ---------- */
function jeuSlides(){var e=jeuE(),c=e.cfg,T=e.equipes.length,b=jeuBouts(e),nJ=Math.max(1,e.equipes.reduce(function(a,q){return a+q.m.length;},0)),co=e.equipes.filter(function(q){return q.fixe;})[0],S=[
    ['Au secours !','Cocotte, ma poule de Noël, s\'est enfuie avec l\'œuf d\'or de Noël… et la carte bleue du pôle est cachée dedans ! Sans elle, pas de restaurant ce soir. '+(co?(T-1)+' équipes et l\'équipe des maîtres d\'armes':T+' équipes')+', '+c.tours+' tours : la première équipe qui l\'attrape tout en haut du château, case '+c.cases+', sauve le restaurant et gagne.','larmes'],
    ['Des matchs en 5 touches','À chaque tour, on tire en même temps sur les '+c.pistes+' pistes, '+c.minutes+' minutes maximum. Il n\'y a pas de place pour tout le monde à chaque tour : ceux qui ont fait le moins de matchs sont appelés d\'abord, les autres arbitrent. À la fin, chacun aura tiré au moins '+(function(){var S=jeuSlots(nJ,c.pistes);if(c.mode==='egal'){var mx=Math.max.apply(null,e.equipes.map(function(q){return q.m.length;}));return Math.floor(c.tours*(S/T)/mx);}return Math.floor(S*c.tours/nJ);})()+' matchs. Votre piste, votre adversaire et votre arbitre s\'affichent ici et sur votre téléphone.'],
    ['Vos touches vous font avancer','On additionne toutes les touches mises par votre équipe pendant le tour '+(c.mode==='egal'?'(toutes les équipes ont le même nombre de matchs à chaque tour)':'(si une équipe a tiré plus de matchs qu\'une autre ce tour-là, on prend sa moyenne de touches par match, pour que ce soit juste)')+'. Puis on lance le dé : touches + dé = le nombre de cases à parcourir derrière Cocotte.'],
    ['Saisissez votre score','À la fin de votre match, entrez le score dans l\'appli. Le maître du jeu vérifie tout à l\'écran avant de faire avancer les pions.'],
    ['Guirlandes et œufs pourris','🪜 Une guirlande-liane vous fait grimper d\'un coup. 🥚 Un œuf pourri de Cocotte : vous glissez dessus et vous redescendez. Les flèches sur la carte montrent où ils mènent.','surprise'],
    (JEU_CHARBON==='chiffre'?['Les fientes de Cocotte','Cocotte vous vise depuis le ciel. Le chiffre écrit sur la case, c\'est le nombre de cases à reculer : <b>−'+JEU_PEN.jaune+'</b>, <b>−'+JEU_PEN.rouge+'</b> ou <b>−'+JEU_PEN.noir+'</b>. Il n\'y en a pas dans les premières cases.','colere']:['Les fientes de Cocotte','Cocotte vous vise depuis le ciel : petite fiente <span class="jcaca" style="font-size:.8em">💩</span> '+JEU_PEN.jaune+' cases en arrière, grosse fiente <span class="jcaca" style="font-size:1.3em">💩</span> '+JEU_PEN.rouge+' cases, énorme fiente <span class="jcaca" style="font-size:2em">💩</span> '+JEU_PEN.noir+' cases. Il n\'y en a pas dans les premières cases.','colere']),
    ['Les terriers de Cocotte','Certaines cases ont l\'air ordinaires… mais cachent un terrier de Cocotte. On ne le découvre qu\'en tombant dessus : il peut vous mener vers le haut, ou vous renvoyer en bas !'],
    ['Cadeaux et farces','🎁 Cadeau de la Mère Noël : on avance, on recule, on échange sa place… 🐔 Farce de Cocotte : une règle spéciale pour vos matchs du tour suivant (départ à 2-0, à 0-2, pas de coup lancé…).'],
    ['Nid, infirmerie et renfort','🪶 Englués dans le nid : vos touches comptent moitié au tour suivant. 🩹 Infirmerie des lutins : pas de dé au tour suivant. 🎅 Renfort du Père Noël : un dé en cadeau, tout de suite.'],
    ['L\'embuscade','Si votre pion s\'arrête sur la case d\'une autre équipe, les deux équipes plongent sur Cocotte en même temps ! Duel d\'une touche entre les deux capitaines : le gagnant avance de 3 cases, le perdant recule de 3.'],
    ['Le château de glace','Les dernières cases sont dans mon château de glace : Cocotte s\'y réfugie. Mais elle est rusée : avant le tour '+(c.tours-1)+', si vous arrivez tout en haut, elle s\'envole au dernier moment et vous renvoie 10 cases plus bas ! Elle ne se laisse attraper qu\'aux tours '+(c.tours-1)+' et '+c.tours+'. Et si personne ne l\'a attrapée à la fin, elle tombe épuisée dans les bras de l\'équipe la plus avancée.','malice']];
  var MR=e.equipes.filter(function(q){return !q.fixe;}).some(function(q){return q.m.some(function(n){return jeuCoachDe(n);});});
  if(co)S.push(['L\'équipe des coachs','Les maîtres d\'armes jouent ensemble : '+co.m.filter(function(n){return (co.renf||[]).indexOf(n)<0;}).map(function(n){return jeuLong(n);}).join(', ')+((co.renf||[]).length?', avec '+co.renf.map(function(n){return jeuLong(n);}).join(' et ')+' en renfort':'')+'. Ils tirent contre vous comme une équipe normale. Pas de cadeau !','malice']);
  else if(MR)S.push(['Les maîtres d\'armes','Les maîtres d\'armes sont répartis dans vos équipes : '+e.equipes.filter(function(q){return q.m.some(function(n){return jeuCoachDe(n);});}).map(function(q){return q.m.filter(function(n){return jeuCoachDe(n);}).map(function(n){return jeuLong(n);}).join(' et ')+' chez les '+q.nom;}).join(', ')+'. Écoutez-les… ou pas !','malice']);
  if(e.special)S.push(['Règles particulières contre '+jeuCourt(e.special),jeuCourt(e.special)+' n\'est pas escrimeur : il part à <b>3-0</b> dans tous ses matchs. Et chaque touche <b>non valable</b> de son adversaire compte <b>−1</b> pour l\'adversaire. Soyez précis !','bisou']);
  S.push(['En garde !','Fair-play, bonne humeur… et rattrapez-moi cette poule ! Joyeux Noël !','joie']);
  return S;}
/* Écran des règles façon manga : Cocotte, animée, explique les règles dans une grande bulle ; le texte s'écrit lettre par lettre */
function jeuRegles(){
  var S=jeuSlides(),i=Math.max(0,Math.min(S.length-1,JEU.slide)),x=S[i],e=jeuE();
  $('jcorps').innerHTML='<div class="jmsc"><div class="jmcoc pose">'+jeuPose(x[2]||['malice','joie','timide','surprise','bisou'][i%5])+'</div><div class="jmdr"><div class="jmbul" id="jmBul"><div class="jmnom">La Mère Noël</div><h2 class="jmti">'+x[0]+'</h2><div class="jmtx" id="jrTx"></div><div class="jmsuite" id="jrSu">▼</div></div>'
    +'<div class="jsld">'+S.map(function(_,k){return '<button class="'+(k===i?'on':'')+'" data-k="'+k+'" aria-label="Règle '+(k+1)+'"></button>';}).join('')+'</div>'
    +'<div class="jmbt"><button class="btn" id="jsP"'+(i?'':' disabled')+'>‹ Précédent</button><button class="btn" id="jsL">Relire</button>'+(i<S.length-1?'<button class="go" id="jsN">Suivant ›</button>':'<button class="go" id="jsGo">'+(e.phaseAv==='jeu'?'Reprendre la partie ›':'Commencer la partie ›')+'</button>')+'</div><div class="jaide">Espace ou → : suite · ← : retour</div></div></div>';
  var fini=jeuTape($('jrTx'),x[1],function(){var su=$('jrSu');if(su)su.classList.add('on');});
  function lire(){var y=jeuSlides()[JEU.slide];jDire(y[0]+'. '+y[1],'coc');}
  function aller(k){if(k<0||k>=S.length)return;JEU.slide=k;jeuRegles();lire();}
  function suite(){if(!fini())return;if(i<S.length-1)aller(i+1);}
  $('jsL').onclick=lire;$('jsP').onclick=function(){aller(i-1);};if($('jsN'))$('jsN').onclick=function(){aller(i+1);};
  $('jmBul').onclick=suite;
  [].forEach.call(document.querySelectorAll('.jsld button'),function(m){m.onclick=function(){aller(+m.dataset.k);};});
  if($('jsGo'))$('jsGo').onclick=function(){document.onkeydown=null;if(e.phaseAv==='jeu'){e.phase='jeu';delete e.phaseAv;jeuSauver();vNoel();return;}jeuDemarrer();};
  document.onkeydown=function(ev){var E=jeuE();if(!E||E.phase!=='regles'||$('modal').innerHTML||document.querySelector('.jcine'))return;if(ev.key===' '||ev.key==='Enter'||ev.key==='ArrowRight'){ev.preventDefault();suite();}else if(ev.key==='ArrowLeft'){ev.preventDefault();aller(i-1);}};
  if(i===0&&!JEU.lu){JEU.lu=1;setTimeout(lire,300);}
}
/* découpe en caractères visibles (un émoji = un seul morceau) */
function jeuGraphemes(x){try{if(window.Intl&&Intl.Segmenter)return Array.from(new Intl.Segmenter('fr',{granularity:'grapheme'}).segment(x),function(g){return g.segment;});}catch(err){}return Array.from(x);}
/* machine à écrire : le texte (avec ses balises) apparaît lettre par lettre ; renvoie une fonction « fini ? » qui termine d'un coup au premier appui */
function jeuTape(el,html,quand,vit){if(!el)return function(){return true;};el.innerHTML=html;var L=[],w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n,T=[];while((n=w.nextNode()))T.push(n);
  T.forEach(function(t){var f=document.createDocumentFragment();jeuGraphemes(t.nodeValue).forEach(function(ch){var sp=document.createElement('span');sp.className='jtc';sp.textContent=ch;f.appendChild(sp);L.push(sp);});t.parentNode.replaceChild(f,t);});
  var k=0,id=null,ok=false;function fin(){clearInterval(id);L.forEach(function(sp){sp.className='';});ok=true;if(quand)quand();}
  id=setInterval(function(){for(var z=0;z<2&&k<L.length;z++){L[k].className='';k++;}if(k>=L.length)fin();},vit||26);
  return function(){if(ok)return true;fin();return false;};}
/* Cocotte, la poule de Noël : marionnette (corps, bras, tête articulés ; bouche qui parle, yeux qui clignent) */
function jeuCocotte(cl){var W=750,H=1000,t=COC.tete,b=COC.bras;
  function box(r){return 'left:'+(r[0]/W*100)+'%;top:'+(r[1]/H*100)+'%;width:'+(r[2]/W*100)+'%;height:'+(r[3]/H*100)+'%';}
  function org(p,r){return ((p[0]-r[0])/r[2]*100).toFixed(1)+'% '+((p[1]-r[1])/r[3]*100).toFixed(1)+'%';}
  function rel(p,r){return 'left:'+((p[0]-r[0])/r[2]*100).toFixed(1)+'%;top:'+((p[1]-r[1])/r[3]*100).toFixed(1)+'%';}
  return '<div class="jcoc '+(cl||'')+'" aria-hidden="true"><div class="jcoc-c">'
    +'<div class="jcp jcb" style="'+box(b)+';transform-origin:'+org(COC.pb,b)+'"><img src="cocote/bras.webp" alt=""></div>'
    +'<img class="jcp" src="cocote/corps.webp" alt="" style="left:0;top:0;width:100%;height:100%">'
    +'<div class="jcp jct" style="'+box(t)+';transform-origin:'+org(COC.pt,t)+'"><img src="cocote/tete.webp" alt="">'
    +'<i class="jpau" style="'+rel(COC.ye[0],t)+'"></i><i class="jpau" style="'+rel(COC.ye[1],t)+'"></i><i class="jbou" style="'+rel(COC.bo,t)+'"></i></div></div></div>';}
/* le Père Fouettard (dessin original) : bonnet noir, barbe de suie, yeux rouges, martinet de brindilles */
function jeuFouettard(cl){var k='#2a1630';return '<svg class="jfou '+(cl||'')+'" viewBox="0 0 240 320" aria-hidden="true">'
  +'<g class="jfmar"><path d="M196 170 L232 60" stroke="'+k+'" stroke-width="10" stroke-linecap="round"/><path d="M226 74 L214 20 M230 70 L236 14 M222 78 L198 30 M234 66 L240 30" stroke="#6b4a2b" stroke-width="5" stroke-linecap="round"/></g>'
  +'<path d="M40 320 L62 196 Q120 170 178 196 L200 320 Z" fill="#3b2a3f" stroke="'+k+'" stroke-width="6" stroke-linejoin="round"/>'
  +'<path d="M70 250 L170 250" stroke="#8c7a52" stroke-width="12"/><rect x="108" y="242" width="24" height="17" fill="#d9b25c" stroke="'+k+'" stroke-width="4"/>'
  +'<path d="M176 200 Q206 190 202 168" stroke="#3b2a3f" stroke-width="22" fill="none" stroke-linecap="round"/><circle cx="200" cy="166" r="13" fill="#b7a49a" stroke="'+k+'" stroke-width="4"/>'
  +'<path d="M66 205 Q40 240 52 280" stroke="#3b2a3f" stroke-width="22" fill="none" stroke-linecap="round"/>'
  +'<circle cx="120" cy="128" r="58" fill="#b7a49a" stroke="'+k+'" stroke-width="6"/>'
  +'<path d="M64 136 Q60 214 120 226 Q180 214 176 136 Q160 172 120 170 Q80 172 64 136 Z" fill="#2b2230" stroke="'+k+'" stroke-width="5"/>'
  +'<path d="M78 176 l-8 22 M98 190 l-4 26 M142 190 l4 26 M162 176 l8 22" stroke="#1a1320" stroke-width="5" stroke-linecap="round"/>'
  +'<g class="jfyx"><path d="M84 112 L112 124 M156 112 L128 124" stroke="'+k+'" stroke-width="8" stroke-linecap="round"/><ellipse cx="100" cy="134" rx="9" ry="7" fill="#ff3d3d"/><ellipse cx="140" cy="134" rx="9" ry="7" fill="#ff3d3d"/><circle cx="102" cy="132" r="2.5" fill="#fff"/><circle cx="142" cy="132" r="2.5" fill="#fff"/></g>'
  +'<path class="jff" d="M100 166 Q120 176 140 166" stroke="#f4e9e1" stroke-width="6" fill="none" stroke-linecap="round"/>'
  +'<g class="jfo"><path d="M98 160 Q120 196 142 160 Z" fill="#5b0f1f" stroke="'+k+'" stroke-width="4"/><path d="M104 162 L112 170 L120 162 L128 170 L136 162" stroke="#f4e9e1" stroke-width="4" fill="none"/></g>'
  +'<path d="M54 98 Q70 20 150 14 Q200 12 214 70 Q190 56 176 78 Q150 64 120 66 Q80 68 54 98 Z" fill="#1d1622" stroke="'+k+'" stroke-width="6" stroke-linejoin="round"/>'
  +'<path d="M50 102 Q120 66 190 100" stroke="#5a5462" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="216" cy="76" r="14" fill="#5a5462" stroke="'+k+'" stroke-width="5"/>'
  +'</svg>';}
/* Cocotte en pose (dessins de Guy) : patine, joie, bisou, timide, malice, surprise, boude, colere, larmes, pleure, baille */
function jeuPose(n,cl){return '<img class="jpose p-'+n+' '+(cl||'')+'" src="cocote/'+n+'.webp" alt="" aria-hidden="true">';}
/* le Père Fouettard en pose (dessins de Guy) : ricane, colere, chut, accuse, rire */
function jeuFou(n,cl){return '<img class="jpose jfp p-'+n+' '+(cl||'')+'" src="fouettard/'+n+'.webp" alt="" aria-hidden="true">';}
/* la cage de Cocotte, en haut du sapin */
function jeuCage(libre){return '<div class="jcage'+(libre?' libre':'')+'"><div class="jcgi">'+jeuPose(libre?'joie':'pleure')+'</div><div class="jcgb"></div><div class="jcgt"></div></div>';}
/* Cocotte, la poule de Noël. Tant que ses images ne sont pas prêtes (JEU_POULE_IMG vide), un émoji la remplace ; n = pose */
var JEU_POULE_IMG={};['fuite','moque','oeuf','fiente','patine','neige','garde','colere','surprise','boude','oeufdor','rit','face','clin'].forEach(function(p){JEU_POULE_IMG[p]=1;});JEU_POULE_IMG.attrapee=1;var JEU_POULE_ALIAS={nid:'colere',accuse:'moque'};var JEU_POULE_X={oeuf:'🥚',fiente:'💩',nid:'🪶',oeufdor:'✨',boude:'💢',clin:'😉',moque:'😝',fuite:'💨',rit:'🎵',neige:'⛄',patine:'⛸️',garde:'🗡️'};
function jeuPoule(n,cl){n=n||'rit';if(!JEU_POULE_IMG[n]&&JEU_POULE_ALIAS[n])n=JEU_POULE_ALIAS[n];if(JEU_POULE_IMG[n])return '<img class="jpose jpl p-'+n+' '+(cl||'')+'" src="poule/'+n+'.webp" alt="" aria-hidden="true">';
  var x=JEU_POULE_X[n]||'';return '<svg class="jpose jpl jple p-'+n+' '+(cl||'')+'" viewBox="0 0 100 100" aria-hidden="true"><text x="50" y="86" font-size="84" text-anchor="middle">🐔</text>'+(x?'<text x="84" y="96" font-size="34" text-anchor="middle">'+x+'</text>':'')+'</svg>';}
/* intro : Cocotte s'enfuit du château */
async function jeuIntro(){
  var o=document.createElement('div');o.className='jcine';document.body.appendChild(o);var stop=false,fin;
  var attendu=new Promise(function(ok){fin=ok;});
  o.innerHTML='<div class="jcsc"><div class="jcrays"></div><div class="jci-coc">'+jeuPose('joie')+'</div><div class="jci-fou">'+jeuPoule('moque')+'</div><div class="jcbul c" id="jcbc"></div><div class="jcbul f" id="jcbf"></div><div class="jcsfx" id="jcsfx"></div><div class="jcti" id="jcti"><h1>Attrapez Cocotte !</h1><p>Elle s\'est enfuie à travers les six mondes. Rattrapez-la avant le château… et sauvez le restaurant !</p><button class="go" id="jciGo">Écouter les règles ›</button></div></div><button class="btn sm jcskip" id="jciX">Passer l\'intro</button>';
  function fini(){if(stop)return;stop=true;[].forEach.call(document.querySelectorAll('.jsuite'),function(x){x.remove();});if(window.speechSynthesis)speechSynthesis.cancel();if(JEU.audio)try{JEU.audio.pause();}catch(e){}o.remove();fin();}
  $('jciX').onclick=fini;$('jciGo').onclick=fini;
  async function bulle(id,txt,qui){if(!document.body.contains(o))stop=true;if(stop)return;var b=$(id);if(!b)return;b.innerHTML=txt;b.classList.add('on');await jDire(txt,qui);if(!stop)await jPause(500);b.classList.remove('on');}
  function sfx(t){var x=$('jcsfx');if(!x)return;x.textContent=t;x.classList.remove('on');void x.offsetWidth;x.classList.add('on');}
  (async function(){
    await jAttendre(900);
    await bulle('jcbc','Ce soir, tout le pôle va au restaurant ! J\'ai caché la carte bleue du pôle dans l\'œuf d\'or de Cocotte…','coc');if(stop)return;
    o.classList.add('nuit');jeuIntroPose('surprise');await bulle('jcbc','Cocotte ? Cocotte, ma cocotte ? … Le panier est vide !','coc');if(stop)return;
    o.classList.add('fou');sfx('COT COT !');jSon('carte');await jAttendre(900);
    await bulle('jcbf','Cot cot codêêêt ! (Attrapez-moi si vous pouvez !)','coc');if(stop)return;
    o.classList.add('fuite');jSon('cot-fuite');sfx('ZOOOUM !');await jAttendre(1400);if(stop)return;
    jeuIntroPose('boude');await bulle('jcbc','Elle est partie avec l\'œuf d\'or de Noël ! Sans la carte bleue, pas de restaurant ce soir !','coc');if(stop)return;
    jeuIntroPose('malice');await bulle('jcbc','Équipes, traversez les six mondes et rattrapez-la avant le château. Méfiez-vous : c\'est la poule la plus farceuse du royaume !','coc');if(stop)return;
    o.classList.add('titre');jeuIntroPose('patine');jSon('fanfare');jDire('Attrapez Cocotte ! Rattrapez-la avant le château, et sauvez le restaurant !');
  })();
  return attendu;}
function jeuIntroFou(n){var c=document.querySelector('.jci-fou');if(c)c.innerHTML=jeuPoule(n,'pop');}
function jeuIntroPose(n){var c=document.querySelector('.jci-coc');if(c)c.innerHTML=jeuPose(n,'pop');}
/* fin : on attrape Cocotte, elle rend l'œuf d'or (la carte bleue du pôle est dedans) */
async function jeuDelivrance(i){JEU.musFixe='-';jeuMusAuto();try{return await jeuDelivrance0(i);}finally{JEU.musFixe=null;jeuMusAuto();}}
async function jeuDelivrance0(i){var e=jeuE(),q=e.equipes[i];jeuBoardDessin();
  jSon('pouf');jOv('<div class="jkrak">POUF !</div>','manga krak');await jAttendre(1100);
  jOv(jeuVidH('anim-touche','grand'),'manga vidov');jSon('cot-effroi');await jPause(5200);
  jOv('<div class="jattr"><img src="poule/attrapee-scene.webp" alt=""><div class="jattt"><b>Attrapée !</b><span>Les '+esc(q.nom)+' ont attrapé Cocotte !</span></div></div>','manga attr');JEU.musFixe='victoire';jeuMusAuto();jSon('fanfare');jeuConfettis();jDire('Attrapée !');await jAttendre(4200);
  jSon('resto');
  await jeuAnnonce('<div class="jovt">✨ L\'œuf d\'or !</div><div>Cocotte rend l\'œuf d\'or… et dedans, la carte bleue du pôle ! Ce soir, c\'est restaurant !</div>',3400,'L\'œuf d\'or ! Et dedans, la carte bleue du pôle ! Ce soir, c\'est restaurant !','poule:oeufdor');
  await jeuAnnonce('<div class="jovt">Merci, les '+esc(q.nom)+' !</div><div>Vous avez sauvé le dîner de Noël ! Et toi, Cocotte, au panier !</div>',4200,'Merci ! Vous avez sauvé le dîner de Noël ! Et toi, Cocotte, au panier !','coc:bisou');
  await jeuAnnonce('<div class="jfoutx">Elle dit qu\'elle reviendra l\'an prochain…</div>',2800,'Elle dit qu\'elle reviendra l\'an prochain…','poule:clin');
  await jeuAnnonce('<div class="jovt">Joyeux Noël à tous !</div><div>Bravo à toutes les équipes… et un bisou aux plus courageux !</div>',3600,'Joyeux Noël à tous ! Un bisou aux plus courageux !','coc:joie');jOvFerme();}
/* ---------- 4. la partie ---------- */
function jeuBouts(e){var A=e.absents||[],n=0;e.equipes.forEach(function(q){n+=q.m.filter(function(x){return A.indexOf(x)<0;}).length;});return Math.max(1,Math.round(jeuSlots(n,e.cfg.pistes)/e.equipes.length));}
function jeuPlateau(N){
  var P=[];for(var i=0;i<=N;i++)P.push({t:'n'});P[0]={t:'dep'};P[N]={t:'arr'};
  var libres=[];for(i=4;i<=N-3;i++)libres.push(i);libres=jeuMele(libres);var pris={};
  function pose(t,n,f,min){for(var j=0;j<n;j++){var x=null;for(var k=0;k<libres.length;k++){if(!pris[libres[k]]&&libres[k]>=(min||0)){x=libres[k];break;}}if(x==null)return;pris[x]=1;var c={t:t};if(f)f(c,x);P[x]=c;}}
  var r=N/200,DUR=15;
  pose('echelle',Math.round(8*r),function(c,x){c.v=Math.min(N-2,x+8+jeuRnd(14));});
  pose('tobog',Math.round(5*r),function(c,x){c.v=Math.max(1,x-6-jeuRnd(9));},DUR);
  pose('pass',Math.round(7*r),function(c,x){c.cache=1;c.v=jeuRnd(3)?Math.min(N-2,x+8+jeuRnd(15)):Math.max(1,x-5-jeuRnd(8));},DUR);
  pose('chance',Math.round(16*r));pose('piste',Math.round(16*r));
  pose('jaune',Math.round(6*r),null,DUR);pose('rouge',Math.max(1,Math.round(2*r)),null,DUR*2);pose('noir',1,null,N/2);
  pose('vest',Math.max(1,Math.round(3*r)),null,DUR);pose('kine',Math.max(1,Math.round(3*r)),null,DUR);pose('pere',Math.round(5*r));
  /* une échelle, un toboggan ou une passerelle ne mène jamais sur une autre case spéciale */
  P.forEach(function(c,x){if(c.v!=null){var v=c.v,pas=c.v>x?1:-1;while(v>0&&v<N&&P[v].t!=='n')v+=pas;if(v>0&&v<N)c.v=v;}});
  return P;
}
function jeuDemarrer(){var e=jeuE();e.plateau=jeuPlateau(e.cfg.cases);e.equipes.forEach(function(q){q.pos=0;q.mods=[];q.joker=0;});e.hist=[];e.stats={};e.pioche={chance:jeuMele(JEU_CHANCE.map(function(_,i){return i;})),piste:jeuMele(JEU_PISTE.map(function(_,i){return i;}))};e.phase='jeu';e.tourFini=0;jeuNouveauTour();jSon('cloche');}
/* tirage des matchs d'un tour : chaque équipe tire b matchs, contre des équipes aussi variées que possible ; les tireurs tournent */
function jeuTirage(e){
  var T=e.equipes.length,A=e.absents||[],H=e.renc||(e.renc={}),st=e.stats||(e.stats={});
  function cle(a,b){return a<b?a+'-'+b:b+'-'+a;}
  function nb(n,k){return (st[n]||{})[k]||0;}
  /* 1. qui tire : ceux qui ont le moins tiré, toutes équipes confondues (une équipe ne peut pas avoir plus de la moitié des tireurs du tour) */
  var L=[];e.equipes.forEach(function(q,qi){q.m.forEach(function(n){if(A.indexOf(n)<0)L.push({n:n,qi:qi,k:nb(n,'m')});});});
  var S=jeuSlots(L.length,e.cfg.pistes),deg=e.equipes.map(function(){return 0;}),pris=[];
  var kq=S/T,parEq=e.equipes.map(function(q,qi){return L.filter(function(x){return x.qi===qi;});});
  if(e.cfg.mode==='egal'&&kq===Math.floor(kq)&&kq>=1&&parEq.every(function(l){return l.length>=kq;}))parEq.forEach(function(l,qi){jeuMele(l).sort(function(a,b){return a.k-b.k;}).slice(0,kq).forEach(function(x){deg[qi]++;pris.push(x);});});
  else jeuMele(L).sort(function(a,b){return a.k-b.k;}).forEach(function(x){if(pris.length<S&&deg[x.qi]+1<=S/2){deg[x.qi]++;pris.push(x);}});
  if(pris.length%2){var y=pris.pop();deg[y.qi]--;}
  /* 2. quelles équipes se rencontrent : chaque équipe a deg[i] matchs, contre des équipes aussi variées que possible */
  var best=null,bs=1e9;
  for(var essai=0;essai<1500;essai++){var d=deg.slice(),paires=[],P=[];for(var i=0;i<T;i++)for(var j=i+1;j<T;j++)for(var r=0;r<Math.min(deg[i],deg[j]);r++)P.push([i,j,r]);
    P=jeuMele(P).sort(function(x,y){return (x[2]-y[2])||((H[cle(x[0],x[1])]||0)-(H[cle(y[0],y[1])]||0));});
    P.forEach(function(p){if(d[p[0]]>0&&d[p[1]]>0){d[p[0]]--;d[p[1]]--;paires.push([p[0],p[1]]);}});
    if(d.some(function(x){return x!==0;}))continue;
    var sc=0,cnt={};paires.forEach(function(p){var k=cle(p[0],p[1]);cnt[k]=(cnt[k]||0)+1;sc+=Math.pow((H[k]||0)+cnt[k],2);});
    if(sc<bs){bs=sc;best=paires;}}
  if(!best){/* secours : on apparie toujours l'équipe qui a le plus de matchs restants avec la suivante */
    var d2=deg.slice();best=[];for(var g=0;g<200;g++){var o=d2.map(function(x,i){return i;}).filter(function(i){return d2[i]>0;}).sort(function(a,b){return d2[b]-d2[a];});if(o.length<2)break;d2[o[0]]--;d2[o[1]]--;best.push([o[0],o[1]]);}}
  /* 3. quels tireurs se rencontrent : on évite de refaire le même match */
  var choisis=e.equipes.map(function(q,qi){return pris.filter(function(x){return x.qi===qi;}).map(function(x){return x.n;});});
  var bestM=null,bm=1e9,R=e.vus||(e.vus={});
  for(var t=0;t<300;t++){var pile=choisis.map(function(l){return jeuMele(l);}),M=best.map(function(p){return {ea:p[0],eb:p[1],a:pile[p[0]].pop(),b:pile[p[1]].pop()};}),s2=0;M.forEach(function(m){s2+=(R[cle(m.a,m.b)]||0)*10;});if(s2<bm){bm=s2;bestM=M;}if(!bm)break;}
  var pistes=jeuMele(bestM.map(function(_,i){return i+1;}));bestM.forEach(function(m,i){m.p=pistes[i];});bestM.sort(function(x,y){return x.p-y.p;});
  var tirent={};bestM.forEach(function(m){tirent[m.a]=1;tirent[m.b]=1;});
  var repos=[];e.equipes.forEach(function(q){q.m.forEach(function(n){if(!tirent[n]&&A.indexOf(n)<0)repos.push(n);});});
  /* 4. arbitres : ceux qui se reposent, d'une autre équipe que les deux tireurs, ceux qui ont le moins arbitré d'abord */
  /* les arbitres seulement d'abord (ils sont là pour ça), puis ceux qui se reposent */
  function estMa(n){var k=jeuEqDe(n);return k>=0&&!!e.equipes[k].fixe||!!jeuCoachDe(n);}function parNb(L){return jeuMele(L).sort(function(a,b){return nb(a,'arb')-nb(b,'arb');});}
  /* les maîtres d'armes n'arbitrent qu'en dernier recours ; Mathieu (règle spéciale) jamais */
  var libres=parNb((e.arbs||[]).filter(function(n){return A.indexOf(n)<0;})).concat(parNb(repos.filter(function(n){return !estMa(n)&&n!==e.special;}))).concat(parNb(repos.filter(function(n){return estMa(n)&&n!==e.special;})));
  jeuMele(bestM.slice()).forEach(function(m){var k=-1;for(var x=0;x<libres.length;x++){var qe=jeuEqDe(libres[x]);if(qe!==m.ea&&qe!==m.eb){k=x;break;}}if(k<0&&libres.length)k=0;if(k>=0){m.arb=libres[k];libres.splice(k,1);}});
  return {matchs:bestM,repos:repos};
}
function jeuNouveauTour(){var e=jeuE(),n=(e.tourFini||0)+1,t=jeuTirage(e);
  e.tour={n:n,matchs:t.matchs,repos:t.repos,etape:'matchs',mods:e.equipes.map(function(q){var m=q.mods||[];q.mods=[];return m;})};
  jeuSauver();vNoel();}
function jeuModsTxt(e,qi){return (e.tour.mods[qi]||[]).map(function(m){return m.c||m.t;});}
function jeuPartie(){try{jeuVidPrecharge();}catch(x){}
  var e=jeuE(),t=e.tour,et=t.etape;
  var h='<div class="jgame"><div class="jboard" id="jboard"></div><div class="jside">';
  h+='<div class="jtour">Tour <b>'+t.n+'</b> / '+e.cfg.tours+'</div>'+jeuClassementH(e);
  h+='<div class="jstep">';
  if(et==='matchs')h+='<div class="jrecu" id="jrecu"></div><button class="go" id="jVoirM">📋 Afficher les pistes</button><button class="btn" id="jChrono" style="width:100%;margin-top:6px">⏱ Chrono '+e.cfg.minutes+' min</button><button class="go" id="jSc" style="margin-top:6px">Saisir les scores ›</button>';
  else if(et==='scores')h+='<button class="go" id="jSc2">Contrôler les scores ›</button>';
  else if(et==='controle')h+='<button class="go" id="jGo">🎲 Lancer les dés et avancer</button>';
  else if(et==='bouge')h+='<button class="go" id="jGo">▶ Reprendre les déplacements</button>';
  else if(et==='fini')h+=(t.n<e.cfg.tours?(e.gagnant!=null?'<div class="mut sm">Cocotte est attrapée, mais on continue : il reste '+(e.cfg.tours-t.n)+' tour'+(e.cfg.tours-t.n>1?'s':'')+' pour les places d\'honneur… et les matchs !</div>':'')+'<button class="go" id="jNext" style="width:100%;margin-top:6px">Tour suivant ›</button>':'')+(t.n>=e.cfg.tours||e.gagnant!=null?'<button class="'+(t.n>=e.cfg.tours?'go':'btn')+'" id="jFin" style="width:100%;margin-top:6px">🏆 Podium ›</button>':'');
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
  return '<div class="jcls">'+L.map(function(x,r){var q=x.q,m=(q.mods||[]).map(function(m){return m.c||'';}).filter(Boolean);return '<div class="jcl" style="--c:'+q.coul+'"><span class="jr">'+(r+1)+'</span><span class="jemb">'+jeuEmb(q)+'</span><span class="jn">'+esc(q.nom)+(q.joker?' <small title="Joker vidéo">🃏</small>':'')+(m.length?'<small class="jmod">⚡ '+esc(m.join(' · '))+'</small>':'')+'</span><b>'+q.pos+'</b></div>';}).join('')+'</div>';}
/* plateau en serpentin, flèches des échelles/toboggans/passerelles révélées, pions */
function jeuLargeurs(R,Bw){var L=[];for(var r=0;r<R;r++){var y=(r+0.5)/R,t=Math.min(2,Math.floor(y*3)),u=y*3-t;L.push(Math.max(1,Math.round(Bw*(1-0.19*t-0.47*u))));}return L;}
/* sapin : 3 étages qui rétrécissent, tronc (départ) en bas, étoile (arrivée) au sommet ; le chemin serpente d'une rangée à l'autre */
function jeuGeo(N,W,H){var M=N-1,best=null;
  for(var R=6;R<=40;R++){for(var Bw=3;Bw<=90;Bw++){var L=jeuLargeurs(R,Bw),t=L.reduce(function(a,b){return a+b;},0);if(t>=M){var s=Math.min(W/(Bw+0.6),H/(R+2.4));if(!best||s>best.s)best={R:R,Bw:Bw,L:L,s:s};break;}}}
  var R=best.R,L=best.L,s=Math.floor(best.s),ex=L.reduce(function(a,b){return a+b;},0)-M,k=R-1;
  while(ex>0){if(L[k]>1){L[k]--;ex--;}k--;if(k<Math.floor(R/2))k=R-1;}
  var Wt=(best.Bw+0.6)*s,Ht=(R+2.4)*s,pos=[],rows=[],xc=Wt/2;
  pos[0]={x:xc-s/2,y:(R+1.3)*s};
  var n=1;for(var r=0;r<R;r++){var w=L[r],y=(R-r)*s,x0=xc-w*s/2;rows.push({y:y,x0:x0,w:w,i0:n});for(var c=0;c<w;c++){var cc=r%2?w-1-c:c;pos[n++]={x:x0+cc*s,y:y};}}
  pos[N]={x:xc-s/2,y:0};
  return {s:s,W:Wt,H:Ht,pos:pos,rows:rows,R:R};}
function jeuXY(i,g){return g.pos[i]||g.pos[0];}
function jeuBoardDessin(){
  var e=jeuE(),B=$('jboard');if(!B||!e.plateau)return;var N=e.cfg.cases,P=e.plateau;
  var W=(B.clientWidth||800)-20,H=Math.max(380,window.innerHeight-(JEU.ecran?95:120));
  var g=jeuGeo(N,W,H),s=g.s;JEU.g=g;B.style.height=Math.round(g.H*0.97+14)+'px';
  var h='<div class="jplan" style="width:'+g.W+'px;height:'+g.H+'px;--s:'+s+'px">',DJ=N-20,ink='#2a1630',sw=Math.max(2.5,s*0.07);
  /* sapin manga : bandeaux verts cernés d'encre, ombre en trame de points ; les 20 dernières cases = donjon de glace du Fouettard */
  var sv='<svg class="jsvg" width="'+g.W+'" height="'+g.H+'"><defs><pattern id="jtr" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.3" fill="'+ink+'" opacity=".45"/></pattern>'
    +'<marker id="jah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="context-stroke"/></marker></defs>';
  var tx=g.W/2;sv+='<rect x="'+(tx-s*0.75)+'" y="'+(g.rows[0].y+s*0.9)+'" width="'+(s*1.5)+'" height="'+(s*1.6)+'" rx="'+(s*0.12)+'" fill="#8a5a3b" stroke="'+ink+'" stroke-width="'+sw+'"/><rect x="'+(tx-s*0.75)+'" y="'+(g.rows[0].y+s*1.7)+'" width="'+(s*1.5)+'" height="'+(s*0.8)+'" fill="url(#jtr)"/>';
  g.rows.forEach(function(r){var p=s*0.26,dj=r.i0+r.w-1>=DJ,x=r.x0-p,y=r.y-p*0.35,w=r.w*s+2*p,hh=s+p*0.7;
    sv+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" rx="'+(s*0.28)+'" fill="'+(dj?'#6f86c9':'#2f8f4e')+'" stroke="'+ink+'" stroke-width="'+sw+'"/>'
      +'<rect x="'+(x+sw/2)+'" y="'+(y+hh*0.55)+'" width="'+(w-sw)+'" height="'+(hh*0.45-sw/2)+'" rx="'+(s*0.2)+'" fill="url(#jtr)"/>'
      +(dj?'<path d="M'+(x+s*0.3)+','+(y+hh)+' l'+(s*0.12)+','+(s*0.35)+' l'+(s*0.12)+',-'+(s*0.35)+' M'+(x+w-s*0.6)+','+(y+hh)+' l'+(s*0.1)+','+(s*0.28)+' l'+(s*0.1)+',-'+(s*0.28)+'" fill="#e8f7ff" stroke="'+ink+'" stroke-width="2"/>':'');});
  /* guirlande : le chemin, de case en case */
  var pts=[];for(var i=0;i<=N;i++){var q=jeuXY(i,g);pts.push((q.x+s/2)+','+(q.y+s/2));}
  sv+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="#ffd66b" stroke-width="'+Math.max(2,s*0.08)+'" stroke-dasharray="'+(s*0.14)+' '+(s*0.1)+'" stroke-linejoin="round"/>';
  P.forEach(function(c,i){if(c.v==null)return;if(c.cache&&!(e.revele&&e.revele[i]))return;var a=jeuXY(i,g),b=jeuXY(c.v,g),s2=s/2,col=c.t==='echelle'?'#ffd66b':c.t==='tobog'?'#8fd3ff':'#ffb3c1',mx=(a.x+b.x)/2+(a.y-b.y)*0.25,my=(a.y+b.y)/2,d='M'+(a.x+s2)+','+(a.y+s2)+' Q'+(mx+s2)+','+(my+s2)+' '+(b.x+s2)+','+(b.y+s2),w=Math.max(3,s/10);
    sv+='<path d="'+d+'" stroke="'+ink+'" stroke-width="'+(w+4)+'" fill="none" stroke-linecap="round"/><path d="'+d+'" stroke="'+col+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-dasharray="'+(c.t==='echelle'?'':(w*2)+' '+(w*1.4))+'" marker-end="url(#jah)"/>';});
  h+=sv+'</svg>';
  P.forEach(function(c,i){var p=jeuXY(i,g),rot=((i*37)%7-3)*0.9,T=c.cache&&!(e.revele&&e.revele[i])?JEU_CASES.n:JEU_CASES[c.t]||JEU_CASES.n;h+='<div class="jc jt-'+(c.cache&&!(e.revele&&e.revele[i])?'n':c.t)+'" id="jc'+i+'" style="left:'+p.x+'px;top:'+p.y+'px;--r:'+rot+'deg;'+(T.c?'--cb:'+T.c:'')+'" title="'+esc(T.l)+'"><small>'+(i===0?'':i)+'</small>'+(T.i?'<span>'+T.i+'</span>':'')+(T.k&&!(c.cache&&!(e.revele&&e.revele[i]))?'<em>'+T.k+'</em>':'')+(i===0?'<b class="jdep">Départ</b>':'')+(i===N?jeuCage(e.gagnant!=null):'')+'</div>';});
  e.equipes.forEach(function(q,i){h+='<div class="jpi'+(jeuPionDe(q)?' fig':'')+'" id="jpi'+i+'" style="--c:'+q.coul+'"><div class="jpo"></div><div class="jpk"><span>'+jeuEmb(q)+'</span></div></div>';});
  B.innerHTML=h+'</div>';
  e.equipes.forEach(function(q,i){q.posAff=null;});
  e.equipes.forEach(function(q,i){jeuPionPlace(i,q.pos,true);});
}
function jeuPionPlace(i,pos,sansAnim){var e=jeuE(),g=JEU.g,el=$('jpi'+i);if(!g||!el)return;var p=jeuXY(pos,g),meme=e.equipes.map(function(q,k){return k;}).filter(function(k){return (k===i?pos:e.equipes[k].posAff!=null?e.equipes[k].posAff:e.equipes[k].pos)===pos;}),r=meme.indexOf(i),n=meme.length,s=g.s,sz=s*(n>1?0.56:0.8);
  e.equipes[i].posAff=pos;jeuMusAuto();
  var ox=(s-sz)/2,oy=(s-sz)/2;if(n>1){var cols=n>4?3:2,pas=(s*1.1)/cols;ox=(r%cols)*pas-s*0.05;oy=Math.floor(r/cols)*pas*0.8-s*0.1;sz=s*(n>4?0.42:0.56);}
  if(sansAnim)el.style.transition='none';el.style.width=el.style.height=sz+'px';el.style.fontSize=(sz*0.58)+'px';el.style.transform='translate3d('+(p.x+ox)+'px,'+(p.y+oy)+'px,0)';el.style.zIndex=Math.round(p.y+oy+1000);if(sansAnim){void el.offsetWidth;el.style.transition='';}}
async function jeuMarche(i,de,a){var pas=a>de?1:-1,n=Math.abs(a-de),dt=n>25?90:n>12?130:180,el=$('jpi'+i);if(el)el.style.setProperty('--dt',dt+'ms');for(var p=de+pas;pas>0?p<=a:p>=a;p+=pas){jeuPionPlace(i,p);if(el){el.classList.remove('hop');void el.offsetWidth;el.classList.add('hop');}jSon('pas');await jAttendre(dt);}if(el)el.classList.remove('hop');}
async function jeuGlisse(i,a){var el=$('jpi'+i);if(el){el.classList.remove('hop');el.classList.add('vole');}jeuPionPlace(i,a);await jAttendre(1100);if(el)el.classList.remove('vole');}
/* superpositions (pistes, scores, contrôle, dés, cartes) */
function jOv(html,cl){var o=$('jov');if(!o)return;o.className='jov '+(cl||'');o.innerHTML='<div class="jovc">'+html+'</div>';o.onclick=function(ev){if(ev.target===o&&!JEU.anim)jOvFerme();};}
function jOvFerme(){var o=$('jov');if(o){o.className='jov hide';o.innerHTML='';}}
function jeuReposLibres(t){return (t.repos||[]).filter(function(n){return !t.matchs.some(function(m){return m.arb===n;});});}
function jeuPistesH(e,moi){var t=e.tour;return '<div class="jpis">'+t.matchs.map(function(m,k){var qa=e.equipes[m.ea],qb=e.equipes[m.eb],ma=jeuModsTxt(e,m.ea),mb=jeuModsTxt(e,m.eb),me=moi&&(m.a===moi||m.b===moi);
    return '<div class="jpm'+(me?' moi':'')+'"><div class="jpno">Piste '+m.p+'</div><div class="jpt" style="--c:'+qa.coul+'">'+jeuAvH(m.a)+'<div><b>'+esc(jeuCourt(m.a))+'</b><small>'+jeuEmb(qa)+' '+esc(qa.nom)+'</small>'+(ma.length?'<em>⚡ '+esc(ma.join(' · '))+'</em>':'')+'</div></div><div class="jvs">⚔</div><div class="jpt" style="--c:'+qb.coul+'">'+jeuAvH(m.b)+'<div><b>'+esc(jeuCourt(m.b))+'</b><small>'+jeuEmb(qb)+' '+esc(qb.nom)+'</small>'+(mb.length?'<em>⚡ '+esc(mb.join(' · '))+'</em>':'')+'</div></div>'+(m.arb?'<div class="jarb">🟨 Arbitre : '+jeuAvH(m.arb,'sm')+' '+esc(jeuCourt(m.arb))+'</div>':'')+(e.special&&(m.a===e.special||m.b===e.special)?'<div class="jspe">⭐ Règle spéciale : '+esc(jeuCourt(e.special))+' part à 3-0 · chaque touche non valable de son adversaire = −1 pour l\'adversaire</div>':'')+'</div>';}).join('')+'</div>'
  +(jeuReposLibres(t).length?'<div class="jrep">😴 Au repos : '+jeuReposLibres(t).map(function(n){return jeuAvH(n,'sm')+' '+esc(jeuCourt(n));}).join(' · ')+'</div>':'');}
function jeuPistesOv(){var e=jeuE();jOv('<div class="jovt">Tour '+e.tour.n+' · les matchs</div>'+jeuPistesH(e)+'<div class="row" style="gap:8px;justify-content:center;margin-top:14px"><button class="btn" id="joC">⏱ Chrono '+e.cfg.minutes+' min</button><button class="btn" id="joX">Voir le plateau</button></div>','large');
  $('joX').onclick=jOvFerme;$('joC').onclick=jeuChrono;jSon('cloche');}
function jeuChrono(){var e=jeuE(),fin=Date.now()+e.cfg.minutes*60000;clearInterval(JEU.chrono);JEU.chronoFin=fin;clearTimeout(JEU.chronoT);JEU.chronoT=setTimeout(jeuMusAuto,e.cfg.minutes*60000+200);jeuMusAuto();jSon('buzz');jDire('Allez !');
  jOv('<div class="jovt">Tour '+e.tour.n+'</div><div class="jchrw"><div class="jchrc" id="jchrc">'+jeuPose('baille')+'</div><div class="jchr" id="jchr"></div></div><div class="row" style="gap:8px;justify-content:center"><button class="btn" id="jcP">Pistes</button><button class="btn" id="jcS">Stop</button></div>','large');
  function maj(){var r=Math.max(0,fin-Date.now()),el=$('jchr');if(!el){clearInterval(JEU.chrono);return;}el.textContent=Math.floor(r/60000)+':'+('0'+Math.floor(r/1000)%60).slice(-2);el.classList.toggle('fin',r<60000);var cc=$('jchrc');if(cc&&r<60000&&!cc.dataset.f){cc.dataset.f=1;if(r>0)jSon('chrono-fin');cc.innerHTML=jeuPose(r>0?'surprise':'colere','pop');}if(r<=0){clearInterval(JEU.chrono);JEU.chronoFin=0;jeuMusAuto();jSon('buzz');jDire('Halte ! Fin du tour.');}}
  maj();JEU.chrono=setInterval(maj,500);$('jcS').onclick=function(){clearInterval(JEU.chrono);JEU.chronoFin=0;jOvFerme();jeuMusAuto();};$('jcP').onclick=function(){jeuPistesOv();};}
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
  var bm=t.matchs.length*2/R.length;R.forEach(function(r){r.tn=r.m&&r.m!==bm?Math.round(r.t*bm/r.m):r.t;r.av=r.x2?r.tn*2:r.demi?Math.ceil(r.tn/2):r.tn;});return R;}
function jeuControleOv(){var e=jeuE(),R=jeuTotaux(e);
  jOv('<div class="jovt">Tour '+e.tour.n+' · contrôle</div><div class="jctl">'+R.map(function(r){var q=e.equipes[r.i];return '<div class="jctr" style="--c:'+q.coul+'"><span class="jemb">'+jeuEmb(q)+'</span><b>'+esc(q.nom)+'</b><span>'+r.v+' victoire'+(r.v>1?'s':'')+' / '+r.m+'</span><span class="jbig">'+r.t+' touches</span>'+(r.tn!==r.t?'<em>en '+r.m+' matchs → '+r.tn+' (ramené à '+(Math.round(e.tour.matchs.length*20/R.length)/10)+' matchs)</em>':'')+(r.x2?'<em>×2 → '+r.av+'</em>':r.demi?'<em>÷2 → '+r.av+'</em>':'')+(r.de2?'<em>🎲🎲</em>':r.sansde?'<em>pas de dé</em>':'')+'</div>';}).join('')+'</div>'
    +'<details style="margin-top:10px"><summary class="mut sm">Détail des matchs</summary>'+e.tour.matchs.map(function(m,k){var s=e.tour.sc[k];return '<div class="sm">P'+m.p+' · '+esc(jeuCourt(m.a))+' <b>'+s[0]+'-'+s[1]+'</b> '+esc(jeuCourt(m.b))+'</div>';}).join('')+'</details>'
    +'<div class="row" style="gap:8px;justify-content:center;margin-top:12px"><button class="btn" id="jcoB">‹ Corriger les scores</button><button class="go" id="jcoG" style="width:auto">🎲 Lancer les dés et avancer</button></div>','large');
  $('jcoB').onclick=function(){e.tour.etape='scores';jeuSauver();jeuPartie();};$('jcoG').onclick=jeuDeplacements;}
function jeuDeHtml(){var PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};function f(v){var o='';for(var k=0;k<9;k++)o+='<b'+(PIPS[v].indexOf(k)>=0?' class="on"':'')+'></b>';return '<i class="f'+v+'">'+o+'</i>';}
  return '<div class="jdes"><div class="jdb" id="jdb"><div class="jde" id="jde">'+[1,2,3,4,5,6].map(f).join('')+'</div></div><div class="jdsh" id="jdsh"></div></div>';}
async function jeuLanceDe(lib){var v=jeuRnd(6)+1;jOv('<div class="jovt">'+lib+'</div>'+jeuDeHtml()+'<div class="jdv" id="jdv"></div>');jSon('de');
  var d=$('jde'),R={1:[0,0],2:[0,-90],3:[0,180],4:[0,90],5:[-90,0],6:[90,0]}[v],ax=360*(2+jeuRnd(2)),ay=360*(2+jeuRnd(2));
  d.style.transition='none';d.style.transform='rotateX('+(jeuRnd(360))+'deg) rotateY('+(jeuRnd(360))+'deg)';void d.offsetWidth;
  d.style.transition='transform 1.8s cubic-bezier(.12,.7,.25,1)';d.style.transform='rotateX('+(ax+R[0])+'deg) rotateY('+(ay+R[1])+'deg)';
  $('jdb').classList.add('tombe');$('jdsh').classList.add('tombe');setTimeout(function(){jSon('pas');},700);setTimeout(function(){jSon('pas');},1150);
  await jAttendre(1900);var x=$('jdv');if(x)x.textContent=v;return v;}
function jeuCarte(type,qi){var e=jeuE(),pi=e.pioche[type];if(!pi.length)pi=e.pioche[type]=jeuMele((type==='chance'?JEU_CHANCE:JEU_PISTE).map(function(_,i){return i;}));return (type==='chance'?JEU_CHANCE:JEU_PISTE)[pi.shift()];}
async function jeuMontreCarte(type,c,q){jSon(type==='chance'?'cadeau':'farce');jOv('<div class="jcarte '+type+'"><div class="jcin"><div class="jcd">'+(type==='chance'?'🎁':'🐔')+'</div><div class="jcf"><div class="jck">'+(type==='chance'?'Cadeau de la Mère Noël':'Farce de Cocotte')+'</div><div class="jctx">'+esc(c.t).replace(/(\d)-(\d)/g,'$1&#8209;$2')+'</div><div class="jcq" style="color:'+q.coul+'">'+jeuEmb(q)+' '+esc(q.nom)+'</div></div></div></div>');await jAttendre(60);var x=document.querySelector('.jcarte');if(x)x.classList.add('tourne');jDire(c.t);await jPause(3600);}
/* petites vidéos Runway (dossier videos/) jouées dans les annonces, selon qui parle et sa pose */
var JEU_VID={'poule:fiente':['anim-fiente1','anim-fiente2','anim-fiente3'],'poule:fiente:jaune':'anim-fiente3','poule:fiente:rouge':'anim-fiente2','poule:fiente:noir':'anim-fiente1','poule:oeuf':'anim-oeuf-pourri','poule:moque':'anim-nargue','poule:oeufdor':'anim-oeuf-dor','coc:colere':'mn-colere','coc:larmes':'mn-pleure','coc:joie':'mn-rit','coc:bisou':'mn-bisou','coc:patine':'mn-patine','coc:surprise':'mn-cherche'};
function jeuVid(qui){var v=JEU_VID[qui];if(!v)return '';return typeof v==='string'?v:v[jeuRnd(v.length)];}
function jeuVidH(n,cl){return '<div class="jvid '+(cl||'')+'"><video src="videos/'+n+'.mp4" autoplay muted playsinline preload="auto"></video></div>';}
function jeuVidPrecharge(){if(JEU.vidPre)return;JEU.vidPre=1;var L=['anim-touche'];Object.keys(JEU_VID).forEach(function(k){L=L.concat(JEU_VID[k]);});L.forEach(function(n){var l=document.createElement('link');l.rel='prefetch';l.href='videos/'+n+'.mp4';document.head.appendChild(l);});}
async function jeuAnnonce(html,ms,dire,qui){qui=qui||'';var f=qui.indexOf('poule')===0,fp=f?(qui.split(':')[1]||'rit'):'',po=!f&&qui.indexOf('coc:')===0?qui.slice(4):'',vd=jeuVid(qui);if(vd)ms=Math.max(ms||0,4800);jOv('<div class="jann'+(f?' poule':'')+(vd?' video':(po||f?' pose':''))+'">'+(vd?jeuVidH(vd):f?'<div class="jfig">'+jeuPoule(fp)+'</div>':po?'<div class="jfig">'+jeuPose(po)+'</div>':'<div class="jbust">'+jeuCocotte()+'</div>')+'<div class="jbul2"><div class="jnom">'+(f?'Cocotte, la poule de Noël':'La Mère Noël')+'</div>'+(f?'<div class="jcot">Cot cot codêêêt !</div>':'')+html+'</div></div>','manga'+(f?' poule':''));if(f&&JEU.son&&JEU_SONOK[JEU_COT[fp]])jAudio(JEU_COT[fp]);if(dire)jDire(dire,'coc');await jPause(ms||2200);}
function jeuPen(q){if(q.joker){q.joker=0;return true;}return false;}
async function jeuDeplacements(){
  if(JEU.anim)return;var e=jeuE(),t=e.tour,N=e.cfg.cases,P=e.plateau,R=jeuTotaux(e);JEU.anim=true;
  if(t.etape!=='bouge'){t.etape='bouge';t.fait=[];t.res={};}
  var ordre=e.equipes.map(function(q,i){return i;}).sort(function(a,b){return e.equipes[a].pos-e.equipes[b].pos;});
  try{for(var oi=0;oi<ordre.length;oi++){var i=ordre[oi];if(t.fait.indexOf(i)>=0)continue;var q=e.equipes[i],r=R[i],dep=q.pos,ev=[];
    if(VIEW!=='noel')break;
    await jeuAnnonce('<div class="jeqan" style="--c:'+q.coul+'"><span class="jemb">'+jeuEmb(q)+'</span><b>'+esc(q.nom)+'</b><div class="jbig">'+r.av+' touches'+(r.x2?' (×2)':r.demi?' (÷2)':'')+'</div></div>',1500,q.nom+' : '+r.av+' touches','coc:malice');
    var de=0;if(r.sansde){await jeuAnnonce('<div class="jovt">🩹 Infirmerie des lutins</div><div>Pas de dé pour '+esc(q.nom)+'</div>',1500,'','coc:larmes');}else{de=await jeuLanceDe('🎲 '+esc(q.nom));await jPause(700);if(r.de2){var d2=await jeuLanceDe('🎲 Deuxième dé');de+=d2;await jAttendre(600);}}
    var tot=r.av+de;jOv('<div class="jeqan" style="--c:'+q.coul+'"><span class="jemb">'+jeuEmb(q)+'</span><b>'+esc(q.nom)+'</b><div class="jbig">'+r.av+' + '+de+' = '+tot+' cases</div></div>');jDire('Plus '+de+'. '+tot+' cases.');await jPause(1300);jOvFerme();
    var a=Math.min(N,dep+tot);await jeuMarche(i,dep,a);q.pos=a;ev.push('+'+tot);
    if(a<N)await jeuEffet(i,ev,0);
    if(q.pos>=N-20&&q.pos<N&&!q.donjon){q.donjon=1;jSon('cot-peur');await jeuAnnonce('<div class="jovt">Elle est presque coincée !</div><div>Cocotte se réfugie dans mon château… Plus que <b>'+(N-q.pos)+' cases</b> pour les '+esc(q.nom)+' !</div>',3600,'Elle est presque coincée ! Plus que '+(N-q.pos)+' cases pour les '+q.nom+' !','coc:surprise');}
    if(q.pos>=N&&e.gagnant==null&&t.n<e.cfg.tours-1){var bas=Math.max(0,N-10);await jeuAnnonce('<div class="jovt">Elle s\'envole au dernier moment !</div><div>Cocotte file entre les doigts des '+esc(q.nom)+'… Elle ne se laissera attraper qu\'aux tours '+(e.cfg.tours-1)+' et '+e.cfg.tours+'. Retour à la case '+bas+' !</div>',3800,'Cocotte s\'envole au dernier moment !','poule:moque');jOvFerme();await jeuGlisse(i,bas);q.pos=bas;ev.push('🐔 envolée → '+bas);}
    if(q.pos>=N&&e.gagnant==null){e.gagnant=i;await jeuDelivrance(i);}
    t.res[i]={de:de,t:r.t,av:r.av,a:dep,b:q.pos,ev:ev};t.fait.push(i);if(window.jeuVue)await jeuVue(-1);
    (t.matchs||[]).forEach(function(m,k){var s=t.sc[k];if(!t.statOk){[['a',0,1],['b',1,0]].forEach(function(z){var n=m[z[0]],S=e.stats[n]=e.stats[n]||{m:0,v:0,t:0,r:0};S.m++;S.t+=s[z[1]];S.r+=s[z[2]];if(s[z[1]]>s[z[2]])S.v++;});if(m.arb){var SA=e.stats[m.arb]=e.stats[m.arb]||{m:0,v:0,t:0,r:0};SA.arb=(SA.arb||0)+1;}
        var cl=m.a<m.b?m.a+'-'+m.b:m.b+'-'+m.a;e.vus[cl]=(e.vus[cl]||0)+1;var ck=m.ea<m.eb?m.ea+'-'+m.eb:m.eb+'-'+m.ea;e.renc[ck]=(e.renc[ck]||0)+1;}});
    t.statOk=1;
    jeuSauver();var side=document.querySelector('.jcls');if(side)side.outerHTML=jeuClassementH(e);
  }
  if(t.fait.length===e.equipes.length&&e.gagnant==null&&t.n>=e.cfg.tours){var lead=e.equipes.map(function(q,k){return k;}).sort(function(a,b){return e.equipes[b].pos-e.equipes[a].pos;})[0],QL=e.equipes[lead];
    await jeuAnnonce('<div class="jovt">Cocotte est épuisée !</div><div>Après tant de farces, elle se laisse tomber dans les bras des '+esc(QL.nom)+', l\'équipe la plus avancée !</div>',3800,'Cocotte est épuisée ! Elle se laisse attraper.','poule:boude');jOvFerme();e.gagnant=lead;await jeuDelivrance(lead);}
  if(t.fait.length===e.equipes.length&&e.gagnant==null&&!t.nargue){t.nargue=1;var tt=e.equipes.slice().sort(function(x,y){return y.pos-x.pos;})[0],ph=JEU_FOU[(t.n-1)%JEU_FOU.length].replace('{e}',tt.nom);await jeuAnnonce('<div class="jfoutx">'+esc(ph)+'</div>',Math.max(3500,ph.length*70),ph,'poule:moque');jOvFerme();}
  if(t.fait.length===e.equipes.length){t.etape='fini';e.tourFini=t.n;e.hist=e.hist||[];e.hist.push({n:t.n,res:t.res});await jeuSauver();
    jeuRecapOv();}
  }finally{JEU.anim=false;}
  if(t.etape==='fini')jeuPartieSansOv();
}
function jeuPartieSansOv(){var o=$('jov'),keep=o&&o.innerHTML;var html=o?o.innerHTML:'',cl=o?o.className:'';jeuPartie();if(keep){o=$('jov');o.innerHTML=html;o.className=cl;o.onclick=function(ev){if(ev.target===o)jOvFerme();};var b=$('jrOk');if(b)b.onclick=jOvFerme;}}
function jeuRecapOv(){var e=jeuE(),t=e.tour;
  jOv('<div class="jovt">Fin du tour '+t.n+'</div><div class="jctl">'+e.equipes.map(function(q,i){var r=t.res[i]||{};return '<div class="jctr" style="--c:'+q.coul+'"><span class="jemb">'+jeuEmb(q)+'</span><b>'+esc(q.nom)+'</b><span>'+r.t+' touches + 🎲 '+r.de+'</span><span>'+r.a+' → <b>'+r.b+'</b></span><em>'+esc((r.ev||[]).slice(1).join(' · '))+'</em></div>';}).join('')+'</div><div class="row" style="justify-content:center;margin-top:12px"><button class="go" id="jrOk" style="width:auto">OK</button></div>','large');
  $('jrOk').onclick=jOvFerme;}
async function jeuEffet(i,ev,prof){
  var e=jeuE(),q=e.equipes[i],N=e.cfg.cases,c=e.plateau[q.pos],T=JEU_CASES[c.t]||{},p=q.pos;
  if(c.t==='echelle'){jSon('monte');await jeuAnnonce('<div class="jovt">🪜 Guirlande-liane !</div><div>'+esc(q.nom)+' grimpe à la case '+c.v+'</div>',1600,'Hi hi hi ! Bien joué !','coc:joie');jOvFerme();await jeuGlisse(i,c.v);q.pos=c.v;ev.push('🪜 '+p+'→'+c.v);}
  else if(c.t==='tobog'){jSon('oeuf-pourri');await jeuAnnonce('<div class="jovt">🥚 Œuf pourri !</div><div>'+esc(q.nom)+(q.joker?' utilise son joker vidéo 🃏':' glisse dessus et redescend à la case '+c.v)+'</div>',1800,'Beurk ! Un œuf pourri !','poule:oeuf');jOvFerme();if(!jeuPen(q)){await jeuGlisse(i,c.v);q.pos=c.v;ev.push('🛷 '+p+'→'+c.v);}else ev.push('🃏 joker');}
  else if(c.t==='pass'){e.revele=e.revele||{};e.revele[p]=1;jeuBoardDessin();var av=c.v>p;jSon('terrier');await jeuAnnonce('<div class="jovt">🕳️ Terrier de Cocotte !</div><div style="font-size:1.3em">'+(av?'Il vous mène':'Il vous renvoie')+' à la case <b>'+c.v+'</b></div>',2200,av?'Un terrier de Cocotte ! Hop, vers le haut !':'Oh non, un terrier qui redescend !',av?'coc:bisou':'coc:boude');jOvFerme();if(av||!jeuPen(q)){await jeuGlisse(i,c.v);q.pos=c.v;ev.push('❓ '+p+'→'+c.v);}else ev.push('🃏 joker');}
  else if(c.t==='jaune'||c.t==='rouge'||c.t==='noir'){var n=JEU_PEN[c.t];jSon(c.t==='jaune'?'fiente-ploc':'fiente');await jeuAnnonce('<div class="jovt" style="font-size:'+(3*(T.z||1))+'em">'+T.i+(T.k?'<small class="jsac">'+T.k+'</small>':'')+'</div><div class="jovt">'+T.l+' !</div><div>'+(q.joker?esc(q.nom)+' utilise son joker vidéo 🃏':n+' cases en arrière')+'</div>',2000,c.t==='noir'?'Cocotte ! Reviens ici tout de suite !':'Oh non… Pas encore une fiente !','poule:fiente:'+c.t);jOvFerme();if(!jeuPen(q)){var b=Math.max(0,p-n);await jeuMarche(i,p,b);q.pos=b;ev.push(T.i+' −'+n);}else ev.push('🃏 joker');}
  else if(c.t==='vest'){q.mods.push({mod:'demi',c:'Englués dans le nid : touches ÷2'});jSon('nid');await jeuAnnonce('<div class="jovt">🪶 Englués dans le nid</div><div>Cocotte a collé des plumes partout ! Au prochain tour, les touches de '+esc(q.nom)+' comptent moitié.</div>',2400,'Englués dans le nid de Cocotte !','poule:nid');ev.push('🪶');}
  else if(c.t==='kine'){q.mods.push({mod:'sansde',c:'Infirmerie : pas de dé'});await jeuAnnonce('<div class="jovt">🩹 Infirmerie des lutins</div><div>Pas de dé pour '+esc(q.nom)+' au prochain tour.</div>',2200,'Infirmerie des lutins : pas de dé au prochain tour.','coc:larmes');ev.push('🩹');}
  else if(c.t==='pere'&&!prof){jSon('cloche');await jeuAnnonce('<div class="jovt">🎅 Renfort du Père Noël !</div><div>Le Père Noël offre un dé à '+esc(q.nom)+'</div>',1600,'Ho ho ho ! Un dé en cadeau.','coc:joie');var d=await jeuLanceDe('🎅 Dé cadeau');await jAttendre(600);jOvFerme();var a=Math.min(N,p+d);await jeuMarche(i,p,a);q.pos=a;ev.push('🎅 +'+d);}
  else if(c.t==='chance'){var k=jeuCarte('chance',i);await jeuMontreCarte('chance',k,q);jOvFerme();ev.push('🎁 '+k.t);await jeuChance(i,k,ev);}
  else if(c.t==='piste'){var k2=jeuCarte('piste',i);await jeuMontreCarte('piste',k2,q);jOvFerme();q.mods.push(k2);ev.push('⚡ '+(k2.c||k2.t));}
  /* embuscade : on s'arrête sur la case d'une autre équipe */
  var autres=e.equipes.map(function(_,k){return k;}).filter(function(k){return k!==i&&e.equipes[k].pos===q.pos;});
  if(autres.length&&q.pos>0&&q.pos<N&&!prof){var o=autres[0],qo=e.equipes[o];jSon('embuscade');
    var g=await new Promise(function(ok){jOv('<div class="jovt">⚔️ Embuscade !</div><div style="margin-bottom:12px">Duel d\'une touche entre les capitaines de <b style="color:'+q.coul+'">'+esc(q.nom)+'</b> et <b style="color:'+qo.coul+'">'+esc(qo.nom)+'</b>. Qui a gagné ?</div><div class="row" style="gap:10px;justify-content:center"><button class="go" id="jem1" style="width:auto;background:'+q.coul+'">'+jeuEmb(q)+' '+esc(q.nom)+'</button><button class="go" id="jem2" style="width:auto;background:'+qo.coul+'">'+jeuEmb(qo)+' '+esc(qo.nom)+'</button></div>');jDire('Embuscade ! Duel d\'une touche entre les capitaines.');$('jem1').onclick=function(){ok(i);};$('jem2').onclick=function(){ok(o);};});
    jOvFerme();var perd=g===i?o:i,G=e.equipes[g],Pe=e.equipes[perd];jSon('fanfare');
    var ga=Math.min(N,G.pos+3),pb=Math.max(0,Pe.pos-3);await jeuMarche(g,G.pos,ga);G.pos=ga;await jeuMarche(perd,Pe.pos,pb);Pe.pos=pb;ev.push('⚔️ '+(g===i?'gagnée +3':'perdue −3'));var tr=e.tour.res&&e.tour.res[o];if(tr)tr.ev.push('⚔️ '+(g===o?'gagnée +3':'perdue −3'));}
}
async function jeuChance(i,k,ev){var e=jeuE(),q=e.equipes[i],N=e.cfg.cases,p=q.pos;
  if(k.av){if(k.av<0&&jeuPen(q)){await jeuAnnonce('<div class="jovt">🃏 Joker vidéo utilisé !</div>',1500,'','coc:malice');return;}var a=Math.max(0,Math.min(N,p+k.av));await jeuMarche(i,p,a);q.pos=a;}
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
  var h='<div class="jpod">'+[1,0,2].map(function(r){var x=L[r];if(!x)return '<div></div>';return '<div class="jpd p'+(r+1)+'" style="--c:'+x.q.coul+'"><div class="jemb">'+(jeuPionDe(x.q)?jeuPionGrand(jeuPionDe(x.q),'jpodf'):jeuEmb(x.q))+'</div><b>'+esc(x.q.nom)+'</b><div class="jmbs">'+x.q.m.map(function(n){return jeuAvH(n,'sm');}).join('')+'</div><div class="jmar">'+(r+1)+'</div><small>case '+x.q.pos+'</small></div>';}).join('')+'</div>';
  h+=(L.length>3?'<div class="jcls" style="max-width:520px;margin:10px auto">'+L.slice(3).map(function(x,r){return '<div class="jcl" style="--c:'+x.q.coul+'"><span class="jr">'+(r+4)+'</span><span class="jemb">'+jeuEmb(x.q)+'</span><span class="jn">'+esc(x.q.nom)+'</span><b>'+x.q.pos+'</b></div>';}).join('')+'</div>':'');
  h+='<div class="jaws">'+top(function(s){return s.t;},'Le plus de touches mises')+top(function(s){return s.v;},'Le plus de victoires')+top(function(s){return s.m?Math.round((s.t-s.r)/s.m*10)/10:0;},'Meilleur indice par match')+'</div>';
  $('jcorps').innerHTML=h;if(!JEU.podium){JEU.podium=1;jSon('fanfare');jeuConfettis();jDire('Bravo aux '+L[0].q.nom+' ! Joyeux Noël à tous !');}}

/* ---------- téléphones des tireurs ---------- */
function jeuTel(){
  var s=JEU.s,e=s.etat,moi=s.moi,ins=(s.inscrits||[]).filter(function(j){return j.nom===moi;})[0],ph=e?e.phase:'inscription',h='';
  if(!ins&&ph==='inscription'||JEU.chAv){var cur=ins||{av:'',surnom:''},av=JEU.avSel||cur.av;
    h+='<div class="jpan"><div class="jh2">'+(ins?'Mon inscription':'Inscrivez-vous !')+'</div><div class="mut">Lundi 14 décembre, 16h30 : grand jeu par équipes, avec des matchs en 5 touches, maîtres d\'armes compris. <b>Inscriptions jusqu\'à 16h.</b></div><div class="jmoi">Vous : <b>'+esc(jeuLong(moi))+'</b></div><div class="mut">Choisissez votre avatar :</div><div class="javs">'+(function(){var P=jeuAvPris(moi);if(P[av])av='';return JEU_AV.filter(function(a){return !P[a];}).concat(JEU_AV.filter(function(a){return P[a];})).map(function(a){return P[a]?'<button class="pris" disabled title="Déjà pris">'+jeuAvImg(a)+'</button>':'<button class="'+(a===av?'on':'')+'" data-a="'+a+'">'+jeuAvImg(a)+'</button>';}).join('');})()+'</div>'
      +'<span class="lab">Surnom (facultatif)</span><input id="jSur" maxlength="14" value="'+esc(cur.surnom||'')+'" placeholder="Aucun"><div class="mut jnomj">Dans le jeu (équipes, matchs, arbitres), vous apparaîtrez sous le nom : <b id="jNomJ"></b></div><button class="go" id="jIns">'+(ins?'Enregistrer':'Je m\'inscris')+'</button><div class="msg" id="jInsM"></div></div>';
    $('jcorps').innerHTML=h;
    var majN=function(){var v=$('jSur').value.trim(),sv=ins?ins.surnom:null;if(ins)ins.surnom='';var c=v||jeuCourt(moi);if(ins)ins.surnom=sv;$('jNomJ').textContent=c;};$('jSur').oninput=majN;majN();
    [].forEach.call(document.querySelectorAll('.javs button[data-a]'),function(b){b.onclick=function(){JEU.avSel=b.dataset.a;[].forEach.call(document.querySelectorAll('.javs button'),function(x){x.classList.toggle('on',x===b);});};});
    $('jIns').onclick=function(){var a=JEU.avSel||(jeuAvPris(moi)[cur.av]?'':cur.av);if(!a){$('jInsM').className='msg err';$('jInsM').textContent='Choisissez un avatar.';return;}var b=this;b.disabled=true;
      runReseau('jeuInscrire',[KEY,a,$('jSur').value.trim()]).then(function(){if(JEU.retMJ){JEU.retMJ=false;JEU.joueur=false;}JEU.chAv=false;JEU.avSel=null;s.inscrits=(s.inscrits||[]).filter(function(j){return j.nom!==moi;}).concat([{nom:moi,av:a,surnom:$('jSur').value.trim()}]);jSon('cloche');vNoel();}).catch(function(x){b.disabled=false;$('jInsM').className='msg err';$('jInsM').textContent=x.message;if(/avatar/.test(x.message))runReseau('getJeu',[KEY]).then(function(s2){JEU.s=s2;JEU.avSel=null;vNoel();setTimeout(function(){if($('jInsM')){$('jInsM').className='msg err';$('jInsM').textContent=x.message;}},50);});});};
    if(JEU.retMJ)$('jcorps').insertAdjacentHTML('beforeend','<button class="btn sm" id="jRetMJ">‹ Retour au pilotage du jeu</button>'),$('jRetMJ').onclick=function(){JEU.retMJ=false;JEU.joueur=false;JEU.chAv=false;vNoel();};
    return;}
  if(ph==='inscription'){h+='<div class="jpan jc1">'+jeuAvH(moi,'xl','#1f3f94')+'<div class="jh2">Vous êtes inscrit !</div>'+(function(){var d=(s.inscrits||[]).filter(function(j){return j.av===ins.av;})[0];return d&&d.nom!==moi?'<div class="msg err">Cet avatar avait déjà été choisi par '+esc(jeuCourt(d.nom))+' : choisissez-en un autre, chacun le sien.</div>':'';})()+'<div class="mut">Dans le jeu : <b>'+esc(jeuCourt(moi))+'</b> · rendez-vous lundi 14 décembre à 16h30, en tenue, avec masque et fleuret. Les équipes seront tirées au sort sur place.</div><button class="btn sm" id="jChg">Modifier mon avatar ou mon surnom</button></div>'
     +'<div class="jpan"><div class="jh2">Déjà inscrits <span class="jcnt">'+s.inscrits.length+'</span></div><div class="jins">'+s.inscrits.map(function(j){return '<div class="jin">'+jeuAvH(j.nom,'','#1f3f94')+'<div><b>'+esc(jeuCourt(j.nom))+'</b></div></div>';}).join('')+'</div></div>';
    $('jcorps').innerHTML=h;$('jChg').onclick=function(){JEU.chAv=true;vNoel();};return;}
  jeuChoixApplique(e,s);var qi=jeuEqDe(moi),q=qi>=0?e.equipes[qi]:null;
  if(q)h+='<div class="jpan jmyeq" style="--c:'+q.coul+'"><div class="jeqh"><span class="jemb">'+jeuEmb(q)+'</span><b>'+esc(q.nom)+'</b>'+(e.plateau?'<span class="jcase">case '+q.pos+' / '+e.cfg.cases+'</span>':'')+'</div><div class="jmbs">'+q.m.map(function(n){return '<span>'+jeuAvH(n,'sm')+' '+esc(jeuCourt(n))+'</span>';}).join('')+'</div></div>';
  if(q&&e.gagnant!=null&&qi===e.gagnant)h+=jeuRecompHtml(e,moi,q);
  if(ph==='jeu'&&e.tour){var t=e.tour,k=-1;t.matchs.forEach(function(m,j){if(m.a===moi||m.b===moi)k=j;});
    if(k>=0&&t.etape!=='fini'){var m=t.matchs[k],jeA=m.a===moi,adv=jeA?m.b:m.a,qa=e.equipes[jeA?m.eb:m.ea],sc=s.scores[t.n+'|'+k],mods=jeuModsTxt(e,jeA?m.ea:m.eb),modsA=jeuModsTxt(e,jeA?m.eb:m.ea);
      h+='<div class="jpan jmon"><div class="jh2">Tour '+t.n+' · <span class="jpbig">Piste '+m.p+'</span></div><div class="jvsl">'+jeuAvH(moi,'lg')+'<span>contre</span>'+jeuAvH(adv,'lg')+'</div><div class="jc1"><b>'+esc(adv)+'</b><div class="mut">'+jeuEmb(qa)+' '+esc(qa.nom)+'</div>'+(m.arb?'<div class="mut">🟨 Arbitre : '+esc(jeuCourt(m.arb))+'</div>':'')+'</div>'
        +(mods.length?'<div class="jmod2">⚡ Pour votre équipe : '+esc(mods.join(' · '))+'</div>':'')+(modsA.length?'<div class="jmod2 adv">⚡ Pour l\'adversaire : '+esc(modsA.join(' · '))+'</div>':'')+(e.special&&(adv===e.special||moi===e.special)?'<div class="jmod2 spe">⭐ Règle spéciale : '+esc(jeuCourt(e.special))+' part à 3-0, et chaque touche non valable '+(moi===e.special?'de votre adversaire lui retire 1 touche.':'que vous portez vous retire 1 touche.')+'</div>':'');
      if(t.etape==='matchs'||t.etape==='scores'){var v=sc?(jeA?[sc[0],sc[1]]:[sc[1],sc[0]]):['',''];h+='<div class="jh3">Score du match</div><div class="jsaisie"><label>Moi<input type="number" id="jsM" min="0" max="20" inputmode="numeric" value="'+v[0]+'"></label><span>–</span><label>'+esc(jeuCourt(adv))+'<input type="number" id="jsA" min="0" max="20" inputmode="numeric" value="'+v[1]+'"></label></div><button class="go" id="jsOk">'+(sc?'Corriger le score':'Envoyer le score')+'</button><div class="msg'+(sc?' okm':'')+'" id="jsMsg">'+(sc?'Score reçu ✓ ('+(jeA?sc[0]+'-'+sc[1]:sc[1]+'-'+sc[0])+')':'')+'</div>';}
      else h+='<div class="mut" style="margin-top:8px">Scores en cours de contrôle à l\'écran.</div>';
      h+='</div>';}
    else if(t.etape!=='fini'&&t.matchs.some(function(m){return m.arb===moi;})){var ma=t.matchs.filter(function(m){return m.arb===moi;})[0];h+='<div class="jpan jc1 jarbt"><div style="font-size:42px">🟨</div><div class="jh2">Vous arbitrez la <span class="jpbig">piste '+ma.p+'</span></div><div class="jvsl">'+jeuAvH(ma.a,'lg')+'<span>contre</span>'+jeuAvH(ma.b,'lg')+'</div><div class="mut">'+esc(jeuCourt(ma.a))+' ('+esc(e.equipes[ma.ea].nom)+') contre '+esc(jeuCourt(ma.b))+' ('+esc(e.equipes[ma.eb].nom)+'). Match en 5 touches, '+e.cfg.minutes+' min maximum.</div></div>';}
    else if(t.etape!=='fini'&&qi>=0)h+='<div class="jpan jc1"><div style="font-size:42px">😴</div><div class="jh2">Au repos pour le tour '+t.n+'</div><div class="mut">Encouragez votre équipe !</div></div>';
    else h+='<div class="jpan jc1"><div class="jh2">Tour '+t.n+' terminé</div><div class="mut">Regardez le grand écran : le prochain tirage arrive.</div></div>';
    h+='<div class="jpan"><div class="jh2">Classement</div>'+jeuClassementH(e)+'</div>';}
  else if((ph==='equipes'||ph==='regles')&&q&&!e.anime)h+=jeuChoixHtml(e,qi);
  else if(ph==='equipes'||ph==='regles')h+='<div class="jpan jc1"><div class="mut">Regardez le grand écran : présentation des équipes et des règles.</div></div>';
  else if(ph==='fin'){var L=e.equipes.slice().sort(function(a,b){return b.pos-a.pos;});h+='<div class="jpan jc1"><div style="font-size:42px">🏆</div><div class="jh2">Bravo aux '+esc((e.gagnant!=null?e.equipes[e.gagnant]:L[0]).nom)+' !</div><div class="mut">Joyeux Noël à tous 🎄</div></div><div class="jpan">'+jeuClassementH(e)+'</div>';}
  $('jcorps').innerHTML=h;
  if($('jcxOk'))jeuChoixBrancher(e,qi);
  if($('jrcGo'))$('jrcGo').onclick=function(){jeuRecompFilm(e,moi,e.equipes[qi]);};
  if($('jmsgGo'))$('jmsgGo').onclick=function(){jeuMessage(e,moi);};
  if($('jsOk'))$('jsOk').onclick=function(){var a=$('jsM').value,b=$('jsA').value;if(a===''||b===''){$('jsMsg').className='msg err';$('jsMsg').textContent='Entrez les deux scores.';return;}var t=e.tour,k=-1;t.matchs.forEach(function(m,j){if(m.a===moi||m.b===moi)k=j;});var m=t.matchs[k],jeA=m.a===moi,sa=jeA?+a:+b,sb=jeA?+b:+a,bt=this;bt.disabled=true;
    runReseau('jeuScore',[KEY,t.n,k,sa,sb]).then(function(){s.scores[t.n+'|'+k]=[sa,sb,moi];$('jsMsg').className='msg okm';$('jsMsg').textContent='Score reçu ✓';bt.disabled=false;bt.textContent='Corriger le score';}).catch(function(x){bt.disabled=false;$('jsMsg').className='msg err';$('jsMsg').textContent=x.message;});};
}

/* ---------- décor : neige sur le grand écran, confettis ---------- */
function jeuNeige(){if(!JEU.ecran||$('jsnow'))return;var c=document.createElement('canvas');c.id='jsnow';c.className='jsnow';document.body.appendChild(c);var x=c.getContext('2d'),F=[];for(var i=0;i<90;i++)F.push({x:Math.random(),y:Math.random(),r:1+Math.random()*3,v:.0006+Math.random()*.0015,d:Math.random()*6});
  (function boucle(){if(!JEU.ecran||VIEW!=='noel'){c.remove();return;}c.width=innerWidth;c.height=innerHeight;x.fillStyle='rgba(255,255,255,.85)';F.forEach(function(f){f.y+=f.v;f.d+=.01;if(f.y>1)f.y=0;x.beginPath();x.arc((f.x+Math.sin(f.d)*.01)*c.width,f.y*c.height,f.r,0,7);x.fill();});requestAnimationFrame(boucle);})();}
function jeuConfettis(){var c=document.createElement('canvas');c.className='jsnow';c.style.zIndex=90;document.body.appendChild(c);var x=c.getContext('2d'),P=[],col=['#c4122f','#1f8a4c','#d99a00','#1f6fd1','#7a3fc4','#fff'];for(var i=0;i<180;i++)P.push({x:innerWidth/2,y:innerHeight/3,vx:(Math.random()-.5)*16,vy:-Math.random()*14-4,c:col[i%col.length],r:Math.random()*6,s:4+Math.random()*6});var t0=Date.now();
  (function b(){c.width=innerWidth;c.height=innerHeight;P.forEach(function(p){p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore();});if(Date.now()-t0<4500)requestAnimationFrame(b);else c.remove();})();}

/* ---------- téléphone : l'équipe choisit son nom et son pion ---------- */
function jeuChoixPris(e,qi){var P={},N={};e.equipes.forEach(function(q,i){if(i===qi)return;P[jeuPionDe(q)]=q.nom;N[(q.nom||'').toLowerCase()]=1;});return {P:P,N:N};}
function jeuChoixHtml(e,qi){var q=e.equipes[qi],C=JEU.choix&&JEU.choix.qi===qi&&JEU.choix.tid===e.tid?JEU.choix:(JEU.choix={qi:qi,tid:e.tid,nom:q.nom,pion:jeuPionDe(q)}),X=jeuChoixPris(e,qi),fait=jeuChoixFait(e,qi);
  var prop=JEU_EQ.map(function(x){return x[0];}).filter(function(n){return !X.N[n.toLowerCase()];});
  return '<div class="jpan jchoix" style="--c:'+q.coul+'"><div class="jh2">'+(fait?'Votre équipe est baptisée ✓':'Baptisez votre équipe !')+'</div><div class="mut">Un seul membre de l\'équipe suffit. Vous pouvez changer d\'avis tant que les règles ne sont pas finies.</div>'
   +'<div class="jcxapr"><span id="jcxV">'+jeuPionGrand(C.pion)+'</span><b id="jcxN">'+esc(C.nom)+'</b></div>'
   +'<div class="jh3">Le nom</div><input id="jcxI" maxlength="32" value="'+esc(C.nom)+'" placeholder="Nom de l\'équipe"><div class="jcxprop">'+prop.map(function(n){return '<button data-nom="'+esc(n)+'"'+(n===C.nom?' class="on"':'')+'>'+esc(n)+'</button>';}).join('')+'</div>'
   +'<div class="jh3">Le pion</div>'+[['m','']].map(function(G){return (G[1]?'<div class="jh4">'+G[1]+'</div>':'')+'<div class="jcxpions">'+JEU_PIONS.filter(function(p){return p[0][0]===G[0];}).map(function(p){var pris=X.P[p[0]];return '<button data-p="'+p[0]+'"'+(pris?' disabled title="Pris par '+esc(pris)+'"':'')+(p[0]===C.pion?' class="on"':'')+'><img src="pions/'+p[0]+'.webp" alt="" loading="lazy"><small>'+esc(pris?'Pris':p[1])+'</small></button>';}).join('')+'</div>';}).join('')
   +'<button class="go" id="jcxOk">'+(fait?'Modifier':'Valider le nom et le pion')+'</button><div id="jcxM" class="msg"></div></div>';}
/* le maître du jeu baptise une équipe sur l'ordinateur (même écran que sur les téléphones) */
function jeuBaptiserMJ(qi){var e=jeuE(),q=e.equipes[qi];if(!q)return;JEU.choix=null;
  var h=jeuChoixHtml(e,qi).replace(/<div class="jh2">[^<]*<\/div><div class="mut">[^<]*<\/div>/,'<div class="jh2">'+jeuEmb(q)+' '+esc(q.nom)+'</div><div class="mut">Équipe : '+q.m.map(function(n){return esc(jeuCourt(n));}).join(', ')+'</div>').replace('id="jcxOk">'+(jeuChoixFait(e,qi)?'Modifier':'Valider le nom et le pion'),'id="jcxOk">Enregistrer');
  var nx=e.equipes.length>1?'<button class="btn" id="jcxNx">Équipe suivante ›</button>':'';
  $('modal').innerHTML='<div class="modal"><div class="card jbapt" style="max-width:min(1100px,96vw)"><div class="row sp"><span></span><button class="btn sm" id="jcxX">Fermer</button></div>'+h+'<div class="row" style="gap:8px;justify-content:center;margin-top:8px">'+nx+'</div></div></div>';
  jeuChoixBrancher(e,qi);var C=JEU.choix;
  $('jcxX').onclick=function(){$('modal').innerHTML='';JEU.choix=null;};
  function enr(){var nom=(C.nom||'').trim(),M=$('jcxM');if(!nom){M.className='msg err';M.textContent='Donnez un nom à l\'équipe.';return false;}var X=jeuChoixPris(e,qi);if(X.N[nom.toLowerCase()]){M.className='msg err';M.textContent='Ce nom est déjà pris par une autre équipe.';return false;}if(X.P[C.pion]){M.className='msg err';M.textContent='Ce pion est déjà pris par une autre équipe.';return false;}
    q.nom=nom;q.pion=C.pion;q.mj=1;jSon('cloche');jeuSauver();return true;}
  $('jcxOk').onclick=function(){if(enr()){$('modal').innerHTML='';JEU.choix=null;vNoel();}};
  if($('jcxNx'))$('jcxNx').onclick=function(){if(enr()){jeuBaptiserMJ((qi+1)%e.equipes.length);}};}
function jeuChoixBrancher(e,qi){var C=JEU.choix;
  $('jcxI').oninput=function(){C.nom=this.value;$('jcxN').textContent=this.value;[].forEach.call(document.querySelectorAll('.jcxprop button'),function(b){b.classList.toggle('on',b.dataset.nom===C.nom);});};
  [].forEach.call(document.querySelectorAll('.jcxprop button'),function(b){b.onclick=function(){C.nom=b.dataset.nom;$('jcxI').value=C.nom;$('jcxN').textContent=C.nom;[].forEach.call(document.querySelectorAll('.jcxprop button'),function(x){x.classList.toggle('on',x===b);});};});
  [].forEach.call(document.querySelectorAll('.jcxpions button'),function(b){b.onclick=function(){C.pion=b.dataset.p;[].forEach.call(document.querySelectorAll('.jcxpions button'),function(x){x.classList.toggle('on',x===b);});var V=$('jcxV');if(V)V.innerHTML=jeuPionGrand(C.pion);};});
  $('jcxOk').onclick=function(){var nom=(C.nom||'').trim(),b=this,M=$('jcxM');if(!nom){M.className='msg err';M.textContent='Donnez un nom à votre équipe.';return;}var X=jeuChoixPris(e,qi);if(X.N[nom.toLowerCase()]){M.className='msg err';M.textContent='Ce nom est déjà pris par une autre équipe.';return;}if(X.P[C.pion]){M.className='msg err';M.textContent='Ce pion est déjà pris par une autre équipe.';return;}b.disabled=true;M.className='msg';M.textContent='Envoi…';
    runReseau('jeuChoix',[KEY,e.tid||0,qi,nom,C.pion]).then(function(){var s=JEU.s;s.scores=s.scores||{};s.scores['eq|'+(e.tid||0)+'-'+qi]=[nom,C.pion,JEU.s.moi];jSon('cloche');vNoel();var m=$('jcxM');if(m){m.className='msg okm';m.textContent='C\'est enregistré ✓ Regardez le grand écran !';}}).catch(function(x){b.disabled=false;M.className='msg err';M.textContent=x.message;});};}

/* ---------- musiques d'ambiance (grand écran seulement) ---------- */
var JEU_MUS={menu:1,regles:1,monde1:1,monde2:1,monde3:1,monde4:1,monde5:1,monde6:1,chrono:1,victoire:1},JEU_MUS_ALIAS={},JEU_MUS_VOL=0.22;
function jeuMondeDe(e,pos){try{var b=jmBornes(e.cfg.cases);for(var w=5;w>=0;w--)if(pos>=b[w])return w;}catch(x){}return 0;}
function jeuMusAuto(){var e=jeuE(),n='';
  if(JEU.musFixe)n=JEU.musFixe==='-'?'':JEU.musFixe;
  else if(JEU.chronoFin&&Date.now()<JEU.chronoFin)n='chrono';
  else{var ph=e?e.phase:'inscription';
    if(ph==='regles')n='regles';else if(ph==='fin')n='victoire';
    else if(ph==='jeu'&&e.equipes){var m=0;e.equipes.forEach(function(q){var p=q.posAff!=null?q.posAff:q.pos;if(p>m)m=p;});n='monde'+(1+jeuMondeDe(e,m));}
    else n='menu';}
  jMusique(n);}
function jMusique(n){if(typeof VIEW!=='undefined'&&VIEW!=='noel')n='';if(!jeuMJ()||JEU.joueur||!JEU.son||!JEU.mus)n='';n=JEU_MUS_ALIAS[n]||n;if(n&&!JEU_MUS[n])n='';if(n===(JEU.musN||''))return;
  var old=JEU.musA;JEU.musN=n;JEU.musA=null;
  if(old){var t=setInterval(function(){old.volume=Math.max(0,old.volume-0.03);if(old.volume<=0.001){clearInterval(t);old.pause();}},60);}
  if(!n)return;var a=new Audio('musique/'+n+'.mp3');a.loop=true;a.volume=0;JEU.musA=a;
  var p=a.play();if(p&&p.catch)p.catch(function(){/* le navigateur attend un clic : on réessaie au prochain */JEU.musN='';JEU.musA=null;if(JEU.musRe)return;JEU.musRe=1;document.addEventListener('pointerdown',function re(){document.removeEventListener('pointerdown',re);JEU.musRe=0;setTimeout(jeuMusAuto,50);});});
  var t2=setInterval(function(){if(JEU.musA!==a){clearInterval(t2);return;}a.volume=Math.min(JEU_MUS_VOL,a.volume+0.02);if(a.volume>=JEU_MUS_VOL)clearInterval(t2);},80);}

/* toute vidéo muette ajoutée à l'écran démarre d'elle-même (certains navigateurs ignorent « autoplay » quand la vidéo arrive par innerHTML) */
(function(){if(!window.MutationObserver)return;function go(v){try{v.muted=true;var p=v.play();if(p&&p.catch)p.catch(function(){});}catch(x){}}
  new MutationObserver(function(L){L.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.nodeType!==1)return;if(n.tagName==='VIDEO'&&n.autoplay)go(n);else if(n.querySelectorAll)[].forEach.call(n.querySelectorAll('video[autoplay]'),go);});});}).observe(document.documentElement,{childList:true,subtree:true});})();

/* ---------- récompense des vainqueurs : la Mère Noël les félicite sur leur téléphone, et ils gardent une vidéo souvenir ---------- */
function jeuRecompTxt(e,moi,q){var p=jeuNP(moi).prenom||jeuCourt(moi),S=(e.stats||{})[moi]||{m:0,v:0,t:0};
  return {p:p,l1:'Bravo '+p+' !',l2:'Avec les '+q.nom+', vous avez attrapé Cocotte et sauvé le dîner de Noël du pôle !',l3:S.m+' match'+(S.m>1?'s':'')+' · '+S.v+' victoire'+(S.v>1?'s':'')+' · '+S.t+' touche'+(S.t>1?'s':'')};}
function jeuRecompHtml(e,moi,q){var T=jeuRecompTxt(e,moi,q);
  return '<button class="jmsgc" id="jmsgGo"><span>💌</span><b>La Mère Noël a un message pour toi…</b><small>Monte le son 🔊 et touche ici</small></button>'
   +'<div class="jpan jrecomp" style="--c:'+q.coul+'"><div class="jh2">🏆 Votre récompense</div><div class="jrcv"><video src="videos/mn-bisou.mp4" autoplay loop muted playsinline></video></div>'
   +'<div class="jrcb"><div class="jnom">La Mère Noël</div><b>'+esc(T.l1)+'</b><div>'+esc(T.l2)+'</div><small>'+esc(T.l3)+'</small></div>'
   +'<button class="go" id="jrcGo">🎬 Créer ma vidéo souvenir</button><div id="jrcM" class="msg"></div></div>';}
/* message vidéo de la Mère Noël aux vainqueurs : voix japonaise, bulles en français calées sur la vidéo (secondes) ; {p} = prénom */
var JEU_MSG=[[0,2.6,'{p}… Oui, toi.'],[2.6,5.1,'Je t\'ai regardé combattre tout l\'après-midi.'],[5.2,9.8,'Cette fougue, cette agilité, ces attaques foudroyantes… mon cœur a fait trois tours de piste.'],[9.9,14,'Même Cocotte n\'a pas pu t\'échapper. Et moi… peut-être pas non plus.'],[14.1,16.2,'Si je n\'étais pas mariée au Père Noël… Chut !'],[16.3,18.4,'Garde ce message secret…'],[18.5,23,'Reviens l\'an prochain : je te garde une place près de la cheminée. 💋']];
function jeuMsgTxt(t,p){for(var i=0;i<JEU_MSG.length;i++)if(t>=JEU_MSG[i][0]&&t<JEU_MSG[i][1])return JEU_MSG[i][2].replace('{p}',p);return '';}
function jeuDirePrenom(p){return new Promise(function(ok){var fini=false,f=function(){if(!fini){fini=true;ok();}};setTimeout(f,2600);try{var u=new SpeechSynthesisUtterance(p+'…'),V=speechSynthesis.getVoices().filter(function(v){return /^fr/i.test(v.lang);});if(V.length)u.voice=V[0];u.lang='fr-FR';u.rate=.85;u.pitch=1.15;u.onend=function(){setTimeout(f,250);};speechSynthesis.cancel();speechSynthesis.speak(u);}catch(x){f();}});}
function jeuMessage(e,moi){var p=jeuRecompTxt(e,moi,e.equipes[0]).p,d=document.createElement('div');d.id='jmsg';
  d.innerHTML='<video id="jmsgV" src="videos/mn-message.mp4" playsinline preload="auto"></video><div class="jmsgb" id="jmsgB"></div><button class="jmsgx" id="jmsgX">×</button><div class="jmsgf" id="jmsgF"><button class="go" id="jmsgR">↻ Revoir</button><button class="btn" id="jmsgK">Fermer</button></div>';
  document.body.appendChild(d);var v=$('jmsgV'),B=$('jmsgB'),on=true;
  function maj(){if(!on)return;var t=jeuMsgTxt(v.currentTime,p);if(B.dataset.t!==t){B.dataset.t=t;B.textContent=t;B.classList.toggle('on',!!t);}requestAnimationFrame(maj);}
  function lance(){$('jmsgF').classList.remove('on');v.currentTime=0;B.dataset.t='';B.textContent=p+'…';B.classList.add('on');
    jeuDirePrenom(p).then(function(){if(on){v.play().catch(function(){});requestAnimationFrame(maj);}});}
  function ferme(){on=false;try{speechSynthesis.cancel();}catch(x){}v.pause();d.remove();}
  v.onended=function(){$('jmsgF').classList.add('on');};
  $('jmsgX').onclick=ferme;$('jmsgK').onclick=ferme;$('jmsgR').onclick=lance;
  /* débloque le son de la vidéo pendant le toucher, avant la voix du prénom */
  v.play().then(function(){v.pause();v.currentTime=0;}).catch(function(){});lance();}
function jeuCharge(el,ev){return new Promise(function(ok){var f=false,d=function(){if(!f){f=true;ok();}};el.addEventListener(ev,d,{once:true});el.addEventListener('error',d,{once:true});setTimeout(d,8000);});}
async function jeuRecompFilm(e,moi,q){var M=$('jrcM'),B=$('jrcGo');function dit(t,err){if(M){M.className='msg'+(err?' err':' okm');M.innerHTML=t;}}
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){dit('Votre téléphone ne sait pas fabriquer la vidéo. Faites plutôt une capture d\'écran 📸',1);return;}
  B.disabled=true;dit('Fabrication de votre vidéo… (30 secondes, gardez l\'écran allumé)');
  try{var T=jeuRecompTxt(e,moi,q),W=720,H=1280,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
    function vid(n){var v=document.createElement('video');v.src='videos/'+n+'.mp4';v.muted=true;v.playsInline=true;v.preload='auto';return v;}
    function img(src){var i=new Image();i.src=src;return i;}
    var VM=vid('mn-message');VM.muted=false;var V=[vid('mn-bisou')],pion=img('pions/'+(jeuPionDe(q)||'m16')+'.webp'),avn=jeuJ(moi).av,av=/^a\d\d$/.test(avn||'')?img('avatars/'+avn+'.webp'):null;
    await Promise.all(V.concat([VM]).map(function(v){return jeuCharge(v,'canplaythrough');}).concat([pion].concat(av?[av]:[]).map(function(i){return i.complete?0:jeuCharge(i,'load');})));
    var stream=cv.captureStream(30),AC=null,au=null;
    try{AC=new (window.AudioContext||window.webkitAudioContext)();au=new Audio('musique/victoire.mp3');var so=AC.createMediaElementSource(au),de=AC.createMediaStreamDestination();so.connect(de);try{var sv=AC.createMediaElementSource(VM);sv.connect(de);sv.connect(AC.destination);}catch(x7){VM.muted=true;}de.stream.getAudioTracks().forEach(function(t){stream.addTrack(t);});}catch(x2){au=null;VM.muted=true;}
    var types=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'],mt=types.filter(function(t){return MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t);})[0]||'';
    var rec=new MediaRecorder(stream,mt?{mimeType:mt,videoBitsPerSecond:2500000}:undefined),parts=[];rec.ondataavailable=function(ev){if(ev.data&&ev.data.size)parts.push(ev.data);};
    var cur=V[0],fin=false,t0=performance.now(),flocons=[];for(var i=0;i<70;i++)flocons.push([Math.random()*W,Math.random()*H,1+Math.random()*3,0.5+Math.random()*1.5]);
    function wrap(t,xx,y,mw,lh){var w=t.split(' '),l='';w.forEach(function(m){var k=l?l+' '+m:m;if(x.measureText(k).width>mw&&l){x.fillText(l,xx,y);y+=lh;l=m;}else l=k;});if(l)x.fillText(l,xx,y);return y+lh;}
    function rr(xx,y,w,h,r){x.beginPath();x.moveTo(xx+r,y);x.arcTo(xx+w,y,xx+w,y+h,r);x.arcTo(xx+w,y+h,xx,y+h,r);x.arcTo(xx,y+h,xx,y,r);x.arcTo(xx,y,xx+w,y,r);x.closePath();}
    var phase=1;
    function bulleCv(t){if(!t)return;x.font='600 38px system-ui,sans-serif';var w=t.split(' '),L=[],l='';w.forEach(function(m){var k=l?l+' '+m:m;if(x.measureText(k).width>580&&l){L.push(l);l=m;}else l=k;});if(l)L.push(l);
      var lh=50,h=L.length*lh+44,y0=H-70-h;rr(40,y0,640,h,30);x.fillStyle='rgba(255,255,255,.96)';x.fill();x.lineWidth=5;x.strokeStyle='#c4122f';x.stroke();
      x.fillStyle='#2a1630';x.textAlign='center';L.forEach(function(s2,i){x.fillText(s2,W/2,y0+22+lh*0.75+i*lh);});}
    function dessin(){if(phase===1){x.fillStyle='#000';x.fillRect(0,0,W,H);if(VM.readyState>=2)x.drawImage(VM,0,0,W,H);bulleCv(jeuMsgTxt(VM.currentTime,T.p));
        x.textAlign='center';x.font='800 30px system-ui,sans-serif';x.lineWidth=7;x.strokeStyle='#2a1630';x.fillStyle='#fff';x.strokeText('💌 Message de la Mère Noël',W/2,60);x.fillText('💌 Message de la Mère Noël',W/2,60);
        if(!fin)requestAnimationFrame(dessin);return;}
      var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#6f63d9');g.addColorStop(1,'#f5bfd8');x.fillStyle=g;x.fillRect(0,0,W,H);
      x.fillStyle='rgba(255,255,255,.85)';flocons.forEach(function(f){f[1]+=f[3];if(f[1]>H)f[1]=-5;x.beginPath();x.arc(f[0],f[1],f[2],0,7);x.fill();});
      x.textAlign='center';x.fillStyle='#fff';x.strokeStyle='#2a1630';x.lineWidth=10;x.font='900 64px system-ui,sans-serif';x.strokeText('Attrapez Cocotte !',W/2,110);x.fillText('Attrapez Cocotte !',W/2,110);
      x.font='600 26px system-ui,sans-serif';x.fillStyle='#2a1630';x.fillText('Pôle France Relève · Noël 2026',W/2,150);
      rr(20,190,680,390,28);x.fillStyle='#fff';x.fill();x.lineWidth=6;x.strokeStyle='#2a1630';x.stroke();
      if(cur&&cur.readyState>=2)x.drawImage(cur,30,200,660,371);
      rr(30,610,660,420,28);x.fillStyle='#fff';x.fill();x.stroke();
      x.fillStyle='#b3123b';x.font='800 24px system-ui,sans-serif';x.fillText('La Mère Noël',W/2,655);
      x.fillStyle='#2a1630';x.font='900 58px system-ui,sans-serif';x.fillText(T.l1,W/2,730);
      x.font='500 32px system-ui,sans-serif';var y=wrap(T.l2,W/2,790,600,44);
      x.font='700 28px system-ui,sans-serif';x.fillStyle=q.coul||'#1f3f94';x.fillText(T.l3,W/2,y+16);
      var ph=200,pw=pion.naturalWidth?ph*pion.naturalWidth/pion.naturalHeight:ph;if(pion.naturalWidth)x.drawImage(pion,W/2-pw-20+(av?0:pw/2+10),1035,pw,ph);
      if(av&&av.naturalWidth){x.save();x.beginPath();x.arc(W/2+120,1135,95,0,7);x.closePath();x.clip();x.drawImage(av,W/2+25,1040,190,190);x.restore();x.lineWidth=8;x.strokeStyle=q.coul||'#1f3f94';x.beginPath();x.arc(W/2+120,1135,95,0,7);x.stroke();}
      x.font='800 30px system-ui,sans-serif';x.fillStyle='#fff';x.strokeStyle='#2a1630';x.lineWidth=7;x.strokeText(q.nom,W/2,1258);x.fillText(q.nom,W/2,1258);
      if(!fin)requestAnimationFrame(dessin);}
    rec.start(250);dessin();try{AC&&await AC.resume();}catch(x3){}
    VM.currentTime=0;try{await VM.play();}catch(x8){}await new Promise(function(ok){VM.onended=ok;setTimeout(ok,(VM.duration||22)*1000+500);});
    phase=2;if(au)au.play().catch(function(){});
    for(var k=0;k<V.length;k++){cur=V[k];cur.currentTime=0;try{await cur.play();}catch(x4){}await new Promise(function(ok){cur.onended=ok;setTimeout(ok,(cur.duration||5)*1000+400);});}
    await new Promise(function(ok){setTimeout(ok,1800);});fin=true;
    var blob=await new Promise(function(ok){rec.onstop=function(){ok(new Blob(parts,{type:(mt||'video/webm').split(';')[0]}));};rec.stop();});
    if(au)au.pause();try{AC&&AC.close();}catch(x5){}
    var ext=/mp4/.test(blob.type)?'mp4':'webm',nomf='cocotte-'+T.p.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'')+'.'+ext,url=URL.createObjectURL(blob),file=null;try{file=new File([blob],nomf,{type:blob.type});}catch(x6){}
    var part=file&&navigator.canShare&&navigator.canShare({files:[file]});
    dit('Votre vidéo est prête ! <video class="jrcok" src="'+url+'" controls playsinline></video>'+(part?'<button class="go" id="jrcSh">📲 Enregistrer / partager</button>':'')+'<a class="btn" id="jrcDl" href="'+url+'" download="'+nomf+'">⬇ Télécharger la vidéo</a>');
    if(part)$('jrcSh').onclick=function(){navigator.share({files:[file],title:'Attrapez Cocotte !'}).catch(function(){});};
    B.disabled=false;B.textContent='🎬 Refaire la vidéo';
  }catch(err){B.disabled=false;dit('La vidéo n\'a pas pu être créée ('+esc(err.message||err)+'). Faites une capture d\'écran 📸',1);}}
