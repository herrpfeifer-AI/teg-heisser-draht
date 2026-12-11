export const FREEZE_DEFAULT_TEXT = 'Kurze Pause – schau nach vorne!';
const CACHE_MS = 15_000;
export function createFreeze(io) {
    let cache = null;
    const getMap = async () => {
        if (cache && Date.now() - cache.at < CACHE_MS)
            return cache.map;
        const map = (await io.read()) || {};
        cache = { at: Date.now(), map };
        return map;
    };
    const viewOf = (map, klasse) => {
        const e = map[klasse];
        return e && e.until > Date.now() ? { frozen: true, text: e.text, until: e.until } : { frozen: false, text: '', until: 0 };
    };
    return {
        /** Für ein Kind: Ist meine Klasse gesperrt? (unbekannte Klasse und Lehrpersonen: nie) */
        async status(klasse) {
            const k = typeof klasse === 'string' ? io.klassen().find((x) => x.toLowerCase() === klasse.trim().toLowerCase()) : undefined;
            if (!k)
                return { frozen: false, text: '', until: 0 };
            return viewOf(await getMap(), k);
        },
        /** Für die Lehrperson: Zustand aller Klassen */
        async all() {
            const map = await getMap();
            return Object.fromEntries(io.klassen().map((k) => [k, viewOf(map, k)]));
        },
        /** Sperren oder freigeben (liest vorher frisch, damit nichts überschrieben wird) */
        async set(klassen, on, text, minutes) {
            const erlaubt = io.klassen();
            const ks = Array.isArray(klassen) ? klassen.filter((k) => typeof k === 'string' && erlaubt.includes(k)) : [];
            if (!ks.length)
                return null;
            const t = typeof text === 'string' && text.trim() ? text.trim().slice(0, 80) : FREEZE_DEFAULT_TEXT;
            const min = Math.max(1, Math.min(30, Math.round(Number(minutes) || 10)));
            const map = { ...((await io.read()) || {}) };
            const now = Date.now();
            for (const k of Object.keys(map))
                if (map[k].until <= now)
                    delete map[k];
            for (const k of ks) {
                if (on)
                    map[k] = { until: now + min * 60_000, text: t };
                else
                    delete map[k];
            }
            await io.write(map);
            cache = { at: now, map };
            return Object.fromEntries(erlaubt.map((k) => [k, viewOf(map, k)]));
        },
    };
}
