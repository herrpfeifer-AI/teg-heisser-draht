export interface AusweisOptionen {
    /** Schlüssel bzw. Geheimnis. Ohne Angabe wird die passende Umgebungsvariable gelesen. */
    schluessel?: string;
    /** Aktuelle Zeit in ms (für Tests) */
    jetzt?: number;
}
export declare const LP_AUSWEIS_STUNDEN = 12;
export declare const KIND_AUSWEIS_SEKUNDEN = 120;
/** Ausstellen (nur in der Schapp). */
export declare function lpAusweisAusstellen(app: string, schluessel: string, jetzt?: number): string;
/** Prüfen (in den Apps). Gültig nur für diese App und nur solange er nicht abgelaufen ist. */
export declare function lpAusweisOk(pw: unknown, app: string, opt?: AusweisOptionen): boolean;
/** Im Passwort-Feld: Ein gültiger LP-Ausweis zählt wie das Lehrer-Passwort. Ersetzt es durch das echte (TEACHER_CODE). */
export declare function mitLpAusweis<T>(body: T, app: string, opt?: AusweisOptionen & {
    lehrerCode?: string;
}): T;
export interface KindAusweisDaten {
    /** App-ID, z. B. 'heisser-draht', 'englisch', 'mathe' */
    app: string;
    /** Kinder-ID (Vorname klein ohne Akzente) */
    kind: string;
    /** Anzeigename */
    name: string;
    /** Klasse, z. B. '5b' */
    klasse: string;
}
/** Ausstellen (nur in der Schapp). */
export declare function kindAusweisAusstellen(d: KindAusweisDaten, geheim: string, jetzt?: number): string;
/** Prüfen (in den Apps). Gibt Kind, Name und Klasse zurück oder null. */
export declare function kindAusweisPruefen(ausweis: unknown, app: string, opt?: AusweisOptionen): {
    kind: string;
    name: string;
    klasse: string;
} | null;
