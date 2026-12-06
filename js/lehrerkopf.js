// Baustein «Lehrerbereich-Kopf» – Fassung für reines JavaScript (ohne React/Tailwind). Version 1.1
// Gleiche Anordnung und gleiches Verhalten wie src/baustein/LehrerKopf.tsx der Schapp (Standard: claude/lehrerbereich-standard.md).
// QUELLE: Schapp. Änderungen nur im Chat «Schapp», dann LEHRERKOPF_VERSION erhöhen und alle Kopien nachziehen.
//
// Kopfzeile: [‹ Schapp] Icon + App-Name + Klasse │ 👁️ Schüleransicht │ 5a | 5b | Lehrpersonen │ ⏸ Klasse anhalten │ ↻ │ Abmelden
export const LEHRERKOPF_VERSION = '1.1';
export const SCHAPP_LEHRER_URL = 'https://lehrer.schapp.ch/';
const ZURUECK_KEY = 'schapp-lehrer-zurueck';
const CODE_KEY_KEY = 'schapp-lehrer-zurueck-codekey';
const MINUTEN = [5, 10, 15, 20, 30];

const CSS = `
.lk-kopf{position:sticky;top:0;z-index:40;color:#fff;box-shadow:0 2px 8px #0003;font-family:system-ui,sans-serif;user-select:none}
.lk-in{max-width:80rem;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem 1rem;padding:.75rem 1rem}
.lk-kn{border:0;border-radius:.75rem;padding:.5rem .9rem;font-size:.875rem;font-weight:700;color:#fff;background:#ffffff26;cursor:pointer;text-decoration:none;font-family:inherit;display:inline-block;min-height:0}
.lk-kn:hover{background:#ffffff40}.lk-kn:active{transform:scale(.96)}.lk-kn:disabled{opacity:.5}
.lk-titel{display:flex;align-items:center;gap:.6rem;min-width:0}.lk-icon{font-size:1.5rem;line-height:1}
.lk-titel b{display:block;font-size:1.1rem;font-weight:900;line-height:1.2}.lk-titel small{display:block;font-size:.75rem;opacity:.8}
.lk-rechts{margin-left:auto;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}
.lk-gelb{background:#fde047;color:#422006}.lk-gelb:hover{background:#fef08a}
.lk-rot{background:#e11d48}.lk-rot:hover{background:#f43f5e}
.lk-gruen{background:#10b981;animation:lkpuls 1.6s infinite}.lk-gruen:hover{background:#34d399}
@keyframes lkpuls{50%{opacity:.7}}
.lk-klassen{display:flex;gap:.25rem;background:#00000026;padding:.25rem;border-radius:.75rem}
.lk-klassen button{border:0;border-radius:.55rem;padding:.35rem .75rem;font-size:.875rem;font-weight:700;color:#ffffffe6;background:none;cursor:pointer;font-family:inherit}
.lk-klassen button:hover{background:#ffffff26}.lk-klassen button[aria-pressed=true]{background:#fff;color:#0f172a}
.lk-pop-wrap{position:relative}
.lk-pop{position:absolute;right:0;top:100%;z-index:50;margin-top:.5rem;width:15rem;background:#fff;color:#1e293b;border-radius:1rem;padding:.75rem;box-shadow:0 12px 30px #0004;text-align:left}
.lk-pop p{margin:.5rem 0 0;font-size:.7rem;line-height:1.3;color:#64748b}.lk-pop>b{display:block;margin-bottom:.5rem;font-size:.875rem}
.lk-min{display:flex;flex-wrap:wrap;gap:.35rem;margin-bottom:.75rem}
.lk-min button{border:0;border-radius:.5rem;padding:.25rem .6rem;font-size:.875rem;font-weight:700;background:#f1f5f9;color:#1e293b;cursor:pointer;font-family:inherit}
.lk-min button[aria-pressed=true]{background:#e11d48;color:#fff}
.lk-los{width:100%;border:0;border-radius:.75rem;padding:.5rem;font-weight:800;color:#fff;background:#e11d48;cursor:pointer;font-family:inherit}.lk-los:disabled{opacity:.5}
.lk-tabs{display:flex;flex-wrap:wrap;gap:.5rem;padding-bottom:.25rem;margin:1rem 0}
.lk-tabs button{border:0;border-radius:.75rem;padding:.5rem 1rem;font-weight:700;background:#fff;box-shadow:inset 0 0 0 1px #e2e8f0;cursor:pointer;font-family:inherit;font-size:1rem;color:#0f172a}
.lk-tabs button[aria-selected=true]{background:#0f172a;color:#fff}
.lk-zurueck{position:fixed;left:1rem;bottom:1rem;z-index:2147483000;border:0;border-radius:999px;padding:.5rem 1rem;font-size:.875rem;font-weight:800;color:#422006;background:#fde047;box-shadow:0 4px 12px #0004,0 0 0 2px #eab308;cursor:pointer;font-family:system-ui,sans-serif}
.lk-zurueck:hover{background:#fef08a}
@media print{.lk-kopf,.lk-zurueck,.lk-tabs{display:none}}
`;
function stil(){
  if (document.querySelector('style[data-lehrerkopf-css]')) return;
  const s = document.createElement('style'); s.setAttribute('data-lehrerkopf-css', LEHRERKOPF_VERSION); s.textContent = CSS; document.head.appendChild(s);
}
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const klassenName = k => (k.id === 'LP' ? 'Lehrpersonen' : k.name);

/**
 * Kopfzeile. p = { appName, icon, farbe (CSS), klassen:[{id,name}], klasse (id), onKlasse(id), onSchueleransicht(),
 *   sperre:{frozen,until}|null, onAnhalten(min), onWeiter(), onAktualisieren(), onAbmelden(), schappUrl?, klassenName? (Untertitel) }
 * Gibt das <header>-Element zurück (einfügen, bei jeder Änderung neu aufrufen).
 */
export function lehrerKopf(p){
  stil();
  const kl = p.klassen.find(k => k.id === p.klasse);
  const istLP = p.klasse === 'LP';
  const h = document.createElement('header');
  h.className = 'lk-kopf'; h.style.background = p.farbe; h.setAttribute('data-lehrerkopf', LEHRERKOPF_VERSION);
  const unter = p.untertitel || (istLP ? 'Lehrpersonen (Test-Konten)' : kl ? 'Klasse ' + kl.name : '');
  h.innerHTML = `<div class="lk-in">
    <a class="lk-kn" href="${esc(p.schappUrl || SCHAPP_LEHRER_URL)}" title="Zurück zur Schapp">‹ Schapp</a>
    <div class="lk-titel"><span class="lk-icon">${esc(p.icon)}</span><div><b>Lehrerbereich · ${esc(p.appName)}</b><small>${esc(unter)}</small></div></div>
    <div class="lk-rechts">
      <button type="button" class="lk-kn lk-gelb" data-a="sa" title="Die App so sehen, wie die Kinder sie sehen">👁️ Schüleransicht</button>
      ${p.klassen.length ? `<div class="lk-klassen" role="group" aria-label="Klasse">${p.klassen.map(k => `<button type="button" data-k="${esc(k.id)}" aria-pressed="${k.id === p.klasse}">${esc(klassenName(k))}</button>`).join('')}</div>` : ''}
      ${istLP || !p.onAnhalten ? '' : '<div class="lk-pop-wrap" id="lkpw"></div>'}
      <button type="button" class="lk-kn" data-a="ref" title="Aktualisieren" aria-label="Aktualisieren">↻</button>
      <button type="button" class="lk-kn" data-a="out">Abmelden</button>
    </div></div>`;
  const q = s => h.querySelector(s);
  q('[data-a=sa]').onclick = () => p.onSchueleransicht();
  q('[data-a=ref]').onclick = () => p.onAktualisieren();
  q('[data-a=out]').onclick = () => p.onAbmelden();
  h.querySelectorAll('[data-k]').forEach(b => b.onclick = () => p.onKlasse(b.dataset.k));
  const pw = q('#lkpw');
  if (pw){
    let min = 10, offen = false, arbeitet = false;
    const aktiv = () => !!(p.sperre && p.sperre.frozen && (!p.sperre.until || p.sperre.until > Date.now()));
    const zeichne = () => {
      if (aktiv()){
        const rest = p.sperre.until ? Math.max(0, Math.round((p.sperre.until - Date.now()) / 1000)) : 0;
        const t = p.sperre.until ? ` · ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}` : '';
        pw.innerHTML = `<button type="button" class="lk-kn lk-gruen" ${arbeitet ? 'disabled' : ''}>▶ Weitermachen${t}</button>`;
        pw.firstChild.onclick = async () => { arbeitet = true; zeichne(); try { await p.onWeiter(); } finally { arbeitet = false; } };
        return;
      }
      pw.innerHTML = `<button type="button" class="lk-kn lk-rot" aria-expanded="${offen}">⏸ Klasse anhalten</button>` + (offen ? `<div class="lk-pop"><b>Klasse ${esc(kl ? kl.name : '')} anhalten für</b>
        <div class="lk-min">${MINUTEN.map(m => `<button type="button" data-m="${m}" aria-pressed="${m === min}">${m} min</button>`).join('')}</div>
        <button type="button" class="lk-los" ${arbeitet ? 'disabled' : ''}>⏸ Jetzt anhalten</button>
        <p>Die Geräte reagieren nach einigen Sekunden. Die Sperre endet nach der Zeit von selbst.</p></div>` : '');
      pw.querySelector('.lk-rot').onclick = () => { offen = !offen; zeichne(); };
      pw.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { min = +b.dataset.m; zeichne(); });
      const los = pw.querySelector('.lk-los');
      if (los) los.onclick = async () => { arbeitet = true; zeichne(); try { await p.onAnhalten(min); } finally { arbeitet = false; offen = false; } };
    };
    zeichne();
    const zu = e => { if (offen && !pw.contains(e.target)){ offen = false; zeichne(); } };
    document.addEventListener('mousedown', zu);
    const t = setInterval(() => { if (!h.isConnected){ clearInterval(t); document.removeEventListener('mousedown', zu); return; } if (aktiv() && p.sperre.until) zeichne(); }, 1000);
  }
  return h;
}

/** Tab-Leiste: tabs = [[id, label], …] */
export function lehrerTabs(tabs, aktiv, onWaehlen){
  stil();
  const n = document.createElement('nav'); n.className = 'lk-tabs'; n.setAttribute('role', 'tablist');
  n.innerHTML = tabs.map(([id, l]) => `<button type="button" role="tab" data-t="${esc(id)}" aria-selected="${id === aktiv}">${esc(l)}</button>`).join('');
  n.querySelectorAll('[data-t]').forEach(b => b.onclick = () => onWaehlen(b.dataset.t));
  return n;
}

/** Prüfung-läuft-Hinweis (Regel 9) als HTML-Text für die Übersicht */
export const pruefungLaeuftHtml = (klasse, appName) => `<div style="border-radius:1rem;background:#fff1f2;color:#881337;padding:.75rem 1rem;box-shadow:inset 0 0 0 1px #fecdd3;margin-bottom:12px"><b>📝 Abschlussprüfung läuft in ${esc(appName)} (${esc(klasse)}).</b> Die anderen Lern-Apps der Klasse sind gesperrt, bis die Prüfung wieder gesperrt wird.</div>`;

/** Lehrperson im gleichen Fenster in die Kinder-Ansicht schicken. codeKey/code nur bei Apps mit LP-Test-Konto. */
export function schueleransichtStarten(o){
  try {
    if (o.codeKey && o.code) localStorage.setItem(o.codeKey, o.code);
    sessionStorage.setItem(ZURUECK_KEY, o.zurueck || location.pathname + location.search + location.hash);
    if (o.codeKey) sessionStorage.setItem(CODE_KEY_KEY, o.codeKey); else sessionStorage.removeItem(CODE_KEY_KEY);
  } catch (e) { /* egal */ }
  location.href = o.start || '/';
}

/** Einmal beim Start der Kinder-App aufrufen: zeigt «‹ Lehrerbereich», solange die Lehrperson über die Schüleransicht gekommen ist. */
export function zurueckZumLehrerbereich(){
  let ziel = null;
  try { ziel = sessionStorage.getItem(ZURUECK_KEY); } catch (e) { /* egal */ }
  if (!ziel || document.querySelector('[data-lehrerkopf-zurueck]')) return;
  stil();
  const b = document.createElement('button'); b.type = 'button'; b.className = 'lk-zurueck'; b.setAttribute('data-lehrerkopf-zurueck', LEHRERKOPF_VERSION); b.textContent = '‹ Lehrerbereich';
  b.onclick = () => {
    try {
      const k = sessionStorage.getItem(CODE_KEY_KEY);
      if (k) localStorage.removeItem(k);
      sessionStorage.removeItem(ZURUECK_KEY); sessionStorage.removeItem(CODE_KEY_KEY);
    } catch (e) { /* egal */ }
    location.href = ziel;
  };
  document.body.appendChild(b);
}
