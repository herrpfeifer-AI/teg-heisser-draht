export interface FreezeEntry {
    until: number;
    text: string;
}
export type FreezeMap = Record<string, FreezeEntry>;
export interface FreezeView {
    frozen: boolean;
    text: string;
    until: number;
}
export declare const FREEZE_DEFAULT_TEXT = "Kurze Pause \u2013 schau nach vorne!";
export interface FreezeIO {
    read: () => Promise<FreezeMap | null>;
    write: (m: FreezeMap) => Promise<void>;
    /** Klassen, die gesperrt werden können (ohne Lehrpersonen) */
    klassen: () => string[];
}
export declare function createFreeze(io: FreezeIO): {
    /** Für ein Kind: Ist meine Klasse gesperrt? (unbekannte Klasse und Lehrpersonen: nie) */
    status(klasse: unknown): Promise<FreezeView>;
    /** Für die Lehrperson: Zustand aller Klassen */
    all(): Promise<Record<string, FreezeView>>;
    /** Sperren oder freigeben (liest vorher frisch, damit nichts überschrieben wird) */
    set(klassen: unknown, on: boolean, text: unknown, minutes: unknown): Promise<Record<string, FreezeView> | null>;
};
