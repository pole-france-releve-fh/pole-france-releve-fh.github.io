/* =====================================================================
 * REJEU de la vraie partie (…/noel/?rejeu=1) : les temps forts, scène par scène (‹ ›).
 * Les données viennent du serveur (clé de l'appareil) ; rien n'est enregistré.
 * S'appuie sur la barre de navigation du catalogue (catalogue.js).
 * ===================================================================== */
var RJ={P:null,heures:{'1|0':'17:33:26','1|3':'17:33:47','2|5':'17:43:28','4|1':'18:08:17'}};var RJ_BAN={};
var RJ_FORCE=[];(function(){var o=jeuRnd;jeuRnd=function(n){if(RJ_FORCE.length)return RJ_FORCE.shift();return o(n);};})();
function rjCourt(q){return q.nom;}
/* position de chaque équipe juste avant le déplacement de l'équipe i au tour h */
function rjOrdre(h){var T=RJ.P.etat.tour;if(h.n===T.n&&T.fait&&T.fait.length)return T.fait.filter(function(i){return h.res[i];});return Object.keys(h.res).map(Number).sort(function(a,b){return h.res[a].a-h.res[b].a;});}
function rjAvant(n){var R=RJ.P.etat,p=R.equipes.map(function(){return 0;});R.hist.forEach(function(h){if(h.n<n)Object.keys(h.res).forEach(function(k){p[k]=h.res[k].b;});});return p;}
function rjEtat(h,i,fin){var R=RJ.P.etat,e=catE(),N=e.cfg.cases,p=rjAvant(h.n),O=rjOrdre(h);
  if(fin)Object.keys(h.res).forEach(function(k){p[k]=h.res[k].b;});
  else{for(var k=0;k<O.length&&O[k]!==i;k++)p[O[k]]=h.res[O[k]].b;p[i]=h.res[i].a;}
  e.equipes.forEach(function(q,k){q.pos=p[k];q.posAff=null;q.mods=[];if(q.pos>=N-20)q.donjon=1;});
  e.revele={};R.hist.forEach(function(x){if(x.n<h.n||fin&&x.n===h.n)Object.keys(x.res).forEach(function(k){x.res[k].ev.forEach(function(ev){var m=/^❓ (\d+)→/.exec(ev);if(m)e.revele[m[1]]=1;});});});
  e.mondeVu={1:1,2:1,3:1,4:1,5:1,6:1};e.hist=R.hist.filter(function(x){return x.n<h.n||fin&&x.n===h.n;});e.gagnant=null;
  e.tour={n:h.n,matchs:[],sc:[],etape:'fini',fait:[],res:fin?h.res:{},mods:[[],[],[],[],[],[]],repos:[]};e.phase='jeu';VIEW='noel';vNoel();return e;}
/* rejoue le déplacement réel de l'équipe i au tour h (dé, cases, effets, embuscade…) */
async function rjJoue(e,h,i){var N=e.cfg.cases,q=e.equipes[i],r=h.res[i];
  await jeuAnnonce('<div class="jeqan" style="--c:'+q.coul+'"><span class="jemb">'+jeuEmb(q)+'</span><b>'+esc(q.nom)+'</b><div class="jbig">'+r.av+' touches</div></div>',1500,q.nom+' : '+r.av+' touches','coc:malice');
  var de=r.de;
  if(de===0)await jeuAnnonce('<div class="jovt">🩹 Infirmerie des lutins</div><div>Pas de dé pour '+esc(q.nom)+'</div>',1800,'','coc:larmes');
  else if(de>6){RJ_FORCE=[3];await jeuLanceDe('🎲 '+esc(q.nom));await jPause(500);RJ_FORCE=[de-5];await jeuLanceDe('🎲 Deuxième dé');await jAttendre(500);}
  else{RJ_FORCE=[de-1];await jeuLanceDe('🎲 '+esc(q.nom));await jPause(700);}
  var tot=parseInt(r.ev[0].slice(1),10);
  jOv('<div class="jeqan" style="--c:'+q.coul+'"><span class="jemb">'+jeuEmb(q)+'</span><b>'+esc(q.nom)+'</b><div class="jbig">'+r.av+' + '+de+' = '+tot+' cases</div></div>');jDire('Plus '+de+'. '+tot+' cases.');await jPause(1300);jOvFerme();
  var a=Math.min(N,r.a+tot);await jeuMarche(i,r.a,a);q.pos=a;
  for(var k=1;k<r.ev.length;k++){var ev=r.ev[k],m;
    if(/^(🛷|🪜|❓) (\d+)→(\d+)/.test(ev)){m=ev.match(/(\d+)→(\d+)/);if(q.pos!==+m[1]){await jeuGlisse(i,+m[1]);q.pos=+m[1];}
      var c=e.plateau[q.pos];if(!c||c.t==='n')e.plateau[q.pos]={t:ev.indexOf('🪜')===0?'echelle':ev.indexOf('🛷')===0?'tobog':'pass',v:+m[2]};else c.v=+m[2];await jeuEffet(i,[],1);q.pos=+m[2];jeuPionPlace(i,q.pos);}
    else if(/^(💩|🟡|🔴|⚫)/.test(ev)){var c2=e.plateau[q.pos];if(!c2||['jaune','rouge','noir'].indexOf(c2.t)<0)e.plateau[q.pos]={t:'jaune'};await jeuEffet(i,[],1);}
    else if(ev==='🪶'){e.plateau[q.pos]={t:'vest'};await jeuEffet(i,[],1);}
    else if(ev==='🩹'){e.plateau[q.pos]={t:'kine'};await jeuEffet(i,[],1);}
    else if(ev.indexOf('🎁 ')===0){var tx=ev.slice(3),kc=JEU_CHANCE.filter(function(x){return x.t===tx;})[0]||{t:tx};await jeuMontreCarte('chance',kc,q);jOvFerme();var p=q.pos;
      if(kc.av){var a2=Math.max(0,Math.min(N,p+kc.av));await jeuMarche(i,p,a2);q.pos=a2;}
      else if(kc.tete){var mx=Math.max.apply(null,e.equipes.map(function(x){return x.pos;}));if(mx>p){await jeuGlisse(i,mx);q.pos=mx;}}
      else if(kc.tetem){var mx2=Math.max.apply(null,e.equipes.map(function(x){return x.pos;}));for(var j=0;j<e.equipes.length;j++){var x=e.equipes[j];if(x.pos===mx2&&mx2>0){var bb=Math.max(0,x.pos-kc.tetem);await jeuMarche(j,x.pos,bb);x.pos=bb;}}}}
    else if(ev.indexOf('⚡ ')===0){var tx2=ev.slice(2).trim(),kp=JEU_PISTE.filter(function(x){return x.c===tx2||x.t===tx2;})[0]||{t:tx2};await jeuMontreCarte('piste',kp,q);jOvFerme();}
    else if(ev.indexOf('⚔️')===0){var o=e.equipes.map(function(_,z){return z;}).filter(function(z){return z!==i&&e.equipes[z].pos===q.pos;})[0];if(o==null)continue;var qo=e.equipes[o],gagne=/gagnée/.test(ev);jSon('embuscade');
      jOv('<div class="jovt">⚔️ Embuscade !</div><div style="margin-bottom:12px">Duel d\'une touche entre les capitaines de <b style="color:'+q.coul+'">'+esc(q.nom)+'</b> et <b style="color:'+qo.coul+'">'+esc(qo.nom)+'</b>.</div><div class="jovt" style="font-size:1.3em">Victoire des '+esc(gagne?q.nom:qo.nom)+' !</div>');jDire('Embuscade ! Victoire des '+(gagne?q.nom:qo.nom)+' !');await jPause(3200);jOvFerme();jSon('fanfare');
      var g=gagne?i:o,pe=gagne?o:i,G=e.equipes[g],Pe=e.equipes[pe],ga=Math.min(N,G.pos+3),pb=Math.max(0,Pe.pos-3);await jeuMarche(g,G.pos,ga);G.pos=ga;await jeuMarche(pe,Pe.pos,pb);Pe.pos=pb;}
    else if(ev.indexOf('🐔')===0){var bas=+ev.match(/(\d+)$/)[1];await jeuAnnonce('<div class="jovt">Elle s\'envole au dernier moment !</div><div>Cocotte file entre les doigts des '+esc(q.nom)+'… Retour à la case '+bas+' !</div>',3800,'Cocotte s\'envole au dernier moment !','poule:moque');jOvFerme();await jeuGlisse(i,bas);q.pos=bas;}
  }
  if(q.pos>=N-20&&q.pos<N&&!q.donjon){q.donjon=1;jSon('cot-peur');await jeuAnnonce('<div class="jovt">Elle est presque coincée !</div><div>Cocotte se réfugie dans mon château… Plus que <b>'+(N-q.pos)+' cases</b> pour les '+esc(q.nom)+' !</div>',3400,'Elle est presque coincée !','coc:surprise');}
  if(q.pos!==r.b&&!(q.pos>=N&&r.b>=N)){await jeuGlisse(i,r.b);q.pos=r.b;}
  if(q.pos>=N){e.gagnant=i;await jeuDelivrance(i);}
  var side=document.querySelector('.jcls');if(side)side.outerHTML=jeuClassementH(e);}
/* titre court d'un déplacement */
function rjTitre(h,i){var R=RJ.P.etat,q=R.equipes[i],r=h.res[i],N=R.cfg.cases,ev=r.ev.slice(1),t=[];
  ev.forEach(function(x){var m=/(\d+)→(\d+)/.exec(x);
    if(x.indexOf('🪜')===0)t.push('guirlande-liane, de '+m[1]+' à '+m[2]);else if(x.indexOf('🛷')===0)t.push('œuf pourri, de '+m[1]+' à '+m[2]);else if(x.indexOf('❓')===0)t.push('terrier de Cocotte, de '+m[1]+' à '+m[2]);
    else if(/^(💩|🟡|🔴|⚫)/.test(x))t.push('fiente de Cocotte ('+x.split(' ')[1]+')');else if(x==='🪶')t.push('englués dans le nid');else if(x==='🩹')t.push('infirmerie des lutins');
    else if(x.indexOf('🎁')===0)t.push('cadeau : '+x.slice(3).replace(/\.$/,''));else if(x.indexOf('⚡')===0)t.push('farce de Cocotte : '+x.slice(2).trim());
    else if(x.indexOf('⚔️')===0)t.push('embuscade '+(/gagnée/.test(x)?'gagnée':'perdue'));else if(x.indexOf('🐔')===0)t.push('Cocotte s\'envole !');});
  if(r.de===0)t.unshift('pas de dé');if(r.de>6)t.unshift('dé double ('+r.de+')');
  if(r.b>=N)t.push('Cocotte attrapée !');
  return q.nom+' : '+(t.join(' · ')||('+'+(r.b-r.a)+' cases'));}
var RJ_SAISIE=[1];
var RJ_SC1=[[5,4],[2,5],[0,5],[5,1],[5,2],[2,5],[5,2],[5,4],[4,5]];
/* matchs d'un tour : retrouvés dans l'ordre des rencontres (9 par tour, rangés par piste) */
function rjMatchs(n){var R=RJ.P.etat;if(n===R.tour.n)return R.tour.matchs;var noms=R.joueurs.map(function(j){return j.nom;}),V=Object.keys(R.vus||{}).slice((n-1)*9,n*9);
  function eq(x){for(var i=0;i<R.equipes.length;i++)if(R.equipes[i].m.indexOf(x)>=0)return i;return 0;}
  return V.map(function(v,k){var a=noms.filter(function(x){return v.indexOf(x+'-')===0&&noms.indexOf(v.slice(x.length+1))>=0;})[0]||'',b=v.slice(a.length+1);return {a:a,b:b,ea:eq(a),eb:eq(b),p:k+1};});}
async function rjEcran(h,M,sc,note){var R=RJ.P.etat,e=rjEtat(h,rjOrdre(h)[0]),T=JSON.parse(JSON.stringify(R.tour));T.n=h.n;T.matchs=M;T.etape='scores';T.sc=[];e.tour=T;JEU.s.scores={};jeuScoresOv();
  [].forEach.call(document.querySelectorAll('.jscr input'),function(x){x.readOnly=true;});['jscOk','jscX'].forEach(function(id){var b=$(id);if(b)b.style.display='none';});
  var m=$('jscM');if(m&&note)m.innerHTML='<span class="mut">'+esc(note)+'</span>';
  for(var k=0;k<sc.length;k++){await jAttendre(k?1300:1800);var r=document.querySelector('.jscr[data-k="'+k+'"]');if(!r)return;r.querySelector('[data-s=a]').value=sc[k][0];r.querySelector('[data-s=b]').value=sc[k][1];r.classList.add('neuf');jSon('blip');}
  await jAttendre(800);if(m)m.innerHTML=(note?'<span class="mut">'+esc(note)+'</span><br>':'')+'Les 9 scores sont saisis : place au contrôle des totaux, puis aux dés.';}
function rjHeure(t){return String(t).slice(0,5).replace(':','h');}
function rjSaisie(h){var R=RJ.P.etat,e=rjEtat(h,rjOrdre(h)[0]),M=rjMatchs(h.n),S=RJ.P.scores||{},tel=0;
  var L=M.map(function(m,k){var v=S[h.n+'|'+k];if(v)tel++;return '<div class="rjsl'+(v?' tel':'')+'"><span class="jpno">P'+m.p+'</span><span class="jsn" style="--c:'+e.equipes[m.ea].coul+'">'+jeuAvH(m.a,'sm')+esc(jeuCourt(m.a))+'</span><span class="rjvs">⚔</span><span class="jsn" style="--c:'+e.equipes[m.eb].coul+'">'+jeuAvH(m.b,'sm')+esc(jeuCourt(m.b))+'</span><small>'+(v?'📱 <b>'+v[0]+' à '+v[1]+'</b>, saisi par '+esc(jeuCourt(v[2]))+' à '+rjHeure(RJ.heures[h.n+'|'+k]||'')+'':'🖥 grand écran')+'</small></div>';}).join('');
  jOv('<div class="jovt">Tour '+h.n+' · la saisie des scores</div><div class="rjst">'+L+'</div><div class="mut" style="margin-top:10px">'+(tel?tel+' score'+(tel>1?'s':'')+' envoyé'+(tel>1?'s':'')+' depuis un téléphone, le reste tapé par le maître du jeu sur le grand écran.':'Tous les scores tapés sur le grand écran.')+'</div>','large');
  [].forEach.call(document.querySelectorAll('.rjsl.tel'),function(x,k){setTimeout(function(){x.classList.add('neuf');jSon('blip');},900+k*700);});}
function rjRythme(){var R=RJ.P.etat,H=RJ.heures,T={};Object.keys(H).forEach(function(k){var n=k.split('|')[0];if(!T[n]||H[k]<T[n])T[n]=H[k];});
  var tot=0,nb=0;Object.keys(R.stats||{}).forEach(function(k){tot+=R.stats[k].t||0;nb+=R.stats[k].m||0;});
  var lig=Object.keys(T).sort(function(a,b){return a-b;}).map(function(n){return '<div class="rjry"><b>Tour '+n+'</b><span>premier score reçu à '+rjHeure(T[n])+'</span></div>';}).join('');
  var nTel=Object.keys(RJ.P.scores||{}).length,qui={};Object.keys(RJ.P.scores||{}).forEach(function(k){var w=jeuCourt(RJ.P.scores[k][2]);qui[w]=(qui[w]||0)+1;});
  jOv('<div class="jovt">⏱ Le rythme de la soirée</div><div class="rjrw"><div class="rjry"><b>'+R.cfg.debut.replace(':','h')+'</b><span>début prévu du jeu</span></div>'+lig+'<div class="rjry"><b>'+R.hist.length+' tours</b><span>de '+R.cfg.minutes+' minutes de chrono chacun, soit '+(R.hist.length*R.cfg.minutes)+' minutes d\'escrime</span></div><div class="rjry"><b>'+(R.hist.length*R.tour.matchs.length)+' matchs</b><span>sur '+R.cfg.pistes+' pistes, '+tot+' touches mises en tout</span></div><div class="rjry"><b>'+nTel+' scores</b><span>saisis sur un téléphone ('+Object.keys(qui).map(function(w){return esc(w)+' : '+qui[w];}).join(', ')+'), tous les autres au grand écran</span></div></div><div class="mut" style="margin-top:10px">Entre deux tours : environ 10 à 12 minutes (chrono, saisie, dés et animations).</div>','large');jSon('cloche');}
function rjScenes(){var R=RJ.P.etat,N=R.cfg.cases,S=[];
  S.push(['Avant le jeu',null]);
  S.push(['Le film d\'introduction : le Père Noël au Japon',function(){JEU.musFixe='-';jeuMusAuto();catVid('videos/intro.mp4?v=2','Le film d\'introduction');}]);
  S.push(['La Mère Noël et Cocotte : l\'histoire',async function(){var e=catE();e.phase='regles';JEU.slide=0;JEU.lu=1;vNoel();await jeuIntro();}]);
  S.push(['Les règles du jeu, lues par la Mère Noël',async function(){var e=catE();e.phase='regles';JEU.lu=0;var L=jeuSlides();JEU.slide=0;vNoel();document.onkeydown=null;
    for(var k=0;k<L.length;k++){if(k){JEU.slide=k;jeuRegles();document.onkeydown=null;}var g=CAT.gen;await jDire(L[k][0]+'. '+L[k][1],'coc');if(g!==CAT.gen)return;await jAttendre(1500);}}]);
  S.push(['Le tirage au sort des équipes, par chapeaux',function(){var e=catE();e.phase='equipes';e.anime=1;e.equipes.forEach(function(q){if(!q.fixe)q.m=[];});vNoel();}]);
  S.push(['Les six équipes',function(){var e=catE();e.phase='equipes';e.anime=0;vNoel();}]);
  R.hist.forEach(function(h){
    S.push(['Tour '+h.n,null]);
    if(h.n===1)S.push(['Tour 1 : les pistes, puis le chrono de 5 minutes',async function(){var e=rjEtat(h,rjOrdre(h)[0]);e.tour.matchs=rjMatchs(1);e.tour.etape='matchs';jeuPistesOv();await jAttendre(5000);jeuChrono();}]);
    if(RJ_SAISIE.indexOf(h.n)>=0&&h.n!==R.tour.n)S.push(['Tour '+h.n+' : la saisie des scores au grand écran',function(){return rjEcran(h,rjMatchs(h.n),RJ_SC1,'Scores reconstitués d\'après les totaux du tour (le détail des matchs n\'était pas conservé).');}]);
    if(h.n===R.tour.n)S.push(['Tour '+h.n+' : les pistes et les matchs',function(){var e=rjEtat(h,rjOrdre(h)[0]);e.tour=JSON.parse(JSON.stringify(R.tour));e.tour.etape='matchs';e.tour.sc=[];jeuPistesOv();}]);
    if(h.n===R.tour.n)S.push(['Tour '+h.n+' : la saisie des scores au grand écran',function(){return rjEcran(h,R.tour.matchs,R.tour.sc,'');}]);
    var fini=false;rjOrdre(h).forEach(function(i){var r=h.res[i];if(fini)return;if(r.b>=N)fini=true;if(r.ev.length<2&&r.de!==0&&r.de<=6&&r.b<N)return;
      S.push([rjTitre(h,i),async function(){var e=rjEtat(h,i);await jAttendre(900);await rjJoue(e,h,i);}]);});
    if(h.n<R.tour.n)S.push(['Tour '+h.n+' : le récapitulatif',async function(){var e=rjEtat(h,null,true);await jAttendre(700);
      var tt=e.equipes.slice().sort(function(x,y){return y.pos-x.pos;})[0],ph=JEU_FOU[(h.n-1)%JEU_FOU.length].replace('{e}',tt.nom);await jeuAnnonce('<div class="jfoutx">'+esc(ph)+'</div>',3500,ph,'poule:moque');jOvFerme();jeuRecapOv();}]);
  });
  S.push(['La fin',null]);
  S.push(['Le podium et les trophées',function(){var e=catE();e.stats=R.stats;e.phase='fin';e.gagnant=R.gagnant;e.equipes.forEach(function(q,i){q.pos=R.equipes[i].pos;});JEU.podium=0;vNoel();}]);
  S.push(['Le message secret de la Mère Noël aux vainqueurs',function(){var e=catE();e.phase='fin';e.gagnant=R.gagnant;var q=e.equipes[R.gagnant];e.equipes.unshift(e.equipes.splice(R.gagnant,1)[0]);e.gagnant=0;jeuMessage(e,q.m[0]);}]);
  S.push(['Le rythme de la soirée : chronos et saisies',function(){rjRythme();}]);
  S.push(['L\'enquête : le score de 9 à 2',function(){var e=rjEtat(R.hist[R.hist.length-1],null,true);var m=(R.tour.matchs||[]).map(function(x,k){return [x,R.tour.sc[k]];}).filter(function(z){return z[1]&&Math.max(z[1][0],z[1][1])>5;})[0];
    if(!m){jOv('<div class="jovt">Aucun score suspect</div>');return;}var x=m[0],s=m[1];
    jOv('<div class="jovt">🔎 Pièce à conviction</div><div style="margin:8px 0">Tour '+R.tour.n+', piste '+x.p+' · match en 5 touches</div><div class="jvsl">'+jeuAvH(x.a,'lg')+'<span style="font-size:2.4em;font-weight:900">'+s[0]+' – '+s[1]+'</span>'+jeuAvH(x.b,'lg')+'</div><div style="margin-top:8px"><b>'+esc(jeuLong(x.a))+'</b> ('+esc(R.equipes[x.ea].nom)+') contre <b>'+esc(jeuLong(x.b))+'</b> ('+esc(R.equipes[x.eb].nom)+')</div><div class="mut" style="margin-top:10px">Neuf touches dans un match qui s\'arrête à cinq. Avec un 5 à 2, les '+esc(R.equipes[x.ea].nom)+' s\'arrêtaient case 128… et Cocotte revenait aux Casse-Noisettes de la Parade.</div>','large');jSon('farce');}]);
  return S;}
function rjDemarre(){
  $('app').innerHTML=loading('Chargement de la partie…');
  RJ_RUN('getJeu',[KEY]).then(function(s){
    if(!s||!s.etat||!s.etat.hist||!s.etat.hist.length)throw new Error('Aucune partie terminée à rejouer.');
    RJ.P=s;var R=s.etat;R.joueurs.forEach(function(j){if(RJ_BAN[j.surnom])j.surnom='';});
    JEU.s={staff:true,mj:true,moi:'Guy',v:1,scores:{},inscrits:R.joueurs.map(function(j){return {nom:j.nom,av:j.av,surnom:RJ_BAN[j.surnom]?'':(j.surnom||'')};})};
    
    var base=JSON.parse(JSON.stringify(R));base.gagnant=null;base.equipes.forEach(function(q){q.pos=0;q.posAff=null;q.mods=[];q.joker=0;delete q.donjon;});
    base.tour={n:1,matchs:[],sc:[],etape:'fini',fait:[],res:{},mods:[[],[],[],[],[],[]],repos:[]};base.phase='jeu';base.anime=0;base.stats={};
    JEU.s.etat=base;CAT.base=JSON.stringify(base);JEU.son=false;JEU.clic=false;JEU.mus=true;clearInterval(JEU.poll);JEU.poll=1;
    jeuSauver=function(){return Promise.resolve();};
    CAT_SC=rjScenes();catListe=rjListe;
    document.body.classList.add('rjlock');var st=document.createElement('style');st.textContent='body.rjlock *{pointer-events:none!important}body.rjlock #catb,body.rjlock #catb *,body.rjlock #modal,body.rjlock #modal *,body.rjlock #catvid video{pointer-events:auto!important}.jmbt,.jsld,.jaide,.jsuite{display:none!important}.rjst{display:flex;flex-direction:column;gap:6px;text-align:left}.rjsl{display:grid;grid-template-columns:44px 1fr 22px 1fr minmax(150px,1.3fr);gap:8px;align-items:center;padding:5px 8px;border-radius:10px;background:#f8fafc}.rjsl.tel{background:#eef2ff}.rjsl.neuf{animation:pop .4s;background:#ecfdf5}.rjsl small{color:#475569}.rjvs{text-align:center;opacity:.6}.rjsl .jsn.r{justify-content:flex-start}.rjrw{display:flex;flex-direction:column;gap:8px;text-align:left;max-width:560px;margin:0 auto}.rjry{display:grid;grid-template-columns:110px 1fr;gap:12px;align-items:baseline;padding:8px 12px;border-radius:10px;background:#f8fafc}.rjry b{font-size:1.15em}@media(max-width:600px){.rjsl{grid-template-columns:30px 1fr 14px 1fr;font-size:.85em}.rjsl small{grid-column:1/-1}}.jtop .jbt,.jstep,#jVite,.row.wrap:has(#jRe){display:none!important}';document.head.appendChild(st);
    var h=parseInt((location.hash||'').slice(1),10)||1,Nn=catNums(),k=Nn.indexOf(h);
    $('app').innerHTML='';VIEW='noel';var e0=catE();e0.phase='equipes';vNoel();
    $('modal').innerHTML='<div class="modal"><div class="card" style="max-width:520px;text-align:center"><h3 style="margin-top:0">Attrapez Cocotte ! · Rejeu de la partie</h3><p>Les temps forts de la partie du lundi 14 décembre, rejoués dans le jeu, scène par scène : le teasing, l\'histoire, les règles, le tirage, chaque coup marquant des '+R.hist.length+' tours, jusqu\'à la victoire.</p><p class="mut sm">Allumez le son. Boutons en bas : ‹ › pour passer d\'une scène à l\'autre (ou les touches Page précédente / Page suivante), « Rejouer », « Liste ».</p><button class="go" id="catGo">Commencer ›</button></div></div>';
    $('catGo').onclick=function(){JEU.son=true;try{if(JSND)JSND.resume();}catch(x){}$('modal').innerHTML='';catAller(k>=0?k:0);};
  }).catch(function(e){$('app').innerHTML='<div class="card err" style="margin:20px">'+esc(e.message)+'</div>';});}
function rjListe(){var Nn=catNums();$('modal').innerHTML='<div class="modal"><div class="card catl"><div class="row sp"><h3 style="margin:0">Rejeu de la partie</h3><button class="btn sm" id="catX">Fermer</button></div>'
  +CAT_SC.map(function(x,k){return x[1]?'<button class="catli'+(k===CAT.i?' on':'')+'" data-k="'+k+'"><b>'+Nn[k]+'</b> '+esc(x[0])+'</button>':'<div class="catsec">'+esc(x[0])+'</div>';}).join('')+'</div></div>';
  $('catX').onclick=function(){$('modal').innerHTML='';};
  [].forEach.call(document.querySelectorAll('.catli'),function(b){b.onclick=function(){$('modal').innerHTML='';catAller(+b.dataset.k);};});}
/* SON : les navigateurs de téléphone refusent un son lancé par une animation (hors toucher).
   On « déverrouille » une réserve de lecteurs audio au premier toucher, puis on les réutilise. */
var RJ_AU=window.Audio,RJ_POOL=[];
function rjSilence(){var n=800,b=new ArrayBuffer(44+n),v=new DataView(b),w=function(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
  w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);for(var i=0;i<n;i++)v.setUint8(44+i,128);
  return URL.createObjectURL(new Blob([b],{type:'audio/wav'}));}
function rjDeverrouille(){try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(x){}try{if(JSND&&JSND.resume)JSND.resume();}catch(x){}
  if(RJ_POOL.length)return;var s=rjSilence();
  for(var k=0;k<10;k++){var a=new RJ_AU();a.src=s;a._libre=true;a.addEventListener('ended',function(){if(!this.loop)this._libre=true;});a.addEventListener('pause',function(){var t=this;setTimeout(function(){if(t.paused)t._libre=true;},50);});var p=a.play();if(p&&p.catch)p.catch(function(){});RJ_POOL.push(a);}
  try{if(window.speechSynthesis){var u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u);}}catch(x){}}
window.Audio=function(src){var a=RJ_POOL.filter(function(x){return x._libre&&x.paused;})[0];if(!a)return new RJ_AU(src);
  a._libre=false;a.loop=false;a.volume=1;a.onended=null;a.onerror=null;if(src)a.src=src;return a;};
document.addEventListener('pointerdown',rjDeverrouille,true);document.addEventListener('keydown',rjDeverrouille,true);
/* vidéos : si le navigateur refuse le son, on laisse les commandes pour l'activer d'un toucher */
catVid=function(src,txt){var d=document.createElement('div');d.id='catvid';d.innerHTML='<video src="'+src+'" autoplay playsinline controls></video><div class="catvt">'+txt+'</div>';document.body.appendChild(d);var v=d.querySelector('video');var p=v.play();if(p&&p.catch)p.catch(function(){v.muted=true;v.play().catch(function(){});d.querySelector('.catvt').innerHTML=esc(txt)+' · <b>touchez 🔊 pour le son</b>';});};

/* bouton son dans la barre du bas (les boutons du jeu sont masqués dans le rejeu) */
(function(){var cb=catBarre;catBarre=function(){cb();var b=$('catb');if(!b||$('rjSon'))return;var x=document.createElement('button');x.className='btn sm';x.id='rjSon';x.title='Son';
  function maj(){x.textContent=JEU.son?'🔊':'🔇';}maj();x.onclick=function(){JEU.son=!JEU.son;JEU.mus=JEU.son;rjDeverrouille();if(!JEU.son){try{speechSynthesis.cancel();}catch(e){}}jeuMusAuto();var v=document.querySelector('#catvid video');if(v){v.muted=!JEU.son;if(JEU.son)v.play().catch(function(){});}maj();};
  b.insertBefore(x,$('catR'));};})();

window.addEventListener('keydown',function(ev){if(!CAT.base)return;var t=ev.target;if(t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName))return;
  var k=ev.key;ev.stopImmediatePropagation();if($('modal').innerHTML)return;
  if(k==='ArrowRight'||k==='PageDown'){ev.preventDefault();$('catN')&&$('catN').click();}else if(k==='ArrowLeft'||k==='PageUp'){ev.preventDefault();$('catP')&&$('catP').click();}else if(k===' '){ev.preventDefault();}},true);
