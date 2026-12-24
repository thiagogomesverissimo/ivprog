import { LanguageService } from "./LanguageService";
declare type LangInfo = {
    [id: string]: string;
};
declare type LangData = {
    [id: string]: LangInfo;
};
declare type LangObject = {
    [id: string]: LangData;
};
export declare class LocalizedStrings {
    private service;
    private i18nData;
    private listenToChange;
    private document;
    constructor(service: LanguageService, i18nData: LangObject, listenToChange?: boolean);
    getString(id: string, type: string): string;
    private getDefaultString;
    getOR(): String;
    getError(id: string, context?: []): string;
    getMessage(id: string, context?: []): string;
    getUI(id: string, context?: []): string;
    processString(text: string, context: []): string;
    updateTagText(func?: ((str: string | null) => string) | null): void;
    processTagTex(text: string | null): string;
}
export {};
