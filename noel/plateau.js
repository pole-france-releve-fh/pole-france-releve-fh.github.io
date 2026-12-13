/* ============================================================
   Plateau « Les six mondes » : remplace le sapin.
   - vue d'ensemble (carte.webp) : toutes les équipes, toutes les cases ;
   - vue d'un monde (mondeN.webp) : cases numérotées, pions en grand ;
   - quand une équipe avance, la caméra plonge dans son monde,
     traverse les ponts (bandeau du monde suivant) puis revient à la carte.
   Coordonnées en pixels des images (2000 × 1125).
   ============================================================ */
var JM={
  noms:['Le village des pommiers','Le canyon des sucres d\'orge','Le volcan','La forêt enneigée','Le lac gelé','Le château de glace'],
  img:['carte/monde1.webp','carte/monde2.webp','carte/monde3.webp','carte/monde4.webp','carte/monde5.webp','carte/monde6.webp'],
  /* tracé du chemin (coins), de l'entrée vers la sortie, dans chaque image de monde */
  det:[[[457,374],[629,469],[903,326],[1100,440],[783,607],[1000,729],[1586,407]],[[800,754],[929,681],[700,550],[903,447],[1186,593],[1407,486],[850,211]],[[1214,771],[1040,683],[1303,547],[1109,450],[796,593],[583,500],[1143,214]],[[814,721],[929,664],[689,536],[874,443],[1211,571],[1436,471],[846,214]],[[1214,764],[1046,679],[1303,550],[1111,450],[789,600],[583,503],[1143,217]],[[779,914],[914,840],[700,707],[897,614],[1217,764],[1411,661],[1183,550]]],
  /* le même chemin sur la carte d'ensemble */
  ov:[[[532,862],[588,885],[670,848],[733,878],[640,930],[705,962],[883,872]],[[962,860],[1010,832],[932,790],[1003,760],[1100,805],[1165,770],[983,687]],[[893,667],[852,645],[930,605],[873,578],[775,620],[708,588],[885,507]],[[1095,545],[1137,527],[1067,490],[1130,462],[1230,505],[1283,473],[1105,387]],[[1030,367],[977,343],[1060,303],[993,277],[893,320],[833,287],[1013,202]],[[1220,240],[1273,220],[1200,180],[1257,157],[1360,197],[1403,170],[1350,147]]],
  /* la cage : Cocotte + barreaux découpés dans l'image (pour qu'elle soit derrière) */
  cage:{6:{bar:'carte/barreaux6.png',bx:950,by:70,bw:192,bh:242,cx:1046,cb:298,ch:188},0:{bar:'carte/barreaux0.png',bx:1268,by:0,bw:74,bh:62,cx:1305,cb:57,ch:46}},
  IW:2000,IH:1125,
  /* première arrivée d'une équipe dans un monde : la bêtise de Cocotte, la phrase de la Mère Noël, sa pose */
  scenes:[null,
    ['🍎 Mes tartes !','Cocotte a picoré toutes mes tartes aux pommes, et elle file vers le canyon ! Courez !','colere'],
    ['🍭 Le toboggan en sucre d\'orge','Elle glisse sur les sucres d\'orge géants comme sur un toboggan… Elle s\'amuse, en plus, cette petite peste !','boude'],
    ['🌋 Des œufs durs brûlants !','Elle fait cuire ses œufs sur la lave et vous les lance ! Ne la laissez pas s\'approcher du volcan !','larmes'],
    ['⛄ Cache-cache dans la neige','Elle s\'est cachée parmi les bonshommes de neige, avec une carotte sur le bec. Lequel est Cocotte ? Celui qui glousse, là !','malice'],
    ['⛸️ Pirouettes sur le lac','Elle patine en faisant des pirouettes… Elle patine mieux que moi !','patine'],
    ['🏰 Retour au château !','Elle est rentrée à la maison ! Coincez-la tout en haut, vite, avant qu\'elle ne ressorte !','surprise']]
};
(function(){var D=JM.det.map(jmLong);JM.lg=D;JM.tot=D.reduce(function(a,b){return a+b;},0);
  [0,1,2,3,4,5].forEach(function(k){var u=new Image();u.src=JM.img[k];});var c=new Image();c.src='carte/carte.webp';})();
function jmLong(p){var s=0;for(var i=1;i<p.length;i++)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s;}
function jmPoint(p,t){var L=jmLong(p),d=t*L;for(var i=1;i<p.length;i++){var l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d<=l||i===p.length-1){var u=l?Math.min(1,d/l):0;return [p[i-1][0]+(p[i][0]-p[i-1][0])*u,p[i-1][1]+(p[i][1]-p[i-1][1])*u];}d-=l;}return p[p.length-1];}
/* répartition des cases 0..N entre les 6 mondes (au prorata de la longueur du chemin) */
function jmBornes(N){var b=[0],c=0;for(var w=0;w<6;w++){c+=JM.lg[w];b.push(Math.round(c/JM.tot*(N+1)));}b[6]=N+1;return b;}
function jeuMondeDe(i){var e=jeuE(),N=e.cfg.cases,b=JM.bornes&&JM.bornes.N===N?JM.bornes:(JM.bornes=jmBornes(N),JM.bornes.N=N,JM.bornes);for(var w=0;w<6;w++)if(i<b[w+1])return w;return 5;}
/* positions des cases dans une vue (-1 = carte, 0..5 = monde) */
function jmPos(N,vue){var b=jmBornes(N),R={};for(var w=0;w<6;w++){if(vue>=0&&w!==vue)continue;var n=b[w+1]-b[w],P=vue<0?JM.ov[w]:JM.det[w];for(var k=0;k<n;k++){var q=jmPoint(P,(k+0.5)/n);R[b[w]+k]={x:q[0],y:q[1],w:w};}}return R;}
/* cadre (en pixels d'image) d'un monde ou de la carte */
function jmCadre(vue){var P=vue<0?[].concat.apply([],JM.ov):(vue>=10?JM.ov[vue-10]:JM.det[vue]);
  var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;P.forEach(function(p){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);});
  var px=vue<0?110:vue>=10?70:240,py=vue<0?80:vue>=10?70:200;x0-=px;x1+=px;y0-=py;y1+=py*0.9;
  if(vue<0||vue===15)y0=Math.min(y0,0);if(vue===5)y0=Math.min(y0,60);
  return {x0:x0,y0:y0,x1:x1,y1:y1};}
/* caméra : le cadre remplit le plateau (W × H), sans sortir de l'image si possible */
function jmCam(c,W,H){var A=W/H,w=c.x1-c.x0,h=c.y1-c.y0,cx=(c.x0+c.x1)/2,cy=(c.y0+c.y1)/2;
  if(w/h<A)w=h*A;else h=w/A;
  if(w>JM.IW){w=JM.IW;h=w/A;}if(h>JM.IH){h=JM.IH;w=h*A;}
  cx=Math.max(w/2,Math.min(JM.IW-w/2,cx));cy=Math.max(h/2,Math.min(JM.IH-h/2,cy));
  var sc=Math.min(W/w,H/h);return {sc:sc,tx:W/2-cx*sc,ty:H/2-cy*sc};}
function jmTr(k){return 'translate('+k.tx.toFixed(1)+'px,'+k.ty.toFixed(1)+'px) scale('+k.sc.toFixed(4)+')';}
function jmTaille(){var B=$('jboard');var W=(B&&B.clientWidth)||800,H=Math.max(360,Math.min(window.innerHeight-(JEU.ecran?95:120),W*0.8));return {W:W,H:Math.round(H)};}

/* dessin d'une couche (carte ou monde) */
function jmCouche(vue,cl){var e=jeuE(),N=e.cfg.cases,P=e.plateau,pos=jmPos(N,vue),ov=vue<0;
  var sp=ov?20:Math.max(40,Math.min(82,JM.lg[vue]/Math.max(1,(jmBornes(N)[vue+1]-jmBornes(N)[vue]))*0.82));
  var h='<div class="jmcam '+(cl||'')+(ov?' ov':' det')+'" data-vue="'+vue+'" style="--s:'+sp+'px"><img class="jmimg" src="'+(ov?'carte/carte.webp':JM.img[vue])+'" alt="" draggable="false">';
  /* flèches des guirlandes / glissades / cheminées révélées */
  var sv='<svg class="jmsvg" width="'+JM.IW+'" height="'+JM.IH+'"><defs><marker id="jmah'+vue+'" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="context-stroke"/></marker></defs>';
  P.forEach(function(c,i){if(c.v==null)return;if(c.cache&&!(e.revele&&e.revele[i]))return;var a=pos[i],b=pos[c.v];if(!a||!b)return;
    var col=c.t==='echelle'?'#ffd66b':c.t==='tobog'?'#8fd3ff':'#ffb3c1',mx=(a.x+b.x)/2,my=Math.min(a.y,b.y)-Math.abs(a.x-b.x)*0.25-(ov?30:90),d='M'+a.x+','+a.y+' Q'+mx+','+my+' '+b.x+','+b.y,w=ov?3.2:8;
    sv+='<path d="'+d+'" stroke="#2a1630" stroke-width="'+(w+(ov?2.5:5))+'" fill="none" stroke-linecap="round" opacity=".85"/><path class="jmfl" d="'+d+'" stroke="'+col+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-dasharray="'+(c.t==='echelle'?(w*3)+' '+(w*1.2):(w*2)+' '+(w*1.5))+'" marker-end="url(#jmah'+vue+')"/>';});
  h+=sv+'</svg>';
  /* cases */
  Object.keys(pos).forEach(function(k){var i=+k,c=P[i]||{t:'n'},p=pos[i],cache=c.cache&&!(e.revele&&e.revele[i]),t=cache?'n':c.t,T=JEU_CASES[t]||JEU_CASES.n;
    var num=i===0?'':i,montre=!ov||i%10===0||i===N;
    h+='<div class="jmc jt-'+t+(i%10===0?' dix':'')+'" id="jc'+(ov?'o':'')+i+'" style="left:'+p.x.toFixed(1)+'px;top:'+p.y.toFixed(1)+'px;'+(T.c?'--cb:'+T.c:'')+'" title="'+esc((i?'Case '+i+' · ':'')+T.l)+'">'
      +(montre&&num!==''?'<small>'+num+'</small>':'')+(t==='arr'?'<span>⭐</span>':T.i&&t!=='n'&&t!=='dep'?'<span>'+T.i+'</span>':'')+(T.k&&!cache&&!ov?'<em>'+T.k+'</em>':'')+(i===0&&!ov?'<b class="jmdep">Départ</b>':'')+'</div>';});
  /* la cage de Cocotte */
  var g=null;/* (nouveau scénario : Cocotte n'est plus en cage, elle court sur la carte) */
  if(g){var libre=e.gagnant!=null&&!JEU.anim,pw=g.ch*463/820;
    h+='<div class="jcage jmcage'+(libre?' libre':'')+'" style="left:0;top:0;width:0;height:0"><img class="jmcgcoc" src="cocote/'+(libre?'joie':'pleure')+'.webp" alt="" style="left:'+(g.cx-pw/2)+'px;top:'+(g.cb-g.ch)+'px;height:'+g.ch+'px"><img class="jmbar" src="'+g.bar+'" alt="" style="left:'+g.bx+'px;top:'+g.by+'px;width:'+g.bw+'px;height:'+g.bh+'px"></div>';}
  return h+'</div>';}

/* le plateau : JEU.vue = -1 (carte) ou 0..5 (un monde) */
function jeuBoardDessin(){
  var e=jeuE(),B=$('jboard');if(!B||!e.plateau)return;if(JEU.vue==null)JEU.vue=-1;
  var T=jmTaille(),v=JEU.vue;B.classList.add('jmb');B.style.height=T.H+'px';
  B.innerHTML='<div class="jmst" id="jmst" style="width:'+T.W+'px;height:'+T.H+'px">'+jmCouche(v,'on')+'<div class="jmban" id="jmban"></div>'
    +(v>=0?'<button class="jmret" id="jmret" title="Revenir à la carte">🗺 Carte</button><div class="jmtit">'+(v+1)+' · '+esc(JM.noms[v])+'</div>':'')+'</div>';
  var cam=B.querySelector('.jmcam');cam.style.transform=jmTr(jmCam(jmCadre(v),T.W,T.H));
  var N=e.cfg.cases;JEU.g={vue:v,pos:jmPos(N,v),s:v<0?20:parseFloat(cam.style.getPropertyValue('--s'))};
  e.equipes.forEach(function(q,i){var d=document.createElement('div');d.className='jpi'+(jeuPionDe(q)?' fig':'');d.id='jpi'+i;d.style.setProperty('--c',q.coul);d.innerHTML='<div class="jpo"></div><div class="jpk"><span>'+jeuEmb(q)+'</span></div>';cam.appendChild(d);});
  var pa=e.equipes.map(function(q){return JEU.anim&&q.posAff!=null?q.posAff:q.pos;});e.equipes.forEach(function(q,i){q.posAff=null;});
  e.equipes.forEach(function(q,i){jeuPionPlace(i,pa[i],true);});
  jmPouleMaj();
  /* le maître du jeu peut toucher un monde pour le regarder de près */
  $('jmst').onclick=function(ev){if(JEU.anim)return;if(JEU.vue>=0){if(ev.target.id==='jmret'||!ev.target.closest('.jmc')){JEU.vueLibre=0;jeuVue(-1);}return;}
    var r=this.getBoundingClientRect(),k=jmCam(jmCadre(-1),T.W,T.H),x=(ev.clientX-r.left-k.tx)/k.sc,y=(ev.clientY-r.top-k.ty)/k.sc,best=-1,bd=1e9;
    for(var w=0;w<6;w++){JM.ov[w].forEach(function(p){var d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;best=w;}});}
    if(best>=0&&bd<120){JEU.vueLibre=1;jeuVue(best);}};
}
function jeuXY(i,g){var p=g.pos[i];return p?{x:p.x,y:p.y}:null;}
function jeuPionPlace(i,pos,sansAnim){var e=jeuE(),g=JEU.g,el=$('jpi'+i);if(!g||!el)return;e.equipes[i].posAff=pos;var p=jeuXY(pos,g);
  if(!p){el.style.display='none';return;}if(el.style.display==='none')sansAnim=true;el.style.display='';
  var meme=e.equipes.map(function(q,k){return k;}).filter(function(k){return (k===i?pos:e.equipes[k].posAff!=null?e.equipes[k].posAff:e.equipes[k].pos)===pos;}),r=meme.indexOf(i),n=meme.length,ov=g.vue<0;
  var sz=ov?(n>1?24:30):Math.min(78,g.s*1.05)*(n>1?0.78:1),ox=0,oy=0;
  if(n>1){var a=(r/n)*Math.PI*2-Math.PI/2,R=sz*(n>3?0.62:0.5);ox=Math.cos(a)*R;oy=Math.sin(a)*R*0.55;}
  if(sansAnim)el.style.transition='none';el.style.width=el.style.height=sz+'px';el.style.fontSize=(sz*0.58)+'px';
  el.style.transform='translate3d('+(p.x+ox-sz/2).toFixed(1)+'px,'+(p.y+oy-sz*0.92).toFixed(1)+'px,0)';el.style.zIndex=Math.round(p.y+oy+2000);
  if(sansAnim){void el.offsetWidth;el.style.transition='';}}

/* changement de vue animé : la caméra plonge dans un monde ou remonte à la carte */
async function jeuVue(v,titre){var B=$('jboard'),e=jeuE();if(!B||!e||!e.plateau){JEU.vue=v;return;}if(JEU.vue==null)JEU.vue=-1;var de=JEU.vue;if(de===v&&!titre)return;
  var T=jmTaille(),st=$('jmst');if(!st){JEU.vue=v;jeuBoardDessin();return;}
  var reduit=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,ms=reduit?10:850;
  var garde=JEU.anim;JEU.anim=true;
  [].forEach.call(st.querySelectorAll('.jmret,.jmtit'),function(x){x.remove();});
  try{
    /* 1. si l'on est dans un monde : la carte apparaît zoomée sur ce monde, le monde s'efface */
    if(de>=0){JEU.vue=-1;jmCarteSous(st,T,jmCam(jmCadre(10+de),T.W,T.H));var vieux=st.querySelector('.jmcam.det');vieux.style.transition='opacity '+(ms*0.5)+'ms';vieux.style.opacity=0;await jAttendre(ms*0.5);vieux.remove();}
    var cam=st.querySelector('.jmcam.ov');
    /* 2. la caméra glisse sur la carte (vers tout, ou vers le monde visé) */
    cam.style.transition='transform '+ms+'ms cubic-bezier(.55,.05,.35,1)';
    cam.style.transform=jmTr(jmCam(jmCadre(v>=0?10+v:-1),T.W,T.H));
    if(titre)jmBandeau(titre);
    await jAttendre(ms+(titre?700:0));
    /* 3. on entre dans le monde : son image se dévoile par-dessus */
    if(v>=0){var tmp=document.createElement('div');tmp.innerHTML=jmCouche(v,'');var d=tmp.firstChild;d.style.transform=jmTr(jmCam(jmCadre(v),T.W,T.H));d.style.opacity=0;d.style.transition='opacity '+(ms*0.55)+'ms';st.insertBefore(d,st.querySelector('.jmban'));void d.offsetWidth;d.style.opacity=1;await jAttendre(ms*0.55);}
    JEU.vue=v;
  }finally{JEU.anim=garde;}
  jeuBoardDessin();
  if(titre){var b=$('jmban');if(b){b.innerHTML=jmBanHtml(titre);b.className='jmban reste';}await jAttendre(reduit?300:900);var b2=$('jmban');if(b2)b2.className='jmban';}
}
function jmCarteSous(st,T,k){var tmp=document.createElement('div');tmp.innerHTML=jmCouche(-1,'');var c=tmp.firstChild;c.style.transform=jmTr(k);st.insertBefore(c,st.firstChild);
  var e=jeuE();JEU.g={vue:-1,pos:jmPos(e.cfg.cases,-1),s:20};e.equipes.forEach(function(q,i){var o=$('jpi'+i);if(o){o.remove();}var d=document.createElement('div');d.className='jpi'+(jeuPionDe(q)?' fig':'');d.id='jpi'+i;d.style.setProperty('--c',q.coul);d.innerHTML='<div class="jpo"></div><div class="jpk"><span>'+jeuEmb(q)+'</span></div>';c.appendChild(d);});
  e.equipes.forEach(function(q,i){jeuPionPlace(i,q.posAff!=null?q.posAff:q.pos,true);});}
function jmBanHtml(w){return '<div class="jmbi"><small>Monde '+(w+1)+'</small><b>'+esc(JM.noms[w])+'</b></div>';}
function jmBandeau(w){var b=$('jmban');if(!b)return;b.innerHTML=jmBanHtml(w);b.className='jmban';void b.offsetWidth;b.className='jmban on';jSon('cloche');}

/* déplacements : on suit l'équipe dans son monde, on change de monde au pont */
async function jeuMarche(i,de,a){if(de===a)return;var pas=a>de?1:-1,n=Math.abs(a-de),dt=n>25?90:n>12?130:180;
  await jeuVue(jeuMondeDe(de));var el=$('jpi'+i);
  for(var p=de+pas;pas>0?p<=a:p>=a;p+=pas){var w=jeuMondeDe(p);
    if(w!==JEU.vue){var avant=w>JEU.vue;await jeuVue(w,avant?w:null);var E=jeuE();E.mondeVu=E.mondeVu||{};if(avant&&w>0&&!E.mondeVu[w]){E.mondeVu[w]=1;var M=JM.scenes[w];await jeuAnnonce('<div class="jovt">'+M[0]+'</div><div>'+M[1]+'</div>',Math.max(3200,M[1].length*62),M[1],'coc:'+M[2]);jOvFerme();}}
    el=$('jpi'+i);if(el)el.style.setProperty('--dt',dt+'ms');jeuPionPlace(i,p);jmPouleMaj();if(el){el.classList.remove('hop');void el.offsetWidth;el.classList.add('hop');}jSon('pas');await jAttendre(dt);}
  el=$('jpi'+i);if(el)el.classList.remove('hop');}
async function jeuGlisse(i,a){var e=jeuE(),q=e.equipes[i],de=q.posAff!=null?q.posAff:q.pos,w0=jeuMondeDe(de),w1=jeuMondeDe(a);
  await jeuVue(w0===w1?w0:-1);var el=$('jpi'+i);if(el){el.classList.remove('hop');el.classList.add('vole');}jeuPionPlace(i,a);await jAttendre(1100);el=$('jpi'+i);if(el)el.classList.remove('vole');
  if(w0!==w1){await jAttendre(250);await jeuVue(w1,w1);}}
/* on attrape Cocotte devant le château */
(function(){var d0=jeuDelivrance;jeuDelivrance=async function(i){await jeuVue(5);return d0(i);};})();
/* chaque nouvel affichage de la partie repart de la carte */
(function(){var p0=jeuPartie;jeuPartie=function(){if(!JEU.anim){JEU.vue=-1;JEU.vueLibre=0;}return p0.apply(this,arguments);};})();
/* la poule court toujours quelques cases devant l'équipe de tête */
/* Cocotte animée (vidéos Runway détourées) : picore au repos ; quand une équipe arrive à moins de 2 cases, elle glousse puis saute de case en case */
var JM_COC={picore:'poule/cocotte-picore.webp',saut:'poule/cocotte-saut.webp',glousse:'poule/cocotte-glousse.webp'};
(function(){for(var k in JM_COC){var im=new Image();im.src=JM_COC[k];}})();
function jmCocAnim(o,n){var im=o.querySelector('img');if(im&&im.dataset.n!==n){im.src=JM_COC[n];im.dataset.n=n;}}
function jmCocPlace(o,idx){var e=jeuE();if(!o||!e||!JEU.g)return false;var N=e.cfg.cases,kd=idx;while(kd>0&&!JEU.g.pos[kd])kd--;var p=JEU.g.pos[kd];if(!p){o.style.display='none';return false;}o.style.display='';
  var sz=JEU.g.vue<0?48:Math.min(130,JEU.g.s*1.75),w=sz*1.15,p2=JEU.g.pos[Math.min(N,kd+1)]||JEU.g.pos[Math.max(0,kd-1)];
  o.classList.toggle('carte',JEU.g.vue<0);o.classList.toggle('g',!!(p2&&p2!==p&&(JEU.g.pos[kd+1]?p2.x<p.x:p2.x>p.x)));
  o.style.width=w+'px';o.style.height=sz+'px';o.style.left=(p.x-w/2).toFixed(1)+'px';o.style.top=(p.y-sz*0.93).toFixed(1)+'px';return true;}
function jmCocEl(){var cam=document.querySelector('#jmst .jmcam.on')||document.querySelector('#jmst .jmcam');if(!cam)return null;var o=cam.querySelector('.jmpoule');
  if(!o){o=document.createElement('div');o.className='jmpoule anim';o.innerHTML='<img class="jca" alt="" aria-hidden="true">';cam.appendChild(o);jmCocAnim(o,JEU.cocW?'saut':'picore');}return o;}
async function jmCocMarche(){if(JEU.cocW)return;JEU.cocW=1;var o=jmCocEl();
  try{if(o){jmCocAnim(o,'glousse');try{jSon('cot-moque');}catch(x){}}await jAttendre(1300);
    while(JEU.cocD<JEU.cocK){JEU.cocD++;o=jmCocEl();if(!o)break;jmCocAnim(o,'saut');o.classList.remove('hop');void o.offsetWidth;o.classList.add('hop');jmCocPlace(o,JEU.cocD);await jAttendre(340);}
  }finally{JEU.cocW=0;o=jmCocEl();if(o){o.classList.remove('hop');jmCocAnim(o,'picore');jmCocPlace(o,JEU.cocD);}}}
function jmPouleMaj(){var e=jeuE(),cam=document.querySelector('#jmst .jmcam.on')||document.querySelector('#jmst .jmcam');if(!cam||!JEU.g||!e||!e.equipes)return;var o=cam.querySelector('.jmpoule');
  if(e.gagnant!=null){if(o)o.remove();return;}
  var N=e.cfg.cases,mx=Math.max.apply(null,e.equipes.map(function(q){return q.posAff!=null?q.posAff:q.pos;})),K=JEU.cocK;
  if(K==null||K>N||K-mx>12||JEU.cocD==null||JEU.cocD>K+1){K=Math.min(N,mx+5+Math.floor(Math.random()*3));JEU.cocD=K;}
  else if(K<N&&K-mx<2){K=Math.min(N,mx+5+Math.floor(Math.random()*4));}
  JEU.cocK=K;o=jmCocEl();if(!o)return;
  if(!JEU.cocW)jmCocPlace(o,JEU.cocD);
  if(JEU.cocD<K&&!JEU.cocW)jmCocMarche();}
