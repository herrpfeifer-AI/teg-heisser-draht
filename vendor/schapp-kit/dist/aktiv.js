const gemeldet = new Map();
const ruheMem = new Map();
/** Nur für Tests: Zwischenspeicher leeren */
export function aktivZuruecksetzen() {
    gemeldet.clear();
    ruheMem.clear();
}
export async function schappAktiv(app, klasse, kind, opt = {}) {
    const sync = (opt.schappUrl ?? process.env.SCHAPP_URL ?? 'https://schapp-erlenmatt.vercel.app').replace(/\/+$/, '') + '/api/sync';
    const token = opt.token ?? process.env.ELTERN_TOKEN;
    const kl = String(klasse || '').trim().toLowerCase();
    if (!token || !/^[0-9][a-z]$/.test(kl))
        return null; // Lehrpersonen, Vorschau usw.: nichts melden
    const name = String(kind || '').trim().slice(0, 40);
    const jetzt = Date.now();
    const mem = ruheMem.get(kl);
    const key = `${kl}|${name}`;
    const melden = !!name && jetzt - (gemeldet.get(key) || 0) > 5 * 60_000;
    if (!melden && mem && jetzt - mem.at < 60_000)
        return mem.r;
    if (melden)
        gemeldet.set(key, jetzt);
    try {
        const res = await (opt.fetch ?? fetch)(sync, {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-eltern-token': token },
            body: JSON.stringify(melden ? { aktion: 'aktiv', app, klasse: kl, name } : { aktion: 'ruhe', klasse: kl }),
            signal: AbortSignal.timeout(2500),
        });
        if (res.ok) {
            const d = await res.json();
            const r = { ruhe: d?.ruhe === true, bis: d?.bis };
            ruheMem.set(kl, { at: jetzt, r });
            return r;
        }
    }
    catch {
        /* Schapp nicht erreichbar */
    }
    if (mem)
        ruheMem.set(kl, { at: jetzt, r: mem.r }); // nicht bei jeder Abfrage erneut versuchen
    return mem?.r || null;
}
