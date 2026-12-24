export declare class LanguageService {
    private lsKey;
    private defaultLang;
    private listeners;
    private document;
    constructor(lsKey: string, defaultLang?: string);
    setupListener(): void;
    getLang(): string;
    getDefaultLang(): string;
    registerLanguageChangeListener(listener: () => void): void;
}
