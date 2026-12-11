// Ausweise der Schapp (gemeinsame Fassung für alle Apps und die Schapp selbst).
//
// 1) LP-Ausweis: Die Lehrperson ist in der Schapp angemeldet und öffnet den Lehrerteil einer App ohne eigenes Passwort.
//    Format: lpa.<base64url({app, exp})>.<HMAC-SHA256(Schlüssel, 'lp-ausweis|' + daten)>, gültig 12 Stunden.
//    Schlüssel: der App-Schlüssel (ELTERN_TOKEN bzw. ELTERN_TOKEN_<APP>).
// 2) Kinder-Ausweis: Das Kind tippt in der Schapp eine Kachel an. Format: <base64url({app, k, n, kl, exp})>.<HMAC-SHA256(Geheimnis, daten)>,
//    gültig 2 Minuten. Geheimnis: AUSWEIS_SECRET bzw. AUSWEIS_SECRET_<APP>.
//
// Beide Formate sind unverändert zu den bisherigen Kopien in den Apps. Alt ausgestellte Ausweise bleiben gültig.
import { createHmac, timingSafeEqual } from 'node:crypto';
const b64 = (s) => Buffer.from(s, 'utf8').toString('base64url');
const sign = (daten, key, prefix = '') => createHmac('sha256', key).update(prefix + daten).digest('base64url');
const gleich = (a, b) => {
    const x = Buffer.from(a);
    const y = Buffer.from(b);
    return x.length === y.length && timingSafeEqual(x, y);
};
export const LP_AUSWEIS_STUNDEN = 12;
export const KIND_AUSWEIS_SEKUNDEN = 120;
// ---------------------------------------------------------------- LP-Ausweis
/** Ausstellen (nur in der Schapp). */
export function lpAusweisAusstellen(app, schluessel, jetzt = Date.now()) {
    const daten = b64(JSON.stringify({ app, exp: jetzt + LP_AUSWEIS_STUNDEN * 3600_000 }));
    return `lpa.${daten}.${sign(daten, schluessel, 'lp-ausweis|')}`;
}
/** Prüfen (in den Apps). Gültig nur für diese App und nur solange er nicht abgelaufen ist. */
export function lpAusweisOk(pw, app, opt = {}) {
    const key = opt.schluessel ?? process.env.ELTERN_TOKEN;
    if (!key || typeof pw !== 'string' || !pw.startsWith('lpa.') || pw.length > 600)
        return false;
    const [, daten, sig] = pw.split('.');
    if (!daten || !sig)
        return false;
    if (!gleich(sig, sign(daten, key, 'lp-ausweis|')))
        return false;
    try {
        const d = JSON.parse(Buffer.from(daten, 'base64url').toString('utf8'));
        return d?.app === app && typeof d.exp === 'number' && d.exp > (opt.jetzt ?? Date.now());
    }
    catch {
        return false;
    }
}
/** Im Passwort-Feld: Ein gültiger LP-Ausweis zählt wie das Lehrer-Passwort. Ersetzt es durch das echte (TEACHER_CODE). */
export function mitLpAusweis(body, app, opt = {}) {
    const b = body;
    const code = opt.lehrerCode ?? process.env.TEACHER_CODE;
    if (b && typeof b === 'object' && code && lpAusweisOk(b.password, app, opt))
        return { ...b, password: code };
    return body;
}
/** Ausstellen (nur in der Schapp). */
export function kindAusweisAusstellen(d, geheim, jetzt = Date.now()) {
    const daten = b64(JSON.stringify({ app: d.app, k: d.kind, n: d.name, kl: d.klasse || '5b', exp: jetzt + KIND_AUSWEIS_SEKUNDEN * 1000 }));
    return `${daten}.${sign(daten, geheim)}`;
}
/** Prüfen (in den Apps). Gibt Kind, Name und Klasse zurück oder null. */
export function kindAusweisPruefen(ausweis, app, opt = {}) {
    const geheim = opt.schluessel;
    if (!geheim || typeof ausweis !== 'string' || ausweis.length > 600)
        return null;
    const [daten, sig] = ausweis.split('.');
    if (!daten || !sig)
        return null;
    if (!gleich(sig, sign(daten, geheim)))
        return null;
    try {
        const d = JSON.parse(Buffer.from(daten, 'base64url').toString('utf8'));
        if (d?.app !== app || !(d.exp > (opt.jetzt ?? Date.now())) || typeof d.k !== 'string' || !d.k)
            return null;
        return { kind: d.k, name: String(d.n || ''), klasse: String(d.kl || '5b') };
    }
    catch {
        return null;
    }
}
