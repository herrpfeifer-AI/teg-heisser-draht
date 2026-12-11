/** Notenskala der LP: halbe Noten, Note = 5·P/P6 + 1, P6 = Max − 2 (max. 6, min. 1) */
export function noteFor(points, max) {
    const p6 = Math.max(1, max - 2);
    const raw = Math.min(6, (5 * points) / p6 + 1);
    return Math.max(1, Math.round(raw * 2) / 2);
}
