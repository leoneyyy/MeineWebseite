// Eventmate: Nachbau der Android-App.
'use strict';

/* ===================== Szene 5: Eventmate (Nachbau der Android-App) ===================== */
const EM_KEY = 'eventmate-demo-v1', PEOPLE = ['Max', 'Joseph', 'Peter', 'Julia', 'Anna'];
const today = new Date(), ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const addDays = n => { const d = new Date(today); d.setDate(d.getDate() + n); return ymd(d); };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
function emSeed() {
  return {dark:false, notif:true, sync:true, nextId:3, events:[
    {id:1, title:'Geburtstag von Lisa', date:addDays(4), time:'18:00', location:'Bei Lisa zuhause', description:'Überraschungsparty – bitte nichts verraten.', people:['Max', 'Julia', 'Anna', 'Peter'],
     tasks:[{id:1, d:'Geburtstagsgeschenk besorgen', who:'Julia', date:ymd(today), done:false}, {id:2, d:'Kuchen backen', who:'Anna', date:addDays(3), done:true}, {id:3, d:'Deko kaufen', who:'Max', date:ymd(today), done:false}]},
    {id:2, title:'Grillabend', date:addDays(9), time:'19:30', location:'Stadtpark', description:'Jeder bringt etwas mit.', people:['Joseph', 'Peter'],
     tasks:[{id:4, d:'Grill organisieren', who:'Joseph', date:addDays(8), done:false}]},
  ]};
}
let EM; try { EM = JSON.parse(localStorage.getItem(EM_KEY)) || emSeed(); } catch (e) { EM = emSeed(); }
const emSave = () => { try { localStorage.setItem(EM_KEY, JSON.stringify(EM)); } catch (e) {} };
const progress = ev => ev.tasks.length ? Math.floor(ev.tasks.filter(t => t.done).length / ev.tasks.length * 100) : 0;   // wie ProgressCalculator.calculate
const fmtDate = s => { if (!s) return 'kein Datum ausgewählt'; const [y, m, d] = s.split('-'); return d + '.' + m + '.' + y; };
const ICON = {
  home:'<svg viewBox="0 0 24 24"><path d="M4 21V9l8-6 8 6v12h-6v-7h-4v7z"/></svg>',
  cal:'<svg viewBox="0 0 24 24"><path d="M5 22a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V2h2v2h8V2h2v2h1a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2zm0-2h14V10H5z"/></svg>',
  task:'<svg viewBox="0 0 24 24"><path d="M5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4.2a3 3 0 0 1 5.6 0H19a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2zm2-4h7v-2H7zm0-4h10v-2H7zm0-4h10V7H7z"/></svg>',
  user:'<svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 1 0-8 4 4 0 0 1 0 8m-8 8v-2.8c0-.6.2-1.1.5-1.6.3-.4.8-.8 1.3-1A14 14 0 0 1 12 13a14 14 0 0 1 6.2 1.6c.5.2 1 .6 1.3 1 .3.5.5 1 .5 1.6V20z"/></svg>',
};
let emView = {tab:'home'}, emMenu = false, emDlg = null, emSplash = true, calMonth = new Date(today.getFullYear(), today.getMonth(), 1), calSel = ymd(today);
const scr = $('scr');
function evCard(ev) {
  const p = progress(ev), ppl = ev.people;
  return `<div class="ev" data-open="${ev.id}"><b>${esc(ev.title)}</b><div class="st">${esc(ev.location)}, ${fmtDate(ev.date)}, ${esc(ev.time)}</div>
    <div class="bar"><i style="width:${p}%"></i></div><div class="pc">${p}%</div>
    <div class="av">${ppl.slice(0, 3).map(n => `<span>${esc(n[0])}</span>`).join('')}${ppl.length > 3 ? `<em>+${ppl.length - 3} weitere</em>` : ''}</div>
    <span class="vd">view details</span></div>`;
}
function taskCard(t, ev) {
  return `<label class="tk${t.done ? ' done' : ''}"><input type="checkbox" data-task="${ev.id}:${t.id}" ${t.done ? 'checked' : ''}>
    <div><b>${esc(ev.title)}</b><p>${esc(t.d)}</p><p>${fmtDate(t.date)}${t.who ? ' · ' + esc(t.who) : ''}</p></div><i class="dot"></i></label>`;
}
const allTasks = () => EM.events.flatMap(ev => ev.tasks.map(t => [t, ev]));
function navBar() {
  const it = [['home', 'Home', ICON.home], ['cal', 'Kalender', ICON.cal], ['tasks', 'Aufgaben', ICON.task], ['profile', 'Profil', ICON.user]];
  return `<nav class="nav">${it.map(([k, l, i]) => `<button type="button" data-tab="${k}" ${emView.tab === k ? 'aria-current="page"' : ''}>${i}${l}</button>`).join('')}</nav>`;
}
function emRender() {
  const v = emView; let top = '', body = '', fab = '';
  if (v.screen === 'create' || v.screen === 'edit') {
    const ev = v.screen === 'edit' ? EM.events.find(e => e.id === v.id) : {title:'', description:'', date:'', time:'', location:'', people:[]};
    top = `<button type="button" data-act="back" aria-label="Zurück">←</button>${v.screen === 'edit' ? 'Event bearbeiten' : 'Neues Event'}`;
    body = `<form id="emf">
      <div class="fld"><label for="f1">Projektname</label><input id="f1" name="title" required placeholder="z.B Geburtstag von Lisa" value="${esc(ev.title)}"></div>
      <div class="fld"><label for="f2">Beschreibung</label><textarea id="f2" name="description">${esc(ev.description)}</textarea></div>
      <div class="fld"><label>Datum und Uhrzeit</label><div class="two"><input name="date" type="date" aria-label="Datum auswählen" value="${esc(ev.date)}"><input name="time" type="time" aria-label="Uhrzeit auswählen" value="${esc(ev.time)}"></div></div>
      <div class="fld"><label for="f3">Ort</label><input id="f3" name="location" placeholder="Ort des Events eingeben" value="${esc(ev.location)}"></div>
      <div class="fld"><label>Teilnehmer hinzufügen</label><div class="chips">${PEOPLE.map(n => `<button type="button" data-person="${n}" aria-pressed="${ev.people.includes(n)}">${n}</button>`).join('')}</div></div>
      <button class="btn">Speichern</button></form>`;
  } else if (v.screen === 'newtask') {
    const ev = EM.events.find(e => e.id === v.id);
    top = `<button type="button" data-act="back" aria-label="Zurück">←</button>Neue Aufgabe`;
    body = `<form id="emt"><p class="txt" style="margin-bottom:12px">${esc(ev.title)}</p>
      <div class="fld"><label for="t1">Aufgabe</label><input id="t1" name="d" required placeholder="z.B. Geschenk besorgen"></div>
      <div class="fld"><label for="t2">Zuständig</label><select id="t2" name="who" style="width:100%;min-height:46px;font:16px inherit;border-radius:8px;border:1px solid #b9c0d4;background:var(--card);color:var(--ink);padding:0 10px">${ev.people.map(n => `<option>${esc(n)}</option>`).join('')}</select></div>
      <div class="fld"><label for="t3">Datum</label><input id="t3" name="date" type="date" value="${ymd(today)}"></div>
      <button class="btn">Speichern</button></form>`;
  } else if (v.screen === 'details') {
    const ev = EM.events.find(e => e.id === v.id); if (!ev) { emView = {tab:'home'}; return emRender(); }
    const left = ev.tasks.filter(t => !t.done).length, p = progress(ev);
    top = `<button type="button" data-act="back" aria-label="Zurück">←</button>Event Details<button type="button" class="r" data-act="menu" aria-label="Optionen">⋮</button>`;
    body = `<h2 class="em-h" style="font-size:24px">${esc(ev.title)}</h2>
      <div class="cards2"><div class="dc"><small>Datum</small><b>${fmtDate(ev.date)}</b><small>${esc(ev.time)}</small></div><div class="dc"><small>Aufgaben</small><b>${left} Aufgaben übrig</b></div></div>
      <div class="sec">Ort</div><p class="txt">${esc(ev.location) || '–'}</p>
      <div class="sec">Beschreibung</div><p class="txt">${esc(ev.description) || '–'}</p>
      <div class="sec">Fortschritt</div><div class="pbar"><i style="width:${p}%"></i></div><p class="txt" style="margin-top:4px">${p}%</p>
      <div class="sec">Event Mitglieder</div>${ev.people.map(n => { const mine = ev.tasks.filter(t => t.who === n); return `<div class="mem"><span>${esc(n[0])}</span><div><b>${esc(n)}</b><small>${mine.filter(t => t.done).length}/${mine.length} Aufgaben erledigt</small></div></div>`; }).join('') || '<p class="em-empty">Noch keine Teilnehmer.</p>'}
      <div class="sec">Aufgabenliste</div>${ev.tasks.map(t => taskCard(t, ev)).join('') || '<p class="em-empty">Noch keine Aufgaben – unten rechts auf + tippen.</p>'}`;
    fab = `<button type="button" class="fab" data-act="newtask" aria-label="Aufgabe hinzufügen">+</button>`;
    if (emMenu) body += `<div class="menu"><button type="button" data-act="edit">Bearbeiten</button><button type="button" data-act="askdel">Löschen</button></div>`;
  } else if (v.tab === 'cal') {
    top = 'Kalender';
    const m = calMonth, first = (m.getDay() + 6) % 7, days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    const evDays = new Set(EM.events.map(e => e.date));
    let cells = ''; for (let i = 0; i < first; i++) cells += '<span></span>';
    for (let d = 1; d <= days; d++) { const k = ymd(new Date(m.getFullYear(), m.getMonth(), d)); cells += `<button type="button" data-day="${k}" class="${evDays.has(k) ? 'ev1' : ''}" aria-pressed="${k === calSel}">${d}</button>`; }
    const list = EM.events.filter(e => e.date === calSel);
    body = `<div class="calh"><button type="button" data-act="mprev" aria-label="Voriger Monat">‹</button>${m.toLocaleDateString('de-DE', {month:'long', year:'numeric'})}<button type="button" data-act="mnext" aria-label="Nächster Monat">›</button></div>
      <div class="cal">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => `<b>${d}</b>`).join('')}${cells}</div>
      <div class="em-h" style="margin-top:16px">Events für ${fmtDate(calSel)}:</div><div class="em-row" style="flex-direction:column">${list.map(evCard).join('') || '<p class="em-empty">Keine Events an diesem Tag.</p>'}</div>`;
  } else if (v.tab === 'tasks') {
    top = 'Aufgaben';
    body = allTasks().map(([t, ev]) => taskCard(t, ev)).join('') || '<p class="em-empty">Noch keine Aufgaben.</p>';
  } else if (v.tab === 'profile') {
    top = 'Profil';
    body = `<div class="prof"><span>M</span><div><b>Max Mustermann</b><small>Examplemail@gmail.com</small></div></div>
      <div class="set"><h3>Einstellungen/Präferenzen</h3>
      <label class="sw">Darkmode: ${EM.dark ? 'AN' : 'AUS'}<input type="checkbox" data-set="dark" ${EM.dark ? 'checked' : ''}></label>
      <label class="sw">Benachrichtigungen: ${EM.notif ? 'Aktiv' : 'Inaktiv'}<input type="checkbox" data-set="notif" ${EM.notif ? 'checked' : ''}></label>
      <label class="sw">Kalender-SYNC: ${EM.sync ? 'Aktiv' : 'Inaktiv'}<input type="checkbox" data-set="sync" ${EM.sync ? 'checked' : ''}></label></div>
      <button type="button" class="btn o" data-act="reset" style="margin-top:16px">Beispieldaten zurücksetzen</button>`;
  } else {
    top = 'Eventmate';
    const todayTasks = allTasks().filter(([t]) => t.date === ymd(today));
    body = `<div class="em-h">Aktuell in Bearbeitung</div><div class="em-row">${EM.events.map(evCard).join('') || '<p class="em-empty">Noch keine Events – unten rechts auf + tippen.</p>'}</div>
      <div class="em-h" style="margin-top:14px">deine Aufgaben heute</div>${todayTasks.map(([t, ev]) => taskCard(t, ev)).join('') || '<p class="em-empty">Heute ist nichts fällig.</p>'}`;
    fab = `<button type="button" class="fab" data-act="create" aria-label="Neues Event">+</button>`;
  }
  scr.classList.toggle('dark', !!EM.dark);
  scr.innerHTML = `<div class="em-splash${emSplash ? '' : ' gone'}"><img src="./assets/img/eventmate-logo.png" alt="Eventmate"></div>
    <div class="em-top">${top}</div><div class="em-sample">Beispieldaten · Eingaben bleiben in diesem Browser</div><div class="em-body">${body}</div>${fab}${navBar()}
    ${emDlg ? `<div class="dlg" role="alertdialog"><div><b>Event löschen?</b><p>„${esc(EM.events.find(e => e.id === emDlg)?.title)}“ wird dauerhaft entfernt.</p><nav><button type="button" data-act="nodel">Abbrechen</button><button type="button" data-act="del">Löschen</button></nav></div></div>` : ''}`;
}
scr.addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-tab],[data-open],[data-person],[data-day]'); if (!t) { if (emMenu) { emMenu = false; emRender(); } return; }
  const a = t.dataset.act;
  if (t.dataset.tab) { emView = {tab:t.dataset.tab}; emMenu = false; }
  else if (t.dataset.open) emView = {tab:emView.tab, screen:'details', id:+t.dataset.open, from:emView};
  else if (t.dataset.person) { t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true'); return; }
  else if (t.dataset.day) calSel = t.dataset.day;
  else if (a === 'create') emView = {tab:'home', screen:'create', from:emView};
  else if (a === 'back') { emView = emView.from || {tab:'home'}; emMenu = false; }
  else if (a === 'menu') emMenu = !emMenu;
  else if (a === 'edit') { emMenu = false; emView = {tab:emView.tab, screen:'edit', id:emView.id, from:emView}; }
  else if (a === 'askdel') { emMenu = false; emDlg = emView.id; }
  else if (a === 'nodel') emDlg = null;
  else if (a === 'del') { EM.events = EM.events.filter(x => x.id !== emDlg); emDlg = null; emSave(); emView = {tab:'home'}; }
  else if (a === 'newtask') emView = {tab:emView.tab, screen:'newtask', id:emView.id, from:emView};
  else if (a === 'mprev' || a === 'mnext') calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + (a === 'mnext' ? 1 : -1), 1);
  else if (a === 'reset') { EM = emSeed(); emSave(); }
  emRender();
});
scr.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.task) { const [eid, tid] = t.dataset.task.split(':').map(Number); const tk = EM.events.find(x => x.id === eid).tasks.find(x => x.id === tid); tk.done = t.checked; emSave(); emRender(); }
  else if (t.dataset.set) { EM[t.dataset.set] = t.checked; emSave(); emRender(); }
});
scr.addEventListener('submit', e => {
  e.preventDefault(); const fd = new FormData(e.target), v = Object.fromEntries(fd);
  if (e.target.id === 'emf') {
    const people = [...scr.querySelectorAll('[data-person][aria-pressed=true]')].map(b => b.dataset.person);
    if (emView.screen === 'edit') { Object.assign(EM.events.find(x => x.id === emView.id), {title:v.title.trim(), description:v.description, date:v.date, time:v.time, location:v.location, people}); emView = emView.from; }
    else { EM.events.push({id:++EM.nextId, title:v.title.trim(), description:v.description, date:v.date, time:v.time, location:v.location, people, tasks:[]}); emView = {tab:'home'}; }
  } else {
    const ev = EM.events.find(x => x.id === emView.id);
    ev.tasks.push({id:Date.now(), d:v.d.trim(), who:v.who, date:v.date, done:false}); emView = emView.from;
  }
  emSave(); emRender();
});
function openEm() {
  $('em').classList.add('open'); lockScroll(true); emSplash = true; emView = {tab:'home'}; emRender();
  setTimeout(() => { emSplash = false; scr.querySelector('.em-splash')?.classList.add('gone'); }, reduced ? 0 : 1100);
  setTimeout(() => $('eback').focus(), 50);
}
function closeEm() { pullClose(() => { $('em').classList.remove('open'); lockScroll(false); }); lastOpen && lastOpen.focus && lastOpen.focus({preventScroll:true}); }
$('eback').addEventListener('click', closeEm);
