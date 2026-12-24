import { StringTypes } from "./StringTypes";
var LocalizedStrings = /** @class */ (function () {
    function LocalizedStrings(service, i18nData, listenToChange) {
        var _this = this;
        if (listenToChange === void 0) { listenToChange = false; }
        this.service = service;
        this.i18nData = i18nData;
        this.listenToChange = listenToChange;
        this.document = document;
        if (this.listenToChange) {
            service.registerLanguageChangeListener(function () {
                _this.updateTagText();
            });
        }
    }
    LocalizedStrings.prototype.getString = function (id, type) {
        var i18nObj = this.i18nData[this.service.getLang()];
        if (!i18nObj) {
            console.warn("Internal Error. The language set at ivprog.lang is not valid: " + this.service.getLang());
            return this.getDefaultString(id, type);
        }
        if (!i18nObj[type]) {
            return this.getDefaultString(id, type);
        }
        else if (!i18nObj[type][id]) {
            return this.getDefaultString(id, type);
        }
        else {
            return i18nObj[type][id];
        }
    };
    LocalizedStrings.prototype.getDefaultString = function (id, type) {
        var i18nObj = this.i18nData[this.service.getDefaultLang()];
        if (!i18nObj[type]) {
            return "{MISSING_I18N_TYPE_IDENTIFIER: " + type + "}";
        }
        else if (!i18nObj[type][id]) {
            return "{MISSING_I18N_IDENTIFIER: " + id + "}";
        }
        else {
            return i18nObj[type][id];
        }
    };
    LocalizedStrings.prototype.getOR = function () {
        return this.getUI("string_join_or");
    };
    LocalizedStrings.prototype.getError = function (id, context) {
        if (context === void 0) { context = []; }
        var text = this.getString(id, StringTypes.ERROR);
        return this.processString(text, context);
    };
    LocalizedStrings.prototype.getMessage = function (id, context) {
        if (context === void 0) { context = []; }
        var text = this.getString(id, StringTypes.MESSAGE);
        return this.processString(text, context);
    };
    LocalizedStrings.prototype.getUI = function (id, context) {
        if (context === void 0) { context = []; }
        var text = this.getString(id, StringTypes.UI);
        return this.processString(text, context);
    };
    LocalizedStrings.prototype.processString = function (text, context) {
        for (var i = 0; i < context.length; i++) {
            var v = context[i];
            text = text.replace("$" + i, v);
        }
        return text;
    };
    LocalizedStrings.prototype.updateTagText = function (func) {
        var _this = this;
        if (func === void 0) { func = null; }
        if (this.document !== null) {
            var list = this.document.querySelectorAll("data.i18n");
            list.forEach(function (node) {
                if (func === null) {
                    node.innerHTML = _this.processTagTex(node.getAttribute("value"));
                }
                else {
                    node.innerHTML = func(node.getAttribute("value"));
                }
            });
        }
    };
    LocalizedStrings.prototype.processTagTex = function (text) {
        if (text === null) {
            return "<Invalid i18n identifier>";
        }
        var opts = text.split(":");
        var type = opts[0].toLowerCase();
        var id = opts[1];
        if (StringTypes.ERROR === type) {
            return this.getError(id);
        }
        else if (StringTypes.MESSAGE === type) {
            return this.getMessage(id);
        }
        else if (StringTypes.UI === type) {
            return this.getUI(id);
        }
        else {
            console.warn(" A string has been passed to the i18n helper function that was not in the form type:id -> " +
                text);
            return this.getString(id, type);
        }
    };
    return LocalizedStrings;
}());
export { LocalizedStrings };
