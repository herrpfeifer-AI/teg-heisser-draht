export interface Ruhe {
    ruhe: boolean;
    bis?: string;
}
export interface AktivOptionen {
    /** Adresse der Schapp (Standard: SCHAPP_URL oder https://schapp-erlenmatt.vercel.app) */
    schappUrl?: string;
    /** App-Schlüssel (Standard: ELTERN_TOKEN) */
    token?: string;
    /** Eigene fetch-Funktion (für Tests) */
    fetch?: typeof fetch;
}
/** Nur für Tests: Zwischenspeicher leeren */
export declare function aktivZuruecksetzen(): void;
export declare function schappAktiv(app: string, klasse: unknown, kind: unknown, opt?: AktivOptionen): Promise<Ruhe | null>;
