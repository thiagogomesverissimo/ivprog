export declare class LanguageServiceNoLS {
    private lang;
    private listeners;
    constructor(lang: string);
    setupListener(): void;
    notifyChange(): void;
    setLang(lang: string): void;
    getLang(): string;
    getDefaultLang(): string;
    registerLanguageChangeListener(listener: () => void): void;
}
