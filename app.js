/* LOGIK DER GANZEN LERNSEITE. Muss pro Kapitel nicht angepasst werden.
   Braucht FACH (aus fach.js). Auf Kapitelseiten zusätzlich KAPITEL (aus inhalt.js). */
{
const F=window.FACH,K=window.KAPITEL;
const $=s=>document.querySelector(s),main=$('#main'),kopf=$('#kopf'),nav=$('#nav');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const oder=(s,ersatz)=>s?esc(s):ersatz;
const link=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
const datum=d=>d?d.split('-').reverse().map(Number).join('.'):'Termin folgt';

/* ---------- Speicher (nur in diesem Browser) ---------- */
const key=nr=>`lernseite-${F.kurz}-${nr}`;
const leer=()=>({g:{},q:{},z:{},p:0});
const lade=nr=>{try{const s=JSON.parse(localStorage.getItem(key(nr)));if(s&&s.g&&s.q&&s.z)return s}catch(e){}return leer()};
const sichere=(nr,s)=>{try{localStorage.setItem(key(nr),JSON.stringify(s))}catch(e){$('#hinweis').textContent='Dein Browser speichert den Fortschritt nicht. Er geht beim Schliessen der Seite verloren.'}};

/* ---------- Gemeinsame Bausteine ---------- */
const farbe=p=>{const s=[[0,2],[25,4],[50,32],[75,75],[100,140]];let i=1;while(p>s[i][0])i++;
 const[a,b]=[s[i-1],s[i]];return`hsl(${a[1]+(b[1]-a[1])*(p-a[0])/(b[0]-a[0])} 72% 45%)`};
const mitte=(nr,p)=>nr+(p===100?'<small aria-hidden="true">✓</small>':'');
const ring=(nr,p)=>`<span class="ring" style="--p:${p}%;--k:${farbe(p)}"><b>${mitte(nr,p)}</b></span>`;
const stand=p=>p===0?'Noch nicht begonnen':p===100?'Alles erledigt':p+' % erledigt';
const kachel=(url,nr,titel,p)=>`<li><a href="${url}">${ring(nr,p)}<span><strong>${oder(titel,'Titel folgt')}</strong><span class="klein">${stand(p)}</span></span></a></li>`;
const pruefungen=nr=>F.pruefungen.filter(p=>nr===undefined||p.kapitel.includes(nr));
function naechste(nr){
 const t=new Date(),h=[t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');
 const p=pruefungen(nr).filter(p=>p.datum>=h).sort((a,b)=>a.datum<b.datum?-1:1)[0];
 return`<a class="naechste" href="#pruefungen">Nächste Prüfung: ${p?datum(p.datum):'Termin folgt'}</a>`;
}
function pruefTabelle(nr){
 const ps=pruefungen(nr);if(!ps.length)return'<div class="folgt">Termine folgen</div>';
 return`<div class="scroll"><table><thead><tr><td></td>${ps.map(p=>`<th scope="col">${datum(p.datum)}</th>`).join('')}</tr></thead><tbody>${[['Dauer','dauer'],['Lernziele','lernziele'],['Aufgaben','aufgaben'],['Lehrmittel','seiten']].map(([t,k])=>`<tr><th scope="row">${t}</th>${ps.map(p=>`<td>${oder(p[k],'folgt')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

/* =====================================================================
   STARTSEITE EINES FACHS
   ===================================================================== */
function startseite(){
 nav.hidden=true;
 kopf.innerHTML=`<div><p>${esc(F.kurz.toUpperCase()===F.name.toUpperCase()?'Lernbegleiter':F.kurz.toUpperCase())}</p><h1 tabindex="-1">${esc(F.name)}</h1>${naechste()}</div>`;
 main.innerHTML=`<section><h2>Kapitel</h2>${F.kapitel.length?`<ul class="uk">${F.kapitel.map(k=>kachel(`${k.ordner}/index.html`,k.nr,k.titel,lade(k.nr).p||0)).join('')}</ul>`:'<div class="folgt">Kapitel folgen</div>'}</section>
 <section id="pruefungen"><h2>Prüfungen</h2>${pruefTabelle()}</section>`;
}

/* =====================================================================
   KAPITELSEITE
   ===================================================================== */
function kapitelseite(){
const UK=K.unterkapitel.map((u,i)=>({...u,id:`${K.nr}-${i+1}`,nr:`${K.nr}.${i+1}`,fragen:u.fragen||[],filme:u.filme||[],praxis:u.praxis||[],lernziele:u.lernziele||[],aufgaben:u.aufgaben||''}));
let S=lade(K.nr);
const q=(u,f)=>(S.q[u.id]||{})[f.id];
const zahl=(u,w)=>u.fragen.filter(f=>w?q(u,f)===w:q(u,f)).length;
const summe=fn=>UK.reduce((a,u)=>a+fn(u),0);
const proz=u=>Math.round(((S.g[u.id]?1:0)+zahl(u))/(1+u.fragen.length)*100);
const save=()=>{S.p=Math.round(summe(u=>(S.g[u.id]?1:0)+zahl(u))/summe(u=>1+u.fragen.length)*100);sichere(K.nr,S)};
const aktuell=()=>UK.find(u=>'#'+u.id===location.hash.replace(/-f\d+$/,''));

/* ---------- Hauptseite des Kapitels ---------- */
function uebersicht(){
 const n=UK.length,ges=summe(u=>u.fragen.length),gel=UK.filter(u=>S.g[u.id]).length,bea=summe(u=>zahl(u)),ok=summe(u=>zahl(u,'ok'));
 const kreis=(r,x,c)=>`<circle cx="50" cy="50" r="${r}" stroke="#ffffff38"/>`+(x?`<circle class="${c}" cx="50" cy="50" r="${r}" stroke="currentColor" pathLength="100" stroke-dasharray="${x*100} 100" transform="rotate(-90 50 50)"/>`:'');
 kopf.innerHTML=`<div><p>${esc(F.name)}</p><h1 tabindex="-1">${K.nr} ${esc(K.titel)}</h1>${naechste(K.nr)}
 <div class="gesamt"><div><svg viewBox="0 0 100 100" aria-hidden="true">${kreis(43,gel/n,'aussen')}</svg><div><strong>Gelesen</strong><span>${gel} von ${n} Unterkapiteln</span></div></div>
 <div><svg viewBox="0 0 100 100" aria-hidden="true">${kreis(43,ges&&bea/ges,'aussen')}${kreis(28,ges&&ok/ges,'innen')}</svg><div><strong>Lernfragen</strong><span class="aussen">Aussen: ${bea} von ${ges} bearbeitet</span><span class="innen">Innen: ${ok} von ${ges} richtig</span></div></div></div></div>`;
 const falsch=UK.flatMap(u=>u.fragen.map((f,i)=>q(u,f)==='no'?`<a class="btn z" href="#${u.id}-f${i+1}">${u.nr} Frage ${i+1}</a>`:'')).join('');
 const pos=F.kapitel.findIndex(k=>k.nr===K.nr),v=F.kapitel[pos-1],w=F.kapitel[pos+1];
 main.innerHTML=`<section><h2>Unterkapitel</h2><ul class="uk">${UK.map(u=>kachel('#'+u.id,u.nr,u.titel,proz(u))).join('')}</ul></section>
 <section><h2>Lernziele</h2>${K.lernzielePdf?`<p>${link(K.lernzielePdf,'Alle Lernziele des Kapitels (PDF)')}</p>`:'<div class="folgt">PDF mit allen Lernzielen des Kapitels: folgt</div>'}</section>
 <section id="pruefungen"><h2>Prüfungen</h2>${pruefTabelle(K.nr)}</section>
 <section><h2>Wiederholungsfragen</h2>${falsch?`<p>Diese Fragen hast du bearbeitet, aber noch nicht richtig gelöst. Ein Klick führt direkt zur Frage.</p><div class="knoepfe">${falsch}</div>`:'<p>Im Moment gibt es nichts zu wiederholen. Falsch gelöste Fragen erscheinen hier.</p>'}</section>
 <section><h2>Kapitel zurücksetzen</h2><p>Löscht deinen Fortschritt in diesem Kapitel.</p><div class="knoepfe" id="reset"><button class="btn z" data-a="frag">Zurücksetzen</button></div></section>
 <section class="fuss">${v?`<a class="btn z" href="../${v.ordner}/index.html">Zurück zu Kapitel ${v.nr}</a>`:''}<a class="btn z" href="../index.html">Alle Kapitel</a>${w?`<a class="btn" href="../${w.ordner}/index.html">Weiter zu Kapitel ${w.nr}</a>`:''}</section>`;
}

/* ---------- Unterkapitel ---------- */
const HAKEN='<svg viewBox="0 0 60 60" aria-hidden="true"><circle class="spur" cx="30" cy="30" r="26"/><circle class="zug" cx="30" cy="30" r="26" pathLength="100" transform="rotate(-90 30 30)"/><path class="hk" d="M20 31l7 7 14-15"/></svg>';
const zielText=u=>{const g=u.lernziele.length,n=u.lernziele.filter((_,i)=>S.z[u.id+'/'+(i+1)]).length;return n===g?'Alle Lernziele erreicht. Stark!':n?`${n} von ${g} kannst du schon.`:'Was kannst du schon? Tippe es an.'};
const leseText=u=>S.g[u.id]?'Gelesen<small>Weiter geht es mit den Lernfragen.</small>':'Gelesen?<small>Tippe hier, wenn du fertig bist.</small>';
const status=s=>s==='ok'?'<span class="marke m-ok">✓ richtig gelöst</span>':s==='no'?'<span class="marke m-no">✗ noch nicht richtig</span>':'<span class="marke m-offen">Noch offen</span>';
const mische=a=>[...a].sort((x,y)=>x[1].localeCompare(y[1],'de')); /* alphabetisch, verrät die Lösung nicht */
function felder(f,n){
 if(f.typ==='mc')return f.antworten.map((o,i)=>`<label class="opt"><input type="radio" name="${n}" id="${n}-${i}" value="${i}"><span>${esc(o)}</span></label>`).join('');
 if(f.typ==='zuordnen')return`<p class="klein">Ziehe die Begriffe ins passende Feld. Auf dem Handy: Begriff antippen, dann Feld antippen.</p><div class="chips">${mische(f.paare).map(x=>`<button class="chip" draggable="true" aria-pressed="false">${esc(x[1])}</button>`).join('')}</div>${f.paare.map(x=>`<div class="paar"><strong>${esc(x[0])}</strong><button class="ziel" aria-label="Feld für ${esc(x[0])}, leer" data-n="${esc(x[0])}"></button></div>`).join('')}`;
 let i=0;return`<p class="luecke">${f.satz.split('___').map((t,j,a)=>esc(t)+(j<a.length-1?`<input id="${n}-${i}" aria-label="Lücke ${++i}" autocomplete="off" autocapitalize="off">`:'')).join('')}</p>`;
}
const frage=(u,f,i)=>`<div class="fk"><span>Frage ${i+1}${f.lernziel?`, Lernziel ${esc(f.lernziel)}`:''}</span><span class="st">${status(q(u,f))}</span></div><h3>${esc(f.frage)}</h3><div class="feld">${felder(f,u.id+'-f'+i)}</div><div class="knoepfe"><button class="btn" data-a="korr">Korrektur</button><button class="btn z" data-a="neu" hidden>Nochmals versuchen</button></div><div class="rueck" aria-live="polite"></div>`;
/* Piktogramm für die Lernfragen, einmal beim Titel: Sprechblase mit Fragezeichen */
const BLASE='<svg class="kopfbild" viewBox="0 0 64 64" aria-hidden="true"><path class="kopfform" d="M12 6h40a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8H32L18 60V48h-6a8 8 0 0 1-8-8V14a8 8 0 0 1 8-8z"/><path class="fragezeichen" d="M24.5 21a7.5 7.5 0 1 1 11 6.6c-2.6 1.4-3.5 2.6-3.5 5"/><circle class="birne" cx="32" cy="40" r="3.2"/></svg>';
/* Piktogramm für die Köpfchen-Aufgabe: Kopf mit Glühbirne */
const KOPF='<svg class="kopfbild" viewBox="0 0 64 64" role="img" aria-label="Köpfchen-Aufgabe"><path class="kopfform" d="M22 62V51C12 47 6 38 6 27 6 13 17 4 31 4s24 9 24 22c0 2 .6 3.6 1.5 5.2l3 5.3c.8 1.5 0 3-1.7 3.2L55 40v6c0 4-2.5 6.5-6.5 6.5H43V62Z"/><path class="strahl" d="M31 9v3M17 15l2.3 2.3M45 15l-2.3 2.3M12 27h3M47 27h3"/><path class="birne" d="M31 15.5a10 10 0 0 0-6 18c1.3 1 2 2.3 2 3.8h8c0-1.5.7-2.8 2-3.8a10 10 0 0 0-6-18Z"/><path class="strahl" d="M27.5 40.5h7M29 44h4"/></svg>';
/* Piktogramm für alle Praxisaufgaben, gleich in jedem Fach und Kapitel: Zeitung */
const ZEITUNG='<svg class="kopfbild" viewBox="0 0 64 64" role="img" aria-label="Praxisaufgabe"><path class="blatt" d="M48 20h8a4 4 0 0 1 4 4v26a7 7 0 0 1-14 0Z"/><path class="kopfform" d="M8 6h38a4 4 0 0 1 4 4v40c0 3 1 5.500 3 7H12a8 8 0 0 1-8-8V10a4 4 0 0 1 4-4Z"/><path class="zeile" d="M12 16h30M31 27h11M31 34h11M12 43h30M12 50h22"/><rect class="birne" x="11" y="24" width="14" height="13" rx="2"/></svg>';
/* Praxisaufgaben: Die Lösung erscheint erst nach einem passenden Fachbegriff. Zählt nicht zum Fortschritt. */
const praxis=(u,a,i)=>`<div class="praxis${a.koepfchen?' koepfchen':''}" data-i="${i}"><div class="kopfzeile">${a.koepfchen?KOPF:ZEITUNG}<h3>${esc(a.titel)}</h3></div><p>${esc(a.text)}</p><p><strong>${esc(a.frage)}</strong></p><div class="schloss"><label for="${u.id}-p${i}">Wichtiger Fachbegriff</label><input id="${u.id}-p${i}" maxlength="40" autocomplete="off" autocapitalize="off"><button class="btn" data-a="praxis">Lösung anzeigen</button></div><div class="rueck" aria-live="polite"></div></div>`;
function unter(u){
 const x=UK.indexOf(u),v=UK[x-1],w=UK[x+1];
 kopf.innerHTML=`<div><p>${esc(F.kurz.toUpperCase())}, Kapitel ${K.nr}: ${esc(K.titel)}</p><h1 tabindex="-1">${u.nr} ${oder(u.titel,'Titel folgt')}</h1></div>${ring(u.nr,proz(u))}<nav class="sprung" aria-label="Kapitel und Unterkapitel"><a href="#uebersicht">Kapitel ${K.nr}</a>${UK.map(y=>`<a href="#${y.id}"${y===u?' aria-current="page"':''}>${y.nr}</a>`).join('')}</nav>`;
 main.innerHTML=`<section><h2>Lesen</h2><p>Lies im Lehrmittel das Unterkapitel <strong>${u.nr} ${esc(u.titel)}</strong>.</p><label class="haken gross"><input type="checkbox" id="gelesen" aria-label="Gelesen" ${S.g[u.id]?'checked':''}>${HAKEN}<span id="lesetext">${leseText(u)}</span></label></section>
 <section><h2>Filme</h2>${u.filme.length?`<table><thead><tr><th>Thema</th><th>Film</th></tr></thead><tbody>${u.filme.map(f=>`<tr><td>${esc(f.thema)}</td><td>${f.link?link(f.link,f.titel):esc(f.titel)}</td></tr>`).join('')}</tbody></table>`:'<div class="folgt">Filme folgen</div>'}</section>
 <section><div class="kopfzeile">${BLASE}<h2>Lernfragen</h2></div>${u.hinweis?`<p class="klein">${esc(u.hinweis)}</p>`:''}${u.fragen.map((f,i)=>`<div class="frage" data-i="${i}">${frage(u,f,i)}</div>`).join('')||'<div class="folgt">Lernfragen folgen</div>'}</section>
 ${u.praxis.length?`<section><h2>Praxisaufgaben</h2><p>Überlege dir zuerst deine eigene Antwort. Gib dann einen Fachbegriff aus dem Unterkapitel ${u.nr} ein, der dafür wichtig ist. Passt er, erscheint die Lösung.</p>${u.praxis.map((a,i)=>praxis(u,a,i)).join('')}</section>`:''}
 <section><h2>Aufgaben</h2>${u.aufgaben?`<p><strong>Aufgaben ${esc(u.aufgaben)}</strong><br>Aufgaben und Lösungen findest du in Teams.</p>`:'<div class="folgt">Aufgaben folgen</div>'}</section>
 <section><h2>Lernziele</h2>${u.lernziele.length?`<p id="zieltext" aria-live="polite">${zielText(u)}</p><div class="ziele">${u.lernziele.map((z,i)=>`<label class="haken"><input type="checkbox" data-z="${i+1}" id="z${i+1}" ${S.z[u.id+'/'+(i+1)]?'checked':''}>${HAKEN}<span>${u.nr}.${i+1} ${esc(z)}</span></label>`).join('')}</div>`:'<div class="folgt">Lernziele folgen</div>'}</section>
 <section class="fuss">${v?`<a class="btn z" href="#${v.id}">Zurück zu ${v.nr}</a>`:''}<a class="btn z" href="#uebersicht">Übersicht</a>${w?`<a class="btn" href="#${w.id}">Weiter zu ${w.nr}</a>`:''}</section>`;
}
function ringNeu(u){const r=kopf.querySelector('.ring'),p=proz(u);r.style.setProperty('--p',p+'%');r.style.setProperty('--k',farbe(p));r.firstElementChild.innerHTML=mitte(u.nr,p)}

/* ---------- Korrektur ---------- */
const norm=s=>s.trim().toLowerCase().replace(/\s+/g,' ').replace(/\s*%$/,'');
function korrektur(box,u){
 const f=u.fragen[+box.dataset.i],r=box.querySelector('.rueck');let gut,loesung,fehlt;
 if(f.typ==='mc'){const c=box.querySelector('input:checked');fehlt=!c;
  if(c){gut=+c.value===f.richtig-1;c.closest('.opt').classList.add(gut?'ok':'no');box.querySelectorAll('.opt')[f.richtig-1].classList.add('ok');loesung=f.antworten[f.richtig-1]}}
 else if(f.typ==='zuordnen'){const z=[...box.querySelectorAll('.ziel')];fehlt=z.some(e=>!e.textContent);
  if(!fehlt){z.forEach((e,j)=>e.classList.add(e.textContent===f.paare[j][1]?'ok':'no'));gut=z.every(e=>e.classList.contains('ok'));loesung=f.paare.map(p=>p[0]+': '+p[1]).join('; ')}}
 else{const z=[...box.querySelectorAll('input')],l=f.loesungen.map(x=>[x].flat());fehlt=z.some(e=>!e.value.trim());
  if(!fehlt){z.forEach((e,j)=>e.classList.add(l[j].some(x=>norm(x)===norm(e.value))?'ok':'no'));gut=z.every(e=>e.classList.contains('ok'));loesung=l.map(x=>x[0]).join('; ')}}
 if(fehlt){r.innerHTML=`<p class="t-no">${f.typ==='mc'?'Wähle zuerst eine Antwort.':'Fülle zuerst alle Felder aus.'}</p>`;return}
 (S.q[u.id]=S.q[u.id]||{})[f.id]=gut?'ok':'no';save();ringNeu(u);
 box.querySelector('.st').innerHTML=status(q(u,f));
 box.querySelectorAll('.feld input,.feld button').forEach(e=>{e.disabled=true;e.draggable=false});
 r.innerHTML=`<p class="${gut?'t-ok':'t-no'}">${gut?'✓ Richtig':'✗ Noch nicht richtig'}</p>${gut?'':`<p><strong>Lösung:</strong> ${esc(loesung)}</p>`}<p>${esc(f.erklaerung)}</p><p class="klein">Lehrmittel: Unterkapitel ${u.nr}</p>`;
 box.querySelector('[data-a=korr]').hidden=true;const n=box.querySelector('[data-a=neu]');n.hidden=false;n.focus();
}

/* ---------- Praxisaufgaben: Fachbegriff prüfen ---------- */
const wort=s=>' '+s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/[^a-z0-9]+/g,' ').trim().replace(/(es|er|en|e|n|s)\b/g,''); /* ohne Endungen, damit auch «Exporten» passt */
function pruefePraxis(box,u){
 const a=u.praxis[+box.dataset.i],e=box.querySelector('input'),r=box.querySelector('.rueck'),w=wort(e.value);
 if(w===' '){r.innerHTML='<p class="t-no">Gib zuerst einen Fachbegriff ein.</p>';return}
 const t=a.begriffe.some(b=>b.split('|').some(x=>w.includes(wort(x)))); /* 'Anzeige|Variante|Variante' */;
 if(!t){const n=box.dataset.n=+(box.dataset.n||0)+1;r.innerHTML=`<p class="t-no">Dieser Begriff passt hier nicht. Versuche es mit einem anderen.</p>${n>1&&a.tipp?`<p><strong>Tipp:</strong> ${esc(a.tipp)}</p>`:''}`;e.select();return}
 e.disabled=true;box.querySelector('.btn').hidden=true;
 r.innerHTML=`<p class="t-ok">✓ Passender Fachbegriff</p><p>${esc(a.loesung)}</p><p class="klein">Passende Begriffe: ${a.begriffe.map(b=>esc(b.split('|')[0])).join(', ')}${a.quelle?`<br>Quelle: ${esc(a.quelle)}`:''}</p>`;
}
main.addEventListener('keydown',e=>{const b=e.target.closest('.praxis');if(b&&e.key==='Enter'&&e.target.matches('input')){e.preventDefault();pruefePraxis(b,aktuell())}});

/* ---------- Zuordnen: ziehen oder antippen ---------- */
let zieh=null;
function lege(chip,ziel){if(!chip||chip.closest('.frage')!==ziel.closest('.frage')||ziel.disabled)return;frei(ziel);ziel.textContent=chip.textContent;ziel.classList.add('voll');ziel.ariaLabel=`Feld für ${ziel.dataset.n}: ${chip.textContent}`;chip.hidden=true;chip.setAttribute('aria-pressed','false')}
function frei(ziel){if(!ziel.textContent)return;[...ziel.closest('.frage').querySelectorAll('.chip')].find(c=>c.hidden&&c.textContent===ziel.textContent).hidden=false;ziel.textContent='';ziel.classList.remove('voll');ziel.ariaLabel=`Feld für ${ziel.dataset.n}, leer`}
main.addEventListener('dragstart',e=>{zieh=e.target.closest?.('.chip');if(zieh)e.dataTransfer.setData('text/plain',zieh.textContent)});
main.addEventListener('dragover',e=>{if(zieh&&e.target.closest('.ziel'))e.preventDefault()});
main.addEventListener('drop',e=>{const z=e.target.closest('.ziel');if(z&&zieh){e.preventDefault();lege(zieh,z)}zieh=null});

/* ---------- Bedienung ---------- */
main.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const u=aktuell(),box=b.closest('.frage'),a=b.dataset.a;
 if(b.matches('.chip')){const an=b.getAttribute('aria-pressed')==='true';box.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed',String(!an))}
 else if(b.matches('.ziel')){const c=box.querySelector('.chip[aria-pressed=true]');c?lege(c,b):frei(b)}
 else if(a==='korr')korrektur(box,u);
 else if(a==='praxis')pruefePraxis(b.closest('.praxis'),u);
 else if(a==='neu'){const i=+box.dataset.i;box.innerHTML=frage(u,u.fragen[i],i);box.querySelector('.feld input,.feld button').focus()}
 else if(a==='frag'){$('#reset').innerHTML='<button class="btn" data-a="ja">Ja, Fortschritt löschen</button><button class="btn z" data-a="nein">Abbrechen</button>';$('#reset button').focus()}
 else if(a==='ja'){S=leer();save();zeige()}
 else if(a==='nein'){$('#reset').innerHTML='<button class="btn z" data-a="frag">Zurücksetzen</button>';$('#reset button').focus()}
});
main.addEventListener('change',e=>{const u=aktuell(),t=e.target;if(!u)return;
 if(t.id==='gelesen'){t.checked?S.g[u.id]=1:delete S.g[u.id];save();ringNeu(u);$('#lesetext').innerHTML=leseText(u)}
 else if(t.dataset.z){const k=u.id+'/'+t.dataset.z;t.checked?S.z[k]=1:delete S.z[k];save();$('#zieltext').textContent=zielText(u)}});

/* ---------- Ansicht wechseln ---------- */
nav.innerHTML=`<a href="../index.html">${esc(F.kurz.toUpperCase())}: alle Kapitel</a>`;
let offen=null;
function zeige(){
 const u=aktuell(),h=location.hash;nav.hidden=!!u;u?unter(u):uebersicht();
 if(h==='#pruefungen')$('#pruefungen').scrollIntoView();
 else if(u&&/-f\d+$/.test(h)){const f=main.querySelectorAll('.frage')[h.match(/\d+$/)[0]-1];if(f){f.scrollIntoView();f.querySelector('.feld input,.feld button').focus({preventScroll:true})}}
 else if(offen!==null){scrollTo(0,0);kopf.querySelector('h1').focus({preventScroll:true})}
 offen=h;
}
addEventListener('hashchange',zeige);zeige();
}
if(K)kapitelseite();else startseite();
}
