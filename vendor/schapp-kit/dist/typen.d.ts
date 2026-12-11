/** Status eines Levels bei einem Kind */
export type LevelStatus = 'fertig' | 'angefangen' | 'offen' | 'gesperrt' | 'unterricht';
export interface LevelInfo {
    id: string;
    titel: string;
    emoji?: string;
}
export interface FreezeAntwort {
    frozen: boolean;
    text: string;
    /** Ende der Sperre in ms seit 1970, 0 = keine Sperre */
    until: number;
}
export interface KindUebersicht {
    /** Vorname klein ohne Akzente, ohne Klassenpräfix, z. B. «adam» */
    id: string;
    name: string;
    levels: Record<string, LevelStatus>;
    zuletzt?: number | string | null;
}
/** Antwort einer Lern-App auf GET …/api/teacher?lp=1 (Header x-eltern-token) */
export interface LpUebersicht {
    levels: LevelInfo[];
    freigabe: boolean;
    unlocked: string[];
    freeze: FreezeAntwort;
    kinder: KindUebersicht[];
}
/** POST an eine Lern-App: Klasse anhalten oder Stationen freigeben */
export type AppAktion = {
    schapp: 'freeze';
    on: boolean;
    minutes?: number;
    minuten?: number;
    text?: string;
    klasse?: string;
} | {
    schapp: 'unlock';
    levels: string[];
};
/** POST an api/sync der Schapp (Header x-eltern-token): was die Apps melden oder abfragen */
export type SyncAktion = {
    aktion: 'aktiv';
    app: string;
    klasse: string;
    name: string;
} | {
    aktion: 'ruhe';
    klasse: string;
} | {
    aktion: 'notenliste';
    klasse: string;
} | {
    aktion: 'pruefung';
    app: string;
    klasse: string;
    on: boolean;
    minuten?: number;
};
export interface RuheAntwort {
    ruhe: boolean;
    bis?: string;
}
export interface NotenlisteAntwort {
    version: string;
    klasse: string;
    /** false = Reihenfolge der Notentabelle noch nicht in der Schapp gespeichert */
    gespeichert: boolean;
    /** pos 1 = Zeile 9 der Tabelle; id '' = Leerzeile; keine Nachnamen */
    kinder: {
        pos: number;
        id: string;
        vorname: string;
    }[];
}
