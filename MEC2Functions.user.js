// ==UserScript==
// @name         mec2ƒ𝗌
// @namespace    http://github.com/MECH2-at-Github
// @description  Add functionality to MEC2 to improve navigation and workflow
// @author       MECH2
// @match        http://mec2.childcare.dhs.state.mn.us/*
// @match        https://mec2.childcare.dhs.state.mn.us/*
// @version      0.6.74
// ==/UserScript==
/* globals jQuery */

'use strict';
console.time('mec2functions load time');
let verboseMode = 1;
// verbose("PBF to not div:", document.querySelectorAll('.panel-box-format > :is(select, input, output, a, span, p):not([type=hidden]):not([style*="display: none"])')) // for custom zoom CSS // found on client search, provider search //
const thisPageNameHtm = window.location.pathname.indexOf("//") === 0 ? window.location.pathname.slice(12) : (window.location.pathname.slice(11) || "Login.htm"), thisPageName = thisPageNameHtm.slice(0, -4);
const rederrortextContent = Array.from([...document.querySelectorAll('strong.rederrortext:not(div.error_alertbox_new > strong.rederrortext, #memberHelpDeskPanel strong)'), ...document.querySelectorAll('.error_alertbox_new:has(> strong)')], ele => ele.innerText.trim()).filter(ele => ele);
if ( ["Logout.htm", "ExceptionError.htm"].includes(thisPageNameHtm) || rederrortextContent?.find(ele => ele.indexOf('You have been logged out.') > -1) ) { clearStorageItems(); return; }

// // 〓〓〓〓〓 quasi-functions  〓〓〓〓〓 \\
const sanitize = {
    evalText(text) { return String(text)?.replace(/\\/g,'').trim() },
    query(query, all = 0) {
        if (!query) { return undefined }
        if (query instanceof HTMLElement || query instanceof NodeList || query instanceof HTMLCollection ) { return query }
        if (typeof query !== "string") { console.log("sanitize.query: argument 1 invalid (" + query + ") - must be a valid query string, an HTMLElement or HTMLCollection, or a NodeList"); return undefined; }
        return getSanitizedQuery(query)
        function getSanitizedQuery(queryInput) {
            let queryFromTextInput = ( queryInput.indexOf(',') > -1 || all ) ? document.querySelectorAll( queryInput )
            : queryInput.indexOf('#') === 0 ? document.getElementById( queryInput.slice(1) )
            : document.querySelector( queryInput )
            return ( queryFromTextInput instanceof HTMLElement || queryFromTextInput instanceof NodeList ) ? queryFromTextInput : undefined
        };
    },
    string(stringText) { return String(stringText)?.replace(/[^a-z0-9áéíóúñü \.,'_-]/gim, '') },
    removeNonLettersToLowerCase(str) { return str.replace(/[^A-Za-z ]/g, "").replace(/\s+/g, " ").toLowerCase() },
    removeNonNumbers(str) { return str.replace(/\D/g, '') },
    number(num) { return Number(String(num).replace(/[^0-9-.]/gi, '')) || 0 },
    html(htmlText) { return new DOMParser().parseFromString(htmlText, "text/html").documentElement.innerText },
    timeStamp(time) { return String(time)?.replace(/[^apm0-9:,\/ ]/gi, '') }, // [^] = not in list //
    date(inputDate, dateTypeNeeded = "date", preserveToD = false) {
        dateTypeNeeded = dateTypeNeeded.toLowerCase()
        let inputDateTypeof = getTypeof(inputDate)
        if ( inputDateTypeof === "String" && (/^-?\d{1,13}$/).test(inputDate.trim()) ) {
            inputDate = Number(inputDate)
            inputDateTypeof = getTypeof(inputDate)
        };
        switch (dateTypeNeeded) {
            case "date":
                return inputDateTypeof === "Date" ? ( preserveToD ? inputDate : new Date(inputDate.setHours(0,0,0,0)) ) : ( preserveToD ? new Date(inputDate) : new Date(new Date(inputDate).setHours(0,0,0,0)) );

            case "number":
                switch(inputDateTypeof) {
                    case "String": return ( preserveToD ? Date.parse(inputDate) : new Date(inputDate).setHours(0,0,0,0) );
                    case "Date": return ( preserveToD ? inputDate.getTime() : inputDate.setHours(0,0,0,0) );
                    case "Number": return ((Math.log(inputDate) * Math.LOG10E + 1 | 0) === 13 ) ? ( preserveToD ? inputDate : new Date(inputDate).setHours(0,0,0,0) ) : undefined;
                };
                break;

            case "string":
                switch(inputDateTypeof) {
                    case "String": return inputDate;
                    case "Date": return ( preserveToD ? inputDate.toLocaleDateString() : new Date(inputDate.setHours(0,0,0,0)).toLocaleDateString() );
                    case "Number": return ((Math.log(inputDate) * Math.LOG10E + 1 | 0) === 13 ) ? ( preserveToD ? new Date(inputDate).toLocaleDateString() : new Date(new Date(inputDate).setHours(0,0,0,0)).toLocaleDateString() ) : undefined;
                };
                break;
            default:
                return undefined;
        }
    },
    json(jsonObj) { try { if (!jsonObj || jsonObj.indexOf('{') < 0) { return undefined }; return JSON.parse(jsonObj) } catch (err) { console.log(err, jsonObj); return undefined } },
};
const nameFuncs = {
    commaNameObject(commaNameO) {
        if (!commaNameO) { return };
        let [ last, first ] = this.toTitleCase( String(commaNameO).replace(/ \w\.?$/g, '') ).split(",").map(str => str.trim())
        return { first, last, full: first + " " + last }
    },
    commaToCommaSpace(str) { return !str ? "" : String(str).replace(/(\w\,)(\w)/g, "$0 $1") },
    // toTitleCase(str) { return !str ? "" : str.toLowerCase().replace(/^(\w)/, firstLetter => firstLetter.toUpperCase()) },
    toTitleCase(str) { return !str ? undefined : str.replace(/[^-\s,]+/g, s => s.charAt(0).toUpperCase() + s.substring(1).toLowerCase()) },
    LastFirstToFirstL(name) { if (!name) { return undefined }; let nameObj = this.commaNameObject(name); return nameObj.first + " " + nameObj.last[0] },
};
function dateMath(startDate, days) {
    startDate = new Date(startDate)
    new Date(Date.parse(startDate)-(new Date(startDate).getTimezoneOffset()*60000)).toISOString()
//     let [ utcM, utcD, utcY ] = startDate.split("/")
//     let utcDate = Date.UTC( utcY.padStart(4, "20"), utcM-1, utcD ) // 13 digit number
//     let inputDate = utcDate + (days * dateFuncs.dayInMs) // 13 digit number
//     return new Date(new Date(inputDate).toUTCString().slice(5, 16)).toLocaleDateString("GMT")
};

const dateFuncs = {
    // Date Math:
    // All dates need to first be converted to UTC.
    // Start with converting inputDate to a string that contains d, m, y. // viable strings: new Date().toString(), "m/d/yy" (and permutations thereof)
    // Date math functions must assume the input date is UTC. Implications: Strings need to be converted using Date.UTC(). Numbers (10 digits - 13 digits)
    //
    dayInMs: 86400000,
    // bwpInMs: 1209600000,
    dateAsUtcTimestamp(inputDate) { // returns Date.UTC(utcY, utcM, utcD) // (return data format: 1764892800000)
        switch(true) {
            case (/^-?\d+$/).test(inputDate): return this.checkIfTimeZoneUTC(inputDate) // input format: 1764892800000
            case inputDate instanceof Date: return this.checkIfTimeZoneUTC(inputDate)
            case ((/[a-z]{3} [a-z]{3} \d{2} \d{4}.*/i).test(inputDate) ): return this.checkIfTimeZoneUTC(inputDate) // input format: Date Sun Nov 02 2025 01:00:00 GMT-0500 (Central Daylight Time)
            case (/^\d{1,2}\/\d{1,2}\/\d{2,4}$/).test(inputDate): { let [ utcM, utcD, utcY ] = inputDate.split("/"); return Date.UTC( "20" + utcY.slice(-2), utcM-1, utcD ) } // input format: "m/d/yy"
            case (/^\d{4}-\d{2}-\d{2}T.+/).test(inputDate): { let [ utcY, utcM, utcD ] = inputDate.slice(0, 10).split("-"); return Date.UTC( utcY, utcM-1, utcD ) } // input format: "YYYY-MM-DDTHH:mm:ss.sssZ" (toISOString)
            case (/^\w{3}\b/).test(inputDate): return this.checkIfTimeZoneUTC(inputDate) // input format: DAY,? DD MON YYYY (toString, toDateString, toUTCString)
            default: return undefined
        };
    },
    checkIfTimeZoneUTC(inputDate) {
        let testDate = new Date(inputDate)
        return testDate.getUTCHours() === 0 ?
            Date.UTC(testDate.getFullYear(), testDate.getMonth(), testDate.getDate())
        : Date.parse(testDate)-(testDate.getTimezoneOffset()*60000)
    },
    addDays(dateVal, days) {
        dateVal = sanitize.date(dateVal, 'date')
        return dateVal.setDate(dateVal.getDate() + sanitize.number(days));
    },
    addMonths(dateVal, months, dayOfMonth) {
        dateVal = sanitize.date(dateVal, 'date')
        dayOfMonth = !dayOfMonth ? dateVal.getDate() : dayOfMonth
        return dateVal.setMonth(dateVal.getMonth() + sanitize.number(months), dayOfMonth);
    },
    dateDiffInDays(firstDate, secondDate) { // rewrite using this.formatDate()?
        if (!firstDate) { return };
        firstDate = sanitize.date(firstDate, "date")
        secondDate = secondDate === undefined ? new Date() : sanitize.date(secondDate, "date")
        const utc1 = Date.UTC(firstDate.getFullYear(), firstDate.getMonth(), firstDate.getDate());
        const utc2 = Date.UTC(secondDate.getFullYear(), secondDate.getMonth(), secondDate.getDate());
        return Math.abs( Math.floor((utc2 - utc1) / this.dayInMs) );
    },
    dateDiffInMonths(firstDate, secondDate) {
        firstDate = sanitize.date(firstDate, "date")
        secondDate = sanitize.date(secondDate, "date")
        let months = (firstDate.getFullYear() - secondDate.getFullYear()) * 12
        let datePassed = (secondDate.getDate() > firstDate.getDate()) ? 1 : 0
        months -= secondDate.getMonth()
        months += firstDate.getMonth()
        months -= datePassed
        return months <= 0 ? 0 : months;
    },
    formatDate(dateVal, dateFormat = "mmddyy", preserveToD = false) {
        dateVal = sanitize.date(dateVal, 'date', preserveToD)
        if ( [-86400000, -64800000 ].includes(dateVal) || Number.isNaN(dateVal) ) { return undefined }; // -64800000 === 12/31/1969, epoch date (-86400000 UTC epoch) //
        dateFormat = dateFormat.toLowerCase()
        switch (dateFormat) {
            case "inputelement": return dateVal.toLocaleDateString('en-CA');
            case "utc": return Date.UTC(dateVal.getFullYear(), dateVal.getMonth(), dateVal.getDate());
            case "mdyy": return dateVal.toLocaleDateString(undefined, { year: "2-digit", month: "numeric", day: "numeric" });
            case "mdyyyy": return dateVal.toLocaleDateString(undefined, { year: "numeric", month: "numeric", day: "numeric" });
            case "mmddyy": return dateVal.toLocaleDateString(undefined, { year: "2-digit", month: "2-digit", day: "2-digit" });
            case "mmddyyyy": return dateVal.toLocaleDateString(undefined, { year: "numeric", month: "2-digit", day: "2-digit" });
            case "mmddhm": return dateVal.toLocaleDateString('en-US', { hour: "numeric", minute: "2-digit", month: "2-digit", day: "2-digit" });
            default: return dateVal.toLocaleDateString(undefined, { year: "numeric", month: "2-digit", day: "2-digit" });
        }
    },
    roundDateToNearestDay(inputDate) {
        const roundedDate = new Date(inputDate);
        const hour = roundedDate.getHours();
        if (hour >= 12) { roundedDate.setDate(roundedDate.getDate() + 1) }
        roundedDate.setHours(0, 0, 0, 0);
        return roundedDate;
    },
    formDate(dateVal, format) {},
    getDayOfWeek(inputDate) {
        return new Date(inputDate).getDay()
    },
    getDateOfWeekdayWithWeek(year, month, week, day) {
        if (week < 0) { month++ }
        const dateToGet = new Date(year, month, (week * 7) + 1)
        if (day < dateToGet.getDay()) { day += 7 }
        dateToGet.setDate(dateToGet.getDate() - dateToGet.getDay() + day)
        return dateToGet;
    },
    parm3date(dateVal) { return dateVal.replace(/\D/g, '') },
    today: new Date(),
};
const numberFuncs = {
    toUSD(num) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format( sanitize.number(num) ) },
};
// \\ 〓〓〓〓〓 quasi-functions 〓〓〓〓〓  //

if ( thisPageNameHtm === "Welcome.htm" && document.getElementById('Alerts')?.style?.pointerEvents === "" ) { clearStorageItems(); location.assign("Alerts.htm"); return; }; //auto-redirect from Welcome to Alerts, if accessible //
const gbl = {
    eles: {
        pageWrap: document.getElementById('page-wrap'), save: document.getElementById('save'), quit: document.getElementById('quit'), edit: document.getElementById('edit'), cancel: document.getElementById('cancel'),
        submitButton: document.querySelector('#submit, #caseInputSubmit, #alertInputSubmit, #submitproviderId, #providerIdSubmit, #search'),
        caseIdElement: document.querySelector('#caseId:not([type=hidden])'), providerIdElement: document.querySelector('#providerInput > #providerId:not([type=hidden])'), wrapUp: document.getElementById('wrapUp'), footerLinks: document.getElementById('footer_links'),
        formContainer: document.querySelector('form')?.closest('.container'),
        primaryNav: createNewEle('div', { classList: "primary-navigation" }),
        buttonPanelOne: createNewEle('div', { id: "buttonPanelOne" }), buttonPanelTwo: createNewEle('div', { id: "buttonPanelTwo" }), buttonPanelThree: createNewEle('div', { id: "buttonPanelThree" }), buttonPanelOneNTF: createNewEle('div', { id: "buttonPanelOneNTF" }),
        secondaryActionArea: createNewEle('div', { id: "secondaryActionArea" }), tertiaryActionArea: createNewEle('div', { id: "tertiaryActionArea", classList: "db-container" }), duplicateButtons: createNewEle('div', { id: "duplicateButtons", classList: "db-container" }),
        newTabField: createNewEle('input', { id: "newTabField", autocomplete:"off", classList: "form-control", placeholder: "Case #", pattern: "^\\d{1,8}$", style: "width: 10ch;" }),
        selectPeriod: document.querySelector('#selectPeriod, #searchDateRange'), // searchDateRange = eBills page
        separator: () => createNewEle('span', { classList: "footer", textContent: "ı" }),
    },
    data: {
        pageTitle: document.title,
        searchParamsMap: new URLSearchParams(window.location.search),
        iFramed: window.location !== window.parent.location,
        noResultsForCase: rederrortextContent?.find(ele => ele.includes('No results for case')),
        textareaWrapQueryText: [],
    },
};
const pageTitle = gbl.data.pageTitle, searchParamsMap = gbl.data.searchParamsMap; // searchParamsMap.size = INT //
const noResultsForCase = gbl.data.noResultsForCase
const caseIdVal = gbl.eles.caseIdElement?.value, providerIdVal = gbl.eles.providerIdElement?.value
const iFramed = gbl.data.iFramed
//
const countyInfo = {
    info: { ...sanitize.json( localStorage.getItem('MECH2.countyInfo') ) } ?? {},
    updateInfo(countyInfoKey, countyInfoValue) { // keyName, newValue or "delete"
        countyInfoValue === "delete" ? delete this.info[countyInfoKey] : this.info[countyInfoKey] = countyInfoValue
        localStorage.setItem( 'MECH2.countyInfo', JSON.stringify(this.info) )
    },
    countyInfoPrompt(questionString, countyInfoKey) {
        let promptAnswer = sanitize.string( prompt(questionString, countyInfo.info?.[countyInfoKey]) )
        if (typeof promptAnswer === "string") { this.updateInfo(countyInfoKey, ( promptAnswer.length ? sanitize.string(promptAnswer) : "delete") ) }
        return promptAnswer
    },
    userSettings: { ...sanitize.json( localStorage.getItem('MECH2.userSettings') ) } ?? {},
    updateUserSettings(userSettingsKey, userSettingsValue) {
        this.userSettings[userSettingsKey] = userSettingsValue
        localStorage.setItem( 'MECH2.userSettings', JSON.stringify(this.userSettings) )
    },
}; // function_and_values
!function versionAndTooltips() {
    let versionAndTooltipsHome = document.getElementById('help')
    ? { ele: document.getElementById('help'), placement: "afterend", tooltip: true }
    : { ele: document.querySelector('form') ?? document.querySelector('div.panel-invisibleBorder > div.content_8pad-20top'), placement: "afterbegin", tooltip: false }
    let mec2functionsToolTip = versionAndTooltipsHome.tooltip ? createTooltip("Click to show a list of enhancements by mec2functions on this page.", "left") : createNewEle('span', { style: "display: none;" })
    let versionEle = createNewEle('a', { id: "versionNumber", href: "#", title: "Click to copy version numbers", style: "margin-left: 10px;", textContent: GM_info.script.name + ' v' + GM_info.script.version + (countyInfo.info?.navOnly ? " Nav Only" : "") })
    versionAndTooltipsHome.ele?.insertAdjacentElement(versionAndTooltipsHome.placement, versionEle).insertAdjacentElement('afterend', mec2functionsToolTip)
    versionEle?.addEventListener('click', ({ target: clickEventTarget } = {}) => { let versionText = clickEventTarget.innerText + window.getComputedStyle(clickEventTarget, ':after').content.replace(/"/g, ''); copy( versionText, versionText ) })
    mec2functionsToolTip?.addEventListener( 'click', mec2enhancements)
}();
const editMode = (!gbl.eles.pageWrap && !noResultsForCase), appMode = gbl.eles.quit, appModeEdit = (appMode && gbl.eles.edit && gbl.eles.edit?.disabled), appModeNotEdit = (appMode && gbl.eles.save && gbl.eles.save?.disabled);
let focusEle = "blank";
const doNotDupe = {
    buttons: [],
    doNotUnderline: [],
    pages: ["ProviderSearch.htm", "ClientSearch.htm", "MaximumRates.htm", "ReportAProblem.htm", "WorkerSearch.htm", "Alerts.htm", "CaseLockStatus.htm", "CaseApplicationInitiation.htm", "CaseReapplicationAddCcap.htm", "CaseOverview.htm", "CasePaymentHistory.htm", "FinancialPaymentStatusHistory.htm", "FinancialClaimTransfer.htm", "FinancialPaymentDetail.htm", ],
};
const caseOrproviderIdVal = caseIdVal ?? providerIdVal, caseName = nameFuncs.commaNameObject(gbl.data.pageTitle).full
const reviewingEligibility = (thisPageNameHtm.indexOf("CaseEligibilityResult") > -1 && thisPageNameHtm.indexOf("CaseEligibilityResultSelection.htm") < 0);
const selectPeriodValue = gbl.eles.selectPeriod?.value, selectPeriodDates = selectPeriodValue?.length ? { range: selectPeriodValue, parm3: dateFuncs.parm3date(selectPeriodValue), start: selectPeriodValue.slice(0, 10), end: selectPeriodValue.slice(13) } : {};
let clickCount = null;
//
!function primaryNavigationButtonDivs() {
    let greenline = document.querySelector("div.container:has(.line_mn_green)") ?? undefined
    if (!thisPageNameHtm || thisPageNameHtm.indexOf('Log') === 0) { return };
    !function insertElements() {
        let navContainer = greenline?.insertAdjacentElement( 'afterend', createNewEle('nav', { classList: "navigation container" }))
        navContainer.appendChild(gbl.eles.primaryNav)
        gbl.eles.primaryNav.appendChild( createNewEle('div', { classList: "primary-navigation-row" })).append(gbl.eles.buttonPanelOne, gbl.eles.buttonPanelOneNTF)
        gbl.eles.buttonPanelOneNTF
            .appendChild( createNewEle('div', { id: "newTabInputDiv" }))
            .appendChild(gbl.eles.newTabField)
            .parentElement.insertAdjacentElement( 'afterend', createNewEle('button', { type: "button", id: "FieldNotesNT", classList: "cButton nav", textContent: "Notes" }, { pageName: "CaseNotes" } ))
            .insertAdjacentElement( 'afterend', createNewEle('button', { type: "button", id: "FieldOverviewNT", classList: "cButton nav", textContent: "Overview" }, { pageName: "CaseOverview" } ))
        gbl.eles.primaryNav.appendChild( createNewEle('div', { classList: "primary-navigation-row" })).append(gbl.eles.buttonPanelTwo)
        gbl.eles.primaryNav.appendChild( createNewEle('div', { classList: "primary-navigation-row" })).append(gbl.eles.buttonPanelThree)
        navContainer.appendChild(gbl.eles.secondaryActionArea).append(gbl.eles.duplicateButtons, gbl.eles.tertiaryActionArea);
    }();

    if (!gbl.eles.pageWrap) { return };
    greenline?.insertAdjacentElement('afterend', gbl.eles.pageWrap);
    gbl.eles.pageWrap?.classList.add('container')
    let pageWrapStyle = addCSSStyleSheet("#page-wrap.container { padding: 0 15px; background: none; max-width: 1170px; height: unset; float: none; & > ul.dropdown { display: flex; & > li: flex: 1;} }")
}();
//
const workerRole = countyInfo.info?.workerRole ?? "mec2functionsFinancialWorker";
!function userSettingDivsEvents() {
    if (iFramed || editMode) { return }; // User_Settings_Divs // code to check for affirmative setting is 'if (countyInfo.userSettings?.settingId)'
    document.getElementById('Claim Establishment')?.parentElement?.classList.add('sub_menu')
    const uncheckedBox = "☐", checkedBox = "☒", reloadPage = () => snackBar('Page must be reloaded to apply setting.', 'notitle')
    let baseCssOnlyList = countyInfo.info?.baseCssOnlyList ?? [];
    if (baseCssOnlyList.includes(thisPageNameHtm)) { document.body.classList.add('baseStyle') }
    let mec2stylusBaseCssCheckbox = () => baseCssOnlyList.includes(thisPageNameHtm) ? checkedBox : uncheckedBox, navOnlyCheckbox = () => countyInfo.info?.navOnly ? checkedBox : uncheckedBox
    let mec2functionsMenu = createNewEle('li', { id: 'mec2functionsMenu' }), mec2functionsSubMenu = createNewEle( 'ul', { classList: 'sub_menu', id: 'mec2functionsSubMenu', })
    document.querySelector('ul.dropdown').append(mec2functionsMenu)
    mec2functionsMenu.appendChild( createNewEle( 'a', { style: 'pointer-events: none;', href: "#", textContent: 'mec2functions', }) )
    .insertAdjacentElement( 'afterend', mec2functionsSubMenu )
    let mec2functionsSettingsDropDown = [
        { htmlProps: { id: "navOnlyToggle", textContent: "Navigation Only ", title: "Disables most functions in mec2functions except for Navigation." }, checkbox: navOnlyCheckbox() },
        { htmlProps: { id: "mec2stylusBaseCssToggle", textContent: "Only Basic Styling ", title: "Disable page-specific style/layout changes." }, checkbox: mec2stylusBaseCssCheckbox() },
        { htmlProps: { id: "mec2functionsFinancialWorker", textContent: "Financial Worker" }}, { htmlProps: { id: "mec2functionsPaymentWorker", textContent: "Payment Worker" }}, { htmlProps: { id: "mec2functionsProviderWorker", textContent: "Provider Worker" }},
        { htmlProps: { id: "mec2functionsOpenSettings", textContent: "Settings" }}, ]
    .forEach(htmlObj => { mec2functionsSubMenu.appendChild( createNewEle('li') ).append( createNewEle('a', htmlObj.htmlProps), (("checkbox" in htmlObj) ? createNewEle( 'a', { href: '#', id: htmlObj.htmlProps.id, classList: "menuBox", textContent: htmlObj.checkbox }) : '') ) })
    mec2functionsSubMenu.addEventListener('click', settingsSubMenuClick)
    function settingsSubMenuClick({ target: clickEventTarget } = {}) {
        if (clickEventTarget.nodeName !== "A") { return };
        toggleVisible(mec2functionsSubMenu, false); setTimeout(() => removeVisible(), 1500);
        switch(clickEventTarget.id) {
            case "mec2functionsOpenSettings": setupSettingsMenu(); break;
            case "mec2stylusBaseCssToggle": mec2stylusBaseCss(); break;
            case "navOnlyToggle": mec2functionsNavOnly(); reloadPage(); break;
            default: if (clickEventTarget.id.indexOf("Worker") > -1) { countyInfo.updateInfo('workerRole', clickEventTarget.id); reloadPage(); };
        };
    };
    function toggleItemInArray(arr, item) { return arr.includes(item) ? arr.filter(val => val !== item) : [...arr, item] }
    function removeVisible() { mec2functionsSubMenu.style.removeProperty('visibility') }
    function mec2functionsNavOnly() {
        countyInfo.updateInfo('navOnly', !countyInfo.info?.navOnly);
        document.querySelector('#navOnlyToggle.menuBox').textContent = navOnlyCheckbox();
    };
    function mec2stylusBaseCss() {
        baseCssOnlyList = toggleItemInArray(baseCssOnlyList, thisPageNameHtm)
        countyInfo.updateInfo('baseCssOnlyList', baseCssOnlyList);
        document.querySelector('#mec2stylusBaseCssToggle.menuBox').textContent = mec2stylusBaseCssCheckbox();
        baseCssOnlyList.includes(thisPageNameHtm) ? document.body.classList.add('baseStyle') : document.body.classList.remove('baseStyle')
    };
    // If more text input based settings are needed in the future, consider splitting settingsInner into two divs, one for userSettings, one for info. (instead of using input[type] to determine where info is saved) //
    function setupSettingsMenu() {
        let mec2functionsSettingsDialog = document.getElementById('mec2functionsSettings') ?? createNewEle('dialog', { id: 'mec2functionsSettings', classList: 'settingsOuter' })
        if (document.getElementById('mec2functionsSettingsButtonDiv')) { mec2functionsSettingsDialog.showModal(); return; };
        let isNavOnlyScript = countyInfo.info?.navOnly ? createNewEle('div', { textContent: "Notice: Most settings, while available to change here, don't apply in Navigation Only mode." }) : ''
        let mec2functionsSettingsButtonDiv = createNewEle('div', { id: 'mec2functionsSettingsButtonDiv', classList: 'settingsButtons' }), settingsInner = createNewEle('div', { id: 'settingsInner', classList: 'settingsInner' })
        document.body.appendChild( createNewEle('div', { classList: 'container' }) ).appendChild( mec2functionsSettingsDialog ).appendChild( settingsInner ).insertAdjacentElement( 'afterend', mec2functionsSettingsButtonDiv )
            .appendChild( createNewEle('button', { type: 'button', classList: 'cButton', id: 'mec2functionsSave', textContent: 'Save' }) ).insertAdjacentElement( 'afterend', createNewEle('button', { type: 'button', classList: 'cButton', id: 'mec2functionsClose', textContent: 'Close' }) )
        isNavOnlyScript && settingsInner.appendChild( isNavOnlyScript )
        const settingsDivsData = [
            { title: "Automatic field focus on page load", textContent: "Automatic field focus on page load", id: "eleFocus" },
            { title: "Creates duplicated form \"Action\" buttons at top of page. e.g., Save, Edit.", textContent: "Duplicated Form Action Buttons", id: "duplicateFormButtons" },
            { title: "Sets Period Order drop-downs so that newest dates are on top.", textContent: "Descending Period Order", id: "selectPeriodReversal" },
            { title: "Displays last 10 unique cases in the Navigation Area \"Case #\" field.", textContent: "Case History", id: "caseHistory" },
            { title: "Fills Actual Date and Start Date fields, if date known.", textContent: "Actual Date Auto-Fill", id: "actualDateStorage" },
            { title: "Auto-selects Yes on the Funding Availability page.", textContent: "Funds Available: Yes (auto-select)", id: "fundsAvailable" },
            { title: "Auto-hide the date picker calendar popup on keypress, unless a date field is clicked. Resets to saved setting when a page is loaded.", textContent: "Auto-hide Datepicker Calendar on Keypress", id: "autoHideDatePicker" },
            { title: "User accessibility features will be active (e.g., table headers access using tab)", textContent: "User Accessibility functionality", id: "userAccessibility" },
            { title: "Disable built-in templates for Case Notes", textContent: "Disable State Templates for Notes", id: "disableTemplates" },
            { title: "Add a custom title to your signature name. Turn off and back on to change the title.", textContent: "Custom Signature Title", id: "promptUserNameTitle" },
            { title: "Pretty stars appear when the cursor is moved. MECH2 is not responsible for lost work time due to Starfall.", textContent: "Starfall ✨ ✨ ✨ 🖱", id: "starFall" },
        ].forEach(({ id, title, textContent } = {}) => {
            let settingsDiv = settingsInner.appendChild( createNewEle('div', { classList: 'settings-div' }) )
            settingsDiv.appendChild( createNewEle('label', { classList: 'switch' }) ).appendChild( createNewEle('input', { type: 'checkbox', id }) ).insertAdjacentElement( 'afterend', createNewEle('span', { classList: 'slider round' }) )
            settingsDiv.appendChild( createNewEle('label', { classList: 'settings-label', for: id, title, textContent }) )
        });
        let addressDivs = createNewEle('div', { id: "addressDivs", style: "display: flex; flex-direction: column; gap: 1em; margin-top: 1em;" })
        settingsInner.appendChild( addressDivs )
        const settingsAddressDivsData = [
            { title: "Billing", textContent: "", id: "billing", },
        ].forEach(({ title, textContent, id } = {}) => {
            let addressName = createNewEle('div'); addressName.appendChild( createNewEle('label', { textContent: "Agency / Building Name & Department:", classList: "control-label" }) ).insertAdjacentElement( 'afterend', createNewEle('input', { type: 'text', id: id + "Name", classList: "form-control" }) )
            let addressStreet = createNewEle('div'); addressStreet.appendChild( createNewEle('label', { textContent: "Agency Street Address:", classList: "control-label" }) ).insertAdjacentElement( 'afterend', createNewEle('input', { type: 'text', id: id + "Street", classList: "form-control" }) )
            let addressCSZ = createNewEle('div'); addressCSZ.appendChild( createNewEle('label', { textContent: "Agency City, State Zip:", classList: "control-label" }) ).insertAdjacentElement( 'afterend', createNewEle('input', { type: 'text', id: id + "CSZ", classList: "form-control" }) )
            addressDivs
            .appendChild( createNewEle('details', { name: "addressSetting" }) )
            .appendChild( createNewEle('summary', { textContent: title + " Address", classList: "settings-label", style: "margin: 0 0 1em 3.2em; cursor: pointer;", id: id + "Address" }) )
            .insertAdjacentElement( 'afterend', createNewEle('div', { style: "display: flex; flex-direction: column; gap: .3em" }) )
            .append(addressName, addressStreet, addressCSZ)
        });

        mec2functionsSettingsButtonDiv.addEventListener('click', settingsSaveClose)
        settingsInner.addEventListener('click', settingsInnerEvent)
        !function firstSettingsMenuOpen() {
            Array.from(document.querySelectorAll('#settingsInner input[type=checkbox]'), ele => { ele.checked = countyInfo?.userSettings?.[ele.id] ?? false })
            Array.from(document.querySelectorAll('#settingsInner input[type=text]'), ele => { ele.value = countyInfo?.userSettings?.[ele.id] ?? '' })
            mec2functionsSettingsDialog.showModal()
        }();

        function settingsInnerEvent({ target: clickEventTarget } = {}) {
            if (clickEventTarget.id.slice(0,6) !== "prompt" || clickEventTarget.nodeName !== "INPUT" || !clickEventTarget.checked) { return };
            let promptKey = "input" + clickEventTarget.id.slice(6), promptInfo = getPromptQuestion(promptKey)
            if ( !countyInfo.countyInfoPrompt( getPromptQuestion(promptKey), promptKey ) ) { clickEventTarget.checked === false };
        };
        function settingsSaveClose({ target: clickEventTarget } = {}) {
            if (clickEventTarget.nodeName !== "BUTTON") { return };
            mec2functionsSettingsDialog.close()
            if (clickEventTarget.id === "mec2functionsClose") { return };
            Array.from(document.querySelectorAll('#settingsInner input'), ele => {
                switch(ele.type) {
                    case "checkbox": countyInfo.updateUserSettings(ele.id, ele.checked); break;
                    case "text": ele.value && countyInfo.updateInfo(ele.id, sanitize.string(ele.value)); break;
                };
            });
            reloadPage()
            mec2functionsSettingsButtonDiv.removeEventListener('click', settingsSaveClose)
            settingsInner.removeEventListener('click', settingsInnerEvent)
        };
        function getPromptQuestion(promptKey) {
            switch(promptKey) {
                case "inputUserNameTitle": { return "Input username signature title, including any punctuation. Base username sinature is Firstname L. \n\nExample: ', Hennpin County' would become 'Firstname L, Hennepin County'" }
            };
        };
    }
    if (!Object.entries(countyInfo?.userSettings)?.length) { yellowTextBox({ textContent: "No user-defined mec2functions settings found. Default values used.", classList: "blackText" }, { textContent: "Review settings using the mec2functions drop-down menu in the upper right.", classList: "blackText" }) }
}();
//
const h4objects = h4list();
!function h4clickyCollapse() {
    if (iFramed) { return }
    for (let h4prop in h4objects) { h4objects[h4prop]?.h4?.addEventListener('click', () => h4objects[h4prop].siblings.forEach( ele => ele.classList.toggle('hidden') )) }
}();
//
const getParamsFromListOrAlertTable = { // Navigation parameters from Alerts or Lists //
    parameterTwo(tableData) {
        let [ tableId, childNum ] = tableData.get(thisPageNameHtm) ?? ['table > tbody', 0]
        let mappedRowChildren = document.querySelector(tableId + '> tr.selected')?.children
        if (!mappedRowChildren) { return }
        return mappedRowChildren[childNum]?.innerText
    },
    case() {
        const tableMap = new Map([
            ["Alerts.htm", ["table#caseOrProviderAlertsTable > tbody", 2] ],
            ["ClientSearch.htm", ['table#clientSearchProgramResults > tbody', 0] ],
            ["ServicingAgencyIncomingTransfers.htm", ['table#incomingTransfersTable > tbody', 5] ],
            ["ServicingAgencyOutgoingTransfers.htm", ['table#outgoingTransfersTable > tbody', 5] ],
            ["BillsList.htm", ['table#billsTable > tbody', 0] ],
        ])
        let param2 = this.parameterTwo(tableMap)
        if (!param2 || Number.isNaN(param2)) { return { parm2: '?parm2=', parm3: '' } }
        let param3 = "Alerts.htm".includes(thisPageNameHtm) ? '&parm3=' + dateFuncs.parm3date( document.getElementById('periodBeginDate')?.value + document.getElementById('periodEndDate')?.value )
        : "BillsList.htm".includes(thisPageNameHtm) ? '&parm3=' + dateFuncs.parm3date(document.querySelector('table#billsTable > tbody > tr.selected > td:nth-child(5)').innerText)
        : ''
        return { parm2: '?parm2=' + param2, parm3: param3 }
    },
    provider() {
        const tableMap = new Map([
            ["Alerts.htm", ["table#caseOrProviderAlertsTable > tbody", 2] ],
            ["ProviderRegistrationList.htm", ['table#providerRegistrationTable > tbody', 1] ],
            ["ProviderSearch.htm", ['table#providerSearchTable > tbody', 0] ],
            ["BillsList.htm", ['table#billsTable > tbody', 2] ],
        ])
        let param2 = this.parameterTwo(tableMap)
        if (!param2 || Number.isNaN(param2)) { return { parm2: '?providerId=', parm3: '' } }
        return { parm2: '?providerId=' + param2, parm3: '' }
    },
}; // function_and_values
//
!function keepSelectedTableRowOnClick() { //Fix for table entries losing selected class when clicked on.
    if (iFramed) { return };
    if (['FinancialAbsentDayHolidayTracking.htm'].includes(thisPageNameHtm)) { return };
    Array.from(document.querySelectorAll('tbody'), tbody => {
        tbody.addEventListener('click', clickEvent => {
            let closestTr = walkToTableRow(clickEvent.target)
            if (!closestTr || closestTr.classList.contains('selected') ) { return };
            Array.from(tbody.children).find(ele => ele.classList.contains('selected'))?.classList.remove('selected')
            closestTr.classList.add('selected')
        })
    })
}();
!function rightClickToCopyTableCellContents() { Array.from( document.querySelectorAll('table tbody'), ele => ele?.addEventListener('contextmenu', contextmenuCopy) ) }();
//
const mec2functionFeatures = [
        { title: 'Primary Navigation', desc: 'Buttons added to replace the drop-down menus for navigating MEC2. Right clicking on a page button loads that page in a new tab.', selector: '.primary-navigation' },
        { title: 'User Settings', desc: 'Settings menu for mec2functions.', selector: '#mec2functionsMenu' },
        { title: 'Open Case in New Tab', desc: 'An input field for a case number, with buttons that open the case in Notes or Overview. Pressing Enter or O opens Overview, and N opens Notes.', selector: '#buttonPanelOneNTF' },
        { title: 'Case History', desc: 'A list of the last 10 cases opened. Includes the case name, number, and date with time.', selector: '#newTabField' },
        { title: 'Addtional Footer Links', desc: 'Links added to the footer of sites commonly used by CCAP workers. Some links are only added to specific pages, such as on the CaseTransfer page.', selector: '#footer_links' },
        { title: 'Hotkeys', desc: 'Hotkeys to operate buttons. Hotkey combinations are "Alt" plus:<br><u>N</u>ew, <u>S</u>ave, <u>E</u>dit, <u>D</u>elete, <u>O</u>k, <u>C</u>ancel, <u>R</u>esend, <u>R</u>eturn, <u>W</u>rap-Up, <u>←</u> (previous), <u>→</u> (next).<br>Hotkey is typically the first letter of the button.' },
        { title: 'Auto-Focus', desc: 'When loading a page, or with certain page changes, an item on the page is automatically "focused" so that it can be interacted with immediately. The selected item is designed to be the item most likely needing interaction.' },
        { title: 'Theme colors', desc: 'Using the Stylus extension and MEC2Stylus, MEC2 theme colors are changed to beige and light grays or black and dark grays. This follows the "color" setting in "System Colors" in Windows.' },
        // {title: "TITLE", desc: "DESCRIPTION", selector: "OPTIONAL"},
        { separator: true },
];
//
const allPagesMap = new Map([
    [ "Alerts.htm", { label: "Alerts", parentId: "Alerts", row: "1" }, ],
    [ "CaseNotes.htm", { label: "Notes", parentId: "Case Notes", row: "1" }, ],
    [ "CaseOverview.htm", { label: "Overview", parentId: "Case Overview", row: "1" }, ],
    [ "CasePageSummary.htm", { label: "Summary", parentId: "Page Summary", row: "1" }, ],
    [ "ClientSearch.htm", { label: "Client ", searchIcon: "yes", parentId: "Client Search", row: "1" }, ],
    [ "ProviderSearch.htm", { label: "Provider ", searchIcon: "yes", parentId: "Provider Search", row: "1" }, ],
    [ "ActiveCaseList.htm", { label: "Active", parentId: "Active Caseload List", row: "1" }, ],
    [ "PendingCaseList.htm", { label: "Pending", parentId: "Pending Case List", row: "1" }, ],
    [ "InactiveCaseList.htm", { label: "Inactive", parentId: "Inactive Case List", row: "1" }, ],
    [ "CaseApplicationInitiation.htm", { label: "New App", parentId: "Application Initiation", row: "1" }, ],

    [ "CaseMember.htm", { label: "Member I", parentId: "Member", rowTwoParent: "Member.btn", row: "3", }, ],
    [ "CaseMemberII.htm", { label: "Member II", parentId: "Member II", rowTwoParent: "Member.btn", row: "3", }, ],
    [ "CaseParent.htm", { label: "Parent", parentId: "Parent", rowTwoParent: "Member.btn", row: "3", }, ],
    [ "CaseCSE.htm", { label: "CSE", parentId: "Child Support Enforcement", rowTwoParent: "Member.btn", row: "3", }, ],
    [ "CaseSchool.htm", { label: "School", parentId: "School", rowTwoParent: "Member.btn", row: "3", }, ],
    [ "CaseChildProvider.htm", { label: "Provider", parentId: "Child Provider", rowTwoParent: "Member.btn", row: "3", }, ],
    [ "CaseSpecialNeeds.htm", { label: "Special Needs", parentId: "Special Needs", rowTwoParent: "Member.btn", row: "3", }, ],
    [ "CaseDisability.htm", { label: "Disability", parentId: "Disability", rowTwoParent: "Member.btn", row: "3", }, ],
    [ "CaseFraud.htm", { label: "Fraud", parentId: "Case Fraud", rowTwoParent: "Member.btn", row: "3", }, ],
    [ "CaseImmigration.htm", { label: "Immigration", parentId: "Immigration", rowTwoParent: "Member.btn", row: "3", }, ],
    [ "CaseAlias.htm", { label: "Alias", parentId: "Case Alias", rowTwoParent: "Member.btn", row: "3", }, ],
    [ "CaseRemoveMember.htm", { label: "Remove", parentId: "Remove a Member", rowTwoParent: "Member.btn", row: "3", }, ],
    [ "CaseMemberHistory.htm", { label: "History", parentId: "Member History", rowTwoParent: "Member.btn", row: "3", }, ],

    [ "CaseEarnedIncome.htm", { label: "Earned", parentId: "Earned Income", rowTwoParent: "Activity_and_Income.btn", row: "3", }, ],
    [ "CaseUnearnedIncome.htm", { label: "Unearned", parentId: "Unearned Income", rowTwoParent: "Activity_and_Income.btn", row: "3", }, ],
    [ "CaseLumpSum.htm", { label: "Lump Sum", parentId: "Lump Sum", rowTwoParent: "Activity_and_Income.btn", row: "3", }, ],
    [ "CaseExpense.htm", { label: "Expenses", parentId: "Expenses", rowTwoParent: "Activity_and_Income.btn", row: "3", }, ],
    [ "CaseEducationActivity.htm", { label: "Education", parentId: "Education Activity", rowTwoParent: "Activity_and_Income.btn", row: "3", }, ],
    [ "CaseEmploymentActivity.htm", { label: "Employment", parentId: "Employment Activity", rowTwoParent: "Activity_and_Income.btn", row: "3", }, ],
    [ "CaseSupportActivity.htm", { label: "Support", parentId: "Support Activity", rowTwoParent: "Activity_and_Income.btn", row: "3", }, ],
    [ "CaseJobSearchTracking.htm", { label: "Job Search Tracking", parentId: "Job Search Tracking", rowTwoParent: "Activity_and_Income.btn", row: "3", }, ],

    [ "CaseEditSummary.htm", { label: "Edit Summary", parentId: "Edit Summary", rowTwoParent: "Case.btn", row: "3", }, ],
    [ "CaseAddress.htm", { label: "Address", parentId: "Case Address", rowTwoParent: "Case.btn", row: "3", }, ],
    [ "CaseAction.htm", { label: "Case Action", parentId: "Case Action", rowTwoParent: "Case.btn", row: "3", }, ],
    [ "FundingAvailability.htm", { label: "Funding Availability", parentId: "Funding Availability", rowTwoParent: "Case.btn", row: "3", }, ],
    [ "CaseRedetermination.htm", { label: "Redetermination", parentId: "Case Redetermination", rowTwoParent: "Case.btn", row: "3", }, ],
    [ "ApplicationInformation.htm", { label: "Application Info", parentId: "Case Application Info", rowTwoParent: "Case.btn", row: "3", }, ],
    [ "CaseReinstate.htm", { label: "Reinstate", parentId: "Reinstate", rowTwoParent: "Case.btn", row: "3", }, ],

    [ "CaseEligibilityResultSelection.htm", { label: "Selection", parentId: "Eligibility Results Selection", rowTwoParent: "Eligibility.btn", row: "3", }, ],
    [ "CaseEligibilityResultOverview.htm", { label: "Overview", parentId: "Results Overview", rowTwoParent: "Eligibility.btn", row: "3", }, ],
    [ "CaseEligibilityResultFamily.htm", { label: "Family", parentId: "Family Results", rowTwoParent: "Eligibility.btn", row: "3", }, ],
    [ "CaseEligibilityResultPerson.htm", { label: "Person", parentId: "Person Results", rowTwoParent: "Eligibility.btn", row: "3", }, ],
    [ "CaseEligibilityResultActivity.htm", { label: "Activity", parentId: "Activity Results", rowTwoParent: "Eligibility.btn", row: "3", }, ],
    [ "CaseEligibilityResultFinancial.htm", { label: "Financial", parentId: "Financial Results", rowTwoParent: "Eligibility.btn", row: "3", }, ],
    [ "CaseEligibilityResultApproval.htm", { label: "Approval", parentId: "Approval Results", rowTwoParent: "Eligibility.btn", row: "3", }, ],
    [ "CaseCreateEligibilityResults.htm", { label: "Create Eligibility Results", parentId: "Create Eligibility Results", rowTwoParent: "Eligibility.btn", row: "3", }, ],

    [ "CaseServiceAuthorizationOverview.htm", { label: "Overview", parentId: "Service Authorization Overview", rowTwoParent: "SA.btn", row: "3", }, ],
    [ "CaseCopayDistribution.htm", { label: "Copay", parentId: "Copay Distribution", rowTwoParent: "SA.btn", row: "3", }, ],
    [ "CaseServiceAuthorizationApproval.htm", { label: "Approval", parentId: "Service Authorization Approval", rowTwoParent: "SA.btn", row: "3", }, ],
    [ "CaseCreateServiceAuthorizationResults.htm", { label: "Create SA", parentId: "Create Service Authorization Results", rowTwoParent: "SA.btn", row: "3", }, ],

    [ "CaseCSIA.htm", { label: "CSIA", parentId: "CSIA", rowTwoParent: "CSI.btn", row: "3", }, ],
    [ "CaseCSIB.htm", { label: "CSIB", parentId: "CSIB", rowTwoParent: "CSI.btn", row: "3", }, ],
    [ "CaseCSIC.htm", { label: "CSIC", parentId: "CSIC", rowTwoParent: "CSI.btn", row: "3", }, ],
    [ "CaseCSID.htm", { label: "CSID", parentId: "CSID", rowTwoParent: "CSI.btn", row: "3", }, ],

    [ "CaseNotices.htm", { label: "Notices", parentId: "Case Notices", rowTwoParent: "Notices.btn", row: "3", }, ],
    [ "CaseSpecialLetter.htm", { label: "Special Letter", parentId: "Case Special Letter", rowTwoParent: "Notices.btn", row: "3", }, ],
    [ "CaseMemo.htm", { label: "Memo", parentId: "Case Memo", rowTwoParent: "Notices.btn", row: "3", }, ],

    [ "FinancialBilling.htm", { label: "Billing", parentId: "Billing", rowTwoParent: "Billing.btn", row: "3", }, ],
    [ "FinancialBillingApproval.htm", { label: "Billing Approval", parentId: "Billing Approval", rowTwoParent: "Billing.btn", row: "3", }, ],
    [ "BillsList.htm", { label: "Bills List", parentId: "Bills List", rowTwoParent: "Billing.btn", row: "3", }, ],
    [ "ElectronicBills.htm", { label: "eBills", parentId: "Electronic Bills", rowTwoParent: "Billing.btn", row: "3", }, ],
    [ "CasePaymentHistory.htm", { label: "Payment History", parentId: "Case Payment History", rowTwoParent: "Billing.btn", row: "3", }, ],
    [ "FinancialAbsentDayHolidayTracking.htm", { label: "Absent Days", parentId: "Tracking Absent Day Holiday", rowTwoParent: "Billing.btn", row: "3", }, ],
    [ "FinancialBillingRegistrationFeeTracking.htm", { label: "Registration Fee Tracking", parentId: "Tracking Registration Fee", rowTwoParent: "Billing.btn", row: "3", }, ],
    [ "FinancialManualPayment.htm", { label: "Manual Payments", parentId: "Manual Payments", rowTwoParent: "Billing.btn", row: "3", }, ],

    [ "ProviderOverview.htm", { label: "Overview", parentId: "Provider Overview", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderNotes.htm", { label: "Notes", parentId: "Provider Notes", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderInformation.htm", { label: "Info", parentId: "Provider Information", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderAddress.htm", { label: "Address", parentId: "Provider Address", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderParentAware.htm", { label: "Parent Aware", parentId: "Parent Aware", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderAccreditation.htm", { label: "Accred.", parentId: "Accreditation", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderTraining.htm", { label: "Training", parentId: "Training", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderRates.htm", { label: "Rates", parentId: "Rates", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderLicense.htm", { label: "License", parentId: "License", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderAlias.htm", { label: "Alias", parentId: "Provider Alias", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderBackgroundStudy.htm", { label: "Background", parentId: "Background Study", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderFeesAndAccounts.htm", { label: "Acct.", parentId: "Fees Accounts", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderRegistrationAndRenewal.htm", { label: "Registration", parentId: "Registration Renewal", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderTaxInfo.htm", { label: "Tax", parentId: "Tax Info", rowTwoParent: "Provider_Info.btn", row: "3", }, ],
    [ "ProviderPaymentHistory.htm", { label: "Payments", parentId: "Provider Payment History", rowTwoParent: "Provider_Info.btn", row: "3", }, ],

    [ "ProviderNotices.htm", { label: "Notices", parentId: "Provider Notices", rowTwoParent: "Provider_Notices.btn", row: "3", }, ],
    [ "ProviderSpecialLetter.htm", { label: "Special Letter", parentId: "Provider Special Letter", rowTwoParent: "Provider_Notices.btn", row: "3", }, ],
    [ "ProviderMemo.htm", { label: "Memo", parentId: "Provider Memo", rowTwoParent: "Provider_Notices.btn", row: "3", }, ],

    [ "CaseTransfer.htm", { label: "Case Transfer", parentId: "Case Transfer", rowTwoParent: "Transfer.btn", row: "3", }, ],
    [ "ServicingAgencyIncomingTransfers.htm", { label: "Incoming", parentId: "Incoming Transfers", rowTwoParent: "Transfer.btn", row: "3", }, ],
    [ "ServicingAgencyOutgoingTransfers.htm", { label: "Outgoing", parentId: "Outgoing Transfers", rowTwoParent: "Transfer.btn", row: "3", }, ],
    [ "FinancialClaimTransfer.htm", { label: "Claim Transfer", parentId: "Claim Transfer", rowTwoParent: "Transfer.btn", row: "3", }, ],
    [ "ProviderTransfer.htm", { label: "Provider Transfer", parentId: "Provider Transfer", rowTwoParent: "Transfer.btn", row: "3", }, ],
    [ "TransferWorkloadCase.htm", { label: "Case Workload", parentId: "Transfer Caseload", rowTwoParent: "Transfer.btn", row: "3", }, ],
    [ "TransferWorkloadClaim.htm", { label: "Claim Workload", parentId: "Transfer Claim Workload", rowTwoParent: "Transfer.btn", row: "3", }, ],
    [ "ProviderWorkloadTransfer.htm", { label: "Provider Workload", parentId: "Transfer Provider Workload", rowTwoParent: "Transfer.btn", row: "3", }, ],

    [ "FinancialClaimSearch.htm", { label: "Search", parentId: "Claim Search", rowTwoParent: "Claims.btn", row: "3", }, ],
    [ "FinancialClaimEstablishment.htm", { label: "Establish", parentId: "Claim Establishment", rowTwoParent: "Claims.btn", row: "3", }, ],
    [ "FinancialClaimMaintenanceAmountDetails.htm", { label: "Details", parentId: "Maintenance Details", rowTwoParent: "Claims.btn", row: "3", }, ],
    [ "FinancialClaimMaintenanceSummary.htm", { label: "Summary", parentId: "Maintenance Summary", rowTwoParent: "Claims.btn", row: "3", }, ],
    [ "FinancialClaimNoticeOverpaymentText.htm", { label: "Overpayment Text", parentId: "Overpayment Text", rowTwoParent: "Claims.btn", row: "3", }, ],
    [ "FinancialClaimNotes.htm", { label: "Notes", parentId: "Claim Notes", rowTwoParent: "Claims.btn", row: "3", }, ],
    [ "FinancialClaimNotices.htm", { label: "Notices", parentId: "Claim Notices History", rowTwoParent: "Claims.btn", row: "3", }, ],
    [ "ProviderFraud.htm", { label: "Provider Fraud", parentId: "Provider Fraud", rowTwoParent: "Claims.btn", row: "3", }, ],
    [ "FinancialClaimMaintenanceCase.htm", { label: "Maint-Case", parentId: "Maintenance Case", rowTwoParent: "Claims.btn", row: "3", }, ],
    [ "FinancialClaimMaintenancePerson.htm", { label: "Maint-Person", parentId: "Maintenance Person", rowTwoParent: "Claims.btn", row: "3", }, ],
    [ "FinancialClaimMaintenanceProvider.htm", { label: "Maint-Provider", parentId: "Maintenance Provider", rowTwoParent: "Claims.btn", row: "3", }, ],
])
!function primaryNavigation() {
    if (iFramed || !thisPageNameHtm || thisPageNameHtm.indexOf('Log') === 0) { return }
    const navMaps = {
        rowMap: new Map([
            [ "rowOne", [ "Alerts.htm", "CaseNotes.htm", "CaseOverview.htm", "CasePageSummary.htm", "ClientSearch.htm", "ProviderSearch.htm", "ActiveCaseList.htm", "PendingCaseList.htm", "InactiveCaseList.htm", "CaseApplicationInitiation.htm", ] ],
        ]),
        rowPagesMap: new Map([
            [ "Member.btn", [ "CaseMember.htm", "CaseMemberII.htm", "CaseParent.htm", "CaseCSE.htm", "CaseSchool.htm", "CaseChildProvider.htm", "CaseSpecialNeeds.htm", "CaseDisability.htm", "CaseFraud.htm", "CaseImmigration.htm", "CaseAlias.htm", "CaseRemoveMember.htm", "CaseMemberHistory.htm" ], ],
            [ "Case.btn", [ "CaseEditSummary.htm", "CaseAddress.htm", "CaseAction.htm", "FundingAvailability.htm", "CaseRedetermination.htm", "ApplicationInformation.htm", "CaseReinstate.htm" ], ],
            [ "Activity_and_Income.btn", [ "CaseEarnedIncome.htm", "CaseUnearnedIncome.htm", "CaseLumpSum.htm", "CaseExpense.htm", "CaseEducationActivity.htm", "CaseEmploymentActivity.htm", "CaseSupportActivity.htm", "CaseJobSearchTracking.htm" ], ],
            [ "Eligibility.btn", [ "CaseEligibilityResultSelection.htm", "CaseEligibilityResultOverview.htm", "CaseEligibilityResultFamily.htm", "CaseEligibilityResultPerson.htm", "CaseEligibilityResultActivity.htm", "CaseEligibilityResultFinancial.htm", "CaseEligibilityResultApproval.htm", "CaseCreateEligibilityResults.htm" ], ],
            [ "SA.btn", [ "CaseServiceAuthorizationOverview.htm", "CaseCopayDistribution.htm", "CaseServiceAuthorizationApproval.htm", "CaseCreateServiceAuthorizationResults.htm" ], ],
            [ "Notices.btn", [ "CaseNotices.htm", "CaseSpecialLetter.htm", "CaseMemo.htm" ], ],
            [ "Provider_Info.btn", [ "ProviderOverview.htm", "ProviderNotes.htm", "ProviderInformation.htm", "ProviderAddress.htm", "ProviderParentAware.htm", "ProviderAccreditation.htm", "ProviderTraining.htm", "ProviderRates.htm", "ProviderLicense.htm", "ProviderAlias.htm", "ProviderBackgroundStudy.htm", "ProviderFeesAndAccounts.htm", "ProviderRegistrationAndRenewal.htm", "ProviderTaxInfo.htm", "ProviderPaymentHistory.htm" ], ],
            [ "Provider_Notices.btn", [ "ProviderNotices.htm", "ProviderSpecialLetter.htm", "ProviderMemo.htm" ], ],
            [ "Billing.btn", [ "FinancialBilling.htm", "FinancialBillingApproval.htm", "BillsList.htm", "ElectronicBills.htm", "CasePaymentHistory.htm", "FinancialAbsentDayHolidayTracking.htm", "FinancialBillingRegistrationFeeTracking.htm", "FinancialManualPayment.htm" ], ],
            [ "CSI.btn", [ "CaseCSIA.htm", "CaseCSIB.htm", "CaseCSIC.htm", "CaseCSID.htm" ], ],
            [ "Transfer.btn", [ "CaseTransfer.htm", "ServicingAgencyIncomingTransfers.htm", "ServicingAgencyOutgoingTransfers.htm", "FinancialClaimTransfer.htm", "ProviderTransfer.htm", "TransferWorkloadCase.htm", "TransferWorkloadClaim.htm", "ProviderWorkloadTransfer.htm" ], ],
            [ "Claims.btn", [ "FinancialClaimSearch.htm", "FinancialClaimEstablishment.htm", "FinancialClaimMaintenanceAmountDetails.htm", "FinancialClaimMaintenanceSummary.htm", "FinancialClaimNoticeOverpaymentText.htm", "FinancialClaimNotes.htm", "FinancialClaimNotices.htm", "ProviderFraud.htm", "FinancialClaimMaintenanceCase.htm", "FinancialClaimMaintenancePerson.htm", "FinancialClaimMaintenanceProvider.htm" ], ],
        ]),
        listPageList: [ "Alerts.htm", "ActiveCaseList.htm", "ClientSearch.htm", "InactiveCaseList.htm", "PendingCaseList.htm", "RedeterminationCaseList.htm", "ProviderRegistrationList.htm", "ProviderSearch.htm", "ServicingAgencyIncomingTransfers.htm", "ServicingAgencyOutgoingTransfers.htm", "BillsList.htm", ],
        setWorkerRole() {
            document.getElementById(workerRole)?.setAttribute('style', 'font-weight: 700;')
            switch (workerRole) {
                case "mec2functionsFinancialWorker": this.rowMap.set( "rowTwo", [ "Member.btn", "Case.btn", "Activity_and_Income.btn", "Eligibility.btn", "SA.btn", "Notices.btn", "CSI.btn", "Provider_Info.btn", "Provider_Notices.btn", "Billing.btn", "Transfer.btn", "Claims.btn", ] ); break;
                case "mec2functionsPaymentWorker": this.rowMap.set( "rowTwo", [ "Billing.btn", "Provider_Info.btn", "Provider_Notices.btn", "Pro.btn", "Member.btn", "Case.btn", "Activity_and_Income.btn", "Eligibility.btn", "SA.btn", "Notices.btn", "CSI.btn", "Transfer.btn", "Claims.btn", ] ); break;
                case "mec2functionsProviderWorker": this.rowMap.set( "rowTwo", [ "Provider_Info.btn", "Provider_Notices.btn", "Pro.btn", "Billing.btn", "Member.btn", "Case.btn", "Activity_and_Income.btn", "Eligibility.btn", "SA.btn", "Notices.btn", "CSI.btn", "Transfer.btn", "Claims.btn", ] ); break;
            };
        },
    };
    navMaps.setWorkerRole()
    if (!gbl.eles.buttonPanelTwo) { return };
    !function createNavButtons() {
        navMaps.rowMap.forEach((valueArray, row) => {
            switch(row) {
                case "rowOne":
                    valueArray.forEach(mapPageName => {
                        let mapPageProps = allPagesMap.get(mapPageName), navButtonTemp = gbl.eles.buttonPanelOne.appendChild( createNewEle('button', { type: "button", id: mapPageName, classList: "cButton nav", textContent: mapPageProps?.label ?? 'error' }))
                        if ("searchIcon" in mapPageProps) { navButtonTemp.appendChild( createNewEle('span', { style: 'font-size: 80%; margin-left: 2px;', textContent: "🔍" })) }
                    })
                    break;
                case "rowTwo": gbl.eles.buttonPanelTwo.append( ...valueArray.map(buttonLabel => createNewEle('button', { type: "button", id: buttonLabel, classList: "cButton nav", textContent: buttonLabel.replaceAll(/_/g,' ').split(".")[0] })) ); break;
            }
        })
        !function highlightNavOnPageLoad() {
            let thisPageNameMap = allPagesMap.get(thisPageNameHtm)
            if (!thisPageNameMap) { return };
            if ( thisPageNameMap.row === "1" ) {
                document.getElementById(thisPageNameHtm).classList.add('open-page')
            } else if ( thisPageNameMap.row === "3" ) {
                populateNavRowThree(thisPageNameMap.rowTwoParent)
                document.getElementById(thisPageNameMap.rowTwoParent).classList.add('open-page')
            };
        }();
    }();
    function populateNavRowThree(rowTwoCategory) {
        gbl.eles.buttonPanelThree.innerHTML = navMaps.rowPagesMap.get(rowTwoCategory).map(mapPageName => {
            let classList = "cButton nav"
            if (thisPageNameHtm === mapPageName) { classList += " open-page" }
            if (rowTwoCategory === "Eligibility.btn" && !reviewingEligibility && !["CaseEligibilityResultSelection.htm", "CaseCreateEligibilityResults.htm", ].includes(mapPageName) ) { classList += " hidden" }
            return '<button type="button" class="' + classList + '" id="' + mapPageName + '">' + (allPagesMap.get(mapPageName)?.label ?? 'error') + '</button>'
        }).join('')
    };
    !function warnIfClosingInEditMode() {
        // return;
        let eligibleForUnloadWarning = editMode && !appModeNotEdit && document.forms[0]?.querySelector('[id$=Data]:not(#caseHeaderData)')?.querySelector('form :is(input.form-control:not(.borderless):is([type=text]:not(:read-only), [type=checkbox]:not(:disabled)), textarea:not(:disabled))')
        if (eligibleForUnloadWarning) {
            verbose("eligible for unload warning")
        // if (document.querySelector('form') && editMode && !appModeNotEdit && !["CaseWorker.htm", "lastUpdateWorker.htm"].includes(thisPageNameHtm)) {
            window.addEventListener('beforeunload', beforeunloadFunction);
            window.addEventListener('submit', () => { window.removeEventListener('beforeunload', beforeunloadFunction); })
            gbl.eles.secondaryActionArea.addEventListener('click', () => { window.removeEventListener('beforeunload', beforeunloadFunction); })
        };
    }();
    function openNav(mapPageName, target) {
        let destinationIsListPage = navMaps.listPageList.includes(mapPageName)
        let qMarkParameters = ""
        let isListPage = navMaps.listPageList.includes(thisPageNameHtm)
        if (!destinationIsListPage && isListPage) {
            qMarkParameters = mapPageName.indexOf("Provider") === 0 ? getParamsFromListOrAlertTable.provider() ?? '' : getParamsFromListOrAlertTable.case() ?? ''
            if (target === "_self") { document.body.style.opacity = ".8" }
            window.open('/ChildCare/' + mapPageName + qMarkParameters.parm2 + qMarkParameters.parm3, target)
            return;
        };
        if (!editMode) {
            let targetPage = allPagesMap.get(mapPageName)?.parentId?.replace(/ /g, '\ ')
            if (!targetPage) { return };
            if (target === "_self") { document.body.style.opacity = ".8" };
            window.open( document.getElementById(targetPage)?.firstElementChild?.href, target )
        } else if (editMode) {
            qMarkParameters = caseIdVal ? "?parm2=" + caseIdVal : ''
            window.open('/ChildCare/' + mapPageName + qMarkParameters, "_blank")
        };
    };
    function clickRowTwo(clickTarget) {
        Array.from(gbl.eles.buttonPanelTwo?.querySelectorAll('.cButton.nav.browsing'), ele => ele.classList.remove('browsing'))
        populateNavRowThree(sanitize.string(clickTarget.id))
        clickTarget.classList.add('browsing')
    };
    !function addNavEvents() {
        gbl.eles.primaryNav.addEventListener('click', ({ target: clickEventTarget }={}) => {
            if ( clickEventTarget.parentElement === gbl.eles.buttonPanelOneNTF || clickEventTarget.nodeName !== "BUTTON") { return };
            if ( clickEventTarget.parentElement === gbl.eles.buttonPanelTwo ) { clickRowTwo(clickEventTarget); return };
            if (editMode) { openNav(sanitize.string(clickEventTarget.id), "_blank"); return };
            openNav(sanitize.string(clickEventTarget.id), "_self")
            clickEventTarget.classList.add('open-page')
        });
        gbl.eles.primaryNav.addEventListener('contextmenu', contextmenuEvent => {
            let closestDivId = contextmenuEvent.target.closest('div')?.id
            if ( contextmenuEvent.target.nodeName !== "BUTTON" || contextmenuEvent.altKey || closestDivId === "newTabInputDiv" ) { return };
            contextmenuEvent.preventDefault();
            if ( closestDivId === "buttonPanelTwo" ) { clickRowTwo(contextmenuEvent.target); return; };
            openNav(contextmenuEvent.target.id, "_blank")
        });
    }();
    if (["ProviderSearch.htm", "ProviderRegistrationList.htm", "getProviderOverview.htm"].includes(thisPageNameHtm)) {
        let providerCategory = gbl.eles.buttonPanelTwo.querySelector('#Provider_Info\\.btn')
        providerCategory.click()
        providerCategory.classList.replace('browsing', 'open-page')
        if ("getProviderOverview.htm".includes(thisPageNameHtm)) { document.getElementById('ProviderOverview.htm').classList.add('open-page') };
    };
    //======================== Case_History | New_Tab_Case_Number_Field Section_Start ===================================//
    !function newTabFieldSetup() {
        function removeHistoryFocusClasses() { Array.from(gbl.eles.caseHistory?.querySelectorAll('.caseHistoryFocus, .caseHistoryFocusKB'), ele => { ele.classList.remove('caseHistoryFocus', 'caseHistoryFocusKB') }); };
        function hideCaseHistory() { toggleVisible(gbl.eles.caseHistory, false); removeHistoryFocusClasses() };
        function pageOpenNTF(event, pageNameNTF) {
            event.preventDefault();
            let enterFromKB = event.key === 'Enter' ? gbl.eles.caseHistory?.querySelector('.caseHistoryFocusKB') : undefined
            if (enterFromKB) {
                gbl.eles.newTabField.value = Number(enterFromKB.id.split('history')[1])
                gbl.eles.newTabField.select()
                hideCaseHistory()
                return;
            };
            if (!/^\d{1,8}$/.test(gbl.eles.newTabField.value)) { return; }
            let pageTarget = gbl.eles.caseIdElement && !caseIdVal ? "_self" : "_blank" // same tab if Case ID field is present but blank //
            window.open('/ChildCare/' + (pageNameNTF ?? (event.key === "n" ? "CaseNotes" : "CaseOverview")) + '.htm?parm2=' + gbl.eles.newTabField.value, pageTarget);
            gbl.eles.newTabField.value = ''
            hideCaseHistory()
            gbl.eles.newTabField.blur()
        };
        function caseHistoryChangeFocus(event) {
            let currentFocusedTarget = gbl.eles.caseHistory?.querySelector('.caseHistoryFocus') ?? undefined
            removeHistoryFocusClasses()
            let focusTarget = (() => {
                switch (event.key) {
                    case "ArrowDown": return !currentFocusedTarget ? gbl.eles.caseHistory?.firstElementChild : currentFocusedTarget === Array.from(gbl.eles.caseHistory?.children)?.at(-1) ? currentFocusedTarget : currentFocusedTarget.nextElementSibling;
                    case "ArrowUp": return !currentFocusedTarget ? Array.from(gbl.eles.caseHistory?.children)?.at(-1) : currentFocusedTarget === gbl.eles.caseHistory?.firstElementChild ? currentFocusedTarget : currentFocusedTarget.previousElementSibling;
                    default: return event.target.closest('div.caseHistoryEntry');
                };
            })();
            focusTarget?.classList.add(...(!!event.key ? ['caseHistoryFocus', 'caseHistoryFocusKB'] : ['caseHistoryFocus']))
        };
        !function newTabFieldEvents() {
            gbl.eles.buttonPanelOneNTF.addEventListener('click', clickEvent => {
                if (clickEvent.target.closest('button')?.nodeName === 'BUTTON') { pageOpenNTF(clickEvent, clickEvent.target.dataset.pageName) };
            });
            gbl.eles.newTabField.addEventListener('paste', pasteEvent => {
                pasteEvent.preventDefault();
                let pastedText = (pasteEvent.clipboardData || window.clipboardData).getData("text").trim()
                if ( !/^\d{1,8}$/.test(pastedText) ) { return };
                gbl.eles.newTabField.value = pastedText
            });
            gbl.eles.newTabField.addEventListener('keydown', keydownEvent => {
                keydownEvent.stopImmediatePropagation()
                if (
                    ( /[0-9]/.test(keydownEvent.key) && /^\d{0,7}$/.test(keydownEvent.target.value) )
                    || ( keydownEvent.ctrlKey && ['v', 'a', 'x', 'c', 'z'].includes(keydownEvent.key) )
                    || [ 'ArrowLeft', 'ArrowRight', 'Backspace', 'Delete', 'Home', 'End', 'Tab' ].includes(keydownEvent.key)
                ) { return };
                switch (keydownEvent.key) {
                    case 'n':
                    case 'o':
                    case 'Enter': pageOpenNTF(keydownEvent); break;
                    case 'Escape': hideCaseHistory(); gbl.eles.newTabField.blur(); break;
                    case 'ArrowUp':
                    case 'ArrowDown': caseHistoryChangeFocus(keydownEvent); break;
                    default: break;
                };
                keydownEvent.preventDefault()
            });
        }();
        !function caseHistoryDatalist() {
            if (iFramed || !(gbl.eles.newTabField instanceof HTMLElement) || !countyInfo.userSettings?.caseHistory) { return };
            try {
                const caseHistory = sanitize.json(localStorage.getItem('MECH2.caseHistoryLS')) ?? []
                if (pageTitle === pageTitle.toUpperCase() && thisPageNameHtm.indexOf('Provider') !== 0 && caseIdVal && !editMode && localStorage.getItem('MECH2.note') === null) { addToCaseHistoryArray() }
                function addToCaseHistoryArray() {
                    const caseIdValTest = (entry) => entry.caseIdValNumber === caseIdVal, foundDuplicate = caseHistory.findIndex(caseIdValTest)
                    if (foundDuplicate > -1) { caseHistory.splice(foundDuplicate, 1) }
                    let timestamp = dateFuncs.formatDate(dateFuncs.today, "mmddhm", true), newEntry = { caseIdValNumber: caseIdVal, caseName, time: timestamp };
                    while (caseHistory.length > 9) { caseHistory.pop() }
                    caseHistory.unshift(newEntry)
                    localStorage.setItem('MECH2.caseHistoryLS', JSON.stringify(caseHistory));
                };
                gbl.eles.caseHistory = createNewEle('datalist', { id: "caseHistory", style: "visibility: hidden;" })
                caseHistory.map(
                    ({ caseIdValNumber, time, caseName } = {}) => {
                        let historyEntry = createNewEle('div', { id: 'history' + sanitize.number(caseIdValNumber), classList: "caseHistoryEntry" })
                        historyEntry
                            .append(
                            createNewEle('span', { textContent: sanitize.timeStamp(time) }),
                            createNewEle('span', { textContent: sanitize.string(caseName) }),
                            createNewEle('span', { textContent: sanitize.number(caseIdValNumber) })
                        )
                        return historyEntry
                    }
                ).forEach(ele => gbl.eles.caseHistory.appendChild(ele));
                gbl.eles.newTabField.insertAdjacentElement('afterend', gbl.eles.caseHistory)
                let historyList = [...gbl.eles.caseHistory?.children]
                gbl.eles.newTabField.addEventListener('focus', focusEvent => {
                    filterHistory(focusEvent.target.value, undefined)
                    document.addEventListener('click', hideHistoryClick)
                });
                gbl.eles.newTabField.addEventListener('paste', pasteEvent => { filterHistory(pasteEvent.target.value, undefined) });
                gbl.eles.newTabField.addEventListener('input', inputEvent => { filterHistory(inputEvent.target.value, inputEvent.inputType) });
                gbl.eles.caseHistory.addEventListener('click', clickEvent => {
                    if ( !["SPAN", "DIV"].includes(clickEvent.target.nodeName) ) { return };
                    hideCaseHistory()
                    gbl.eles.newTabField.value = Number(clickEvent.target.closest('div.caseHistoryEntry').id.split('history')[1])
                    gbl.eles.newTabField.select()
                });
                gbl.eles.caseHistory?.addEventListener('mouseover', mouseoverEvent => {
                    if (mouseoverEvent.target.closest('div.caseHistoryEntry')?.classList?.contains('caseHistoryFocus')) { return };
                    caseHistoryChangeFocus(mouseoverEvent)
                });
                function filterHistory(inputValue, inputType) {
                    if (!inputValue) {
                        unhideElement(historyList, true)
                        if (inputType && inputType === 'deleteByCut') {
                            hideCaseHistory()
                            gbl.eles.newTabField.blur();
                            return;
                        };
                        toggleVisible(gbl.eles.caseHistory, true)
                        return
                    };
                    let inputMatch = historyList.filter( ele => ele.id.includes(inputValue) )
                    if (inputMatch.length) {
                        toggleVisible(gbl.eles.caseHistory, true)
                        historyList.forEach(ele => inputMatch.includes(ele) ? unhideElement(ele, true) : unhideElement(ele, false) )
                    } else { hideCaseHistory() };
                };
                function hideHistoryClick(clickEvent) {
                    if ( clickEvent.target.closest('#newTabInputDiv') ) { return };
                    hideHistory()
                };
                function hideHistory() {
                    hideCaseHistory()
                    document.removeEventListener('click', hideHistoryClick)
                };
            } catch (err) { console.trace(err) };
        }();
    }(); //======================== Case_History | New_Tab_Case_Number_Field Section_End ===================================//
    editMode && ([ gbl.eles.buttonPanelTwo, gbl.eles.buttonPanelThree ].forEach(ele => ele.classList.add('hidden') ));
}(); // ///////////////////////////////////////////////////////////////// PRIMARY_NAVIGATION_BUTTONS \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\
!function nextPrevPeriodButtons() {
    if (iFramed || editMode || !gbl.eles.selectPeriod || !sanitize.query(gbl.eles.selectPeriod) || gbl.eles.selectPeriod?.disabled || gbl.eles.selectPeriod?.readOnly || gbl.eles.selectPeriod?.type === "hidden" || reviewingEligibility || thisPageNameHtm.indexOf("CaseApplicationInitiation.htm") > -1 || gbl.eles.submitButton?.disabled) { return }
    try {
        let selectPeriodReversed = countyInfo.userSettings?.selectPeriodReversal
        let lastAvailablePeriod = gbl.eles.selectPeriod?.firstElementChild?.value
        let nextButtons = createNewEle('span', { id: "nextButtons" })
        gbl.eles.selectPeriod.insertAdjacentElement( 'beforebegin', createNewEle('span', { id: "prevButtons" })).append( ...[ ["prev.go", "«"], ["prev.stay", "‹"] ].map(([id, textContent]=[]) => createNewEle('button', { type: "button", id, classList: "npp-button", tabIndex: "-1", textContent }) ) );
        gbl.eles.selectPeriod.insertAdjacentElement( 'afterend', nextButtons).append( ...[ ["next.stay", "›"], ["next.go", "»"] ].map(([id, textContent]=[]) => createNewEle('button', { type: "button", id, classList: "npp-button", tabIndex: "-1", textContent }) ) );

        checkPeriodMobility()

        gbl.eles.selectPeriod.parentElement.addEventListener('click', clickEvent => {
            if (clickEvent.target.nodeName !== "BUTTON") { return; }
            checkPeriodMobility()
            let clickedButton = clickEvent.target.closest('button')
            selectNextPrev(clickedButton.id)
        });
        function checkPeriodMobility() { nextButtons.style.opacity = gbl.eles.selectPeriod.value === lastAvailablePeriod ? ".5" : "" };
        function selectNextPrev(buttonId) {
            let [ nextOrPrev, stayOrGo ] = buttonId.split('.')
            if (nextOrPrev === "next") {
                if (gbl.eles.selectPeriod.selectedIndex === 0) { // top of list
                    if (stayOrGo === "go") { gbl.eles.submitButton.click() }
                    return;
                };
                selectPeriodReversed ? gbl.eles.selectPeriod.selectedIndex-- : gbl.eles.selectPeriod.selectedIndex++; //Subtracting goes up;
                if (stayOrGo === "go") { gbl.eles.submitButton.click() }
            } else if (nextOrPrev === "prev") {
                selectPeriodReversed ? gbl.eles.selectPeriod.selectedIndex++ : gbl.eles.selectPeriod.selectedIndex--;
                if (stayOrGo === "go") { gbl.eles.submitButton.click() }
            };
            checkPeriodMobility()
        };
    } catch (error) { console.trace("nextPrevPeriodButtons", error) }
}();
if (gbl.eles.selectPeriod && countyInfo.userSettings?.selectPeriodReversal && !editMode) { selectPeriodReversal() };
docReady( document.body?.addEventListener('submit', () => { document.body.style.opacity = ".8" }) ); // Dim_Page_On_Submit
!function footerLinks() {
    if (iFramed || !gbl.eles.footerLinks) { return };
    try {
        Array.from(gbl.eles.footerLinks?.childNodes)?.filter(eleFeet => eleFeet.nodeName === "#text" && eleFeet.length > 2).forEach(eleFoot => eleFoot.remove());
        Array.from(gbl.eles.footerLinks.children)?.toSpliced(-1, 1).forEach(eleToes => eleToes.insertAdjacentElement( 'afterend', gbl.eles.separator() ));
        addToFooter([
            ["https://owa.dhssir.cty.dhs.state.mn.us/csedforms/MMR/TSS_General_Request.asp", "Help Desk", "_blank"],
            ["https://owa.dhssir.cty.dhs.state.mn.us/owa/", "SIR Mail", "_blank"],
            ["https://www.dhs.state.mn.us/main/idcplg?IdcService=GET_DYNAMIC_CONVERSION&RevisionSelectionMethod=LatestReleased&dDocName=dhs16_146163", "Resources", "_blank", "Memos & Bulletins, PolicyLink, etc."],
            ["https://policyquest.dhs.state.mn.us/", "PolicyQuest", "_blank"],
            ["https://www.mnworkforceone.com/", "WF1", "_blank"],
            ["https://owa.dhssir.cty.dhs.state.mn.us/csedforms/ccforms/TSS_PMI_Merge_Request.aspx", "PMI Merge", "_blank"],
            ["https://moms.mn.gov/", "MOMS", "_blank"],
            ["https://smi.dhs.state.mn.us/", "SMI", "_blank"],
        ]);
        document.getElementById('contactInformation').textContent = "Help Desk Info"
        document.querySelector('#footer_links > a[href="https://bi.dhs.state.mn.us/BOE/BI"]').textContent = 'BOBI'
    } catch (error) { console.trace(error) };
}();
const userCountyObj = new Map([
    ["x101", { county: "Aitkin", code: "101", neighbors: ["Cass", "Crow Wing", "Mille Lacs", "Kanabec", "Pine", "Carlton", "St. Louis", "Itasca"] }],
    ["x102", { county: "Anoka", code: "102", neighbors: ["Sherburne", "Wright", "Hennepin", "Ramsey", "Washington", "Chisago", "Isanti"] }],
    ["x103", { county: "Becker", code: "103", neighbors: ["Norman", "Clay", "Otter Tail", "Wadena", "Hubbard", "Clearwater", "Mahnomen"] }],
    ["x104", { county: "Beltrami", code: "104", neighbors: ["Roseau", "Marshall", "Pennington", "Clearwater", "Hubbard", "Cass", "Itasca", "Koochiching", "Lake of the Woods"] }],
    ["x105", { county: "Benton", code: "105", neighbors: ["Morrison", "Stearns", "Sherburne", "Mille Lacs"] }],
    ["x106", { county: "Big Stone", code: "106", neighbors: ["Lac Qui Parle", "Swift", "Stevens", "Traverse"], outOfState: [ 57200, 57299 ] }],
    ["x107", { county: "Blue Earth", code: "107", neighbors: ["Brown", "Watonwan", "Martin", "Faribault", "Waseca", "Le Sueur", "Nicollet"] }],
    ["x108", { county: "Brown", code: "108", neighbors: ["Redwood", "Cottonwood", "Watonwan", "Blue Earth", "Nicollet", "Renville"] }],
    ["x109", { county: "Carlton", code: "109", neighbors: ["Aitkin", "Pine", "St. Louis"], outOfState: [ 54800, 54899 ] }],
    ["x110", { county: "Carver", code: "110", neighbors: ["Wright", "Hennepin", "Scott", "Sibley", "McLeod"] }],
    ["x111", { county: "Cass", code: "111", neighbors: ["Beltrami", "Hubbard", "Wadena", "Todd", "Morrison", "Crow Wing", "Aitkin", "Itasca"] }],
    ["x112", { county: "Chippewa", code: "112", neighbors: ["Swift", "Lac Qui Parle", "Yellow Medicine", "Renville", "Kandiyohi"] }],
    ["x113", { county: "Chisago", code: "113", neighbors: ["Pine", "Kanabec", "Isanti", "Anoka", "Washington"], outOfState: [ 54000, 54899 ] }],
    ["x114", { county: "Clay", code: "114", neighbors: ["Wilkin", "Otter Tail", "Becker", "Norman"], outOfState: [ 58000, 58099 ] }],
    ["x115", { county: "Clearwater", code: "115", neighbors: ["Pennington", "Polk", "Mahnomen", "Becker", "Hubbard", "Beltrami"] }],
    ["x116", { county: "Cook", code: "116", neighbors: ["Lake"] }],
    ["x117", { county: "Cottonwood", code: "117", neighbors: ["Redwood", "Murray", "Nobles", "Jackson", "Martin", "Watonwan", "Brown"] }],
    ["x118", { county: "Crow Wing", code: "118", neighbors: ["Cass", "Morrison", "Mille Lacs", "Aitkin"] }],
    ["x119", { county: "Dakota", code: "119", neighbors: ["Goodhue", "Rice", "Scott", "Hennepin", "Ramsey", "Washington"], outOfState: [ 54000, 54799 ] }],
    ["x120", { county: "Dodge", code: "120", neighbors: ["Rice", "Steele", "Freeborn", "Mower", "Olmsted", "Goodhue"] }],
    ["x121", { county: "Douglas", code: "121", neighbors: ["Otter Tail", "Grant", "Stevens", "Pope", "Stearns", "Todd"] }],
    ["x122", { county: "Faribault", code: "122", neighbors: ["Blue Earth", "Martin", "Freeborn", "Waseca"], outOfState: [ 50400, 50599 ] }],
    ["x123", { county: "Fillmore", code: "123", neighbors: ["Olmsted", "Mower", "Houston", "Winona"], outOfState: [ 50450, 52199 ] }],
    ["x124", { county: "Freeborn", code: "124", neighbors: ["Waseca", "Faribault", "Mower", "Dodge", "Steele"], outOfState: [ 50440, 50479] }],
    ["x125", { county: "Goodhue", code: "125", neighbors: ["Wabasha", "Olmsted", "Dodge", "Steele", "Rice", "Dakota"], outOfState: [ 54000, 54799 ] }],
    ["x126", { county: "Grant", code: "126", neighbors: ["Wilkin", "Traverse", "Stevens", "Pope", "Douglas", "Otter Tail"] }],
    ["x127", { county: "Hennepin", code: "127", neighbors: ["Sherburne", "Wright", "Carver", "Scott", "Dakota", "Ramsey", "Anoka", "Sherburne"] }],
    ["x128", { county: "Houston", code: "128", neighbors: ["Winona", "Fillmore"], outOfState: [ 52100, 54799 ] }],
    ["x129", { county: "Hubbard", code: "129", neighbors: ["Clearwater", "Becker", "Wadena", "Cass", "Beltrami"] }],
    ["x130", { county: "Isanti", code: "130", neighbors: ["Mille Lacs", "Sherburne", "Anoka", "Chisago", "Pine", "Kanabec"] }],
    ["x131", { county: "Itasca", code: "131", neighbors: ["Beltrami", "Cass", "Aitkin", "St. Louis", "Koochiching"] }],
    ["x132", { county: "Jackson", code: "132", neighbors: ["Murray", "Nobles", "Martin", "Watonwan", "Cottonwood"], outOfState: [ 50400, 51369 ] }],
    ["x133", { county: "Kanabec", code: "133", neighbors: ["Mille Lacs", "Isanti", "Chisago", "Pine", "Aitkin"] }],
    ["x134", { county: "Kandiyohi", code: "134", neighbors: ["Pope", "Swift", "Chippewa", "Renville", "Meeker", "Stearns"] }],
    ["x135", { county: "Kittson", code: "135", neighbors: ["Marshall", "Roseau"], outOfState: [ 58200, 58299 ] }],
    ["x136", { county: "Koochiching", code: "136", neighbors: ["Lake of the Woods", "Beltrami", "Itasca", "St. Louis"] }],
    ["x137", { county: "Lac qui Parle", code: "137", neighbors: ["Yellow Medicine", "Chippewa", "Swift", "Big Stone"], outOfState: [ 57200, 57299 ] }],
    ["x138", { county: "Lake", code: "138", neighbors: ["Cook", "St. Louis"] }],
    ["x139", { county: "Lake of the Woods", code: "139", neighbors: ["Roseau", "Beltrami", "Koochiching"] }],
    ["x140", { county: "Le Sueur", code: "140", neighbors: ["Sibley", "Nicollet", "Blue Earth", "Waseca", "Rice", "Scott"] }],
    ["x141", { county: "Lincoln", code: "141", neighbors: ["Pipestone", "Murray", "Lyon", "Yellow Medicine"], outOfState: [ 57000, 57299 ] }],
    ["x142", { county: "Lyon", code: "142", neighbors: ["Yellow Medicine", "Lincoln", "Pipestone", "Murray", "Redwood"] }],
    ["x143", { county: "McLeod", code: "143", neighbors: ["Meeker", "Renville", "Sibley", "Carver", "Wright"] }],
    ["x144", { county: "Mahnomen", code: "144", neighbors: ["Polk", "Norman", "Becker", "Clearwater"] }],
    ["x145", { county: "Marshall", code: "145", neighbors: ["Polk", "Pennington", "Beltrami", "Roseau"], outOfState: [ 58200, 58299 ] }],
    ["x146", { county: "Martin", code: "146", neighbors: ["Cottonwood", "Jackson", "Faribault", "Blue Earth", "Watonwan"], outOfState: [ 50400, 51369 ] }],
    ["x147", { county: "Meeker", code: "147", neighbors: ["Kandiyohi", "Renville", "McLeod", "Wright", "Stearns"] }],
    ["x148", { county: "Mille Lacs", code: "148", neighbors: ["Crow Wing", "Morrison", "Benton", "Sherburne", "Isanti", "Kanabec", "Aitkin"] }],
    ["x149", { county: "Morrison", code: "149", neighbors: ["Cass", "Todd", "Stearns", "Benton", "Mille Lacs", "Crow Wing"] }],
    ["x150", { county: "Mower", code: "150", neighbors: ["Steele", "Freeborn", "Fillmore", "Olmsted", "Dodge"], outOfState: [ 50450, 52199 ] }],
    ["x151", { county: "Murray", code: "151", neighbors: ["Lincoln", "Pipestone", "Rock", "Nobles", "Jackson", "Cottonwood", "Redwood", "Lyon"] }],
    ["x152", { county: "Nicollet", code: "152", neighbors: ["Renville", "Brown", "Blue Earth", "Le Sueur", "Sibley"] }],
    ["x153", { county: "Nobles", code: "153", neighbors: ["Pipestone", "Rock", "Jackson", "Cottonwood", "Murray"], outOfState: [ 51369, 54100 ] }],
    ["x154", { county: "Norman", code: "154", neighbors: ["Polk", "Clay", "Becker", "Mahnomen"], outOfState: [ 58000, 58299 ] }],
    ["x155", { county: "Olmsted", code: "155", neighbors: ["Goodhue", "Dodge", "Mower", "Fillmore", "Winona", "Wabasha"] }],
    ["x156", { county: "Otter Tail", code: "156", neighbors: ["Clay", "Wilkin", "Grant", "Douglas", "Todd", "Wadena", "Becker"] }],
    ["x157", { county: "Pennington", code: "157", neighbors: ["Marshall", "Polk", "Red Lake", "Clearwater", "Beltrami"] }],
    ["x158", { county: "Pine", code: "158", neighbors: ["Aitkin", "Kanabec", "Isanti", "Chisago", "Carlton"], outOfState: [ 54800, 54899 ] }],
    ["x159", { county: "Pipestone", code: "159", neighbors: ["Rock", "Nobles", "Murray", "Lyon", "Lincoln"], outOfState: [ 57000, 57099 ] }],
    ["x160", { county: "Polk", code: "160", neighbors: ["Marshall", "Norman", "Mahnomen", "Clearwater", "Pennington", "Red Lake"], outOfState: [ 58000, 58299 ] }],
    ["x161", { county: "Pope", code: "161", neighbors: ["Grant", "Stevens", "Swift", "Kandiyohi", "Stearns", "Todd", "Douglas"] }],
    ["x162", { county: "Ramsey", code: "162", neighbors: ["Washington", "Anoka", "Hennepin", "Dakota"] }],
    ["x163", { county: "Red Lake", code: "163", neighbors: ["Polk", "Pennington"] }],
    ["x164", { county: "Redwood", code: "164", neighbors: ["Yellow Medicine", "Lyon", "Murray", "Cottonwood", "Brown", "Renville"] }],
    ["x165", { county: "Renville", code: "165", neighbors: ["Chippewa", "Yellow Medicine", "Redwood", "Brown", "Nicollet", "Sibley", "McLeod", "Meeker", "Kandiyohi"] }],
    ["x166", { county: "Rice", code: "166", neighbors: ["Scott", "Le Sueur", "Waseca", "Steele", "Dodge", "Goodhue", "Dakota"] }],
    ["x167", { county: "Rock", code: "167", neighbors: ["Pipestone", "Murray", "Nobles"], outOfState: [ 51200, 57199 ] }],
    ["x168", { county: "Roseau", code: "168", neighbors: ["Kittson", "Marshall", "Beltrami", "Lake of the Woods"] }],
    ["x169", { county: "St. Louis", code: "169", neighbors: ["Lake", "Koochiching", "Itasca", "Aitkin", "Carlton"], outOfState: [ 54800, 54899 ] }],
    ["x170", { county: "Scott", code: "170", neighbors: ["Carver", "Sibley", "Le Sueur", "Rice", "Dakota", "Hennepin"] }],
    ["x171", { county: "Sherburne", code: "171", neighbors: ["Stearns", "Wright", "Hennepin", "Anoka", "Isanti", "Mille Lacs", "Benton"] }],
    ["x172", { county: "Sibley", code: "172", neighbors: ["Renville", "Nicollet", "Le Sueur", "Scott", "Carver", "McLeod"] }],
    ["x173", { county: "Stearns", code: "173", neighbors: ["Douglas", "Pope", "Kandiyohi", "Meeker", "Wright", "Sherburne", "Benton", "Morrison", "Todd"] }],
    ["x174", { county: "Steele", code: "174", neighbors: ["Waseca", "Freeborn", "Mower", "Dodge", "Goodhue", "Rice"] }],
    ["x175", { county: "Stevens", code: "175", neighbors: ["Traverse", "Big Stone", "Swift", "Pope", "Douglas", "Grant"] }],
    ["x176", { county: "Swift", code: "176", neighbors: ["Stevens", "Big Stone", "Lac Qui Parle", "Chippewa", "Kandiyohi", "Pope"] }],
    ["x177", { county: "Todd", code: "177", neighbors: ["Otter Tail", "Douglas", "Pope", "Stearns", "Morrison", "Cass", "Wadena"] }],
    ["x178", { county: "Traverse", code: "178", neighbors: ["Big Stone", "Stevens", "Grant", "Wilkin"], outOfState: [ 57200, 58099 ] }],
    ["x179", { county: "Wabasha", code: "179", neighbors: ["Goodhue", "Olmsted", "Winona"], outOfState: [ 54000, 54799 ] }],
    ["x180", { county: "Wadena", code: "180", neighbors: ["Becker", "Otter Tail", "Todd", "Cass", "Hubbard"] }],
    ["x181", { county: "Waseca", code: "181", neighbors: ["Blue Earth", "Faribault", "Freeborn", "Steele", "Rice", "Le Sueur"] }],
    ["x182", { county: "Washington", code: "182", neighbors: ["Chisago", "Anoka", "Ramsey", "Dakota"], outOfState: [ 54000, 54799 ] }],
    ["x183", { county: "Watonwan", code: "183", neighbors: ["Brown", "Cottonwood", "Jackson", "Martin", "Blue Earth"] }],
    ["x184", { county: "Wilkin", code: "184", neighbors: ["Traverse", "Grant", "Otter Tail", "Clay"], outOfState: [ 57200, 58099 ] }],
    ["x185", { county: "Winona", code: "185", neighbors: ["Wabasha", "Olmsted", "Fillmore", "Houston"], outOfState: [ 54000, 54799 ] }],
    ["x186", { county: "Wright", code: "186", neighbors: ["Stearns", "Meeker", "McLeod", "Carver", "Hennepin", "Anoka", "Sherburne"] }],
    ["x187", { county: "Yellow Medicine", code: "187", neighbors: ["Lac Qui Parle", "Lincoln", "Lyon", "Redwood", "Renville", "Chippewa"], outOfState: [ 57000, 57299 ] }],
    ["x192", { county: "White Earth Nation", code: "192", neighbors: ["Polk", "Norman", "Becker", "Clearwater", "Mahnomen"] }],
    ["x194", { county: "Red Lake Nation", code: "194", neighbors: ["Roseau", "Marshall", "Pennington", "Clearwater", "Hubbard", "Cass", "Itasca", "Koochiching", "Lake of the Woods", "Beltrami"] }],
]).get(countyInfo.info?.userIdNumber?.slice(0, 4).toLowerCase());

// \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ NAV_ONLY END ///////////////////////////////////////////////////////////////////////////////////////////////////
// 〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓


// 〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓
// ///////////////////////////////////////////////////////////////////////////// FUNCTION_LIBRARY SECTION START \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

const doChange = (element) => { element = sanitize.query(element); element?.dispatchEvent(new Event('change', { bubbles: true })) };
const doClick = (element) => { element = sanitize.query(element); element?.dispatchEvent(new MouseEvent('click', { bubbles: true })) };
const doInput = (element) => sanitize.query(element)?.dispatchEvent(new Event('input', { bubbles: true }));
const doKeyup = (element) => sanitize.query(element)?.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
const stateDataSwap = {
    stateNamesAndLetters: {
        AZ: 'Arizona', AL: 'Alabama', AK: 'Alaska', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DC: 'District of Columbia', DE: 'Delaware', FL: 'Florida',
        GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
        MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey',
        NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina',
        SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming', AS: "American Samoa",
        GU: "Guam", MP: "Northern Mariana Islands", PR: "Puerto Rico", VI: "U.S. Virgin Islands", UM: "U.S. Minor Outlying Islands",
    },
    acronymToStateName(acronym) { return this.stateNamesAndLetters[acronym] ?? acronym },
    stateNameToAcronym(stateName) { return Object.keys(this.stateNamesAndLetters).find(key => this.stateNamesAndLetters[key] === this.stateNamesAndLetters) ?? this.stateNamesAndLetters },
    swapStateNameAndAcronym(stateInfo) { return Object.keys(this.stateNamesAndLetters).find(key => this.stateNamesAndLetters[key] === stateInfo) ?? this.stateNamesAndLetters[stateInfo] },
};
//           jQuery related           //
const datepickerDiv = () => document.getElementById('ui-datepicker-div');
function addDateIncrementalControls(increment, ...eles) {
    eles.forEach(dateElement => {
        dateElement = sanitize.query(dateElement); if (!dateElement) { return };
        if (dateElement.parentElement.nodeName !== "DIV") { doWrap({ target: dateElement }) };
        let dateElementParent = dateElement.parentElement
        dateElementParent.classList.add('has-controls')
        let prevButton = createNewEle('button', { type: "button", classList: "controls prev-control", textContent: "-" }), nextButton = createNewEle('button', { type: "button", classList: "controls next-control", textContent: "+" });
        dateElement.insertAdjacentElement('beforebegin', prevButton)
        dateElement.insertAdjacentElement('afterend', nextButton)
        dateElementParent.addEventListener('click', clickEvent => {
            if (![prevButton, nextButton].includes(clickEvent.target)) { return };
            let prevOrNext = clickEvent.target.id.split(".")[0],
                controlDate = sanitize.date(dateElement.value)
            switch(increment) {
                case "month":
                    dateElement.value = clickEvent.target === prevButton ? dateFuncs.formatDate( dateFuncs.addMonths(controlDate, -1), "mmddyyyy" ) : dateFuncs.formatDate( dateFuncs.addMonths(controlDate, 1), "mmddyyyy" ); break;
                case "day":
                    dateElement.value = clickEvent.target === nextButton ? dateFuncs.formatDate( dateFuncs.addDays(controlDate, -1), "mmddyyyy" ) : dateFuncs.formatDate( dateFuncs.addDays(controlDate, 1), "mmddyyyy" ); break;
            };
        });
    });
};
function closeDatePicker() { datepickerDiv()?.classList.add('hidden') };
function jQueryTableSortOrder(table, col=1, order='asc') { jQuery('#' + table).DataTable().order([col, order]).draw() }; // forced jQuery // no workaround :( //
//
//           highly specific operations           //
function addValueClassdoChange(ele, addValue, addClass, event) {
    ele = sanitize.query(ele)
    if (!ele) { return }
    addValue ? ele.value = addValue : 0
    addClass && ele.classList.add(addClass)
    event && doChange(ele)
};
function buttonContClick(buttonContainer, fnMap) {
	buttonContainer.addEventListener('click', clickEvent => {
		if (clickEvent.target.nodeName !== "BUTTON") { return };
		const fn = fnMap.get(clickEvent.target)
		if (!fn) { return };
    	fn();
    })
};
function checkTablesForBlankOrNo(memberData, memberDataObject, caseMemberTableChildren) {
	for (let member in memberData) {
		let thisMember = memberData[member]
		let noResponses = []
		for (let mdKey in memberDataObject) {
			let memberDataItem = memberDataObject[mdKey]
			if ('requiredFunc' in memberDataItem && !memberDataItem.requiredFunc(thisMember) ) { continue }
			if ( !thisMember[mdKey] ) { noResponses.push( "(" + memberDataItem.label + ")" )}
			else if ( (memberDataItem.keywords).includes(thisMember[mdKey]) ) { noResponses.push(memberDataItem.label) }
		};
		if (noResponses.length) { caseMemberTableChildren[member].children[1].appendChild( createNewEle('span', { classList: "float-right-imp", style: "color: var(--textColorNegative);", textContent: noResponses.join(', ') }) ) };
	};
};
function ifNoPersonUntabEndAndReadOnlyChange(member, end, change='') {
    if (member = sanitize.query(member)) {
        sanitize.query(end).tabIndex = "-1"
        if (!change) { return };
        change = sanitize.query(change)
        change.readOnly = true
        change.tabIndex = "-1"
    };
};
function formStoreEnterAutoNote({ caseIdVal, noteCategory, noteSummary, noteMessage, intendedPerson } = {}) {
    if ( !(/^[0-9]{1,8}$/).test(Number(caseIdVal)) ) { return };
    let autoCaseNote = JSON.stringify( ({ [caseIdVal]: { noteCategory, noteSummary, noteMessage, intendedPerson } }) );
    localStorage.setItem( "MECH2.note", autoCaseNote )
    window.open('/ChildCare/CaseNotes.htm?parm2=' + caseIdVal, '_blank')
};
function preventKeys(keyArray, ms=1500) {
    if (ms > 5000) { return };
    window.addEventListener('keydown', keyShortDisable)
    function keyShortDisable(keydownEvent) { if (keyArray.includes(keydownEvent.key)) { keydownEvent.preventDefault() } };
    setTimeout(() => { window.removeEventListener('keydown', keyShortDisable) }, ms)
};
function tableHasRecords(tableRef) {
    if (!tableRef || tableRef instanceof HTMLElement === false) { return undefined };
    return tableRef.closest('table')?.querySelector('tbody > tr')?.innerText !== "No records found"
};
//
//           add/change element styles           //
function addStyling(ele, styleObj) {
    if (!ele) { return };
    Object.entries(styleObj).forEach(([property, value] = []) => { ele.style[property] = value });
};
function doTableStyleToggle(invisElem, togClass) {
    function doToggle(element, togClass) { invisElem.classList.toggle(togClass); return '.' + [...invisElem.classList].join(', .') }
    let doToggleClass = doToggle(invisElem, togClass)
    let togClassList = doToggleClass.length > 1 ? ':not(' + doToggleClass + ')' : ''
    let evenOddStyle = ''
    for (let evenOdd of ['even', 'odd']) { evenOddStyle += ' & > :nth-child(' + evenOdd + ' of tr' + togClassList + ') { background: var(--table-' + evenOdd + '); }' }
    return 'html > body > div.container table.dataTable.toggledTable > tbody {' + evenOddStyle + ' }'
}; //sets style for every other row in a table, for visible rows only;
function pleaseWait(customText, progressBar) {
    let progressReport = createNewEle("div", { id: "progressReport", style: "margin: 10px; text-align: center;", textContent: customText ?? '' })
    if (progressBar) {
        progressBar = createNewEle("progress", { id: "progressBar", style: "display: block; margin: 10px;", value: "0" })
        progressReport.append(progressBar)
    };
    let popovertarget = createNewEle("dialog", { id: "popovertarget", popover: "manual", }); popovertarget.append(progressReport);
    document.body.insertAdjacentElement('afterbegin', popovertarget)
    popovertarget?.showPopover()
    return { progressBar, progressReport };
};
function thankYouForWaiting() {
    document.getElementById('inProgress')?.remove()
    document.getElementById('popovertarget')?.remove()
};
//
//           evalData to fetch and parse table data           //
async function evalData({caseProviderNumber = caseIdVal, pageName = thisPageNameHtm, dateRange = '', evalString = '', caseOrProvider = 'case'} = {}) { // evalData({ caseProviderNumber: '', pageName: '', dateRange: '', evalString: '', caseOrProvider: '', })
    const searchParams = new URLSearchParams()
    searchParams.append(caseOrProvider === "case" ? "parm2" : "providerId", caseProviderNumber)
    dateRange.length && searchParams.append("parm3", dateFuncs.parm3date(dateRange))
    let unParsedEvalData = (pageName === thisPageNameHtm && !dateRange)
        ? [...document.querySelectorAll('script')].find(scr => scr.textContent.indexOf('eval') > -1)?.getHTML()
        : await getEvalData(pageName, searchParams.toString()).catch(err => { console.trace(err) })
    if (!unParsedEvalData?.length) { return false };
    let parsedEvalData = await parseEvalData(unParsedEvalData).catch(err => { console.trace(err, unParsedEvalData); })
    if (evalString) { parsedEvalData = await resolveEvalData(parsedEvalData, evalString) }
    return parsedEvalData

    async function getEvalData(pageName, searchParamString) {
        if (countyInfo.info?.userAccessDenied?.includes(allPagesMap.get(pageName)?.parentId)) { return undefined };
        return await fetchHTML('/ChildCare/' + pageName + '?' + searchParamString)
    };
    function parseEvalData(dataObject) {
        return new Promise(resolve => {
            let parsedEvalData = {}
            let dataObjectMatches = dataObject.match(/eval\(\'\[\{.*?\}\]\'\)\;/g) ?? []
            dataObjectMatches.forEach((match, i) => {
                match = match
                    .replaceAll(/eval\(\'|\'\)\;/g,'')
                    .replaceAll(/:,/g, ':"",')
                match = ("ProviderSearch.htm").includes(thisPageNameHtm) ? match.replaceAll(/\\"/g, '"') : match.replaceAll(/\\'/g, "'")
                parsedEvalData[i] = sanitize.json(match)
            });
            resolve(parsedEvalData)
        });
    };
    function resolveEvalData(obj, prop) {
        if (!["Object", "String"].includes(getTypeof(obj))) throw 'resolveEvalData: obj is not of type object or prop is not of type string'
        prop = prop.replace(/\[(["'`])(.*?)\1\]/g, ".$2") // Replaces [] notation with dot notation
        return prop.split('.').reduce((prev, curr) => { return prev?.[curr] }, obj || self)
    };
};
async function forAwaitMultiCaseEval(listArray, pageName) {
    let { progressReport, progressBar } = pleaseWait('Please Wait... ', true)
    const evalObj = {}
    let listArrayLength = listArray.length
    for await (const [index, caseNum] of listArray.entries()) {
        let indexNumber = index+1
        progressReport.textContent = "Please wait... " + indexNumber + " of " + listArrayLength
        progressBar.value = (indexNumber/listArrayLength)
        evalObj[caseNum] = await evalData({ caseProviderNumber: caseNum, pageName: pageName }).then().catch(err => { console.trace(err); });
        if (!evalObj[caseNum]) { thankYouForWaiting(); snackBar('Error: Data fetch failed.', ''); return }
    };
    thankYouForWaiting()
    return evalObj
};
//
//           delay until condition is met; waitFor functions based on https://stackoverflow.com/a/61511955 //
function docReady(fn) {
    if (["complete", "interactive"].includes(document.readyState)) { setTimeout(fn, 1) }
    else { document.addEventListener("DOMContentLoaded", fn) }
};
function intervalCallbackLimited(callback, interval=100, x=1) {
    if (Number.isNaN(x)) { return };
    for (let i = 0; i < x; i++) {
        setTimeout(callback, i * interval);
    };
}; // intervalCallbackLimited(() => { alert('hit') }, 1000, 10);//=> hit...hit...etc (every second, stops after 10);

function unusedFunctionCollapseArea() {
// class TrackedMutationObserver extends MutationObserver { // https://stackoverflow.com/questions/63488834/how-to-get-all-active-mutation-observers-on-page // Replace MutationObserver with TrackedMutationObserver
//     static instances = []
//     constructor(...args) { super(...args); }
//     observe(...args) {
//         super.observe(...args);
//         this.constructor.instances.push(this)
//     }
//     disconnect() {
//         super.disconnect();
//         this.constructor.instances = this.constructor.instances.filter(instance => instance !== this);
//     }
//     static getActive() { return this.instances };
// };

// async function multiEvalData(listArray) { // work in progress
//     // const evalObj = {}
//     // for await (const [index, caseNum] of listArray.entries()) {
//     // }
//     // return evalObj
// };
// function intervalCallbackUntilTrueLimited(callback, interval=100, iterations=1) { // unused
//     if (Number.isNaN(iterations) || Number.isNaN(interval)) { return };
//     for (let i = 0; i < iterations; i++) {
//         setTimeout(checkIfTrue, i * interval);
//     };
//     function checkIfTrue() { if (callback) { return true } };
// };

// const waitUntil = (truthyCallback, interval = 100, timeout = 5000) => { // only used by unused waitForValue()
//     return new Promise((resolve, reject) => {
//         let timer;
//         const checkCondition = () => {
//             if (truthyCallback()) {
//                 clearInterval(timer);
//                 resolve();
//             };
//         };
//         timer = setInterval(checkCondition, interval);
//         setTimeout(() => {
//             clearInterval(timer);
//             reject(new Error("Timeout waiting for condition"));
//         }, timeout);
//     });
// };

// async function waitForValue(truthyCallback, interval, timeout) { // unused
//     let value = undefined;
//     // Simulate an async operation setting the value after some time
//     setTimeout(() => { value = "Hello World"; }, 2000);
//     console.log("Waiting for value...");
//     try {
//         await waitUntil(() => value !== undefined);
//         console.log("Value received:", value);
//     } catch (error) {
//         console.error(error.message);
//     };
// };

// function waitForTruthyInterval(truthyCallback, interval, iterations) { // unused
//     let intervalId;
//     let currentIteration = 1
//     function go() {
//         intervalId ??= setInterval(doCheck, 1000); // check if an interval has already been set up //
//     };
//     function doCheck() {
//         if (truthyCallback()) { stop(); return true }
//         iterations++
//     };
//     function stop() {
//         clearInterval(intervalId);
//         intervalId = null;
//     };
// };

// function triggerFnOnInputKeyupValuechanged(inputField, fn) { // unused
//     triggerFnOnInputValuechanged(inputField)
//     Array.from(["valuechanged", "keyup"], eventType => { inputField.addEventListener(eventType, fn) });
// };

// function triggerFnOnInputOrSelectChanged(ele) { // adds event trigger // on: input (user, program), select (program) // questionable if working //
//     if (!ele) { return };
//     const { get, set } = Object.getOwnPropertyDescriptor(ele.constructor.prototype, 'value');
//     Object.defineProperty(ele, 'value', {
//         get() { return get.call(this) },
//         set(newValue) {
//             set.call(this, newValue); // Set the actual value using the native setter //
//             this.dispatchEvent(new CustomEvent('valueassigned', { detail: newValue }));
//         },
//         configurable: true,
//         enumerable: true,
//     });
//     return ele;
// };

// function copyMailing() {
    // let providerData = document.getElementById('providerData'), providerType = providerData.children[3].firstElementChild.childNodes[2].innerText, providerName = providerData.firstElementChild.childNodes[4].innerText
    // if ( ["Legal Non-licensed", "MN DHS Licensed Family"].includes(providerType) ) { providerName = nameFuncs.commaNameObject(providerName).full }
    // if (document.getElementById('addrBillFormDisplay').value === "Site/Home") {
    //     let state = stateDataSwap.swapStateNameAndAcronym(document.getElementById('mailingSiteHomeState').value)
    //     let copyText = providerName + "\n" + document.getElementById('mailingSiteHomeStreet1').value + " " + document.getElementById('mailingSiteHomeStreet2').value + "\n" + document.getElementById('mailingSiteHomeCity').value + ", " + state + " " + document.getElementById('mailingSiteHomeZipCode').value
    //     navigator.clipboard.writeText(copyText);
    //     snackBar(copyText);
    // } else {
    //     let state = stateDataSwap.swapStateNameAndAcronym(document.getElementById('mailingState').value)
    //     let copyText = providerName + "\n" + document.getElementById('mailingStreet1').value + " " + document.getElementById('mailingStreet2').value + "\n" + document.getElementById('mailingCity').value + ", " + state + " " + document.getElementById('mailingZipCode').value
    //     navigator.clipboard.writeText(copyText);
    //     snackBar(copyText);
    // };
// }; // unused function, designed for provider addresses;
};

function intervalCheckElementForValue({ element, interval=100, iterations=1 }) {
    if (Number.isNaN(iterations) || Number.isNaN(interval)) { return };
    element = sanitize.query(element)
    return new Promise((resolve, reject) => {
        checkForValue()
        for (let i = 0; i < iterations; i++) {
            if (!element) { element = sanitize.query(element) }
            setTimeout(checkForValue, i * interval);
        };
        function checkForValue() { if (element?.value) { resolve(element.value) } }
    });
};
function waitForElmHeight(selectorStr) { // selector must be string;
    if (typeof selectorStr !== "string") { return };
    return new Promise(resolve => {
        let selectedElement = document.querySelector(selectorStr)
        if (selectedElement && selectedElement?.offsetHeight > 0) {
            return resolve(selectedElement);
        };
        const observer = new MutationObserver(mutations => {
            selectedElement = document.querySelector(selectorStr)
            if (selectedElement && selectedElement?.offsetHeight > 0) {
                observer.disconnect();
                resolve(selectedElement);
            };
        });
        observer.observe(document.body, { attributes: true, childList: true, subtree: true });
    });
};
function triggerFnOnInputValuechanged(inputEle, fn) { // adds event trigger // on: input (program) //
    if (!inputEle) { return };
    const { get, set } = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    Object.defineProperty(inputEle, 'value', {
        get() { return get.call(this) },
        set(newValue) {
            set.call(this, newValue); // Set the actual value using the native setter //
            this.dispatchEvent(new CustomEvent('valuechanged', { detail: newValue }));
        },
    });
    if (fn) { inputEle.addEventListener('valuechanged', fn) };
    return inputEle;
};
function triggerFnOnInputKeyupValuechangedDates(dateInputField, fnOnFullDate, fnOnPartialDate) {
    const checkIfDateInputLengthIs10 = () => dateInputField.value.length === 10
    triggerFnOnInputValuechanged(dateInputField)
    Array.from(["valuechanged", "keyup"], eventType => {
        dateInputField.addEventListener(eventType, event => {
            if (["Shift", "Tab"].includes(event.key)) { return };
            if ("/".includes(event.key)) { event.preventDefault(); return; };
            if (!checkIfDateInputLengthIs10() || !dateInputField.value) {
                if (fnOnPartialDate) { fnOnPartialDate() }; return;
            };
            fnOnFullDate();
        });
    });
};
function waitForTableCells(tableStr = 'table') { // table = 'table' or '#tableId', must be string;
    return new Promise((resolve, reject) => {
        if (typeof tableStr !== "string") { reject("waitForTableCells: Parameter 1 is not of type 'String'.") };
        let waitForTable = document.querySelector('div.dataTables_scrollBody > ' + tableStr)
        if (!waitForTable) { reject("waitForTableCells: Table not found on page.") };
        if ( waitForTable?.querySelector('tbody > tr > td:nth-child(2)') ) {
            resolve({ waitForTable, recordsFound: waitForTable.querySelector('tbody').children.length });
        } else {
            const observer = new MutationObserver(mutations => {
                if (waitForTable?.querySelector('tbody > tr > td:nth-child(2)')) {
                    observer.disconnect();
                    resolve({ waitForTable, recordsFound: waitForTable.querySelector('tbody').children.length });
                };
            });
            observer.observe(document.body, { childList: true, subtree: true, });
        };
    });
};
//
//           short duration display to user           //
function flashRedOutline(ele) {
    ele = sanitize.query(ele)
    if (!ele) { return };
    const redOutline = [{ outlineColor: "red", outlineWidth: "2px", }], redOutlineTiming = { outlineStyle: "solid", duration: 300, iterations: 10, }
    ele.animate(redOutline, redOutlineTiming)
};
function snackBar(sbText, title = "Copied!", textAlign = "left") {
    document.getElementById('snackBarDiv')?.remove()
    let snackBarDiv = createNewEle('div', { id: "snackBarDiv" })
    title !== "notitle" && snackBarDiv.appendChild( createNewEle('span', { classList: "snackBar-title", textContent: title }))
    sbText.split('\n').forEach( textLine => snackBarDiv.appendChild( createNewEle('span', { textContent: textLine }) ) )
    document.body.appendChild(snackBarDiv)
};
function userPrompt() {
    const popupHTML = createNewEle('dialog', { classList: 'helpOuter', style: 'max-width: 50%;', open: "" }).appendChild( createNewEle('div', { style: "display: flex; flex-direction: column; gap: .5em; align-items: center; padding: 1em;"}))
    const popupChildren = [ ['h2', { textContent: "Enter the reason for the supplemental approval.", style: "margin: 0;" }], [ 'textarea', { rows: "5", cols: "60" }, ], [ 'button', { id: "savePopup", textContent: "Save", classList: "cButton", style: "width: fit-content;" } ], ]
    .forEach( ([nodeName, options]=[]) => popupHTML.appendChild( createNewEle(nodeName, options)))
    document.body.appendChild(popupHTML.parentElement)
    popupHTML.parentElement.showModal()
    popupHTML.querySelector('#savePopup').addEventListener('click', () => { popupHTML.parentElement.remove() })
    // popupHTML.querySelector('#savePopup').addEventListener('click', ({ target: clickEventTarget } = {}) => { popupHTML.parentElement.remove() }) // not sure why the variable is declared...
};
function verbose() { if (!verboseMode) { return }; console.info( ...arguments, "  (Verbose line: " + ((new Error).stack.split('\n')[1].split(':').at(-2)-1) + ")" ) };
//
//           long duration display to user           //
function yellowTextBox(...yellowTextBoxArr) {
    let yellowBoxContainer = gbl.eles.formContainer?.insertAdjacentElement( 'afterbegin', createNewEle('div', { classList: "error_alertbox_new", innerHTML: "<style>@scope { strong { display: block; } }</style>" }) );
    yellowBoxContainer?.append(
        ...yellowTextBoxArr.map(message => {
            message.classList ??= "rederrortext"
            return createNewEle('strong', message)
        })
    );
    return yellowBoxContainer
};
function mec2enhancements() {
    const mec2functionEnhancementsDiv = ''
            + '<dialog class="helpOuter" id="mec2functionsEnhancementsDialog">'
                + '<ul class="helpInner" id="helpInner"></ul>'
                + '<div class="settingsButtons" id="mec2functionsEnhancementsButtons">'
                    + '<button class="cButton" type="button" autofocus id="mec2functionsEnhancementsClose">Close</button>'
                + '</div>'
            + '</dialog>'
    document.body.insertAdjacentHTML('beforeend', mec2functionEnhancementsDiv)
    let mec2functionsEnhancementsDialog = document.getElementById('mec2functionsEnhancementsDialog')
    !function mec2functionEnhancementsHTML() {
        let helpStyleSheet = addCSSStyleSheet()
        let mec2functionEnhancementsHTMLtext = mec2functionFeatures.map(feature => {
            if ("separator" in feature) { return "<li>____________pretend_this_is_a_separator____________</li>" }
            let animationButton = ("selector" in feature) ? '<span style="cursor: pointer;" class="playButton" data-animate-target="' + feature.selector + '">▶</span>' : '<span></span>'
            return "<li class='help-div'>" + animationButton + "<details name='mec2functionsHelp'><summary style='cursor: help; font-weight: bold;'>" + feature.title + "</summary><span>" + feature.desc.replace(/\<br\>/g, '</span><span>') + "</span></details></li>"
        }).join('');
        let helpInner = document.getElementById('helpInner')
        helpInner.insertAdjacentHTML('beforeend', mec2functionEnhancementsHTMLtext)
        helpInner.addEventListener('click', clickEvent => {
            if (!clickEvent.target.classList.contains('playButton')) { return }
            addPulsateAnimation(event.target.dataset.animateTarget, helpStyleSheet)
        });
    }();
    mec2functionsEnhancementsDialog.showModal()
    document.getElementById('mec2functionsEnhancementsClose')?.addEventListener( 'click', () => { mec2functionsEnhancementsDialog.remove() }, { once: true, });
    function addPulsateAnimation(selector, styleSheet) {
        let firstVisibleOfSelector = document.querySelector(selector)
        firstVisibleOfSelector.scrollIntoView({ behavior: "smooth", block: "nearest"})
        firstVisibleOfSelector.addEventListener( 'animationend', () => { styleSheet.replaceSync(""); }, { once: true } )
        styleSheet.replaceSync( selector + " { animation: shake-top 3.5s cubic-bezier(0.455, 0.030, 0.515, 0.955) 1 both; box-shadow: var(--highlightFocus) !important; }" );
        // helpStyleSheet.replaceSync( selector + " { animation: pulsate 0.5s linear 5 both; box-shadow: var(--highlightFocus) !important; }" ); ; alternative animation;
    };
};
function multiQuestionForm(formType="", formName, questionsAndIds={}) {
    let questionDialog = createNewEle('dialog'), questionContainer = createNewEle('div', { style: "padding: 20px;" }), questionForm = createNewEle('form', { id: 'mech2form', method: "dialog" }), formButtonDiv = createNewEle('div')
    let saveForm = createNewEle('button', { type: "submit", textContent: "Save", id: "saveForm", classList: "form-button" }), cancelForm = createNewEle('button', { type: "submit", textContent: "Cancel", id: "cancelForm", classList: "form-button" })
    questionDialog.append( questionContainer ); questionContainer.append( questionForm )
    questionForm.append( createNewEle('h2', { textContent: "Enter contact information for " + formName }) )
    Object.entries(questionsAndIds).forEach(([id, textContent]=[]) => { let questionDiv = createNewEle('div'), formInput = createNewEle('input', { id, type: "text" }); formInput.setAttribute('form', "mech2form"); questionDiv.append(createNewEle('label', { textContent }), formInput); questionForm.append(questionDiv) })
    questionForm.append( formButtonDiv )
    formButtonDiv.append( saveForm, cancelForm )
    document.body.append(questionDialog)
    questionDialog.showModal()
    questionForm.addEventListener('submit', formSubmit)
    function formSubmit(submitEvent) {
        switch (submitEvent.submitter.id) {
            case "saveForm": countyInfo.updateInfo(formType, Object.fromEntries( [...questionForm.querySelectorAll('input')].map(ele => [ele.id, ele.value]) ) ); break;
            case "cancelForm": snackBar("Settings not saved", 'notitle'); questionForm.reset(); break;
        }
    };
    document.body.addEventListener('click', dialogClick)
    function dialogClick(clickEvent) {
        if (clickEvent.target !== questionDialog) { return };
        questionDialog.close()
        document.body.removeEventListener('click', dialogClick)
        snackBar("Settings not saved", 'notitle')
    };
};
// let formType = "billingForm", formName = "Billing Form"; multiQuestionForm(formType, formName, { userName: "Worker or Team name:", userPhone: "Phone number: ", mailingStreet1: "Address Line 1:", mailingStreet2: "Address Line 2 (optional):", mailingCSZ: "Mailing City, State Zip:" }) // { userName: "a", userPhone: "b", mailingStreet1: "c", mailingStreet2: "e", mailingCSZ: "d" }
//
//           clipboard functions           //
function contextmenuCopy(contextmenuEvent) {
    if (!["TD", "A", "SPAN"].includes(contextmenuEvent.target.nodeName)) { return };
    contextmenuEvent.preventDefault()
    copy(contextmenuEvent.target.innerText, contextmenuEvent.target.innerText, "Copied", "center")
};
function copy(clipText, sbText, sbTitle, sbAlign) {
    navigator.clipboard.writeText(clipText)
    sbText?.length > 0 && snackBar(sbText, sbTitle ?? 'notitle', sbAlign ?? 'left')
};
async function copyFormattedHTML(formattedHTML, doSnackBar=true) {
    const htmlBlob = new Blob([formattedHTML], { type: "text/html" });
    const data = new ClipboardItem({ "text/html": htmlBlob, });
    await navigator.clipboard.write([data]);
    doSnackBar && snackBar('Copied!', 'notitle');
};
function formatHTMLtoCopy({ htmlCode, extraStyle='', addTableStyle=true, removeStyles=true } = {}) {
    if (typeof htmlCode === "object") {
        Array.from(htmlCode.querySelectorAll('label'), ele => {
            if (!ele.nextElementSibling) { return };
            ele.insertAdjacentHTML('beforebegin', '<!--[if (gte mso 9)|(IE)]><table class="noBorder label"><tr><td><![endif]-->')
            ele.insertAdjacentHTML('afterend', '<!--[if (gte mso 9)|(IE)]></td><td><![endif]-->')
            ele.nextElementSibling.insertAdjacentHTML('afterend', '<!--[if (gte mso 9)|(IE)]></td></tr></table><![endif]-->')
        });
        htmlCode = htmlCode.outerHTML
    };
    let tableStyle = "table { border: solid green 1.5pt !important; white-space: nowrap; table-layout: fixed; border-collapse: collapse; line-height:1; margin: 0in; }"
    + " td, th { padding: 2px 10px; margin: auto; text-wrap: nowrap; }"
    + " thead td, th { font-weight: 700; background: #07416f; color: white; }"
    + " table tbody td { color: black; background: white; }"
    + " .noBorder { border: none !important; margin: 0in !important; padding: 0 !important; text-align: left; }"
    let baseStyle = "body { font-size: 14pt; font-family: Calibri, sans-serif !important; mso-line-height-rule:exactly; line-height: 14pt; margin: 0in !important; }"
    + " .hidden { display: none !important; }"
    + " .center { text-align: center; }"
    + " p, span, td, tr, th, tbody, thead, table { margin: 0in !important; }"
    htmlCode = htmlCode.replace(/\n|\t|&nbsp;|<br>| >/g, '').replace(/ *onkeypress=".+?" */ig, ' ').replace(/aria-(label|controls|describedby|live)=".+?"/ig, '').replace(/(class="sorting"|rowspan="1"|colspan="1")/ig, '').replace(/label>/ig, 'b>') // fixing/removing extra code
    htmlCode = removeStyles ? htmlCode.replace(/style=(".*?"|'.*?')/ig, ' ') : htmlCode
    let style = '<style type="text/css">' + [ baseStyle, (addTableStyle ? tableStyle : ''), extraStyle ].join(' ') + '</style>'
    htmlCode = htmlCode.replace(/\s+/g, ' ')
    htmlCode = htmlCode.replace(/<p><\/p>/gi,'<p style="margin: 0in !important; line-height: 14pt !important;">&nbsp;&nbsp;&nbsp;&nbsp;</p>') // inserting dummy characters so that Outlook formats properly //
    return style + htmlCode
};
async function getClipboardText() { return await navigator.clipboard.readText() };
//
//           return value, no page changes           //
function addToNewArrInObj(obj, arrayName, value) {
    if (!value) { return };
    if (!obj[arrayName]) { obj[arrayName] = []}
    if (obj[arrayName].includes(value)) { return };
    obj[arrayName].push(value)
};
function arrangeElements(elementArray) {
	const validArray = arrToCheck => Array.isArray(arrToCheck) && arrToCheck.length > 0
    if (!validArray(elementArray)) { return };
	return elementArray.map((item, i, arr) => validArray(item) ? subLevels(item, arr[i-1]) : item ).filter(e=>e)
	function subLevels(eleArr, parent) {
		eleArr.forEach((item, i) => {
			let newParent = Array.isArray(item) ? parent.lastElementChild : parent
			validArray(item) ? subLevels(item, newParent) : newParent.appendChild(item)
		});
	};
};
function arraysEqual(a, b) {
    if (a == null || b == null || a.length !== b.length) { return false };
    if ( (JSON.stringify(a) === JSON.stringify(b)) || (a === b) ) { return true };
    for (let i = 0; i < a.length; ++i) {
        if (a[i] !== b[i]) { return false };
    };
    return true;
};
function beforeunloadFunction(beforeunloadEvent) { beforeunloadEvent.returnValue = "windowUnload"; return "windowUnload"}; // prompts for confirmation for leaving page //
function convertFromAHK(ahkString) { // don't decode at this step - string may contain newlines which breaks JSON //
    ahkString = ahkString.split('AHKJSON')[1].replace(/(%(?![A-Z0-9]))/g, "%25") // Failsafe if AHK fails to encode % as %25 //
    return sanitize.json(ahkString);
};
function convertLineBreakToSpace(string) { return string.replace(/([a-z]+-)\n([a-z])/g, '$1$2').replace(/([\S]) *\n([a-z])/g, '$1 $2'); }; // Expects text to have capitals at the start of sentences. No capital = combine //
function elementObjFromIds(...idList) {
	return Object.fromEntries( idList.flat(Infinity).map(item => [item, document.getElementById(item)]) );
};
function elementValueObjFromIds(idObject, ...idList) {
    idList = Array.isArray(idObject) ? idObject : typeof idObject === "string" ? [ idObject, ...idList ] : idList
    return Object.fromEntries( idList.flat(Infinity).map(item => [item, idObject?.[item]?.value ?? document.getElementById(item)?.value]) );
};
async function fetchHTML(url, filterEle, textOrElement) {
    return await fetch(url).then(response => {
        if (!response.ok) { throw new Error(`HTTP error! status: ${response.status}`) }
        return response.text();
    }).then(htmlContent => {
        if (!filterEle) { return htmlContent };
        const tempHTML = document.createElement('html')
        tempHTML.innerHTML = htmlContent
        return textOrElement === "element" ? tempHTML.querySelector(filterEle) : tempHTML.querySelector(filterEle)?.outerHTML
    }).catch(error => { console.error('There was a problem with the fetch operation:', error) });
};
function findPeriodOptionContainingDate(selectElement, compareDate) {
    return Array.from(selectElement.children)
        .find( e => e.value.replace(/\D/g, '') === findPeriodContainingDate(compareDate) )
    // let periodDates = findPeriodContainingDate(compareDate)
    // return Array.from(selectElement.children).find(e => e.value.replace(/\D/g, '') === periodDates)
};
function findPeriodContainingDate(date) {
    let baseDate = 1724043600000
    date = sanitize.date(date, "number")
    while (baseDate <= date) { baseDate = dateFuncs.addDays(baseDate, 14) };
    return dateFuncs.parm3date(dateFuncs.formatDate(dateFuncs.addDays(baseDate, -14), 'mmddyyyy') + dateFuncs.formatDate(dateFuncs.addDays(baseDate, -1), 'mmddyyyy'))
};
function getTypeof(testSubject) {
    switch(true) {
        case (typeof testSubject === "string"): return "String";
        case !testSubject: return "Null";
        case Number(testSubject): return "Number";
    };
    return String(testSubject.constructor).match(/(?<=function )[A-Za-z]+(?=\(\))/)?.[0];
};// Will return Number, Null, String, Array, Object, Date, HTMLBodyElement, HTMLScriptElement, etc.
async function getWorkerName() {
    if (!caseIdVal || selectPeriodDates.parm3) { return "" };
    let workerData = await evalData({caseProviderNumber: caseIdVal, pageName: "CaseWorker.htm", dateRange: selectPeriodDates.parm3, evalString: '0', caseOrProvider: 'case'});
    return nameFuncs.commaNameObject(workerData.find(data => data.progId === "CC")?.workerName).full ?? ""
};
function h4list() { // h4elementText: { h4element, indexNumber, siblings }
    class h4object {
        constructor(h4) {
            this.h4 = h4;
            this.text = h4.innerText.replace(/\W/g, '').toLowerCase();
            this.siblings = (function(h4details) {
                let h4nextSiblings = []
                for (let child of h4details.h4.parentElement.children) {
                    if ( child === h4details.h4 || ['SCRIPT', 'STYLE', 'BR', 'NAV'].includes(child.nodeName) ) { continue }
                    if (!child || child.nodeName === "H4") { break }
                    h4nextSiblings.push(child)
                };
                return h4nextSiblings
            })(this)
            return this
        };
    };
    let h4objectsQuery = [...document.getElementsByTagName('h4')]
    let h4objectsObj = {}
    h4objectsQuery.forEach(h4 => {
        let h4collection = new h4object(h4)
        h4objectsObj[h4collection.text] = h4collection
    });
    return h4objectsObj;
};
function inCurrentBWP( compareDate = Date.now() ) {
    compareDate = sanitize.date(compareDate, "number")
    if (Number.isNaN(compareDate)) { return false }
    if ( inRange( compareDate, sanitize.date(selectPeriodDates.start, "number"), sanitize.date(selectPeriodDates.end, "number") ) ) { return dateFuncs.formatDate(compareDate, "mmddyyyy") }
    else { return false };
};
function inRange(x, min, max) { return Number(x).isNan ? undefined : x >= min && x <= max };
function getChildNum(childEle) { return ( 'rowIndex' in childEle ? (childEle?.rowIndex -1) : [...childEle?.parentElement.children].indexOf(childEle) ) ?? undefined };
function getCleanTdText(td) { return Array.from(td.childNodes)?.reduce((a, b) => a + (b.nodeName === "#text" ? b.textContent : ''), '') }; // must be .textContent
function reduceArrToUniques(reduceArray=[]) {
    return reduceArray.reduce((accumulator, currentValue) => {
        let areValuesEqual = Array.isArray(currentValue) ? accumulator.some(accum => arraysEqual(accum, currentValue)) : accumulator.includes(currentValue)
        if (!areValuesEqual) { accumulator.push(currentValue) }
        return accumulator;
    }, []);
};
function removeBlankKeys(obj) { Object.keys(obj).forEach(key => { if (!obj[key]?.length && !obj[key]) { delete obj[key] } }); return obj; };
function tableHasData(table) { return !!sanitize.query(table)?.querySelector('tbody > tr > td:nth-child(2)') };
function walkToTableRow(ele) {
    if (!sanitize.query(ele)) { return };
    while ( !["TR", "TBODY"].includes(ele.nodeName) ) { ele = ele.parentElement }
    if (["TBODY", "THEAD", "TABLE"].includes(ele.nodeName)) { return undefined }
    return ele;
};
//
//           return value to operate on page           //
function addCSSStyleSheet(rules) {
    rules = convertToJoinedStr(rules, " ")
    const newStyleSheet = new CSSStyleSheet();
    rules && newStyleSheet.replaceSync(rules)
    document.adoptedStyleSheets.push(newStyleSheet)
    return newStyleSheet;
};
function addTertMulti(...elementArr) { elementArr.forEach(node => node instanceof HTMLElement ? gbl.eles.tertiaryActionArea.appendChild(node) : gbl.eles.tertiaryActionArea.appendChild( createNewEle(node[0], node[1])) )};
function addTertEle(node, attribObj={}) { return node instanceof HTMLElement ? gbl.eles.tertiaryActionArea.appendChild(node) : gbl.eles.tertiaryActionArea.appendChild( createNewEle(node, attribObj)) };
function createNewEle(nodeName, attribObj={}, dataObj={}) {
    let newEle = Object.assign(document.createElement(nodeName), attribObj);
    Object.entries(dataObj)?.forEach(([dataName, dataValue] = []) => { newEle.dataset[dataName] = dataValue })
    return newEle;
};
function convertToJoinedStr(tbj, joiner) {
    let tbjType = getTypeof(tbj)
    switch(tbjType) {
        case "String": return tbj;
        case "Object": return Object.values(tbj).join(joiner);
        case "Array": return tbj.join(joiner);
    };
};
function createSlider({ textContent, title, id, checked, fontSize, classes: extraClasses, styles: extraStyles } = {}) {
    let sliderContainer = createNewEle('div', { classList: ["toggle-slider", extraClasses].flat().join(' '), style: extraStyles }), sliderCheckbox = createNewEle('input', { type: "checkbox", id, checked })
    sliderContainer.append(
        ...arrangeElements(
            [createNewEle('label', { title, textContent }),
             createNewEle('label', { classList: "switch", style: (fontSize && "font-size: " + fontSize + ";") }),
             [sliderCheckbox,
              createNewEle('span', { classList: "slider round" })
             ]
            ]
        )
    );
    return { container: sliderContainer, checkbox: sliderCheckbox };
};
function createTooltip(textContent, locationClass, addedStyle) {
    let toolTipSpan = createNewEle( 'span', { classList: 'tooltips', style: ['margin-left: 5px;', addedStyle].join(''), textContent: 'ⓘ' })
    toolTipSpan.append( createNewEle( 'span', { classList: 'tooltips-text tooltips-' + locationClass, textContent }), )
    return toolTipSpan
};
// function htmlToEle(htmlString) { return htmlString.replace(/([a-z]+)=['"]([a-z -]+)['"]/gi, "$1: '$2', ").replace(/class:/, 'classList:').replace(/>(.+)<\//, "textContent: '$1', </").replace(/<([a-z]+)/, "'$1', {").replace(/<\/[a-z]+>/, "}") };
function htmlToEleRegEx(htmlText) {
    let nodeName = htmlText.match(/<(?<nodeName>.+?)[> ]/)?.groups?.nodeName, inQuotes = `=["'](?<strMatch>[^'"]+)['"]`
    let htmlRegEx = { id: 'id' + inQuotes, classList: 'class' + inQuotes, style: 'style' + inQuotes, tabIndex: 'tabindex' + inQuotes, title: 'title' + inQuotes, textContent: '>(?<strMatch>[^<>]*)<' }
    let htmlObj = Object.entries(htmlRegEx).map(([name, regex] = []) => { let regExMatch = htmlText.match(new RegExp(regex, "i"))?.groups?.strMatch; return regExMatch ? [ name, "'" + regExMatch + "'" ] : undefined }).filter(notBlank => notBlank).map(item => item.join(': ')).join(', ');
    htmlObj = htmlObj ? ', { ' + htmlObj + ' }' : ''
    htmlText = 'createNewEle("' + nodeName + '"' + htmlObj + ')'
    navigator.clipboard.writeText(htmlText); return htmlText;
};
!function mapTableWithHeaders() {
    Array.from(document.querySelectorAll('.dataTables_scrollBody'), table => {
        let tableHead = table.previousElementSibling?.querySelector('thead tr')
        tableHead?.addEventListener('contextmenu', contextmenuEvent => {
            contextmenuEvent.preventDefault()
            let tableMap = Array.from(
                table.querySelectorAll('tbody > tr'), tr => Array.from(
                    tr.children, td => td.textContent?.trim()
                )
            );
            tableMap.unshift( Array.from(tableHead.children, td => td.textContent?.trim()) );
            tableMap = arrToExcel(tableMap)
            copy(tableMap, "Copied table data with headers.", "notitle")
        });
    });
}();
function arrToExcel(arr) { return arr.map(row => row.join('\t')).join('\r\n') };
//
//           perform basic operations on page, return created element or nothing. some replacements for jQuery           //
function addToFooter(...feet) {
    feet = Array.isArray(feet[0]) ? feet.flat() : [feet]
    gbl.eles.footerLinks.append( ...feet.map(([ href, textContent, target="_blank", title="", classList="" ] = []) => [ gbl.eles.separator(), createNewEle('a', { href, target, title, classList, textContent }) ]).flat() );
};
function clearStorageItems(storage = "both") {
    if (["session", "both"].includes(storage)) { Object.keys(sessionStorage).forEach(ssKey => { if ( (/actualDateSS|processingApplication|providerEndings|providerStart|storePMIandCSnotes|storeOldNotes|earliestEditPeriod|copayDist/).test(ssKey) ) { sessionStorage.removeItem(ssKey) } }) };
    if (["local", "both"].includes(storage)) { Object.keys(localStorage).forEach(lsKey => { if ( (/caseTransfer|autnoteDetails|copiedNote/).test(lsKey) ) { localStorage.removeItem(lsKey) } }) };
};
async function clickTableOnLoad() {
    waitForTableCells().then(({ waitForTable } = {}) => {
        waitForTable?.querySelector('tbody > tr').click()
    });
};
function doWrap({ target, nodeName='div', attributes={} }={}) {
    target = target.nodeName === "#text" ? target : sanitize.query(target)
    const wrappingElement = createNewEle(nodeName, attributes);
    target.replaceWith(wrappingElement);
    wrappingElement.append(target);
    return wrappingElement;
};
function doToggle(elOrArray) {
    Array.from(elOrArray, el => {
        el = sanitize.query(el)
        if (el.style.display === 'none') { el.style.display = '' }
        else { el.style.display = 'none' };
    });
};
function doUnwrap(ele) { ele = sanitize.query(ele); ele.parentElement.outerHTML = ele.parentElement.innerHTML; return ele; };
function insertTextAndMoveCursor(textToInsert, activeEle) {
    activeEle = activeEle ? sanitize.query(activeEle) : document.activeElement
    let activeEleSelectStart = activeEle.selectionStart
    if (!activeEle || !["TEXTAREA", "INPUT"].includes(activeEle.nodeName) ) { return };
    activeEle.value = activeEle.value.slice(0, activeEleSelectStart)
        + textToInsert
        + activeEle.value.slice(activeEle.selectionEnd)
    textSelect(activeEle, activeEleSelectStart + textToInsert.length);
    function textSelect(element, start, end) { //moves cursor to selected position (start) or selects text between (start) and (end);
        element.focus();
        element.setSelectionRange(start, (end ?? start));
    };
};
async function listPageLinksAndList(rowAndPageArrays = [{ listPageParm2Col: "", listPageParm2Static: "", listPageLinkTo: "", listPageParm3Col: "", listPageReplace: [], listPageSetIds: 0 }]) {
    let trNumberArray = []
    let trNumberObject = {}
    await waitForTableCells()
    rowAndPageArrays.forEach( ({ listPageParm2Col, listPageParm2Static, listPageLinkTo, listPageParm3Col, listPageReplace, listPageSetIds } = {}) => {
        let tRows = [...document.querySelector('tbody').children]
        if (!listPageLinkTo) { return };
        tRows.forEach(tRow => {
            let tRowChildren = tRow.children
            let colTextToReplace = listPageParm2Static ? listPageParm3Col : listPageParm2Col
            let listPageParm2Val = listPageParm2Static ? listPageParm2Static : tRowChildren[listPageParm2Col].innerText
            if (listPageSetIds) { tRow.id = listPageParm2Val }
            trNumberArray.push(listPageParm2Val)
            let param2Name = ( listPageLinkTo.indexOf("Provider") !== 0 || listPageLinkTo.indexOf("ProviderNotices") === 0) ? "parm2" : "providerId"
            let parm3 = !listPageParm3Col ? ''
            : "&parm3=" + ( !listPageReplace.length ? tRowChildren[listPageParm3Col].innerText : tRowChildren[listPageParm3Col].innerText.replace(new RegExp(listPageReplace[0], listPageReplace[1]), listPageReplace[2]) )
            tRowChildren[colTextToReplace].innerHTML = '<a target="_blank" href="/ChildCare/' + listPageLinkTo + '.htm?' + param2Name + '=' + listPageParm2Val + parm3 + '">' + tRowChildren[colTextToReplace].innerText + '</a>'
            trNumberObject[listPageParm2Val] = tRow
        });
    });
    return trNumberObject;
};
function renameTheaders(theader, renameMap) {
    let theaderChildren = theader?.children
    if (!theaderChildren) { return };
    Array.from(theaderChildren, th => { let thText = th.textContent.trim(); th.textContent = renameMap.get(thText) ?? thText });
};
function resetTabIndex(excludedListString) {
    const nonResetPages = ["CaseSpecialLetter.htm", "CaseLumpSum.htm"]
    if (nonResetPages.includes(thisPageNameHtm)) { return };
    Array.from(document.querySelectorAll('form .panel-box-format :is(.form-control, .form-button):not([type=hidden])'), ele => ele.removeAttribute('tabindex'))
};
function selectPeriodReversal(selectPeriodEleToReverse = gbl.eles.selectPeriod) { // don't iife
    selectPeriodEleToReverse = sanitize.query(selectPeriodEleToReverse)
    if (!selectPeriodEleToReverse || selectPeriodEleToReverse.disabled) { return };
    selectPeriodEleToReverse.innerHTML = [...selectPeriodEleToReverse.children].reverse().map(ele => ele.outerHTML).join('')
};
function tabIndxNegOne(elementStringList) { queueMicrotask(() => { Array.from(sanitize.query(elementStringList, true), ele => { ele.tabIndex = '-1' }) }) };
const tableRowSelection = {
    select(storedTable = 'table', scroll=0) {
        let storedTableRow = sanitize.json(sessionStorage.getItem('selectedTableRow')) ?? { rowOrVal: 0 }
        waitForTableCells(storedTable).then(({ waitForTable, recordsFound } = {}) => {
            if (!waitForTable || recordsFound < 2) { return };
            sessionStorage.removeItem('selectedTableRow')
            if ( storedTableRow === undefined || (storedTableRow.clearEle !== undefined && document.getElementById(storedTableRow.clearEle)?.value !== storedTableRow.clearVal) ) { return };
            let foundRow = storedTableRow.rowOrVal < 999 ? waitForTable.children[1].children[storedTableRow.rowOrVal] : Array.from(waitForTable.children[1].children).find(row => row.textContent.indexOf(storedTableRow.rowOrVal) > -1)
            if (!foundRow) { return };
            foundRow.click()
            if (storedTableRow < 5 || !scroll) { return };
            let tableParams = waitForTable.parentElement.getBoundingClientRect(), rowParams = foundRow.getBoundingClientRect()
            if (rowParams.top < tableParams.top || rowParams.bottom > tableParams.bottom) { foundRow.scrollIntoView({ behavior: "smooth", block: "center", container: "nearest" }) }
        }).catch(err => { console.error(err) })
    },
    store({ storeTable = 'table', rowOrValToSearch = 'row', clearEle = undefined, clearVal = undefined } = {}) {
        let rowOrVal = ( rowOrValToSearch === "row" ? getChildNum(sanitize.query(storeTable + ' .selected') ) : rowOrValToSearch ) ?? 0
        sessionStorage.setItem( 'selectedTableRow', JSON.stringify({ rowOrVal, clearEle, clearVal }) )
    },
};
function tbodiesFocus(elementToFocus, tablesForFocus) {
    elementToFocus = sanitize.query(elementToFocus)
    if (!elementToFocus) { return };
    tablesForFocus = tablesForFocus ? sanitize.query(tablesForFocus) : document.querySelectorAll('tbody')
    Array.from(tablesForFocus, ele => { ele?.addEventListener('click', clickEvent => { tbodyFocusEvent(clickEvent, elementToFocus) }) });
};
function tbodyFocusNextEdit() {
    if (!appModeNotEdit) { return };
    let next = document.getElementById('next'), wrapUpDB = document.getElementById('wrapUpDB'), tbody = document.querySelector('tbody')
    // tbody?.addEventListener('contextmenu', contextmenuCopy)
    tbody?.addEventListener('click', clickEvent => { tbodyFocusEvent( clickEvent, (next?.disabled === false ? next : wrapUpDB) ) })
};
function tbodyFocusEvent(clickEvent, focusTarget) {
    if (clickEvent.altKey || clickEvent.shiftKey) { return };
    setTimeout(() => {
        if (document.getSelection().toString()) { return };
        eleFocus(focusTarget)
    }, 300);
};
function toggleVisible(element, trueFalse) {
    element = Array.isArray(element) ? element : element instanceof NodeList ? [...element] : [element]
    element.forEach( ele => { ele = sanitize.query(ele); ele.style.visibility = trueFalse ? 'visible' : 'hidden' } );
};
function unhideElement(element, trueFalse) { (Array.isArray(element) || element instanceof NodeList ? [...element] : [element]).forEach( ele => { ele = sanitize.query(ele); trueFalse ? ele.classList.remove('hidden') : ele.classList.add('hidden') } ); }; // true to remove hidden, false to add hidden;
//
// \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\ FUNCTION_LIBRARY SECTION END /////////////////////////////////////////////////////////////////////////////////////////////
// 〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓
!function Login_ChangePassword() {
    if (!["Login.htm", "ChangePassword.htm", "ChildCare/"].includes(thisPageNameHtm)) { return }; // Looks dumb, but catches if there's no Page.htm, which can only happen when logging in.
    let userId = document.getElementById('userId'), terms = document.getElementById('terms'), password = document.getElementById('password')
    if (rederrortextContent.find(arrItem => arrItem.indexOf("Password has expired.") > -1)) {
        focusEle = password
        return;
    };
    if (countyInfo.info?.userIdNumber && terms) {
        userId.value = countyInfo.info?.userIdNumber;
        terms.click();
        focusEle = password
    } else {
        focusEle = userId
    };
}(); // SECTION_END Log_in;
//
if (countyInfo.info?.navOnly) { return };
//
let earliestSavePeriodStart //= saveEditPeriodToSessionStorage()
function saveEditPeriodToSessionStorage() {
    const earliestSavedPeriodStart = sessionStorage.getItem('MECH2.earliestEditPeriod.' + caseIdVal), selectPeriodDatesStartParse = Date.parse(selectPeriodDates.start)
    if (gbl.eles.wrapUp?.disabled && !earliestSavedPeriodStart) { return { currentPeriod: undefined, periodStartDate: undefined }; }
    else if (gbl.eles.wrapUp?.disabled === false) {
        if (earliestSavedPeriodStart === undefined) { newEarliestDate(selectPeriodDates.range); return { currentPeriod: true, periodStartDate: selectPeriodDates.start }; };
        if (selectPeriodDatesStartParse > earliestSavePeriodStart || selectPeriodDatesStartParse == earliestSavePeriodStart) { return { currentPeriod: true, periodStartDate: selectPeriodDates.start }; } // sessionStorage will return string //
        else if (selectPeriodDatesStartParse < earliestSavePeriodStart) { return { currentPeriod: false, periodStartDate: dateFuncs.formatDate(earliestSavedPeriodStart, "mmddyyyy") }; }
    };
    function newEarliestDate(dateRange) { sessionStorage.setItem('MECH2.earliestEditPeriod.' + caseIdVal, dateRange) };
};
//======================== Actual_Date Section_Start =================================
const actualDate = {
    dateField: document.getElementById('actualDate') ?? document.querySelector('#employmentActivityBegin, #activityPeriodStart, #activityBegin, #ceiPaymentBegin, #paymentBeginDate, #applicationReceivedDate, #bSfEffectiveDate') ?? document.getElementById('effectiveDate') ?? undefined,
    get _actualDateMatch() {
        if (!this.dateField) { return undefined };
        let actualDateParsed = sanitize.json( sessionStorage.getItem('actualDateSS') )
        if (!actualDateParsed) { return undefined };
        let { adCaseNum, adDate } = actualDateParsed
        if (![caseIdVal, "noCaseNumberYet"].includes(adCaseNum) ) { return false };
        if (adCaseNum === "noCaseNumberYet" && caseIdVal) { // change undefined to caseIdVal //
            this._setActualDateToSS({ adCaseNum: caseIdVal, adDate, })
            return { adCaseNum: caseIdVal, adDate, };
        };
        return actualDateParsed;
    },
    _setActualDateToSS({ adCaseNum, adDate } = {}) {
        sessionStorage.setItem('actualDateSS', '{"adCaseNum":"' + adCaseNum + '", "adDate":"' + adDate + '"}' );
    },
    _actualDateMatches({ adDate, adCaseNum } = {}) {
        if (editMode && gbl.eles.quit) { gbl.eles.quit.addEventListener('click', () => { clearStorageItems('session'); return; }) }
        if (gbl.eles.submitButton?.id === "caseInputSubmit") { // field for user to manually edit Actual Date;
            let userInputActualDate = createNewEle('input', { id: 'userInputActualDate', classList: 'form-control', style: 'width: var(--dateInput);', }), actualDateTooltip = createNewEle( 'span', { id: 'actualDateTooltip', classList: 'tooltips', style: 'height: 1lh;', })
            gbl.eles.submitButton.insertAdjacentElement( 'afterend', createNewEle('div', { classList: 'float-right-imp', style: 'display: flex; align-items: center;', }) ).append( createNewEle('label', { textContent: 'Actual Date: ', }), userInputActualDate )
            userInputActualDate.addEventListener( 'click', () => document.getElementById('actualDateTooltip')?.remove() )
            userInputActualDate.value = adDate
            userInputActualDate.addEventListener('blur', blurEvent => {
                let userActualDateValue = blurEvent.target.value
                if (!userActualDateValue) { sessionStorage.removeItem('actualDateSS'); return; }
                let userActualDateValueNumber = sanitize.date(userActualDateValue, "number")
                if (isNaN(userActualDateValueNumber)) {
                    userInputActualDate.classList.add('red-outline');
                    userInputActualDate.insertAdjacentElement('afterend', actualDateTooltip )
                        .appendChild( createNewEle('span', { classList: 'tooltips-text tooltips-bottomleft narrow', style: 'visibility: visible; opacity: 1;', textContent: 'Warning: Date not valid.', }) );
                    return;
                };
                let dateInCurrentPeriod = inCurrentBWP(userActualDateValueNumber)
                if (dateInCurrentPeriod) {
                    userInputActualDate.classList.remove('red-outline')
                    this._setActualDateToSS({adCaseNum: caseIdVal, adDate: dateInCurrentPeriod, adField: this.dateField.id})
                } else {
                    userInputActualDate.classList.add('red-outline');
                    userInputActualDate.insertAdjacentElement('afterend', actualDateTooltip )
                        .appendChild( createNewEle('span', { classList: 'tooltips-text tooltips-bottomleft narrow', style: 'visibility: visible; opacity: 1;', textContent: 'Warning: Date not in the current period.', }) )
                };
            });
        }
        if (!editMode || !this.dateField) { return };
        if (!this.dateField.value) { this.dateField.value = adDate } // Actual date field being filled //
        else if ( "CaseAddress.htm".includes(thisPageNameHtm) && gbl.eles.edit?.disabled && this.dateField.value !== adDate ) { // CaseAddress only, edit/app mode. //
            gbl.eles.useActualDate = createNewEle('button', { type: 'button', id: 'useActualDate', style: 'margin-left: 20px;', classList: 'cButton sidePadding', textContent: 'Use: ' + adDate })
            this.dateField.parentElement.insertAdjacentElement( 'afterend', gbl.eles.useActualDate )
            let subsidizedHousing = document.getElementById('subsidizedHousing')
            gbl.eles.useActualDate.addEventListener('click', () => {
                this.dateField.value = adDate;
                let focusTarget = !subsidizedHousing.value ? subsidizedHousing : gbl.eles.save
                eleFocus(focusTarget)
            });
        };
    },
    _dateStorage() {
        let actualDateMatch = this._actualDateMatch
        if (actualDateMatch) { this._actualDateMatches(actualDateMatch) }
        if ( actualDateMatch || !editMode || !this.dateField || !actualDateMatch instanceof HTMLInputElement || this.dateField.disabled || this.dateField.value ) { return };
        if ( !"CaseApplicationInitiation.htm".includes(thisPageNameHtm) ) {
            let inCurrentPeriod = inCurrentBWP()
            if (inCurrentPeriod) { this.dateField.value = inCurrentPeriod }
        };
        gbl.eles.save?.addEventListener('click', () => {
            if (this.dateField.value.length !== 10) { return };
            let adcaseIdVal = caseIdVal ?? "noCaseNumberYet"
            this._setActualDateToSS({ adCaseNum: adcaseIdVal, adDate: this.dateField.value })
        });
    },
}; //======================== Actual_Date Section_End =================================
if (!iFramed && ( caseIdVal || "CaseApplicationInitiation.htm".includes(thisPageNameHtm) ) && countyInfo.userSettings?.actualDateStorage) { actualDate._dateStorage() };
//======================== Actual_Date Section_End =================================

// 〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓
// ////////////////////////////////////////////////////////////////////////// PAGE_SPECIFIC_CHANGES SECTION START \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\
// !function pageSpecificChanges() { try {
!async function _CaseList_Pages() {
    if (thisPageNameHtm.indexOf("CaseList") === -1) { return };
    const subprogramMap = new Map([
        ["Transition Year", "TY"],
        ["Transition Year Extension", "TYE"],
        ["MFIP/DWP", "CCMF"],
        ["Basic Sliding Fee", "BSF"],
        ["Portability Pool", "PP"],
        ["Child Care Assistance", "???"]
    ]);
    const caseListObject = await listPageLinksAndList([{ listPageParm2Col: 0, listPageSetIds: 1, listPageLinkTo: "CaseOverview" }]), caseListTrArray = Object.values(caseListObject), caseListNumberArray = Object.keys(caseListObject)
    addTertEle('button', { textContent: "Copy Case Numbers", classList: "form-button" }).addEventListener('click', () => { copy( caseListNumberArray.join(", ") + ", " ); snackBar('Copied case list', 'notitle'); })
    !function __RedeterminationCaseList() {
        if (!("RedeterminationCaseList.htm").includes(thisPageNameHtm)) { return };
        addDateIncrementalControls("month", "#searchStartDate")
        addDateIncrementalControls("month", "#searchEndDate")
        if (document.getElementById('searchStartDate')?.value === dateFuncs.formatDate(new Date(), "mmddyyyy")) {
            yellowTextBox({ textContent: "Note: First date is set to today. List will not show currently closing cases.", classList: "blackText"})
        };
    }();
    !async function __ActiveCaseList() {
        if (!("ActiveCaseList.htm").includes(thisPageNameHtm) || !tableHasData('#activeCaseTable') ) { return };
        const testArray = ["1841151"], caseListNumberArraySliceX = (x) => caseListNumberArray.slice(0, x), caseListNumberArraySliceXY = (x, y) => caseListNumberArray.slice(x, y)
        document.querySelector('.dataTables_scrollHeadInner table thead tr').children[4].textContent = "Redet Date"
        const activeCaseSearchWorkerId = document.getElementById('activeCaseSearchWorkerId').value, aclTbody = document.querySelector('tbody'), caseResultsData = document.getElementById('caseResultsData')
        mec2functionFeatures.push(
            { title: "Case queries", desc:
             "Queries cases based on selection."
             + "<br>Redet/Suspend: Checks suspended cases that have an upcoming redetermination. If the case will likely be suspended for 1 year, adds a button to delay redetermination so the case closes prior to the redetermination being mailed."
             + "<br>Job Search Hours: Checks all cases for the job search activity, and fetches the weekly job search hours listed."
             + "<br>Subprogram: Checks all cases to ensure the CCAP subprogram is correct."
             + "<br>Edit Summary: Lists any summary edits found for all cases."
             + "<br>Self-Employment: Checks all cases for the self-employment activity."
             // + "<br>Reporter Type: Fetches the reporter type for Active status cases."
             + "<br>Residence: Fetches the city of residence for all cases."
             + "<br>Homeless: Checks for if the case is or was homeless, and the dates thereof. For reporting purposes."
             , selector: "#afterResults" },
            // { title: "TITLE", desc: "DESCRIPTION", selector: "#resultHeaderMsg" },
            // { title: "TITLE", desc: "DESCRIPTION", selector: "OPTIONAL" },
            // { title: "TITLE", desc: "DESCRIPTION", selector: "OPTIONAL" },
        );
        const openCaseLists = { active: [], suspended: [], reinstated: [], tempInelig: [] };
        !function tableRowOperations() {
            caseListTrArray.forEach(tr => {
                let [ ,, caseStatus, subprogram, ] = tr.children
                shortenProgram(subprogram)
                caseListTypeCount(tr, caseStatus)
            });
            document.querySelector('h5').insertAdjacentHTML( 'beforeend', " " + [openCaseLists.active.length, "active,", openCaseLists.suspended.length, "suspended,", openCaseLists.tempInelig.length, "temp inelig. "].join(" ") + (openCaseLists.reinstated.length ? openCaseLists.reinstated.length + " reinstated but not approved." : "") )
            document.getElementById('resultHeaderMsg').addEventListener('click', () => {
                let copyText = [openCaseLists.active.length, openCaseLists.suspended.length, openCaseLists.tempInelig.length].join('\n')
                copy(copyText, copyText, 'Copied!')
            });
            function shortenProgram(subprogram) { subprogram.innerHTML = '<span>' + subprogramMap.get(subprogram.textContent) + '</span>' };
            function caseListTypeCount(tr, caseStatus) {
                switch (caseStatus.textContent) {
                    case "Active": { openCaseLists.active.push(tr); break; }
                    case "Suspended": { openCaseLists.suspended.push(tr); break; }
                    case "Reinstated": { openCaseLists.reinstated.push(tr); break; }
                    case "Temporarily Ineligible": { openCaseLists.tempInelig.push(tr); break; }
                };
            };
        }();
        if (!caseResultsData) { return };
        let aclQuerySelect = createNewEle( 'select', { classList: 'form-control', style: 'width: fit-content;', id: 'aclQuerySelect', }),
            getAclData = createNewEle( 'button', { type: 'button', id: 'getAclData', disabled: 'disabled', classList: 'cButton', type: 'button', textContent: 'Get Selected Data', }),
            exportLoadedData = createNewEle( 'button', { type: 'button', id: 'exportLoadedData', classList: 'cButton', type: 'button', style: 'display: none;', textContent: 'Copy Excel Data', })
        aclQuerySelect.append( ...["", "Redet/Suspend", "Subprogram", "Edit Summary", "Job Search Hours", "Phone Numbers", "Self-Employment", "Homeless", "Residence", "Find Case Note"].map(optionText => createNewEle( 'option', { value: optionText, id: optionText, textContent: optionText })) );
        // aclQuerySelect.append( ...["", "Redet/Suspend", "Subprogram", "Edit Summary", "Job Search Hours", "Phone Numbers", "Self-Employment", "Reporter Type", "Homeless", "Residence", "Find Case Note"].map(optionText => createNewEle( 'option', { value: optionText, id: optionText, textContent: optionText })) );
        let afterResults = createNewEle( 'div', { id: 'afterResults', style: 'display: inline-flex; gap: 5px;', }); afterResults.append( aclQuerySelect, getAclData, exportLoadedData )
        caseResultsData.insertAdjacentElement('afterend', afterResults)
        let csvDataOutput = {};
        function addSpan({ spanCell, extraClasses="", baseClasses="ACLaddedSpan float-right-imp tableAmend", attribObj={}, dataObj }) {
            if (!attribObj.textContent) { return };
            let addedSpan = createNewEle('span', Object.assign(attribObj, { classList: [baseClasses, extraClasses].flat().filter(e=>e).join(' ') }), dataObj )
            spanCell.appendChild( addedSpan )
            return addedSpan;
        };
        function addDivSpan({ divSpanCell, baseClasses="ACLaddedSpan float-right-imp tableAmend", extraClasses="", spansArr=[], spansObj={} }) {
        // function addDivSpan({ tr, child, baseClasses="ACLaddedSpan float-right-imp tableAmend", extraClasses="", spansArray }) {
            let addedSpans = spansArr.length ? spansArr.map(spanAttribs => createNewEle('span', spanAttribs )) : [ spansObj ];
            if (!addedSpans) { return };
            let addedDiv = createNewEle('div', { classList: [baseClasses, extraClasses].flat().filter(e=>e).join(' ') })
            addedDiv.append(...addedSpans)
            divSpanCell.append( addedDiv )
            // divSpanCell.insertAdjacentHTML('beforeend', '<div class="' + ([ baseClasses, extraClasses ].flat().filter(e=>e).join(' ')) + '">'
            //                                       + ( Array.isArray(spansArray[0])
            //                                       ? spansArray.map(spanArr => '<span' + (spanArr[1] ?? "") + '>' + spanArr[0] + '</span>').join("") // array of arrays;
            //                                       : spansArray.map(spanText => '<span>' + spanText + '</span>').join("") ) // array of text;
            //                                       + '</div>');
        };
        function removeSpans() { Array.from(document.querySelectorAll('.ACLaddedSpan'), ele => ele.remove()) };
        async function checkEditSummary() {
            const errorMap = new Map([ // 🅐 🅑 🅒 🅓 🅔 🅕 🅖 🅗 🅘 🅙 🅚 🅛 🅜 🅝 🅞 🅟 🅠 🅡 🅢 🅣 🅤 🅥 🅦 🅧 🅨 🅩 // 🅰 🅱 🅲 🅳 🅴 🅵 🅶 🅷 🅸 🅹 🅺 🅻 🅼 🅽 🅾 🅿 🆀 🆁 🆂 🆃 🆄 🆅 🆆 🆇 🆈 🆉 // 🄌 ➊ ➋ ➌ ➍ ➎ ➏ ➐ ➑ ➒ ➓
                // ["Subsidized Housing is missing. This information is needed for federal reporting.", { uniLetter: "➑", errTitle: "Subsidized Housing." } ],
                // ["Subsidized Housing is unknown. This information is needed for federal reporting.", { uniLetter: "➑", errTitle: "Subsidized Housing." } ],
                // ["Head Start Participation is missing.", { uniLetter: "🅗", errTitle: "Head Start participation missing." } ],
                // ["Alien ID Number is missing. It is required when an Immigration page has been entered.", { uniLetter: "🅘", errTitle: "Alien ID # missing." } ],
                // ["Race is missing.", { uniLetter: "🅡", errTitle: "Race is missing." } ],
                // ["Heritage Hispanic/Latino is missing.", { uniLetter: "🅛", errTitle: "Latino/Hispanic heritage missing." } ],
                // ["An Employment Activity page exists but person has no Earned Income page.", { uniLetter: "🅔", errTitle: "Employment activity, no earned income." } ],
                // ["An Earned Income page exists but this person does not have an Employment Activity page.", { uniLetter: "🅔", errTitle: "Earned income, no employment activity." } ],
                // ["School page does not exist for parental adult with claimed Education Activity.", { uniLetter: "🅢", errTitle: "Education activity, no school page." } ],
                // ["Kindergarten Start date has passed. Child is not listed as attending school.", { uniLetter: "🅚", errTitle: "Kindergarten start date passed." } ],
                // ["Next Good Cause Review date is prior to the current biweekly period. Complete the review and update the Good Cause Review date.", { uniLetter: "🅖", errTitle: "Good Cause review due." } ],
                // ["Forms Completed is missing.", { uniLetter: "🅲", errTitle: "CSE: Forms Completed is missing." } ],
                // ["Each child must be listed on a total combination of two Child Support Enforcement and/or Parent pages.", { uniLetter: "🅿", errTitle: "Parent or CSE needed for child." } ],
                // ["Funding Availability page is missing.", { uniLetter: "🅵", errTitle: "Funding Availability page is missing." } ],
                // ["County of residence has changed. The Financially Responsible Agency will be incorrect unless a Transfer page is completed.", { uniLetter: "🆃", errTitle: "Residence county changed - needs transfer." } ],
                // ["Total Hours of Care Authorized on the Child's Provider page exceeds the 120 hour limit in a biweekly period.", { uniLetter: "🅐", errTitle: "Authorized hours > 120." } ],
                ["Subsidized Housing is missing. This information is needed for federal reporting.", [ "➑", "Subsidized Housing." ] ],
                ["Subsidized Housing is unknown. This information is needed for federal reporting.", [ "➑", "Subsidized Housing." ] ],
                ["Head Start Participation is missing.", [ "🅗", "Head Start participation missing." ] ],
                ["Alien ID Number is missing. It is required when an Immigration page has been entered.", [ "🅘", "Alien ID # missing." ] ],
                ["Race is missing.", [ "🅡", "Race is missing." ] ],
                ["Heritage Hispanic/Latino is missing.", [ "🅛", "Latino/Hispanic heritage missing." ] ],
                ["An Employment Activity page exists but person has no Earned Income page.", [ "🅔", "Employment activity, no earned income." ] ],
                ["An Earned Income page exists but this person does not have an Employment Activity page.", [ "🅔", "Earned income, no employment activity." ] ],
                ["School page does not exist for parental adult with claimed Education Activity.", [ "🅢", "Education activity, no school page." ] ],
                ["Kindergarten Start date has passed. Child is not listed as attending school.", [ "🅚", "Kindergarten start date passed." ] ],
                ["Next Good Cause Review date is prior to the current biweekly period. Complete the review and update the Good Cause Review date.", [ "🅖", "Good Cause review due." ] ],
                ["Forms Completed is missing.", [ "🅲", "CSE: Forms Completed is missing." ] ],
                ["Each child must be listed on a total combination of two Child Support Enforcement and/or Parent pages.", [ "🅿", "Parent or CSE needed for child." ] ],
                ["Funding Availability page is missing.", [ "🅵", "Funding Availability page is missing." ] ],
                ["County of residence has changed. The Financially Responsible Agency will be incorrect unless a Transfer page is completed.", [ "🆃", "Residence county changed - needs transfer." ] ],
                ["Total Hours of Care Authorized on the Child's Provider page exceeds the 120 hour limit in a biweekly period.", [ "🅐", "Authorized hours > 120." ] ],
            ]);
            h4objects.maxiscase.h4.parentElement.style.position = "relative"
            h4objects.maxiscase.siblings[0].insertAdjacentElement(
                'beforeend', ...arrangeElements([
                    createNewEle("div", { style: "position: absolute; top: 0; left: 45cqw; width: 54cqw; line-height: 20px;" }),
                    [createNewEle("div", { style: "display: grid; grid-template-columns: 5fr 6fr 10fr;" }),
                     [createNewEle("div", { style: "padding-left: 2cqw;", textContent: "🅧: Warning</div>" }),
                      createNewEle("div", { textContent: "Edit Summary Key" }),
                      createNewEle("div", { textContent: "🆇: Inhibiting" }),
                     ],
                     createNewEle("div", { style: "display: grid; grid-template-columns: 1fr 1fr;" }),
                     [...Array.from([
                         "🅔 Employment/Income, missing other", "🅲 CSE Forms Completed missing",
                         "🅢 Education activity, no school page", "🅿 Parent or CSE needed for child",
                         "➑ Subsidized Housing", "🆃 Transfer needed - moved",
                         "🅡/🅛 Race/Heritage", "🅵 Funding Availability missing",
                         "🅐 Authorized Hours > 120", "",
                         "🅚/🅗 Kindergarten/Head Start", "",
                     ], textContent => createNewEle('div', { textContent }) )],
                    ],
                ])
            );
            forAwaitMultiCaseEval(caseListNumberArray, "CaseEditSummary.htm").then(result => {
                for (let caseNum in result) {
                    let currCase = result[caseNum][0]
                    if (!currCase) { continue };
                    const allErrorsArr = currCase.map(error => {
                        const [ uniLetter, errTitle ] = errorMap.get(error.editDescription) ?? [ "🅤", (error.editDescription.length < 61 ? error.editDescription : error.editDescription.slice(0, 60) + '&#8230;') ];
                        return { textContent: uniLetter, title: errTitle };
                    });
                    addDivSpan({ divSpanCell: caseListObject[caseNum].children[3], baseClasses: "absPos ACLaddedSpan tableAmend", spansArray: allErrorsArr });
                };
            });
        };
        async function checkResidence() {
            forAwaitMultiCaseEval(caseListNumberArray, "CaseAddress.htm").then(result => {
                for (let caseNum in result) {
                    let currCase = result[caseNum][0][0]
                    let residenceCity = nameFuncs.toTitleCase(currCase.residenceCity)
                    let mailingCity = currCase.mailingCity?.length ? " / " + nameFuncs.toTitleCase(currCase.mailingCity) : ''
                    addSpan({ spanCell: caseListObject[caseNum].children[3], attribObj: { textContent: '(' + residenceCity + mailingCity + ')' } })
                };
            });
        };
        async function checkPhoneNumbers() {
            forAwaitMultiCaseEval(caseListNumberArray, "CaseAddress.htm").then(result => {
                for (let caseNum in result) {
                    let currCase = result[caseNum][0][0]
                    let phones = [ currCase.phone1, currCase.phone2, currCase.phone3 ].filter(e => e).join('\n')
                    // let phones = [ currCase.phone1, currCase.phone2, currCase.phone3 ].filter(e => e)
                    addDivSpan({ divSpanCell: caseListObject[caseNum].children[3], spansObj: { textContent: phones }, extraClasses: 'separate' });
                };
            });
        };
        async function checkSupportActivityJS() {
            forAwaitMultiCaseEval(caseListNumberArray, "CaseSupportActivity.htm").then(result => { //result[caseNum].0.0.originalHoursPerWeek //object.table.row.data
                for (let caseNum in result) {
                    if (!Object.keys(result[caseNum]).length) { continue };
                    const jobSearchFilter = result[caseNum][0].filter(item => item.memberDesc === "Job Search")
                    if (!jobSearchFilter.length) { continue };
                    const tr = caseListObject[caseNum]
                    const jobSearchMap = jobSearchFilter.map(item => "M" + item.memberReferenceNumber + ": " + item.originalHoursPerWeek).join("\n")
                    let jobSearchStyle = jobSearchFilter.filter(item => ( item.originalHoursPerWeek === "1" && tr.children[2].textContent.indexOf('Active') > -1).length ) ? "font-weight: bold; color: var(--textColorNegative);" : ""
                    addSpan({ spanCell: tr.children[3], attribObj: { textContent: "JS: " + jobSearchMap, style: jobSearchStyle } })
                };
            });
        };
        async function checkSelfEmployment() {
            forAwaitMultiCaseEval(caseListNumberArray, "CaseEmploymentActivity.htm").then(result => { //result[caseNum][0][0].employmentActivityDescription //objectGroup[object][table][row].data
                for (let caseNum in result) {
                    if (!Object.keys(result[caseNum]).length) { continue };
                    selfEmployLoop:
                    for (let row in result[caseNum][0]) {
                        let selfEmployActivity = result[caseNum][0][row].employmentActivityDescription
                        if (selfEmployActivity === "Self-employment") {
                            addSpan({ spanCell: caseListObject[caseNum].children[3], attribObj: { textContent: "Self-employed" } })
                            break selfEmployLoop
                        };
                    };
                };
            });
        };
        async function checkSubprogram() {
            forAwaitMultiCaseEval(caseListNumberArray, "CaseOverview.htm").then(result => {
                const filteredResult = {}
                for (let caseNum in result) { filteredResult[caseNum] = result[caseNum][0] }
                for (let caseNum in filteredResult) {
                    for (let program in filteredResult[caseNum]) {
                        if (filteredResult[caseNum][program].programNameHistory === "MFIP") {
                            let mfipDate = filteredResult[caseNum][program].programBeginDateHistory, mfipDateDiff = dateFuncs.dateDiffInDays(mfipDate), mfipStatus = filteredResult[caseNum][program].programStatusHistory
                            let subprogram = filteredResult[caseNum][0].programNameHistory
                            let tr = caseListObject[caseNum], trTdText = tr.children[3].textContent
                            if ( ((subprogram === "CCMF" && mfipStatus !== "Active") || (mfipStatus === "Active" && subprogram !== "CCMF")) && inRange(mfipDateDiff, 31, 359)) {
                                addSpan({ spanCell: tr.children[3], attribObj: { textContent: trTdText + " (MFIP: " + mfipStatus + " - " + mfipDate + ")" } })
                            };
                        };
                    };
                };
            });
        };
        async function findCaseNote() {
            const findNotesByWorker = prompt("What is the user ID?").toUpperCase()
            if (!findNotesByWorker || !(/[A-Z0-9]{7}/).test(findNotesByWorker)) { return };
            forAwaitMultiCaseEval(caseListNumberArray, "CaseNotes.htm").then(result => {
                const filteredResult = {}
                for (let caseNum in result) { filteredResult[caseNum] = result[caseNum][0] }
                for (let caseNum in filteredResult) {
                    let foundNoteDate = filteredResult[caseNum].find(note => note.noteCreator === findNotesByWorker)?.noteCreateDate
                    if (!foundNoteDate) { continue };
                    addSpan({ spanCell: caseListObject[caseNum].children[3], attribObj: { textContent: foundNoteDate } })
                };
            });
        };
        async function redetDateVsSuspendDate() {
            aclTbody.addEventListener('click', clickEvent => { if ( clickEvent.target.classList.contains("cSpan") ) { redetTbodyEvent(clickEvent.target) } });
            const suspendedcaseListNumberArray = openCaseLists.suspended.map(tr => {
                let caseNum = tr.id
                let redetDateNumber = sanitize.date(tr.children[4].textContent, "number"), dateDiff = dateFuncs.dateDiffInDays(redetDateNumber)
                switch (true) {
                    case redetDateNumber <= dateFuncs.today: { addSpan({ spanCell: tr.children[3], attribObj: { textContent: "Closing" } }); break }
                    case dateDiff > 180: { addSpan({ spanCell: tr.children[3], attribObj: { textContent: "6+ months out" } }); break; }
                    case dateDiff < 46: { addSpan({ spanCell: tr.children[3], attribObj: { textContent: "Mailed" } }); break; }
                    default: { return caseNum }
                };
            }).filter(ele => ele);
            forAwaitMultiCaseEval(suspendedcaseListNumberArray, "CaseOverview.htm").then(result => {
                for (let caseNum in result) {
                    let tr = caseListObject[caseNum], redetDateNumber = sanitize.date(tr.children[4].textContent, "number")
                    let caseStatus = result[caseNum][0][0]
                    let suspendDate = (function() {
                        switch(caseStatus?.programStatusHistory) {
                            case "Inactive": { addSpan({ spanCell: tr.children[3], attribObj: { textContent: "Closing" } }); return undefined }
                            case "Temporarily Ineligible": { addSpan({ spanCell: tr.children[3], attribObj: { textContent: "Temporarily Ineligible" } }); return undefined }
                            case "Suspend": { return caseStatus.programBeginDateHistory }
                            default: return undefined
                        };
                    }());
                    if (!suspendDate) { if (!tr.children[3].children.length) { addSpan({ spanCell: tr.children[3], attribObj: { textContent: "Status Issue" } }) }; continue };
                    let suspendDateNumber = sanitize.date(suspendDate, "number"), suspendToRedetDiff = Math.floor( (redetDateNumber - suspendDateNumber) / dateFuncs.dayInMs )
                    switch(true) {
                        case suspendToRedetDiff < 335: { addSpan({ spanCell: tr.children[3], attribObj: { textContent: "Est. suspend < 1 year" } }); continue }
                        case suspendToRedetDiff > 414: { addSpan({ spanCell: tr.children[3], attribObj: { textContent: "Closes before Redet" } }); continue }
                        case inRange(suspendToRedetDiff, 335, 414): {
                            let delayDate = dateFuncs.formatDate( dateFuncs.addDays( suspendDateNumber, 416), "mmddyyyy" )
                            addSpan({ spanCell: tr.children[3], extraClasses: 'cSpan delay', attribObj: { textContent: "est. suspend " + suspendToRedetDiff + " days", title: 'Set new Redet date to ' + delayDate, }, dataObj: { delayDate } })
                        };
                    };
                };
            });
            async function redetTbodyEvent(redetEventSpan) {
                let aclIframe = createNewEle("iframe", { id: "aclIframe", name: "aclIframe", style: "width: 100%; height: 100%;" }), iframeContainer = createNewEle("div", { id: "iframeContainer", style: "height: 400px;" });
                iframeContainer.append(aclIframe);
                gbl.eles.footerLinks.insertAdjacentElement('beforebegin', iframeContainer)
                let tr = redetEventSpan.closest('tr'), delayDate = redetEventSpan.dataset.delayDate, caseNum = tr.id
                if (redetEventSpan.className.includes("delay")) {
                    let delayDateObj = JSON.stringify({ id: caseNum, delayDate })
                    sessionStorage.setItem('MECH2.suspendPlus45', delayDateObj)
                    delayRedetDate(redetEventSpan, caseNum, aclIframe).then(finishedEventSpan => {
                        finishedIframeActivity(iframeContainer, finishedEventSpan, "element");
                        let noteDelayButton = addSpan({ spanCell: tr.children[3], extraClasses: 'cSpan', attribObj: { textContent: "Note Delay", title: "Auto-Note Delay", }, dataObj: { delayDate } });
                        noteDelayButton.addEventListener('click', event => { redetDelayCaseNote(caseNum, dateFuncs.formatDate(delayDate, "mdyy")); noteDelayButton.textContent = "Case Noted ✔"; })
                    });
                };
                function finishedIframeActivity(iframeContainer, finishedEventSpan, removeElementOrClass="class") {
                    window.onstorage = null
                    iframeContainer?.remove()
                    switch(removeElementOrClass) {
                        case "class": finishedEventSpan?.classList?.remove('cSpan'); break;
                        case "element": finishedEventSpan?.remove(); break;
                    };
                    thankYouForWaiting()
                };
            };
            async function delayRedetDate(eventSpan, tRowId, redetiframe) {
                return new Promise(resolve => {
                    pleaseWait("Please wait...")
                    window.onstorage = (storageEvent) => {
                        if (storageEvent.key === 'MECH2.suspendPlus45') {
                            if (storageEvent.newValue === "finished") { resolve(eventSpan) };
                            if (storageEvent.newValue === "Case Locked") { eventSpan.textContent = storageEvent.newValue; resolve(eventSpan) };
                        };
                    };
                    redetiframe.src = "/ChildCare/CaseRedetermination.htm?parm2=" + tRowId
                });
            };
            function redetDelayCaseNote(caseNum, delayDate) {
                formStoreEnterAutoNote({
                    caseIdVal: caseNum,
                    noteCategory: "Redeterminaton Other",
                    noteSummary: "Redetermination delayed: suspended 1 year",
                    noteMessage: "Redetermination delayed to " + delayDate + " so that the mailing date is after the case closure date for being suspended for 1 year."
                });
            };
        };
        async function checkHomeless() {
            forAwaitMultiCaseEval(caseListNumberArray, "CaseOverview.htm").then(result => {
                const filteredResult = {}
                for (let caseNum in result) { filteredResult[caseNum] = result[caseNum][0] }
                const homelessResults = { No: [], Yes: [] }
                for (let caseNum in filteredResult) {
                    let singleResult = doHomelessCheck(filteredResult[caseNum], caseNum);
                    if ( singleResult.length === 1 ) { [homelessResults.No.push(singleResult)] }
                    else { homelessResults.Yes.push(singleResult) }
                }
                for (let category in homelessResults) { homelessResults[category].push(["Total: " + homelessResults[category].length]) }
                storeData(homelessResults)
            });
            function doHomelessCheck(evalObjSingleCase, caseNum) {
                const evalObjSingleCaseLength = evalObjSingleCase.length
                evalObjSingleCase.forEach( (status, i) => {
                    if (status.programHomelessIndicator === "Yes") {
                        return i > 0 ? [ caseNum, "Current Status: " + evalObjSingleCase[0].programStatusHistory, "Effective: " + evalObjSingleCase[i - 1].programBeginDateHistory ] : [ caseNum, "Current" ]
                    };
                });
                return [caseNum]
            };
        };
        getAclData.addEventListener('click', async () => {
            removeSpans()
            getAclData.disabled = true
            switch (aclQuerySelect.value) {
                case "Homeless": { await checkHomeless(); break; }
                case "Redet/Suspend": { await redetDateVsSuspendDate(); break; }
                case "Subprogram": { await checkSubprogram(); break; }
                case "Edit Summary": { await checkEditSummary(); break; }
                case "Residence": { await checkResidence(); break; }
                case "Job Search Hours": { await checkSupportActivityJS(); break; }
                case "Self-Employment": { await checkSelfEmployment(); break; }
                case "Phone Numbers": { await checkPhoneNumbers(); break; }
                case "Find Case Note": { await findCaseNote(); break; }
                    // case "ThingToLookUp": { await functionIjustMadeUp(); break; }
            };
            getAclData.disabled = false
        });
        function storeData(storeDataResults) {
            csvDataOutput[activeCaseSearchWorkerId] ??= {}
            csvDataOutput[activeCaseSearchWorkerId][aclQuerySelect.value] = storeDataResults
            sessionStorage.setItem("aclQueryOutput." + activeCaseSearchWorkerId, JSON.stringify(csvDataOutput[activeCaseSearchWorkerId]))
            exportLoadedData.style.display = 'flex'
        };
        function excelifyData(evalDataToExcelify) {
            let excelData = JSON.stringify(evalDataToExcelify)
            let excelifiedData = excelData
            .replace(/\{|\]\],/g, "\n\t")
            .replace(/\[\[|\]\,\[/g, "\n\t\t")
            .replace(/\"|\}|\[\]|\]\]/g, '')
            .replace(/,/g, "\t")
            return excelifiedData
        };
        aclQuerySelect.addEventListener('change', changeEvent => {
            getAclData.disabled = !changeEvent.target.value
            csvDataOutput[activeCaseSearchWorkerId] = sanitize.json( sessionStorage.getItem("aclQueryOutput." + activeCaseSearchWorkerId) ) ?? {}
            exportLoadedData.style.display = !(changeEvent.target.value in csvDataOutput[activeCaseSearchWorkerId]) ? 'none' : 'flex'
        });
        exportLoadedData.addEventListener('click', () => { copy(aclQuerySelect.value + ' query for ' + activeCaseSearchWorkerId + ":" + excelifyData(csvDataOutput[activeCaseSearchWorkerId][aclQuerySelect.value]), "Excel Data", "notitle") });
    }(); // SECTION_END Active_Case_List;
    !async function __InactiveCaseList() {
        if (!("InactiveCaseList.htm").includes(thisPageNameHtm) || !tableHasData('#inActiveCaseTable')) { return };
        document.querySelector('.dataTables_scrollHeadInner thead tr td:nth-child(6)').innerText = "MAXIS"
        !function shortenProgram() { Array.from( document.querySelectorAll('tbody tr td:nth-child(3)'), td => { td.textContent = subprogramMap.get(td.textContent) }) }();
        let closedCaseLS = countyInfo.info?.closedCaseBank ?? ''
        closedCaseLS.toLowerCase() === "${closedcasebank}" ? '' : closedCaseLS
        let closedCaseBank = (/[a-z0-9]{7}/i).test(closedCaseLS) ? closedCaseLS : ''
        let closedCaseBankLastThree = (closedCaseBank) ? closedCaseBank.slice(4) : ''
        let todayDate = new Date().setHours(0, 0, 0, 0), fortySixDays = 3974400000
        let changedToLinks, iframeContainer, transferiframe

        let storedTransferredListObj = sanitize.json(localStorage.getItem('storedTransferList')) ?? {}
        function storeTransferredList(transferredList) {
            let todayDateLocale = new Date().toLocaleDateString()
            if (storedTransferredListObj.hasOwnProperty('storeDate')) {
                if (storedTransferredListObj.storeDate === todayDateLocale) {
                    transferredList.push(...storedTransferredListObj.transferredList)
                } else {
                    let oldList = storedTransferredListObj?.transferredList?.join(', ')
                    let copyOldList = addTertEle('button', { textContent: "Copy Previous Transferred List", title: "Copy list of cases transferred on " + storedTransferredListObj.storeDate, classList: "form-button" });
                    copyOldList.addEventListener('click', () => { copy(oldList, "Copied list") })
                };
            };
            storedTransferredListObj.transferredList = transferredList
            localStorage.setItem('storedTransferList', JSON.stringify({storeDate: todayDateLocale, transferredList}) )
            copyStoredList.classList.remove('hidden')
        };
        let copyStoredList = addTertEle('button', { textContent: "Copy Transferred List", title: "Copy list of cases transferred on " + storedTransferredListObj.storeDate, classList: "form-button" + (storedTransferredListObj.hasOwnProperty('storeDate') ? "" : " hidden") })
        copyStoredList.addEventListener('click', () => { copy(storedTransferredListObj?.transferredList?.join(', '), "Copied list") })

        !function markAddLinkToOldClosed() {
            Array.from(document.querySelectorAll('#inActiveCaseTable > tbody > tr > td:nth-of-type(4)'), thisTd => {
                let closedDatePlus46 = sanitize.date(thisTd.textContent, "number") + fortySixDays
                if (closedDatePlus46 < todayDate) {
                    let thisTr = thisTd.closest('tr')
                    let xferSingleButton = closedCaseBank ? '<span class="cSpan">→ ' + closedCaseBankLastThree + '</span>' : ''
                    thisTd.outerHTML = '<td><a href="CaseTransfer.htm?parm2=' + thisTr.firstElementChild.textContent + '", target="_blank">' + thisTd.textContent + '</a>' + xferSingleButton + '</td>'
                    thisTr.classList.add('oldClosed')
                };
            });
        }();
        const oldClosedCaseArray = () => Array.from(document.querySelectorAll('.oldClosed'), caseNumber => caseNumber.id)
        let closedTransferAll = createNewEle('button', { type: 'button', classList: 'cButton', tabIndex: '-1', id: 'closedTransferAll', textContent: 'Transfer closed >45 days to:' }),
            transferWorker = createNewEle( 'input', { type: 'text', classList: 'form-control', style: 'display: inline-block; margin-left: 10px; width: var(--8numbers)', id: 'transferWorker', placeholder: "Worker #", value: closedCaseBank })
        document.querySelector('label[for=inActiveCaseSearchWorkerId]')?.parentElement
            .appendChild( createNewEle('div', { style: 'vertical-align: middle;', classList: 'float-right-imp', }))
            .appendChild( closedTransferAll )
            .insertAdjacentElement( 'afterend', transferWorker )
        // document.querySelector('label[for=inActiveCaseSearchWorkerId]').parentElement.append( ...arrangeElements([]) )
        function addTableButtons() {
            removeTableButtons()
            if (!(/[a-z0-9]{7}/i).test(closedCaseBank)) { return };
            let closedCaseSpan = createNewEle('span', { classList: 'cSpan', textContent: '→ ' + closedCaseBankLastThree })
            Array.from(document.querySelectorAll('tr.oldClosed > td:nth-child(4)'), ele => ele.insertAdjacentElement('beforeend', closedCaseSpan))
        };
        function removeTableButtons() { Array.from( document.querySelectorAll('span.cSpan'), cSpanEle => cSpanEle.remove() ) };
        transferWorker?.addEventListener('blur', blurEvent => testClosedCaseBank( blurEvent.target.value.toUpperCase() ));
        function testClosedCaseBank(eventValue) {
            if ((/[a-z0-9]{7}/i).test(eventValue)) {
                if (eventValue === closedCaseBank) { return };
                countyInfo.updateInfo('closedCaseBank', eventValue)
                closedCaseBank = eventValue
                closedCaseBankLastThree = closedCaseBank.slice(4)
                addTableButtons()
            } else {
                closedCaseBank = ''
                closedCaseBankLastThree = ''
                countyInfo.updateInfo('closedCaseBank', "delete")
                transferWorker.value = ''
                removeTableButtons()
                flashRedOutline(transferWorker)
            };
        };
        document.getElementById('inActiveCaseTable').addEventListener('click', clickEvent => {
            if (clickEvent.target.nodeName === "SPAN") {
                let closestSpanASibling = clickEvent.target.previousElementSibling
                if (checkForClosedCaseBank() && closestSpanASibling?.nodeName === 'A') {
                    transferSingleClosed(clickEvent.target.closest('tr').id)
                };
            };
        });
        async function transferSingleClosed(tRowId) {
            pleaseWait("Please wait...")
            await createIframe()
            await caseTransferEvent(tRowId)
                .then( storeTransferredList([tRowId]) )
                .catch(error => { console.trace(error) })
                .finally(() => {
                iframeContainer.remove()
                thankYouForWaiting()
            });
        };
        async function transferMultiClosed(tRowIdArray) {
            let { progressReport, progressBar } = pleaseWait('Please Wait... ', true)
            let successfulTransfers = []
            await createIframe()
            return new Promise(async (resolve, reject) => {
                let tRowIdArraylength = tRowIdArray.length
                for await (let [index, caseNumberTransfer] of tRowIdArray.entries()) {
                    if (closedCaseBank) {
                        progressReport.textContent = "Please wait... " + (Number(index)+1) + " of " + tRowIdArraylength
                        progressBar.value = index/tRowIdArraylength
                        await caseTransferEvent(caseNumberTransfer)
                            .then( successfulTransfers.push(caseNumberTransfer) )
                            .catch(error => { console.trace(error) })
                    };
                };
                storeTransferredList(successfulTransfers)
                iframeContainer.remove()
                thankYouForWaiting()
                resolve()
            });
        };
        async function createIframe() {
            return new Promise((resolve, reject) => {
                transferiframe = createNewEle("iframe", { id: "transferiframe", name: "transferiframe", style: "width: 100%; height: 100%;" })
                iframeContainer = createNewEle("div", { id: "iframeContainer", style: "visibility: hidden;" })
                gbl.eles.footerLinks.insertAdjacentElement('beforebegin', iframeContainer).appendChild(transferiframe)
                window.onmessage = (messageEvent) => {
                    if (messageEvent.origin !== "https://mec2.childcare.dhs.state.mn.us") { reject() }
                    if (messageEvent.data[1] === "pageLoaded") { resolve() }
                };
                window.open('/ChildCare/CaseTransfer.htm', 'transferiframe')
            });
        };
        async function caseTransferEvent(tRowId) {
            return new Promise((resolve, reject) => {
                transferiframe.contentWindow.postMessage(['newTransfer', tRowId], "https://mec2.childcare.dhs.state.mn.us")
                let tRow = document.getElementById(tRowId)
                window.onmessage = (messageEvent) => {
                    if (messageEvent.data[0] === "transferError") {
                        window.onmessage = null
                        let tRowButton = tRow.querySelector('span')
                        tRowButton.textContent = messageEvent.data[1]
                        tRowButton.style.pointerEvents = "none"
                        switch (messageEvent.data[1]) {/* eslint-disable no-fallthrough */
                            case "Invalid Agency":
                            case "Invalid Worker": { testClosedCaseBank(0) }
                            case "Locked Case":
                            case "ID is blank":
                            case "Same Worker ID":
                            case "Check individually":
                                break;
                        };/* eslint-enable no-fallthrough */
                        tRow.classList.remove('oldClosed')
                        reject(messageEvent.data[1])
                    } else if (messageEvent.data[0] === "transferStatus" && messageEvent.data[1] === "Success") {
                        window.onmessage = null
                        tRow.style.opacity = '.35'
                        tRow.querySelector('span').remove()
                        tRow.classList.remove('oldClosed')
                        resolve()
                    };
                };
            });
        };
        closedTransferAll.addEventListener('click', async () => {
            const oldClosedArray = oldClosedCaseArray()
            if (checkForClosedCaseBank() && oldClosedArray?.length) { await transferMultiClosed(oldClosedArray) }
        });
        function checkForClosedCaseBank() {
            if (closedCaseBank) { return 1 }
            else { eleFocus(transferWorker); return 0 };
        };
    }(); // SECTION_END Inactive_Case_List;
    !function __PendingCaseList() {
        if (!("PendingCaseList.htm").includes(thisPageNameHtm)) { return };
        Array.from(document.querySelectorAll('#pendingCaseTable > tbody > tr > td:nth-child(8)'), ele => {
            if (ele.textContent === '') {
                let lastExtPendDate = dateFuncs.formatDate( dateFuncs.addDays(ele.previousSibling.textContent, 15), "mmddyyyy")
                ele.textContent = 'Plus 15 days: ' + lastExtPendDate
                ele.classList.add('plus15days')
            };
        });
    }(); // SECTION_END Pending_Case_List;
}();
!function Alerts() { // (major sub-section) ==============================================================================================================================================;
    if (!"Alerts.htm".includes(thisPageNameHtm)) { return };
    mec2functionFeatures.push(
        { title: "Delete All", desc: "Deletes all alerts for a case. Undeleteable alerts will be 'deleted' but will show up again on reload.", selector: "#deleteAll" },
        { title: "Extra navigation buttons", desc: "Static and alert specific Case or Provider navigation buttons that open pages in new tabs.", selector: ".panel > #workerCreatedAlertActionsArea" },
        { title: "Automated Note", desc: "Opens the Notes page and enters a contextual note. The summary and/or message may have text replaced or added, such as checking for an address match for NCP address change.", selector: "#autonoteButton" },
        { title: "Reselect row when reloading", desc: "Reselects the alert row when reloading the page or returning from Worker Created Alert.", },
        { title: "Case subprogram check", desc: "For cases that have the 'Delay CCMF approval' worker alert, checks the Overview page for current MFIP status.<br>Button only appears when these alerts are present.", selector: "#doMfipCheck" },
    );
    localStorage.removeItem("MECH2.note")
    let deleteButton = document.getElementById('delete'), createButton = document.getElementById('new'), deleteAllActive = 0
    let inputEffectiveDate = document.getElementById('inputEffectiveDate')
    let caseOrProviderAlertsTableTbody = document.querySelector('#caseOrProviderAlertsTable > tbody')
    let caseOrProviderType = document.getElementById('caseOrProviderType'), caseOrProviderAlertTotal = document.getElementById('caseOrProviderAlertTotal')
    let alertTotal = document.getElementById('alertTotal'), alertTable = document.querySelector('#alertTable > tbody'), alertGroupId = document.getElementById("groupId"), alertMessage = document.getElementById("message"),
        alertRowIndx = document.getElementById('rowIndex'), inputWorkerId = document.getElementById('inputWorkerId'), workerName = document.getElementById('workerName')
    function findSelected() { return [...alertTable.children].find(ele => ele.classList.contains('selected')) ?? undefined }
    let selectedCaseOrProvider = {}, foundAlert = {} // gets set with click event
    addDateIncrementalControls("month", "#inputEffectiveDate")
    !function storeWorkerInfo() {
        if (document.referrer !== "https://mec2.childcare.dhs.state.mn.us/ChildCare/Welcome.htm") { return };
        intervalCheckElementForValue({ element: '#workerName', interval: 400, iterations: 3 }).then(workerNameValue => {
            countyInfo.updateInfo('userIdNumber', document.getElementById('inputWorkerId')?.value);
            countyInfo.updateInfo( 'userName', nameFuncs.LastFirstToFirstL(workerNameValue) )
        });
        countyInfo.updateInfo('userAccessDenied', Array.from( document.querySelectorAll('div#page-wrap > ul.dropdown ul.sub_menu:not(#toolsList) li[style="pointer-events: none; background: lightgray;"]'), e => e.id))
    }();
    const alertsByCategories = {
        // textIncludes: regex search to match alert; // noteCategory: Notes page category; // noteSummary: Note page summary. Regex to replace text; %# to auto-replace text with summaryFetchedData; omit to use first 50 characters of noteMessage;
        // summaryFetchData: Data fetched from another page using evalData(); // noteMsgFunc: if not blank, sends through switch. if noteMsgFetchData exists, fetches (eval)Data first; request format: ["pageNameWithoutHtm:key.key", ["prop1", "prop2"]]
        // createAlert (not implemented yet, might get moved to __Notes.htm): if true, will open WorkerCreateAlert and auto-fill;
        childsupport: {
            ncpAddress: { textIncludes: /Absent Parent (?:of Child|Child of) Ref #\d{1,2} has an address/, noteCategory: "Child Support/NCP Info", noteSummary: [/(?:[A-Za-z\- ]+)(\#\d{1,2})(?:[a-z\- ]+)(.+?\d{5})(?:\d{0,4})\./, "ABPS of $1 address: $2"], noteMsgFetchData: [ ["CaseAddress.htm:0.0", ["residenceFullAddress"]], ], noteMsgFunc: "doFunctionOnNotes", omniPageButtons: ["autonoteButton", "CaseAddress"], },
            ncpInHH: { textIncludes: /Absent Parent of Child Ref #\d{1,2} is living with/, noteCategory: "Child Support/NCP Info", noteSummary: [/(\#\d{1,2})/, "ABPS of child ref #$1 is living in HH"], omniPageButtons: ["autonoteButton", "CaseMember"], },
            cpAddress: { textIncludes: /Parentally Responsible Individual Ref #\d{1,2} add/, noteCategory: "Household Change", noteSummary: [/(?:[A-Za-z- ]+)(?:\#\d{1,2})(?:[a-z- +]+)(.+)(\d{5})(?:\d{0,4})/i, "HH address per PRISM: $1$2"], omniPageButtons: ["CaseAddress"], },
            csInterface: { textIncludes: /Complete Child Support Interface win/, noteCategory: "Child Support/NCP Info", omniPageButtons: ["CaseCSIA"], },
            csCSES: { textIncludes: /CSES\: Parentage|CSES\: Residence Address|CSES\: Birthdate|CSES\: Employer\'s name for Absent Parent|CSES\: Child support amount|CSES\: Support payment frequency|Absent Parent of Child Ref #\d{1,2} has an SSN change to/, noteSummary: "CSES Messages", noteCategory: "Child Support/NCP Info", noteMsgFunc: "doFunctionOnNotes", omniPageButtons: ["delete"], },
            csDeleteFocus: { textIncludes: /Absent Parent of Child Ref #\d{1,2} has a new empl|Amount of child support|Child support payment|Disbursed child care support|Paternity for Child Ref/, noteCategory: "Child Support/NCP Info", omniPageButtons: ["delete"], },
            nonCoopCS: { textIncludes: /Parentally Responsible Individual Ref (#\d{1,2}) is not cooperating/, noteCategory: "Child Support/NCP Info", noteSummary: [/(?:[a-z- ]+)(\#\d{1,2})/i, "PRI$1"], omniPageButtons: ["CaseCSE"], },
            coopCS: { textIncludes: /Parentally Responsible Individual Ref (#\d{1,2}) is cooperating/, noteCategory: "Child Support/NCP Info", noteSummary: [/(?:[a-z- ]+)(\#\d{1,2})/i, "PRI$1"], omniPageButtons: ["CaseCSE"], },
            csCpNewEmployer: { textIncludes: /Child support reported new employer for Parentally Responsible Individual/, noteCategory: "Child Support/NCP Info", omniPageButtons: ["CaseEmploymentActivity"], },
            cpNameChange: { textIncludes: /Parentally Responsible Individual Ref #\d{1,2} reported a name change/, noteCategory: "Child Support/NCP Info", noteSummary: [/(?:[a-z- ]+)(\#\d{1,2})/i, "PRI$1"], intendedPerson: true, omniPageButtons: ["CaseMember"], },
            csRecordsDiffer: { textIncludes: /differs with child support records/, noteCategory: "Child Support/NCP Info", omniPageButtons: ["CaseMember", "CaseAddress"], },
            ncpNameChange: { textIncludes: /Absent Parent of Child Ref #\d{1,2} has a name change/, noteCategory: "Child Support/NCP Info", noteSummary: [/(?:[a-z-\# ]+)(\d{1,2})(?: has a name change to )([a-z\'\-\,\. ]+)(?:\.)/i, "ABPS of M$1 name change: $2"], omniPageButtons: ["CaseCSE"], },
            employerAddress: { textIncludes: /Complete Employer Address/, noteCategory: "Child Support/NCP Info", omniPageButtons: ["CaseEarnedIncome"], },
        },
        eligibility: {
            unapprovedElig: { textIncludes: /Unapproved results have/, noteCategory: "Eligibility", omniPageButtons: ["CaseEligibilityResultSelection"], },
            eligWarningInhib: { textIncludes: /Warning messages exist|Eligibility Results have/, noteCategory: "Eligibility", omniPageButtons: ["CaseEditSummary"], },
            unpaidCopay: { textIncludes: /Failure to pay copayment/, noteCategory: "Eligibility", noteSummary: [/(?:[A-Za-z- ]+) (\d{1,2}\/\d{1,2}\/\d{2,4}) - (\d{1,2}\/\d{1,2}\/\d{2,4})/, "Unpaid copay for period $1 - $2"], omniPageButtons: ["FinancialBillingApproval"], noteMsgFunc: "doFunctionOnNotes", },
            noProgramSwitch: { textIncludes: /The program switch is not/, noteCategory: "Eligibility", omniPageButtons: ["CaseOverview", "CaseEditSummary", "CaseSupportActivity"], },
        },
        information: {
            mailed: { textIncludes: /Redetermination form has been mailed/, noteCategory: "Redetermination Other", noteSummary: 'doFunction', omniPageButtons: ["autonoteButton"], },
            noRedet: { textIncludes: /Redetermination has not been received/, noteCategory: "Redetermination Other", noteSummary: "Closing %0: Redet not complete/received", summaryFetchData: ["CaseOverview.htm:0.0.programBeginDateHistory"], omniPageButtons: ["autonoteButton"], },
            autoDenied: { textIncludes: /This case has been auto-denied/, noteCategory: "Application - Other", noteSummary: "This case has been auto-denied", omniPageButtons: ["autonoteButton"], },
            terminatedSA: { textIncludes: /The system auto approved a terminated Service/, noteCategory: "Provider Change", omniPageButtons: ["autonoteButton"], },
            homelessApp: { textIncludes: /^Homeless/, noteCategory: "Application - Other", omniPageButtons: ["autonoteButton"], },
            autoApprovedSA: { textIncludes: /The system auto approved a Service Auth/, noteSummary: "SA for age category change was auto-approved", noteCategory: "Provider Change", omniPageButtons: ["autonoteButton"], },
            dualAccess: { textIncludes: /Dual access has been initiated/, noteCategory: "Other", omniPageButtons: ["autonoteButton"], },
            closeSusp: { textIncludes: /allowed period of suspension expires/, noteCategory: "Eligibility", noteSummary: [/(?:[A-Za-z- ]+) (\d{1,2}\/\d{1,2}\/\d{2,4})/, "Auto-closing: 1yr suspension expires on $1"], omniPageButtons: ["autonoteButton"], },
            closeTI: { textIncludes: /allowed period of temporary ineligibility expires/, noteCategory: "Eligibility", noteSummary: [/(?:[A-Za-z- ]+) (\d{1,2}\/\d{1,2}\/\d{2,4})/, "Auto-closing: TI period expires on $1"], omniPageButtons: ["autonoteButton"], },
            caseTransferring: { textIncludes: /This case is transferring to your Servicing/, noteCategory: "Other", omniPageButtons: ["CaseAddress", "ServicingAgencyIncomingTransfers"], },
            xferStatusChanged: { textIncludes: /The transfer status has been changed/, noteCategory: "Other", omniPageButtons: ["delete"], },
            newJobSearchWindow: { textIncludes: /A new Job Search Tracking window/, noteCategory: "Other", omniPageButtons: ["CasePageSummary"], },
            servicingEnd: { textIncludes: /The Servicing Ends date/, noteCategory: "Other", noteSummary: [/(?:[A-Za-z- ]+) (\d{1,2}\/\d{1,2}\/\d{2,4})/, "Servicing Ends date changed to $1"], omniPageButtons: ["autonoteButton"], },
        },
        masschange: {
            autoCopayApproval: { textIncludes: /Case was auto-approved with a copay decrease/, noteSummary: [/[A-Z0-9\,\.\- ]+ (\$\d+) [A-Z0-9\,\.\- ]+/i, "Elig with copay decrease of $1+ auto-approved"], noteCategory: "Other", omniPageButtons: ["autonoteButton"], },
        },
        maxis: {
            gcReviewDate: { textIncludes: /Good Cause (?:Claim|Review) date/i, noteCategory: "Child Support/NCP Info", intendedPerson: true, noteSummary: [/(?:[a-z0-9 ]+)(Blank|\d{1,2}\/\d{1,2}\/\d{2,4}) to (Blank|\d{1,2}\/\d{1,2}\/\d{2,4})(?:[a-z0-9 ]+.)/i, "Good Cause review date: $1 to $2"], omniPageButtons: ["autonoteButton", "CaseCSE"], noteMsgFunc: "doFunctionOnNotes", },
            genGoodCauseChanged: { textIncludes: /Good Cause/, noteCategory: "Child Support/NCP Info", intendedPerson: true, noteSummary: [/([a-z ]+)(?: for [a-z0-9 ]+ from )([a-z\/ ]+) to ([a-z\/ ]+)(?: by.+)/i, "$1: $2 to $3"], omniPageButtons: ["autonoteButton", "CaseCSE"], noteMsgFunc: "doFunctionOnNotes", },
            abpsChange: { textIncludes: /for Absent Parent/, noteCategory: "Child Support/NCP Info", noteSummary: [/([a-z ]+)(?: for Absent Parent [a-z0-9 ]+ from )([a-z\/ ]+) to ([a-z\/ ]+)(?: by.+)/i, "$1: $2 to $3"], omniPageButtons: ["autonoteButton", "CaseCSE"], },
            schoolChanged: { textIncludes: /SCHL Panel|Ver has been changed on the School|Kindergarten|School Type|School Status|Last Grade Completed/, noteCategory: "Other", omniPageButtons: ["delete", "CaseSchool", "CaseEducationActivity"], },
            childRef: { textIncludes: /for Child Ref/, noteCategory: "Household Change", intendedPerson: true, noteSummary: [/([a-z ]+)(?: for Child Ref # \d\d has[a-z0-9 ]+ from )([a-z\/ ]+) to ([a-z\/ ]+)(?: by.+)/i, "$1: $2 to $3"], omniPageButtons: ["autonoteButton", "CaseMember"], },
            changeReported: { textIncludes: /reported to MAXIS/, noteCategory: "Household Change", intendedPerson: true, noteSummary: [/([a-z ]+ has been reported to MAXIS)(?:.*)/i, "$1"], omniPageButtons: ["autonoteButton", "CaseMember", "CaseUnearnedIncome"], },
            csCoop: { textIncludes: /from Not Cooperating to Cooperating/, noteCategory: "Child Support/NCP Info", intendedPerson: true, noteSummary: "MAXIS: CP is cooperating with CS", omniPageButtons: ["autonoteButton", "CaseCSE"], },
            csNonCoop: { textIncludes: /from Cooperating to Not Cooperating/, noteCategory: "Child Support/NCP Info", intendedPerson: true, noteSummary: "MAXIS: CP is not cooperating with CS", omniPageButtons: ["autonoteButton", "CaseCSE"], },
            marriage: { textIncludes: /Marriage Date|Marital status|Designated Spouse/, noteCategory: "Household Change", noteSummary: "Marriage alerts from MAXIS worker", noteMsgFunc: "doFunctionOnNotes", omniPageButtons: ["autonoteButton", "CaseMemberII"], },
            memberLeft: { textIncludes: /Member Left date/, noteCategory: "Household Change", intendedPerson: true, noteSummary: [/(?:[A-Za-z ]*)(?:X[A-Z0-9]{6})(?:[A-Za-z ]*) (\d{1,2}\/\d{1,2}\/\d{2,4})./, "REMO: personName left $1"], omniPageButtons: ["CaseRemoveMember", "CaseMember", "CaseCSE"], },
            memberJoined: { textIncludes: /Member window for Reference Number/, noteCategory: "Household Change", intendedPerson: true, noteSummary: 'doFunction', omniPageButtons: ["CaseNotes", "CaseMember", "CaseMemberII", "CaseParent"], },
            personAddedRemoved: { textIncludes: /Child\'s (?:Reference Number|Ref Nbr \d{1,2}) has been|Parent window has been|Date of Death/, noteCategory: "Household Change", intendedPerson: true, omniPageButtons: ["autonoteButton", "CaseMember", "CaseParent", "CaseCSE", "CaseRemoveMember"], },
            // childCseRemoved: { textIncludes: /Child Ref Nbr \d{1,2} has been removed/, noteCategory: "Household Change", omniPageButtons: ["CaseCSE", "CaseRemoveMember", "CaseMember"], },
            schoolPanelAdded: { textIncludes: /SCHL Panel|School Type/, noteCategory: "Other", omniPageButtons: ["CaseNotes", "CaseSchool", "CaseEducationActivity"], },
            disabilityStart: { textIncludes: /Disability start date/, noteCategory: "Other", intendedPerson: true, omniPageButtons: ["delete", "CaseDisability"], },
            residenceAddress: { textIncludes: /Residence Address has been/, noteCategory: "Household Change", noteSummary: "Residence address changed by MAXIS worker", noteMsgFetchData: [ ["CaseAddress.htm:0.0", ["residenceFullAddress"]], ], noteMsgFunc: "doFunctionOnNotes", omniPageButtons: ["autonoteButton", "CaseAddress"], },
            mailingAddress: { textIncludes: /Mailing Address has been/, noteCategory: "Household Change", noteSummary: "Mailing address changed by MAXIS worker", noteMsgFetchData: [ ["CaseAddress.htm:0.0", ["mailingStreet1", "mailingStreet2", "mailingCity"] ], ], noteMsgFunc: "doFunctionOnNotes", omniPageButtons: ["autonoteButton", "CaseAddress"], },
            windowAddedRemoved: { textIncludes: /window [a-z0-9 ]+ been/, noteCategory: "Household Change", intendedPerson: true, noteSummary: [/([a-z ]+ window)(?:[a-z0-9 ]+ been )([a-z ]+)(?: by.+)/i, "$1: $2"], omniPageButtons: ["autonoteButton", "CaseMember"], },
            verMultiChanged: { textIncludes: /SSN has been changed|SSN Verification has been changed|Paternity for Child Ref|Last Grade Completed|Race has|Living Situation has/, noteCategory: "Other", omniPageButtons: ["delete"], },
            hasBeenChangedCatchAll: { textIncludes: /has been changed/, noteCategory: "Household Change", intendedPerson: true, noteSummary: [/(?:[a-z0-9 ]+ on the )([a-z]+)(?: window from )([a-z\/ ]+) to ([a-z\/ ]+)(?: by.+)/i, "Maxis: $1: $2 to $3"], omniPageButtons: ["autonoteButton", "CaseMember", "CaseMemberII", "CaseParent", "CaseAddress", ], },
            hasBeenAddedCatchAll: { textIncludes: /has been added/, noteCategory: "Household Change", intendedPerson: true, omniPageButtons: ["autonoteButton", "CaseMember", "CaseMemberII", "CaseParent"], },
        },
        parisinterstate: {
            parisMatch: { textIncludes: /PARIS/, noteCategory: "Other", omniPageButtons: ["autonoteButton"], },
        },
        periodicprocessing: {
            jsHours: { textIncludes: /Job Search Hours available will run out/, noteCategory: "Activity Change", noteSummary: [/(?:[A-Za-z- ]+) (\d{1,2}\/\d{1,2}\/\d{2,4})/, "Job search hours end $1"], intendedPerson: true, omniPageButtons: ["autonoteButton", "CaseSupportActivity"], },
            supportActivity: { textIncludes: /The support activity for/, noteCategory: "Activity Change", noteSummary: [/(?:[A-Za-z- ]+) (\d{1,2}\/\d{1,2}\/\d{2,4})/, "Support activity ends $1"], intendedPerson: true, omniPageButtons: ["CaseSupportActivity"], },
            missingKindergarten: { textIncludes: /Member missing Kindergarten/, noteCategory: "Other", omniPageButtons: ["CaseSchool"], },
            noLongerMember: { textIncludes: /Member turned 18/, noteCategory: "Household Change", intendedPerson: true, omniPageButtons: ["autonoteButton", "CaseMember"], },
            ageCategory: { textIncludes: /Member turned/, noteCategory: "Service Authorization", intendedPerson: true, omniPageButtons: ["autonoteButton", "CaseMember"], },
            tyExpires: { textIncludes: /The allowed time on Transition Year will expi/, noteCategory: "Eligibility", noteSummary: [/(?:[a-z ]+)(\d{1,2}\/\d{1,2}\/\d{2,4})(?:[a-z\. ]+)/i, "Approved TY to BSF elig results eff $1"], omniPageButtons: ["FundingAvailability"], },
            extendedEligExpiring: { textIncludes: /activity extended eligibility/, noteCategory: "Activity Change", noteSummary: [/The (\w+)(?:[A-Za-z- ]+) (\d{1,2}\/\d{1,2}\/\d{2,4})(?:[A-Za-z-. ]+)/, "Ext Elig ($1) ends $2. Review elig"], intendedPerson: true, omniPageButtons: ["autonoteButton", "CaseEmploymentActivity", "CaseSupportActivity"], },
            homelessExpiring: { textIncludes: /The Homeless 3 month period will expire/, noteCategory: "Application Incomplete", noteSummary: [/(?:[A-Za-z0-9 ]*) (\d{1,2}\/\d{1,2}\/\d{2,4})(?:[A-Za-z0-9. ]*)/, "Homeless period expires $1; case set to TI"], omniPageButtons: ["autonoteButton", "CaseAction"], },
            homelessMissing: { textIncludes: /Homeless case has one or more missing/, noteCategory: "Application Incomplete", noteSummary: "Homeless case has missing verifications", omniPageButtons: ["autonoteButton"], },
            goodCauseReview: { textIncludes: /The Next Good Cause Review/, noteCategory: "Child Support/NCP Info", omniPageButtons: ["autonoteButton", "CaseCSE"], },
            disabilityExpires: { textIncludes: /The allowed disability period/, noteCategory: "Other", noteSummary: [/(?:[A-Za-z ]*) (\d{1,2}\/\d{1,2}\/\d{2,4})(?:[A-Za-z0-9. ]*)/, "The allowed disability period will end $1"], intendedPerson: true, omniPageButtons: ["autonoteButton", "CaseDisability"], },
        },
        provider: {
            parentAwareRatingStartEnd: { textIncludes: /Parent Aware/, noteCategory: "Provider Change", omniPageButtons: ["autonoteButton", "CaseServiceAuthorizationApproval"], },
            accreditationStartEnd: { textIncludes: /Provider's accreditation/, noteCategory: "Provider Change", omniPageButtons: ["autonoteButton", "CaseServiceAuthorizationApproval"], },
            providerUnsafe: { textIncludes: /Provider has been deactivated for unsafe care./, noteCategory: "Provider Change", noteSummary: "Provider has been deactivated for unsafe care.", fetchData: ["CaseServiceAuthorizationOverview:1"], pageFilter: "Provider No Longer Eligible", omniPageButtons: ["autonoteButton", "CaseServiceAuthorizationOverview"], },
            providerDeactivatedRenewal: { textIncludes: /Provider has been deactivated.  Renewal/, noteCategory: "Provider Change", noteSummary: "Provider deactivated. Renewal was not received.", fetchData: ["CaseServiceAuthorizationOverview:1"], pageFilter: "Provider No Longer Eligible", omniPageButtons: ["autonoteButton", "CaseServiceAuthorizationOverview"], },
            providerRegistrationClosed: { textIncludes: /Provider's Registration Status is closed/, noteCategory: "Provider Change", noteSummary: "Provider's Registration Status is closed.", omniPageButtons: ["autonoteButton", "CaseServiceAuthorizationOverview"], },
            providerRegistrationReactivated: { textIncludes: /Registration for Provider/, noteCategory: "Provider Change", omniPageButtons: ["autonoteButton", "CaseServiceAuthorizationOverview"], },
            providerDeactivatedRegistration: { textIncludes: /Provider has been deactivated. Registration/, noteCategory: "Registration", noteSummary: "Provider deactivated. Reg. pended 30 days.", omniPageButtons: ["autonoteButton", "ProviderRegistrationAndRenewal"], },
            providerBackgroundStudy: { textIncludes: /Provider background study is due/, noteCategory: "Background Study", omniPageButtons: ["autonoteButton", "ProviderRegistrationAndRenewal"], },
        },
        serviceauthorization: {
            unapprovedSA: { textIncludes: /Unapproved Service Authorization results/, noteCategory: "Provider Change", omniPageButtons: ["CaseServiceAuthorizationApproval", "CaseServiceAuthorizationOverview"], },
        },
        workercreated: {
            approveMFIPclosing: { textIncludes: /Approve new results/, noteCategory: "Eligibility", noteSummary: "Approved CCMF to TY switch", omniPageButtons: ["CaseCreateEligibilityResults"], noteMsgFunc: "doFunctionOnNotes" },
        },
    }
    const omniPages = new Map([
        ["CaseAction", "Case Action",], ["CaseAddress", "Address"], ["CaseCreateEligibilityResults", "Create Elig"], ["CaseCSE", "CSE"], ["CaseCSIA", "CSIA"], ["CaseDisability", "Disa"], ["CaseEarnedIncome", "Earned"], ["CaseEditSummary", "Edit Summary"],
        ["CaseEducationActivity", "Education"], ["CaseEmploymentActivity", "Employment"], ["CaseMember", "Member"], ["CaseMemberII", "Member II"], ["CaseParent", "Parent"], ["CaseRemoveMember", "Remo"], ["CaseSchool", "School"], ["CaseServiceAuthorizationApproval", "SA:A"],
        ["CaseSupportActivity", "Support"], ["CaseUnearnedIncome", "Unearned"], ["FinancialBillingApproval", "Billing"], ["FundingAvailability", "Funding"], ["ServicingAgencyIncomingTransfers", "Transfer"],
    ])
    function getAlertType(caseOrProviderTypeValue) {
        switch (caseOrProviderTypeValue) {
            case "Case": return { page: "CaseNotes.htm", type: "Case", numberId: 'caseNumber', numberId: document.getElementById('caseNumber').value, parameters: getParamsFromListOrAlertTable.case() };
            case "Provider": return { page: "ProviderNotes.htm", type: "Provider", numberId: 'providerIdVal', numberId: document.getElementById('providerIdVal').value, parameters: getParamsFromListOrAlertTable.provider() };
        }
    };
    let storeNumberTask = [gbl.eles.submitButton, createButton, document.getElementById('Alerts.htm')].forEach(ele => ele.addEventListener('click', () => { tableRowSelection.store({ rowOrValToSearch: alertGroupId.value, clearEle: 'inputWorkerId', clearVal: document.getElementById('inputWorkerId').value }) }) );
    evalData().then( async ({ 0: tableOneAlerts, 1: tableTwoAlerts } = {}) => {
        if (!tableOneAlerts) { return };
        caseOrProviderAlertsTableTbody.addEventListener( 'click', clickEvent => {
            if (deleteAllActive || clickEvent.altKey ) { return };
            let tableRow = walkToTableRow(clickEvent.target)
            if (!tableRow) { return };
            fBaseCategoryButtons()
            selectedCaseOrProvider = { tableRow, idTd: tableRow.children[2] }
            selectedCaseOrProvider.caseIdVal = selectedCaseOrProvider.idTd?.textContent
        });
        // caseOrProviderAlertsTableTbody.addEventListener( 'contextmenu', contextmenuCopy)
        alertTable.addEventListener('click', clickEvent => {
            if ( !['TR', 'TD', 'A'].includes(clickEvent.target.nodeName) || deleteAllActive || document.getSelection().toString() ) { return };
            identifyAlertAndDoOmnibuttons( walkToTableRow(clickEvent.target) )
        });
        waitForElmHeight("#caseOrProviderAlertsTable > tbody > tr").then(() => {
            if (!tableHasRecords(caseOrProviderAlertsTableTbody) && alertTotal.value > 0) { doClick(gbl.eles.submitButton); return; }; // reloads the page if it incorrectly shows 0 alerts;
            clickTableOnLoad()
            let caseOrProviderAlertsTableTbodyChildren = caseOrProviderAlertsTableTbody.children
            !function workerAlerts() {
                if (typeof tableTwoAlerts !== "object") { return };
                // rewrite (fail?) //
                // const workerAlertMatches = { checkMfip: {}, appPending: {}, redetIncomp: {}, };
                // let existingResults = sanitize.json(sessionStorage.getItem('MECH2.workerAlerts')) ?? {}
                // const workerAlertMap = new Map([
                //     ["Approve new results", 'checkMfip' ],
                //     ["Application Pending: Check for docs before case auto-denies", 'appPending' ],
                //     ["Redetermination Incomplete: Check for docs if Redetermination not approved", 'redetIncomp' ],
                // ]).forEach((val, key) => {
                //     //
                // });
                    // ["Approve new results", resultsFunctions.mfipAlerts ],
                    // ["Application Pending: Check for docs before case auto-denies", resultsFunctions.pendingApps ],
                    // ["Redetermination Incomplete: Check for docs if Redetermination not approved", resultsFunctions.incompleteRedets ],
                // for pending: Add pending date to the alert text. Put pending days in the table textContent //
                // const [ checkAlertArray, parsedAlertResults ] = parseTableTwoAlerts("Approve new")
                // parseTableTwoAlerts("Pending").then(([ checkAlertArray, parsedAlertResults ] = []) => { Text-based specific instructions? //checkPendingResults() }
                // parseTableTwoAlerts("Approve new").then(([ checkAlertArray, parsedAlertResults ] = []) => { Text-based specific instructions? //checkMfipResults() }
                // function mapToAlertType(typeOfAlert) {
                //     tableTwoAlerts.map(item => {
                //         item.caseNumber
                //         item.isn
                //         item.message
                //         item.alertType
                //     })
                // };
                // rewrite //
                function parseTableTwoAlerts(checkForText) {
                    const parseAlertArray = []
                    let parseAlertResults = Object.fromEntries(
                        tableTwoAlerts.map(item => {
                            if (item.message.indexOf(checkForText) < 0) { return undefined };
                            let thisRow = caseOrProviderAlertsTableTbody.children[item.rowIndex]
                            if (parseAlertArray.includes(thisRow.id)) { return undefined };
                            thisRow.id = thisRow.children[2].textContent
                            parseAlertArray.push(thisRow.id)
                            return [ thisRow.id, { rowIndex: item.rowIndex } ];
                        }).filter(e => e)
                    );
                    return parseAlertResults;
                };
                function parseAllStoredResults(checkAlertArray) {
                    let existingResults = sanitize.json(sessionStorage.getItem('MECH2.workerAlerts')) ?? undefined
                    if (!existingResults) { return };
                    if (existingResults && !checkAlertArray.length) { sessionStorage.removeItem('MECH2.workerAlerts'); return; };
                    for (let caseNum in existingResults) { existingResults[caseNum].rowIndex = tableOneAlerts.find(data => data.caseNumberOrProviderId.indexOf(caseNum) > -1)?.rowIndex ?? undefined };
                    return existingResults
                };
                function parseStoredResults(sessStoreName, checkAlertArray) {
                    let existingResults = sanitize.json(sessionStorage.getItem(sessStoreName)) ?? undefined
                    if (!existingResults) { return };
                    if (existingResults && !checkAlertArray.length) { sessionStorage.removeItem(sessStoreName); return; };
                    for (let caseNum in existingResults) { existingResults[caseNum].rowIndex = tableOneAlerts.find(data => data.caseNumberOrProviderId.indexOf(caseNum) > -1)?.rowIndex ?? undefined };
                    return existingResults
                };
                function placeResults(resultsObj) {
                    for (let caseNum in resultsObj) {
                        let thisCaseObj = resultsObj[caseNum]
                        if (!thisCaseObj.rowIndex) { continue };
                        let resultsTd = caseOrProviderAlertsTableTbodyChildren[thisCaseObj.rowIndex]?.children[1];
                        Array.from(resultsTd.children, child => { child.remove() })
                        resultsTd.appendChild( createNewEle('span', { classList: 'tableSpan', textContent: thisCaseObj.textContent }))
                    };
                };
                const resultsFunctions = {
                    mfipAlerts() {},
                    pendingApps() {},
                    incompleteRedets() {},
                };

// Original workerAlertMfip //
                !function workerAlertMfip() { // find alerts that have "Approve new" and store their rowIndex //
                    const checkCashArray = [];
                    const cashAlertResults = {};
                    tableTwoAlerts.forEach(item => {
                        if (item.message.indexOf("Approve new") === 0) {
                            let thisRow = caseOrProviderAlertsTableTbody.children[item.rowIndex]
                            if (checkCashArray.includes(thisRow.id)) { return };
                            thisRow.id = thisRow.children[2].textContent
                            checkCashArray.push(thisRow.id)
                            cashAlertResults[thisRow.id] = { rowIndex: item.rowIndex }
                        };
                    });
                    !function placeStoredResults() { // check session storage for existing results // add <span> if result already exists //
                        let existingCashResults = sanitize.json(sessionStorage.getItem('cashAlertResults')) ?? undefined
                        if (!existingCashResults) { return };
                        if (existingCashResults && !checkCashArray.length) { sessionStorage.removeItem('cashAlertResults'); return; };
                        for (let caseNum in existingCashResults) { existingCashResults[caseNum].rowIndex = tableOneAlerts.find(data => data.caseNumberOrProviderId.indexOf(caseNum) > -1)?.rowIndex ?? undefined };
                        placeMfipResults(existingCashResults)
                    }();
                    if (!checkCashArray.length) { return };
                    let doMfipCheck = createNewEle('button', { type: 'button', id: 'doMfipCheck', classList: 'cButton', tabIndex: '-1', textContent: 'Check MFIP Alerts', })
                    alertDetailRow.appendChild( doMfipCheck )
                    doMfipCheck.addEventListener( 'click', () => checkMfipResults(checkCashArray) )

                    function checkMfipResults() { // button click to check CaseOverview and get fresh results for all cases in array // calls placeResults // stores results in session storage //
                        forAwaitMultiCaseEval(checkCashArray, "CaseOverview.htm").then(checkMFIPArray => {
                            for (let thisCase in checkMFIPArray) {
                                let programTable = checkMFIPArray[thisCase][0]
                                for (let row in programTable) {
                                    if ( ["MFIP", "DWP"].includes(programTable[row].programNameHistory) ) {
                                        cashAlertResults[thisCase] = {
                                            ...cashAlertResults[thisCase],
                                            textContent: [ programTable[row].programNameHistory + ': ' + programTable[row].programStatusHistory,
                                                          programTable[row].programStatusHistory === "Inactive" ? ' ' + programTable[row].programBeginDateHistory.replace(/20(\d\d)/, '$1').replace(/0(\d)/g, '$1') : '',
                                                          ' | CCAP: ' + programTable[0].programNameHistory + (programTable[row].programNameHistory === "MFIP" && programTable[0].programNameHistory !== "CCMF" ? ' ' + programTable[0].programBeginDateHistory : '') ].join('')
                                        };
                                        break
                                    };
                                };
                            };
                            placeMfipResults(cashAlertResults)
                            sessionStorage.setItem('cashAlertResults', JSON.stringify(cashAlertResults))
                        });
                    };
                    function placeMfipResults(resultsObj) {
                        for (let caseNum in resultsObj) {
                            let thisCaseObj = resultsObj[caseNum]
                            if (!thisCaseObj.rowIndex) { continue };
                            let resultsTd = caseOrProviderAlertsTableTbodyChildren[thisCaseObj.rowIndex]?.children[1];
                            Array.from(resultsTd.children, child => { child.remove() })
                            resultsTd.appendChild( createNewEle('span', { classList: 'tableSpan', textContent: thisCaseObj.textContent }))
                        };
                    };
                }();
// Original workerAlertMfip //

/*                workerAlertMfip("Approve new")
                async function workerAlertMfip(alrtStr) { // find alerts that have "Approve new" and store their rowIndex //
                    let workerMfipAlerts = await parseTableTwoAlerts(alrtStr)
                    // const checkCashArray = [];
                    // const workerMfipAlerts = {};
                    // tableTwoAlerts.forEach(item => {
                    //     if (item.message.indexOf(alrtStr) === 0) {
                    //         let thisRow = caseOrProviderAlertsTableTbody.children[item.rowIndex]
                    //         if (checkCashArray.includes(thisRow.id)) { return };
                    //         thisRow.id = thisRow.children[2].textContent
                    //         checkCashArray.push(thisRow.id)
                    //         workerMfipAlerts[thisRow.id] = { rowIndex: item.rowIndex }
                    //     };
                    // });
                    function checkForThenPlaceMfipResults() { // check session storage for existing results // add <span> if result already exists //
                        let existingCashResults = sanitize.json(sessionStorage.getItem('workerMfipAlerts')) ?? undefined
                        if (existingCashResults && !Object.keys(workerMfipAlerts).length) { sessionStorage.removeItem('workerMfipAlerts'); return false; }; // Stored results: Yes. Still present results: No. //
                        if (!existingCashResults) { return true };
                        for (let caseNum in existingCashResults) { existingCashResults[caseNum].rowIndex = tableOneAlerts.find(data => data.caseNumberOrProviderId.indexOf(caseNum) > -1)?.rowIndex ?? undefined }; // find new rowIndex for stored result //
                        placeMfipResults(existingCashResults)
                    };
                    if (!checkForThenPlaceMfipResults() || !Object.keys(workerMfipAlerts).length) { return };
                    // if (!checkCashArray.length) { return };
                    // alertDetailRow.appendChild( createNewEle('button', { type: 'button', id: 'doMfipCheck', classList: 'cButton', tabIndex: '-1', textContent: 'Check MFIP Alerts', }))
                    // document.getElementById('doMfipCheck').addEventListener( 'click', () => checkNewMfipResults(checkCashArray) )

                    function checkNewMfipResults() { // button click to check CaseOverview and get fresh results for all cases in array // calls placeResults // stores results in session storage //
                        forAwaitMultiCaseEval(Object.keys(workerMfipAlerts), "CaseOverview.htm").then(checkMFIPArray => {
                            for (let thisCase in checkMFIPArray) {
                                let programTable = checkMFIPArray[thisCase][0]
                                for (let row in programTable) {
                                    if ( ["MFIP", "DWP"].includes(programTable[row].programNameHistory) ) {
                                        workerMfipAlerts[thisCase] = {
                                            ...workerMfipAlerts[thisCase],
                                            textContent: [ programTable[row].programNameHistory + ': ' + programTable[row].programStatusHistory,
                                                          programTable[row].programStatusHistory === "Inactive" ? ' ' + programTable[row].programBeginDateHistory.replace(/20(\d\d)/, '$1').replace(/0(\d)/g, '$1') : '',
                                                          ' | CCAP: ' + programTable[0].programNameHistory + (programTable[row].programNameHistory === "MFIP" && programTable[0].programNameHistory !== "CCMF" ? ' ' + programTable[0].programBeginDateHistory : '') ].join('')
                                        };
                                        break
                                    };
                                };
                            };
                            placeMfipResults(workerMfipAlerts)
                            sessionStorage.setItem('workerMfipAlerts', JSON.stringify(workerMfipAlerts))
                        });
                    };
                    function placeMfipResults(resultsObj) {
                        for (let caseNum in resultsObj) {
                            let thisCaseObj = resultsObj[caseNum]
                            if (!thisCaseObj.rowIndex) { continue };
                            let resultsTd = caseOrProviderAlertsTableTbodyChildren[thisCaseObj.rowIndex]?.children[1];
                            Array.from(resultsTd.children, child => { child.remove() })
                            resultsTd.appendChild( createNewEle('span', { classList: 'tableSpan', textContent: thisCaseObj.textContent }))
                        };
                    };
                };
*/
            }();





            !function preWorkerAlertClick() {
                setTimeout(() => {
                    tableRowSelection.select('table', 1)
                    setTimeout(() => { if (!findSelected()) { console.log('Clicking due to no alert being selected'); doClick(caseOrProviderAlertsTableTbodyChildren[0]) } }, 500);
                }, 600);
            }();
        });

        deleteButton.insertAdjacentElement('afterend', createButton)
        let deleteAllButton = createNewEle('button', { type: 'button', classList: 'form-button', id: 'deleteAll', title: 'Delete All', value: 'Delete All', textContent: 'Delete All', }),
            stopDeleteAllButton = createNewEle('button', { type: 'button', classList: 'form-button hidden', id: 'stopDeleteAll', title: 'Stop Deleting', value: 'Stop Deleting', textContent: 'Deleting...', }),
            deleteTopButton = createNewEle('button', { type: 'button', classList: 'form-button ulfl', id: 'deleteTop', textContent: 'Delete Alert', })
        alertTotal.insertAdjacentElement('afterend', deleteTopButton).insertAdjacentElement('afterend', deleteAllButton).insertAdjacentElement('afterend', stopDeleteAllButton)
        doNotDupe.buttons.push('#deleteAll', '#stopDeleteAll', '#deleteTop')
        let deleteAllButtons = [deleteAllButton, stopDeleteAllButton], deleteButtons = [deleteButton, deleteTopButton, deleteAllButton]
        deleteTopButton.addEventListener( 'click', () => doClick(deleteButton) );
        // SECTION_START Delete_all_alerts
        doWrap({ target: h4objects.caseproviderlist.h4 })
        let alertMessageh4 = createNewEle('h4', { classList: "float-right-imp", style: "display:inline-flex;", id: "alertMessageh4" })
        h4objects.caseproviderlist.h4.insertAdjacentElement( 'afterend', alertMessageh4 )
        let manualHaltDeleting = 0
        stopDeleteAllButton.addEventListener("click", () => { manualHaltDeleting = 1 });
        deleteAllButton.addEventListener("click", () => {
            manualHaltDeleting = 0
            let caseDetails = structuredClone(getAlertType(caseOrProviderType.value))
            if ( !["Case", "Provider"].includes(caseDetails.type) ) { return };
            deleteAllButtons.forEach( ele => ele.classList.toggle('hidden') )
            doDeleteAll(caseDetails)
        });
        function doDeleteAll({ type: caseOrProvider, numberId: numberToDelete } = {}) {
            deleteAllActive = 1
            const observerDelete = new MutationObserver( () => deleteAll() )
            observerDelete.observe(deleteButton, { attributeFilter: ['value'] })
            let alertRowIndexValue = alertRowIndx.value, alertCount = () => caseOrProviderAlertsTableTbody.children[alertRowIndexValue]?.children[3]?.innerText
            let caseProviderRow = caseOrProviderAlertsTableTbody.children[alertRowIndx.value], isCaseProviderRowSelected = () => caseProviderRow?.classList?.contains('selected')
            selectedCaseOrProvider.idTd = (selectedCaseOrProvider.idTd ? selectedCaseOrProvider.idTd : caseOrProviderAlertsTableTbody.querySelector('.selected').children[2]) ?? undefined
            tableRowSelection.store()
            deleteAll()
            function deleteAllMsg(h4MsgText) { alertMessageh4.innerText = h4MsgText };
            function deleteAll() {
                selectedCaseOrProvider.caseIdVal = selectedCaseOrProvider.idTd?.textContent
                const isCaseProviderRowSelectedBool = isCaseProviderRowSelected(), alertCountNumber = Number(alertCount())
                if (manualHaltDeleting) { endDeleteAll(); return deleteAllMsg("Halting Delete All") }
                if (deleteButton.value === "Please wait") { return }
                if (alertCountNumber < 0) { endDeleteAll(); return deleteAllMsg(["Delete All halted for", numberToDelete, "- reload page (MEC2 database mismatch)"].join(' ')) }
                if (alertCountNumber < 1) { endDeleteAll(); return deleteAllMsg( ['Delete All ended - all alerts deleted from', caseOrProvider.toLowerCase(), numberToDelete].join(' ') ); }
                if (isCaseProviderRowSelectedBool && alertCountNumber > 0 && selectedCaseOrProvider.caseIdVal === numberToDelete && deleteButton.value === "Delete Alert") { return doClick(deleteButton) }
                else {
                    if (selectedCaseOrProvider.caseIdVal === undefined) {
                        deleteAllMsg(["Delete All halted for", numberToDelete, "- no row was 'clicked' in Case/Provider"].join(' '))
                        return deleteAllErrorLogging("selectedCaseOrProvider.caseIdVal is undefined. '.selected' row in caseOrProviderAlertsTableTbody is ", caseOrProviderAlertsTableTbody.querySelector('.selected'))
                    } else if (selectedCaseOrProvider.caseIdVal && alertCountNumber > 0 && (selectedCaseOrProvider.caseIdVal !== numberToDelete) || !isCaseProviderRowSelectedBool) {
                        deleteAllMsg(["Delete All halted for", numberToDelete, "- reload page (MEC2 database mismatch)"].join(' '))
                        deleteButtons.forEach(ele => { ele.disabled = true })
                        return deleteAllErrorLogging( "selectedCaseOrProvider.caseIdVal: ", selectedCaseOrProvider.caseIdVal, "\nalertCount(): ", alertCount(), "\nselectedCaseOrProvider.caseIdVal !== numberToDelete: ", selectedCaseOrProvider.caseIdVal, numberToDelete, "\n!isCaseProviderRowSelected(): ", !isCaseProviderRowSelectedBool )
                    } else if ( numberToDelete !== selectedCaseOrProvider.caseIdVal || !isCaseProviderRowSelectedBool ) {
                        deleteAllMsg(caseOrProvider === "Case" ? "Case number doesn't match." : "Provider ID doesn't match.")
                        return deleteAllErrorLogging( "numberToDelete !== selectedCaseOrProvider.caseIdVal: ", numberToDelete, selectedCaseOrProvider.caseIdVal, "\n!isCaseProviderRowSelected(): ", !isCaseProviderRowSelectedBool )
                    } else {
                        doClick(caseProviderRow)
                        setTimeout(() => deleteAll(), 200)
                    };
                };
            };
            function deleteAllErrorLogging(errorMsg) {
                console.error(errorMsg)
                endDeleteAll()
            };
            function endDeleteAll() {
                deleteAllButtons.forEach( ele => ele.classList.toggle('hidden') )
                observerDelete.disconnect()
                deleteAllActive = 0
            };
        };
        localStorage.setItem( 'MECH2.alertsPageReload', Math.random() )
        addEventListener('storage', (key, newValue) => {
            if (event.key === 'MECH2.alertsPageReload') {
                deleteButtons.forEach(ele => { ele.disabled = true })
                yellowTextBox({ textContent: "Alert page loaded in new tab. Reload or close this tab."})
                alertMessageh4.innerText = "Alert page loaded in new tab. Reload or close this tab."
                eleFocus(gbl.eles.submitButton)
            };
        });
        // SECTION_END Delete_all_alerts

        // SECTION_START Alert_Type_Based_Action
        let caseCategoriesButtonsDiv = createNewEle('div', { id: "caseCategoriesButtonsDiv", classList: "hidden" }), providerCategoriesButtonsDiv = createNewEle('div', { id: "providerCategoriesButtonsDiv", classList: "hidden" }), omniButtonsDiv = createNewEle('div', { id: "omniButtonsDiv" }), baseCategoryButtonsDiv = createNewEle('div', { id: "baseCategoryButtonsDiv", classList: "form-group-no-margins form-group-button-parent" })
        deleteButton.parentElement.appendChild(baseCategoryButtonsDiv).append(caseCategoriesButtonsDiv, providerCategoriesButtonsDiv, omniButtonsDiv)
        !function categoryButtonsCreation() {
            const aCaseCategoryButtons = [ ["Notes", "CaseNotes"], ["Overview", "CaseOverview"], ["Elig.", "CaseEligibilityResultSelection"], ["SA:O", "CaseServiceAuthorizationOverview"], ["Provider", "CaseChildProvider"], ["Page Summary", "CasePageSummary"], ]
            caseCategoriesButtonsDiv.append( ...aCaseCategoryButtons.map(([ textContent, id ] = []) => createNewEle('button', { textContent, id, type: "button", classList: "form-button" } )) )
            const aProviderCategoryButtons = [ ["Address", "ProviderAddress"], ["Alias", "ProviderAlias"], ["Info", "ProviderInformation"], ["Notices", "ProviderNotices"], ["Overview", "ProviderOverview"], ["Rates", "ProviderRates"], ["Registration", "ProviderRegistrationAndRenewal"], ]
            providerCategoriesButtonsDiv.append( ...aCaseCategoryButtons.map(([ textContent, id ] = []) => createNewEle('button', { textContent, id, type: "button", classList: "form-button" } )) )
        }();
        function fBaseCategoryButtons() {
            switch (caseOrProviderType.value) {
                case "Case": if (caseCategoriesButtonsDiv.classList.contains('hidden')) { providerCategoriesButtonsDiv.classList.add('hidden'); caseCategoriesButtonsDiv.classList.remove('hidden'); } break;
                case "Provider": if (providerCategoriesButtonsDiv.classList.contains('hidden')) { caseCategoriesButtonsDiv.classList.add('hidden'); providerCategoriesButtonsDiv.classList.remove('hidden'); } break;
            };
        };
        baseCategoryButtonsDiv.addEventListener('click', clickEvent => {
            if (clickEvent.target.nodeName !== "BUTTON") { return }
            let alertTypeParameters = getAlertType(caseOrProviderType.value).parameters
            if (foundAlert.noteMessage === "Approve new results (BSF/TY/extended eligibility) if MFIP not reopened." && (/\d{1,2}\/\d{1,2}\/\d{2,4}/).test(selectedCaseOrProvider.tableRow.innerText)) {
                // let eligChangeDate = Date.parse(selectedCaseOrProvider.tableRow.innerText.match(/\d{1,2}\/\d{1,2}\/\d{2,4}/)[0]), baseDate = 1748192400000, thirteenDays = 1123200000
                // while (baseDate < eligChangeDate) { baseDate += dateFuncs.bwpInMs }
                alertTypeParameters.parm3 = "&parm3=" + findPeriodContainingDate(selectedCaseOrProvider.tableRow.innerText.match(/\d{1,2}\/\d{1,2}\/\d{2,4}/)[0])
                // alertTypeParameters.parm3 = "&parm3=" + dateFuncs.parm3date(dateFuncs.formatDate(baseDate - thirteenDays, 'mmddyyyy') + dateFuncs.formatDate(baseDate, 'mmddyyyy'))
            };
            window.open('/ChildCare/' + clickEvent.target.id + '.htm' + alertTypeParameters.parm2 + alertTypeParameters.parm3, '_blank')
        });
        // SECTION_END Alert_Type_Based_Action

        // SECTION_START AutoCaseNoting
        // function groupTableTwoAlerts() {
        //     let alertsByRowIndex = {}
        //     for (let index in tableTwoAlerts) {
        //         let currentIndex = alertsByRowIndex[tableTwoAlerts[index].rowIndex] ?? []
        //         currentIndex.push(tableTwoAlerts[index].message + "newline    (Intended Person: " + tableTwoAlerts[index].intendedPersonName + ")" )
        //         alertsByRowIndex[tableTwoAlerts[index].rowIndex] = currentIndex
        //     };
        //     return alertsByRowIndex
        // };
        // let tableTwoAlertsGrouped = groupTableTwoAlerts()
        // const noteMsgFuncJoinReplace = msgArray => msgArray.join('newline').replace(/\\/g, '').replace(/newline/g, '\n').replace(/Snoozed: [a-z ]+: /ig,'')
        function identifyAlertAndDoOmnibuttons(selectedAlertTableRow) {
            if (selectedAlertTableRow === undefined) { return undefined };
            omniButtonsDiv.replaceChildren()
            let [selectedRowCategory, , selectedRowName ] = selectedAlertTableRow.children
            foundAlert = Object.assign( getMessageTextAndCategory(alertMessage.value, selectedRowCategory.textContent), { selectedAlertTableRow } )
            if (typeof alertsByCategories[foundAlert.messageCategory] !== "object") { return };
            fBaseCategoryButtons()
            let alertMessagesInCategory = alertsByCategories[foundAlert.messageCategory]
            if (!Object.keys(alertMessagesInCategory).length) { return };
            for (let message in alertMessagesInCategory) {
                if (alertMessagesInCategory[message]?.textIncludes.test(alertMessage.value) === false) { continue };
                if (!"omniPageButtons" in alertMessagesInCategory[message]) { break };
                foundAlert = Object.assign( foundAlert, alertMessagesInCategory[message], { message }, )
                omniButtonsDiv.append( ...createOmniButtons(foundAlert.omniPageButtons) )
                eleFocus('#' + foundAlert.omniPageButtons[0])
                break;
            };
            function createOmniButtons( omniArray ) {
                return omniArray.map(id => {
                    let omniPageMapData = omniPages.get(id)
                    if ( ["delete", "autonoteButton"].includes(id) || !omniPageMapData ) { return };
                    return createNewEle('button', { id, type: "button", classList: "form-button", textContent: omniPageMapData })
                }).filter(item => item);
            };
            function getMessageTextAndCategory(alertMessageText, alertTableCategory) {
                let [ , messageCategory, noteMessage ] = alertMessageText.indexOf('Snoozed') === 0 ? alertMessageText.split(': ') : [ '', alertTableCategory, alertMessageText ]
                return { messageCategory: messageCategory.toLowerCase().replace(/\W/g, ""), noteMessage, noteCategory: 'Other', }
            };
        };

        doWrap({ target: h4objects.alertdetail.h4 })
        h4objects.alertdetail.h4.parentElement.style.display = "inline-block"
        let alertDetailRow = createNewEle( 'div', { style: 'display: inline-flex; gap: 10px; margin-left: 10px;', id: 'alertDetailRow', }), autonoteButton = createNewEle( 'button', { type: 'button', classList: 'cButton', tabIndex: "-1", id: 'autonoteButton', textContent: 'Automated Note', })
        h4objects.alertdetail.h4.parentElement.insertAdjacentElement('afterend', alertDetailRow).appendChild(autonoteButton)
        async function automatedCaseNote() {
            let alertType = getAlertType(caseOrProviderType.value)
            let [ , effectiveDate, selectedRowName ] = foundAlert.selectedAlertTableRow.children
            let dateRange = undefined // not yet implemented
            if ("intendedPerson" in foundAlert) { foundAlert.intendedPerson = nameFuncs.commaNameObject(selectedRowName.textContent).first }
            if ("noteSummary" in foundAlert) {
                if (foundAlert.noteSummary === "doFunction") { foundAlert.noteSummary = noteSummaryFunction({ alertByCategory: foundAlert.messageCategory + "." + foundAlert.message, effectiveDate, selectedRowName }) }
                else if (typeof foundAlert.noteSummary === "object") { foundAlert.noteSummary = await noteSummaryReplacement(foundAlert.noteSummary, foundAlert.noteMessage, foundAlert.intendedPerson) }
                if ("summaryFetchData" in foundAlert) {
                    for await ( let [i, page] of foundAlert.summaryFetchData.entries() ) { // reminder: can't .map() promises;
                        let [ pageName, evalString ] = page.split(":")
                        let fetchedData = await evalData({ caseProviderNumber: alertType.numberId, pageName, dateRange, evalString })
                        foundAlert.noteSummary = foundAlert.noteSummary.replace("%" + i, fetchedData)
                    };
                };
            } else { foundAlert.noteSummary = foundAlert.noteMessage.slice(0, 50) };
            if ("noteMsgFunc" in foundAlert) {
                if ("noteMsgFetchData" in foundAlert) {
                    let textFetchedData = []
                    for await (let page of foundAlert.noteMsgFetchData) {
                        let [ pageName, evalString ] = page[0].split(":")
                        let fetchedData = await evalData({ caseProviderNumber: alertType.numberId, pageName, dateRange, evalString })
                        textFetchedData = page[1].map(prop => fetchedData[prop])
                    };
                    foundAlert.noteMessage = await noteMessageReplacement({ alertByCategory: foundAlert.messageCategory + "." + foundAlert.message, noteMessage: foundAlert.noteMessage, fetchedDataArray: textFetchedData, alertTableSelectedRow: foundAlert.selectedAlertTableRow}) ?? foundAlert.noteMessage
                } else { foundAlert.noteMessage = await noteMessageReplacement({ alertByCategory: foundAlert.messageCategory + "." + foundAlert.message, alertTableSelectedRow: foundAlert.selectedAlertTableRow }) ?? foundAlert.noteMessage };
            };
            // currently unused and untested - intended to include date range in evalData fetch // if ("dateRange" in foundAlert) { //     if (Number.isNaN(foundAlert.dateRange)) { return } //     let startDate = document.getElementById('periodBeginDate').value, endDate = document.getElementById('periodEndDate').value //     foundAlert.dateRange = foundAlert.dateRange !== 0 ? foundAlert.dateRange = (dateFuncs.formatDate(dateFuncs.addDays(startDate, dateRange * 14), "mmddyyyy") + dateFuncs.formatDate(dateFuncs.addDays(endDate, dateRange * 14), "mmddyyyy")).replaceAll(/\//g, '') : 0 //     if (foundAlert.dateRange !== 0) { foundAlert.dateRange = (dateFuncs.formatDate(dateFuncs.addDays(startDate, dateRange * 14), "mmddyyyy") + dateFuncs.formatDate(dateFuncs.addDays(endDate, dateRange * 14), "mmddyyyy")).replaceAll(/\//g, '') } // }
            let shortWorkerName = nameFuncs.LastFirstToFirstL(workerName.value)
            foundAlert.worker = shortWorkerName
            foundAlert.xNumber = inputWorkerId.value.toLowerCase()
            foundAlert.page = alertType.page
            foundAlert.parameters = alertType.parameters.parm2 + alertType.parameters.parm3
            foundAlert.numberId = alertType.numberId
            foundAlert.noteSummary = foundAlert.noteSummary.replace(/(\d{1,2}\/\d{1,2}\/\d{2,4}|\d{13})/g, date => dateFuncs.formatDate(date, "mdyy"))
            return foundAlert;

            function noteMessageReplacement({ alertByCategory, noteMessage, fetchedDataArray, alertTableSelectedRow } = {}) { // disabled "group" items //
                switch (alertByCategory) {
                    case "childsupport.ncpAddress": {
                        let parentAndNCPAddress = foundAlert.noteSummary + "\n-\nCase Address: " + fetchedDataArray[0]
                        if ((noteMessage).includes(fetchedDataArray[0].slice(0, 12))) {
                            foundAlert.noteSummary = "MATCH: " + foundAlert.noteSummary
                            parentAndNCPAddress = parentAndNCPAddress.concat("\n-\nAddresses match. Sending special letter requesting additional information.")
                        };
                        return parentAndNCPAddress
                    }
                    case "maxis.mailingAddress": return fetchedDataArray[0].length ? foundAlert.noteMessage + "\n-\nMailing Address: " + fetchedDataArray[0] + " " + fetchedDataArray[1] + " " + fetchedDataArray[2] : foundAlert.noteMessage + "\n-\nMailing address removed."
                    case "maxis.residenceAddress": return foundAlert.noteMessage + "\n-\nResidence Address: " + fetchedDataArray[0]
                    case "workercreated.approveMFIPclosing": return "Approved eligibility results."
                    // case "childsupport.csCSES": return tableTwoAlertsGrouped[getChildNum(alertTableSelectedRow)].filter( item => item.includes('CSES') )
                    // case "eligibility.unpaidCopay": return tableTwoAlertsGrouped[getChildNum(alertTableSelectedRow)].filter( item => item.includes('Failure') )
                    // case "maxis.gcReviewDate": return tableTwoAlertsGrouped[getChildNum(alertTableSelectedRow)].filter( item => item.includes('Good Cause') )
                    // case "maxis.genGoodCauseChanged": return tableTwoAlertsGrouped[getChildNum(alertTableSelectedRow)].filter( item => item.includes('Good Cause') )
                    // case "maxis.marriage": return tableTwoAlertsGrouped[getChildNum(alertTableSelectedRow)].filter( item => ['Marriag','Marital','Designa'].includes(item.slice(0, 7)) )
                };
            };
            function noteSummaryReplacement([notePattern, noteReplacement]=[], msgText, personName) { return msgText.replace(notePattern, noteReplacement).replace("personName", personName) };
            // function noteSummaryReplacement(noteSummaryArray, msgText, personName) { return msgText.replace(noteSummaryArray[0], noteSummaryArray[1]).replace("personName", personName) };
            function noteSummaryFunction({ alertByCategory, effectiveDate, selectedRowName } = {}) {
                switch (alertByCategory) {
                    case "maxis.memberJoined": { return foundAlert.noteMessage.replace(/(?:[A-Za-z0-9 ]+) date of (\d{1,2}\/\d{1,2}\/\d{2,4})./, "Added: $1: " + nameFuncs.commaNameObject(selectedRowName.textContent).first ) }
                    case "information.mailed": { return "Redetermination mailed, due " + dateFuncs.addDays(effectiveDate.textContent, 45) }
                };
            };
        };
        autonoteButton.addEventListener('click', () => {
            automatedCaseNote().then(returnedAlert => {
                let readiedAlert = {}
                readiedAlert[returnedAlert.numberId] = Object.assign({}, returnedAlert)
                localStorage.setItem("MECH2.note", JSON.stringify(readiedAlert))
                eleFocus(deleteButton)
                window.open('/ChildCare/' + returnedAlert.page + returnedAlert.parameters, '_blank')
            });
        }); // SECTION_END AutoCaseNoting
        createButton.addEventListener('click', () => {
            let { messageCategory, noteMessage } = foundAlert ?? {}
            let workerCreatedObject = JSON.stringify({ messageCategory, noteMessage })
            localStorage.setItem( 'MECH2.workerCreatedObject', workerCreatedObject )
        }); // Worker_Created_Alert_Data;
    }).catch(err => { console.trace(err) });
}(); // SECTION_END Alerts (major_subsection) ===========================================================================================================;
!function AlertWorkerCreatedAlert() {
    if (!["AlertWorkerCreatedAlert.htm"].includes(thisPageNameHtm)) { return }
    let workerCreatedAlert = sanitize.json(localStorage.getItem('MECH2.workerCreatedObject'))
    if (!workerCreatedAlert) { return }
    localStorage.removeItem('MECH2.workerCreatedObject')
    let message = document.getElementById('message')
    let workerAlertButtons = createNewEle("div", { classList: "form-group", id: "workerAlertButtons", style: "margin-top: 10px;" })
    document.querySelector('label[for=message]').parentElement.insertAdjacentElement('afterend', workerAlertButtons)
    let matchesDelayStrings = ( ["Unapproved results", "The program switch", "Approve new result", "No Child Care prog"].includes(workerCreatedAlert.noteMessage?.slice(0, 18)) ) ? delayMfipButtons() : snoozeButtons()
    function snoozeButtons() {
        workerAlertButtons.append(
            createNewEle("button", { type: "button", classList: "cButton delay", id: "snooze1", textContent: "Snooze One Day" }),
            createNewEle("button", { type: "button", classList: "cButton delay", id: "snooze7", textContent: "Snooze One Week" }),
            createNewEle("button", { type: "button", classList: "cButton delay", id: "snooze14", textContent: "Snooze Two Weeks" })
        );
        focusEle = '#snooze1'
        function doSnooze(clickEvent) {
            clickEvent.preventDefault()
            let snoozeDays = sanitize.number(clickEvent.target.id.slice(6))
            if (!snoozeDays) { return };
            let todayDate = new Date(), snoozeDate = dateFuncs.formatDate(todayDate.setDate(todayDate.getDate() + snoozeDays), 'mmddyyyy')
            enterAlertInfo("Snoozed: " + workerCreatedAlert.messageCategory + ": " + workerCreatedAlert.noteMessage, snoozeDate)
        };
        workerAlertButtons.addEventListener('click', doSnooze )
        workerAlertButtons.addEventListener('mouseenter', hovering);
        workerAlertButtons.addEventListener('mouseleave', stoppedHovering);
        function hovering() { message.setAttribute('placeholder', workerCreatedAlert.noteMessage) };
        function stoppedHovering() { message.removeAttribute('placeholder') };
    };
    function delayMfipButtons() {
        let todayDate = new Date()
        let nextMonth = dateFuncs.formatDate(dateFuncs.addMonths(todayDate, 1, 1), 'mmddyyyy')
        let monthAfter = dateFuncs.formatDate(dateFuncs.addMonths(todayDate, 1, 1), 'mmddyyyy')
        workerAlertButtons.insertAdjacentHTML('beforeend','<button type="button" class="cButton delay" id="delayNextMonth">MFIP Close Delay Alert: ' + nextMonth + '</button><button type="button" class="cButton delay" id="delayMonthAfter">MFIP Close Delay Alert: ' + monthAfter + '</button>')
        workerAlertButtons.addEventListener('click', doMfipDelay )
        focusEle = '#delayNextMonth'
        function doMfipDelay(clickEvent) {
            let delayDate = clickEvent.target.innerText.slice(24)
            enterAlertInfo("Approve new results (BSF/TY/extended eligibility) if MFIP not reopened.", delayDate)
        };
    };
    function enterAlertInfo(messageText, effectiveDate) {
        message.value = messageText
        document.getElementById('effectiveDate').value = effectiveDate
        gbl.eles.save.click();
    };
    docReady(resetTabIndex())
}(); // SECTION_END Alert_Worker_Created_Alert;
!function _Application_Pages() {
    !function __ApplicationInformation() {
        if (!("ApplicationInformation.htm").includes(thisPageNameHtm)) { return }
        let appReceivedField = document.getElementById('receivedDate')
        let appReceivedDate = appReceivedField.value
        let appDateCompare = sanitize.date(appReceivedField.value, "number")
        if (appReceivedField.value !== '') {
            let appReceivedDateButton = createNewEle("button", { type: "button", classList: "cButton float-right-imp", style: "margin-top: 5px;", tabIndex: "-1", id: "appReceivedDateButton", textContent: "Copy App Date" })
            h4objects.dates.h4.insertAdjacentElement('afterend', appReceivedDateButton)
            appReceivedDateButton.addEventListener('click', (() => {
                actualDate._setActualDateToSS({adCaseNum: "noCaseNumberYet", adDate: appReceivedDate, adField: 'receivedDate'})
                sessionStorage.setItem('processingApplication', "yes")
                snackBar("Stored application date", 'notitle')
                if ( !inRange( appDateCompare, sanitize.date(selectPeriodDates.start, "number"), sanitize.date(selectPeriodDates.end, "number") ) ) {
                    document.getElementById('retroAppDateLbl').style.visibility = "hidden"
                    document.getElementById('retroAppDate').insertAdjacentHTML('afterend','<span>Notice: Application date is outside the current biweekly period.</span>')
                };
            }));
        };
    }(); // SECTION_END Application_Information;
    !function __CaseApplicationInitiation() {
        if (!("CaseApplicationInitiation.htm").includes(thisPageNameHtm) || !editMode) { return };
        countyInfo.userSettings?.selectPeriodReversal && selectPeriodReversal()
        triggerFnOnInputValuechanged(document.getElementById('applicantName'), function() { eleFocus( firstEmptyElement() ); preventKeys(["Tab"]); });
        let appSignDate = document.getElementById('applicationSignatureDate'), appRecdDate = document.getElementById('applicationReceivedDate');
        const dayOfWeekLookup = { "6": { day: "Saturday", daysUntilMonday: 2 }, "0": { day: "Sunday", daysUntilMonday: 1 }, };

        function appRecdDateChanged() {
            if (addYellowBoxIfWeekend(appRecdDate)) { return };
            let recDate = sanitize.date(appRecdDate.value, "number")
            let benPeriodDate = { start: sanitize.date(selectPeriodDates.start, "number"), end: sanitize.date(selectPeriodDates.end, "number") }
            const matchingPeriod = findPeriodOptionContainingDate(gbl.eles.selectPeriod, recDate)
            if (!matchingPeriod) { return };
            gbl.eles.selectPeriod.value = matchingPeriod.value
            eleFocus(gbl.eles.save)
            preventKeys(["Tab"])
        };
        function appSignDateChanged() { addYellowBoxIfWeekend(appSignDate) };
        function addYellowBoxIfWeekend(dateField) { // could be improved by checking both fields prioritizing Received Date, but that would take extra effort //
            document.getElementById('weekendWarning')?.closest('.error_alertbox_new')?.remove()
            let date = sanitize.date(dateField.value, "number"), sunOrSat = String(dateFuncs.getDayOfWeek(date))
            if (!["0", "6"].includes(sunOrSat)) { return };
            let fieldName = dateField.closest('.form-group')?.querySelector('label')?.textContent?.split(" ")?.[1]
            yellowTextBox({
                textContent: (fieldName === "Signature" ? "Warning" : "Error") + ': ' + fieldName + ' date is a ' + dayOfWeekLookup[sunOrSat].day + '. Next weekday: ' + dateFuncs.formatDate(dateFuncs.addDays(date, dayOfWeekLookup[sunOrSat].daysUntilMonday), "mmddyyyy") + '.',
                id: 'weekendWarning', classList: (fieldName === "Signature" ? "blackText" : "rederrortext")
            });
            dateField.addEventListener('keyup', removeWarningIfChangingDate)
            return 1;
        };
        function removeWarningIfChangingDate(event) {
            if (event.target.value.length === 10) { return };
            document.getElementById('weekendWarning')?.closest('.error_alertbox_new')?.remove();
            event.target.removeEventListener('keyup', removeWarningIfChangingDate);
        };
        triggerFnOnInputKeyupValuechangedDates(appSignDate, appSignDateChanged); triggerFnOnInputKeyupValuechangedDates(appRecdDate, appRecdDateChanged);
        document.getElementById('next')?.addEventListener('click', () => { sessionStorage.setItem('processingApplication', "yes") });
    }(); // SECTION_END Case_Application_Initiation;
    !function __CaseReapplicationAddCcap() {
        if (!("CaseReapplicationAddCcap.htm").includes(thisPageNameHtm)) { return };
        gbl.eles.quit?.addEventListener('click', () => clearStorageItems("session") )
        Array.from( document.querySelectorAll('input[type=checkbox]') ).filter(box => box.checked === false).forEach(box2 => { box2.parentElement.style.backgroundColor = 'yellow' })
    }(); // SECTION_END Case_Reapplication_Add_Ccap;
}();
!function CaseAction() {
    if (!("CaseAction.htm").includes(thisPageNameHtm)) { return }
    if (!editMode) {
        if ( document.referrer.indexOf("https://mec2.childcare.dhs.state.mn.us/ChildCare/CaseAction.htm") > -1 ) {
            focusEle = document.getElementById('failHomeless').checked ? document.getElementById('FundingAvailability.htm') : "#wrapUpDB"
        }
    } else {
        document.getElementById('failHomeless').addEventListener('click', () => eleFocus('#saveDB') )
    }
}(); // SECTION_END Case_Action;
!function CaseAddress() {
    if (!("CaseAddress.htm").includes(thisPageNameHtm) || !caseIdVal) { return };
    if (!editMode) {
        let copyMailing = addTertEle('button', { type: 'button', classList: 'form-button', tabIndex: '-1', id: 'copyMailing', textContent: 'Copy Mail Address', })
        evalData({ evalString: '0' }).then(addressData => { // ({ 0: addressData } = {})
            if (addressData[0].email) {
                const emailSubject = encodeURIComponent( (nameFuncs.LastFirstToFirstL(pageTitle) + ' - CCAP case ' + caseIdVal).toWellFormed() )
                document.querySelector('label[for=email]').innerHTML = '<a href="mailto:' + addressData[0].email + '?subject=' + emailSubject + '">Email:</a>'
            }
            copyMailing.addEventListener('click', () => {
                let addressTableRow = getChildNum(document.querySelector('.selected')), selectedAddressData = addressData[addressTableRow]
                let mailingData = selectedAddressData.mailingStreet1 ? {
                    streetData: [selectedAddressData.mailingStreet1, selectedAddressData.mailingStreet2].join(' '),
                    cityData: selectedAddressData.mailingCity,
                    stateData: stateDataSwap.swapStateNameAndAcronym(selectedAddressData.mailingStateProvince),
                    zipData: [selectedAddressData.mailingZipCode, selectedAddressData.mailingZipCodePlus4].join('-'),
                } : {
                    streetData: [selectedAddressData.residenceStreet1, selectedAddressData.residenceStreet2].join(' '),
                    cityData: selectedAddressData.residenceCity,
                    stateData: stateDataSwap.swapStateNameAndAcronym(selectedAddressData.residenceStateProvince),
                    zipData: [selectedAddressData.residenceZipCode, selectedAddressData.residenceZipCodePlus4].join('-'),
                }
                let copyText = caseName + "\n" + mailingData.streetData + "\n" + mailingData.cityData + ", " + mailingData.stateData + " " + mailingData.zipData;
                navigator.clipboard.writeText(copyText);
                snackBar(copyText);
            })
            let phone2 = document.getElementById('phone2'); !phone2?.value && phone2.closest('.form-group').classList.add('hidden')
            let phone3 = document.getElementById('phone3'); !phone3?.value && [...phone3.closest('.form-group').children].forEach(ele => { if (ele.classList.contains('form-group')) { return }; ele.classList.add('hidden') })
            checkMailingAddress()
            function checkMailingAddress() { document.getElementById('mailingCountry').value ? h4objects.mailingaddress.siblings.forEach(ele => { ele.style.visibility = "visible" }) : h4objects.mailingaddress.siblings.forEach(ele => { ele.style.visibility = "hidden" }) };
            document.getElementById('caseAddressTable').addEventListener( 'click', () => checkMailingAddress() );
        }).catch(err => { console.trace(err) })
    };
}(); // SECTION_END Case_Address;
!function CaseChildProvider() { // ======================================================================================================================================================;
    if (!("CaseChildProvider.htm").includes(thisPageNameHtm)) { return };
    const ccpEle = elementObjFromIds('providerType', 'providerId', 'carePeriodBeginDate', 'carePeriodEndDate', 'primaryBeginDate', 'primaryEndDate', 'secondaryBeginDate', 'secondaryEndDate', 'careEndReason', 'hoursOfCareAuthorized', 'signedFormReceived', 'providerLivesWithChild', 'relatedToChild',
        'careInHome', 'exemptionReason', 'exemptionPeriodBeginDate', 'formSent', 'providerLivesWithChildBeginDate', 'providerLivesWithChildEndDate', 'careInHomeOfChildBeginDate', 'careInHomeOfChildEndDate', 'childCareMatchesEmployer') // , 'reporterTypeCheckboxes'
    let childProviderTableTbodyRows = [...document.querySelector('#childProviderTable > tbody').children];
    gbl.eles.secondaryActionArea.style.justifyContent = "flex-start"
    !function enhanceChildProviderTable() {
        evalData().then(({ 0: childProvidersData} = {}) => { // Adds link to provider names, checks end dates and if after first date of period adds CSS.disabledRow;
            if (!childProvidersData) { return };
            let providerDataRowOffset = 0
            childProvidersData.forEach(providerData => {
                let providerDataRow = editMode ? Number(providerData.rowIndex) + providerDataRowOffset : providerData.rowIndex
                if (!providerData.carePeriodBeginDate) { providerDataRowOffset++; };
                if (!providerData.providerId) { return };
                childProviderTableTbodyRows[providerDataRow].children[2].innerHTML = '<span>' + sanitize.evalText(providerData.providerName) + ' </span><a href="https://mec2.childcare.dhs.state.mn.us/ChildCare/ProviderOverview.htm?providerId=' + providerData.providerId + '" target="_blank">(' + providerData.providerId + ')</a>'
                if ( Date.parse(providerData.carePeriodEndDate) < Date.parse(selectPeriodDates.start) ) { childProviderTableTbodyRows[providerDataRow].classList.add('disabledRow')}
            })
        }).catch(err => { console.trace(err) });
    }();
    !function providerPagesButtons() { // adds nav buttons to provider pages; located inside form on the Provider Information H4 line;
        let providerButtonHTML = [ ["buttonProviderAddress", "Address"], ["buttonProviderInformation", "Contact"], ["buttonProviderParentAware", "Parent Aware"], ["buttonProviderAccreditation", "Accred."] ]
        .map(([id, name]) => { return '<button type="button" class="cButton sidePadding" tabindex="-1" id="' + id + '">' + name + '</button>' }).join('');
        h4objects.providerinformation.h4.insertAdjacentHTML('afterend','<div id="providerPageButtons" class="float-right-imp h4-line" style="display: flex; gap: 5px;">' + providerButtonHTML + '</div>');
        document.getElementById('providerPageButtons').addEventListener('click', clickEvent => {
            let providerPageName = clickEvent.target.id.split('button')[1]
            clickEvent.preventDefault()
            window.open("/ChildCare/" + providerPageName + ".htm?providerId=" + ccpEle.providerId.value, "_blank");
        });
    }();
    !function clearDatesAndHours() { // adds buttons inside form to clear input fields; located on Provider Designation H4 line;
        if (!editMode) { return };
        ccpEle.relatedToChild.insertAdjacentElement( 'afterend', createTooltip("Child’s sibling, grandparent, great-grandparent, aunt, or uncle of the child.\n(Based on blood relationship, marriage or court decree.", "topleft") )
        setTimeout(() => {
            resetTabIndex()
            !ccpEle.providerLivesWithChild?.value && ccpEle.providerLivesWithChild?.setAttribute('tabIndex', '-1')
            Array.from(document.querySelectorAll('.borderless'), ele => { ele.tabIndex = "-1" })
        }, 200);
        h4objects.providerdesignation.h4.insertAdjacentHTML(
            'afterend',''
            + '<div id="resetButtonsDiv" class="float-right-imp h4-line" style="display: flex; gap: 10px;">'
            + '<button type="button" class="cButton" tabindex="-1" id="resetCCPForm">Clear Dates & Hours</button>'
            + '<button type="button" class="cButton" tabindex="-1" id="unendSACCPForm">Clear End Dates & Reason</button>'
            + '</div>'
        );
        const resetButtons = {
            unendSACCPForm: { resetValueEles: [ "carePeriodEndDate", "primaryEndDate", "secondaryEndDate", "careEndReason" ], focus: "hoursOfCareAuthorized" },
            resetCCPForm: { resetValueEles: [ "carePeriodEndDate", "primaryEndDate", "secondaryEndDate", "careEndReason", "primaryBeginDate", "secondaryBeginDate", "carePeriodBeginDate", "hoursOfCareAuthorized" ], focus: "primaryBeginDate" }
        };
        document.getElementById('resetButtonsDiv').addEventListener('click', clickEvent => {
            if (clickEvent.target.nodeName !== "BUTTON") { return }
            clickEvent.preventDefault()
            let resetTarget = resetButtons[clickEvent.target.id]
            resetTarget.resetValueEles.forEach(ele => { ccpEle[ele].value = '' })
            eleFocus(ccpEle[resetTarget.focus])
        });
        ccpEle.providerId.addEventListener('change', () => {
            let mute = new MutationObserver(() => { providerTypeExists(); mute.disconnect(); })
            mute.observe(ccpEle.formSent, { attributes: true })
        });
        function providerTypeExists() { // called from mutation observer;
            childProviderPage()
            switch (ccpEle.providerType.value) {
                case "": { console.trace('CaseChildProvider.htm section, !ccpEle.providerType.value'); break; }
                case "Legal Non-licensed": { eleFocus(ccpEle.providerLivesWithChild); break; }
                default: { eleFocus(ccpEle.primaryBeginDate); preventKeys(["Tab"]); break; }
            };
        };
    }();
    !function ccpStartEndDateButtons() {
        queueMicrotask(() => {
            if (!editMode) { // Copy/paste start/end dates
                let editDB = document.getElementById('editDB')
                document.getElementById('childProviderTable').addEventListener('click', () => {
                    childProviderPage()
                    checkForDates()
                    eleFocus(editDB)
                });
                // doReplacement addTertMulti, tert.click //
                let copyStartButton = addTertEle('button', { type: 'button', id: 'copyStart', classList: 'form-button hidden', textContent: 'Copy Start', }), copyEndingsButton = addTertEle('button', { type: 'button', id: 'copyEndings', classList: 'form-button hidden', textContent: 'Copy Endings', })
                copyStartButton.addEventListener('click', () => copyStartToSS() )
                copyEndingsButton.addEventListener('click', (() => copyEndingsToSS()))
                checkForDates()

                function checkForDates() {
                    (ccpEle.carePeriodBeginDate?.value && !ccpEle.carePeriodEndDate?.value) ? copyStartButton.classList.remove('hidden') : copyStartButton.classList.add('hidden')
                    ccpEle.carePeriodEndDate?.value ? copyEndingsButton.classList.remove('hidden') : copyEndingsButton.classList.add('hidden')
                }
                function copyStartToSS() {
                    let selectedRow = document.querySelector('.selected')
                    if (ccpEle.carePeriodBeginDate?.value && selectedRow) {
                        let oProviderStart = elementValueObjFromIds(ccpEle, 'providerId', 'primaryBeginDate', 'secondaryBeginDate', 'carePeriodBeginDate', 'hoursOfCareAuthorized', 'signedFormReceived', 'providerLivesWithChild', 'careInHome')
                        elementValueObjFromIds()
                        sessionStorage.setItem("MECH2.providerStart", JSON.stringify(oProviderStart))
                        snackBar('Copied start data!', 'notitle')
                        eleFocus('#newDB')
                    } else if (!selectedRow) { snackBar('No entry selected') }
                }
                function copyEndingsToSS() {
                    let selectedRow = document.querySelector('.selected')
                    if (ccpEle.carePeriodEndDate?.value && selectedRow) {
                        let oProviderEndings = elementValueObjFromIds(ccpEle, 'primaryEndDate', 'secondaryEndDate', 'carePeriodEndDate', 'careEndReason')
                        sessionStorage.setItem("MECH2.providerEndings", JSON.stringify(oProviderEndings))
                        snackBar('Copied ending data!', 'notitle')
                    } else if (!selectedRow) { snackBar('No entry selected') }
                }
            }
            if (editMode) {
                let oProviderEndings = sanitize.json(sessionStorage.getItem("MECH2.providerEndings"))
                if (oProviderEndings) {
                    let pasteEndings = addTertEle('button', { type: 'button', id: 'pasteEndings', classList: 'form-button', textContent: 'Autofill Endings', })
                    pasteEndings.addEventListener('click', pasteEndingData)
                    function pasteEndingData() {
                        if (ccpEle.providerId?.value?.length) {
                            [ 'primaryEndDate', 'secondaryEndDate', 'carePeriodEndDate', 'careEndReason' ].forEach(item => { ccpEle[item].value = oProviderEndings[item] })
                            gbl.eles.save.click()
                        }
                    }
                }
                let oProviderStart = sanitize.json(sessionStorage.getItem("MECH2.providerStart"))
                if (oProviderStart) {
                    const childDropDown = document.getElementById('memberReferenceNumberNewMember')
                    let pasteStart = addTertEle('button', {type: 'button', id: 'pasteStart', classList: 'form-button', textContent: 'Autofill Start', })
                    pasteStart.addEventListener('click', pasteStartData)
                    function pasteStartData() {
                        if (!ccpEle.providerId?.value?.length) {
                            ccpEle.providerId.value = oProviderStart.providerId
                            doChange(ccpEle.providerId)
                        }
                        let setValues = ['primaryBeginDate', 'secondaryBeginDate', 'carePeriodBeginDate', 'hoursOfCareAuthorized', 'signedFormReceived', 'providerLivesWithChild', 'careInHome' ].forEach(item => { ccpEle[item].value = oProviderStart[item] })
                        let setValuesBlank = ['primaryEndDate', 'secondaryEndDate', 'carePeriodEndDate', 'careEndReason', ].forEach(item => { ccpEle[item].value = '' })
                        setTimeout(() => {
                            if (childDropDown && !childDropDown?.value?.length) { eleFocus(childDropDown) }
                            else if (ccpEle.providerType.value === "Legal Non-licensed") { eleFocus(ccpEle.relatedToChild) }
                            else { eleFocus(gbl.eles.save) }
                        }, 800)
                    }
                }
            }
        })
    }();
    function childProviderPage() {
        Array.from(document.querySelectorAll('form :is(input, select)'), ele => { if (ele.tabIndex > 0) { ele.removeAttribute("tabIndex") } })
        let licensedOnlyElements = [ 'childCareMatchesEmployer', 'primaryBeginDate', 'primaryEndDate', 'secondaryBeginDate', 'secondaryEndDate' ]
        let lnlOnlyElementsToNo = [ 'providerLivesWithChild', 'careInHome', 'relatedToChild' ]
        let lnlOnlyElements = [ 'providerLivesWithChild', 'careInHome', 'relatedToChild', 'exemptionReason', 'exemptionPeriodBeginDate', 'formSent', 'signedFormReceived', 'providerLivesWithChildBeginDate', 'providerLivesWithChildEndDate', 'careInHomeOfChildBeginDate', 'careInHomeOfChildEndDate' ]
        if (!ccpEle.providerType.value || !editMode) { return };
        if (ccpEle.providerType.value === "Legal Non-licensed") {
            document.querySelector('.lnlData')?.setAttribute('style', 'display: block;')
            activateDeactivate(lnlOnlyElements, licensedOnlyElements)
            lnlTrainingCheck()
        };
        !(async function accreditationOrParentAware() {
            if (await nonLnlParentAware()) { return };
            let accredResult = await evalData({ caseProviderNumber: ccpEle.providerId.value, pageName: 'ProviderAccreditation.htm', evalString: '0.0', caseOrProvider: 'provider', })
            if (!accredResult || (Date.parse(accredResult.accreditationPeriodEnd) < Date.parse(selectPeriodDates.start)) ) { return };
            ccpEle.hoursOfCareAuthorized.closest('.row').append(...returnHqHTML("accreditation", "Accreditation", accredResult.accreditationType))
        })();
        async function nonLnlParentAware() {
            if (ccpEle.providerType.value !== "Legal Non-licensed") {
                activateDeactivate(licensedOnlyElements, lnlOnlyElements, true)
                document.querySelector('.lnlData')?.setAttribute('style', 'display: none;');
                let parentAwareResult = await evalData({ caseProviderNumber: ccpEle.providerId.value, pageName: 'ProviderParentAware.htm', evalString: '0.0', caseOrProvider: 'provider', })
                if (!parentAwareResult || (Date.parse(parentAwareResult.parentAwarePeriodEnd) < Date.parse(selectPeriodDates.start)) ) { return 0 };
                let starRating = parentAwareResult.parentAwareType.slice(0, 1)
                if (starRating < 3) { return 0 };
                ccpEle.hoursOfCareAuthorized.closest('.row').append(...returnHqHTML("parentAwareRating", "Parent Aware Rating", starRating + "⭐"))
            };
            return 1
        };
        function returnHqHTML(hqId, hqText, hqValue) {
            return arrangeElements(
                [ createNewEle('div', { classList: "col-lg-6 textInherit" }),
                 [ createNewEle('label', { for: hqId, classList: "control-label textInherit col-lg-4 textR", textContent: hqText + ":" }),
                  createNewEle('div', { classList: "col-lg-6 textInherit" }),
                  [ createNewEle('output', { id: hqId, title: hqText, value: hqValue })
                  ]
                 ]
                ]
            );
        };
        const beginEndFields = { primary: { start: "primaryBeginDate", end: "primaryEndDate" }, secondary: { start: "secondaryBeginDate", end: "secondaryEndDate" }, carePeriod: { start: "carePeriodBeginDate", end: "carePeriodEndDate" } }
        for (let fields in beginEndFields) { if (!ccpEle[beginEndFields[fields].start]?.value) { setTimeout(() => ccpEle[beginEndFields[fields].end]?.setAttribute('tabIndex', '-1'), 500) } };
        function activateDeactivate(activate, deactivate, setToNo) {
            activate.forEach(element => {
                ccpEle[element].parentElement.parentElement.style.opacity = "1"
                if (element.indexOf('End')) { if (!ccpEle[ (element.replace("End", "Begin")) ].value) { return; } }
                ccpEle[element].removeAttribute('tabIndex')
            });
            deactivate.forEach(element => {
                ccpEle[element].parentElement.parentElement.style.opacity = "0.3"
                ccpEle[element].setAttribute('tabIndex', '-1')
                if (setToNo && lnlOnlyElementsToNo.includes(element) ) { ccpEle[element].value = "N" }
            });
        };
        async function lnlTrainingCheck() {
            ccpEle.relatedToChild.addEventListener( 'change', checkIfRelated )
            let ccpProvIdValue = ccpEle.providerId.value
            let lnlDataProvId = "lnlData" + ccpProvIdValue, lnlDataProvIdEle = document.getElementById(lnlDataProvId)
            let providerTypeFormGroup = ccpEle.providerType.closest('.row')
            let lnlSS = sessionStorage.getItem('lnlSS.' + ccpProvIdValue) ?? ""
            function replaceInputWithDiv(origEle) {
                origEle.parentElement.removeAttribute('style')
                origEle.parentElement.classList = 'col-lg-3'
                origEle.outerHTML = '<div value="' + origEle.value + '" title="' + origEle.title + '" id="' + origEle.id + '" ' + (origEle.id.indexOf('Date') > -1 ? 'class="trainingDate"' : "") + '>' + origEle.value + '</div>'
            };
            !function lnlHTML() {
                if (lnlDataProvIdEle) { checkIfRelated(); return };
                let lnlDiv = providerTypeFormGroup.insertAdjacentHTML('afterend', '<div class="lnlData" id=' + lnlDataProvId + '>' + lnlSS + '</div>')
                if (lnlSS) { checkIfRelated(); return; }
                const lnlTrainingFetch = fetchHTML('/ChildCare/ProviderTraining.htm?providerId=' + ccpProvIdValue, '#providerTrainingData', 'element').then(ptd => {
                    const providerIdEle = document.querySelector('#' + lnlDataProvId)
                    ptd.querySelector('div.form-group:has(input.form-button)').remove() // remove button div;
                    Array.from( ptd.querySelectorAll('h4, br'), ele => ele.remove() ) // remove junk;
                    Array.from(ptd.querySelectorAll('input, select'), ele => replaceInputWithDiv(ele) )
                    let trainingMap = new Map([
                        ["cardio", { name: "CPR", verified: "cardioVerification" }],
                        ["firstAid", { name: "First Aid", verified: "firstAidVerification" }],
                        ["suids", { name: "SUIDS", verified: "suidsVerification", related: "Yes", careForRelated: "Related child < 1 year" }],
                        ["headTrauma", { name: "AHT", verified: "headTraumaVerification", related: "Yes", careForRelated: "Related child < 5 years" }],
                        ["orientation", { name: "Supervising for Safety", verified: "orientationVerification", related: "No", careForRelated: "Related child instead of AHT if age < 5 years or SUIDS if age < 1 year", careForUnrelated: "Required for an unrelated child." }],
                        ["ongoing", { name: "Ongoing Training", verified: "ongoingVerification" }],
                        ["annual", { name: "Annual Inspection", verified: undefined }]
                    ]);
                    Array.from(ptd.querySelectorAll('.trainingDate'), ele => {
                        ele.parentElement.previousElementSibling.textContent = trainingMap.get( ele.id.slice( 0, -4 ) ).name + ": "
                    });
                    Object.assign(ccpEle, {
                        registrationGroup: createNewEle( 'div', { classList: 'textInherit', id: 'registrationGroup', }),
                        lnlDivRow: createNewEle( 'div', { classList: 'row', }),
                        hasRelatedCare: createNewEle( 'div', { classList: 'textInherit hidden', id: 'hasRelatedCare', }),
                        labelRelatedCare: createNewEle( 'label', { for: 'relatedCare', classList: 'col-lg-4 control-label textR textInherit marginTop10 related', textContent: 'Related Care:', }),
                        relatedCareBreakdown: createNewEle( 'div', { classList: 'col-lg-8 padL0 textInherit', style: 'text-decoration: inherit;', }),
                        relatedCare: createNewEle( 'div', { id: 'relatedCare', type: 'text', classList: 'inline-text related', style: 'display: inline-flex; flex-direction: row; gap: 10px;', title: 'LNL Related Care Breakdown', }),
                        hasUnrelatedCare: createNewEle( 'div', { classList: 'textInherit unrelated hidden', id: 'hasUnrelatedCare', }),
                        labelUnrelatedCare: createNewEle( 'label', { for: 'unrelatedCare', classList: 'col-lg-4 control-label textR textInherit marginTop10 unrelated', textContent: 'Unrelated Care:', }),
                        unrelatedCareBreakdown: createNewEle( 'div', { classList: 'col-lg-8 padL0 textInherit', style: 'text-decoration: inherit;', }),
                        unrelatedCare: createNewEle( 'div', { classList: 'inline-text unrelated', id: 'unrelatedCare', style: 'display: inline-flex; flex-direction: row; gap: 10px;', type: 'text', title: 'LNL Unrelated Care Breakdown', }),
                        lnlTooltip: createTooltip("Provider is eligible to be paid for up to 90 days without Supervising for Safety training. If the child is under 5, they must have age related trainings or SfS. The 90 days is NOT tracked by MEC2 automatically.", "topleft"),
                    });
                    ptd.append(...arrangeElements(
                        [ccpEle.registrationGroup,
                         createNewEle( 'div', { classList: 'row', }),
                         [ccpEle.hasRelatedCare,
                          [ccpEle.labelRelatedCare,
                           ccpEle.relatedCareBreakdown,
                           [ccpEle.relatedCare
                           ]
                          ],
                          ccpEle.hasUnrelatedCare,
                          [ccpEle.labelUnrelatedCare,
                           ccpEle.unrelatedCareBreakdown,
                           [ccpEle.unrelatedCare,
                            ccpEle.lnlTooltip
                           ]
                          ],
                         ]
                        ]
                    ));
                    document.querySelector('label[for=carePeriodBeginDate]').insertAdjacentElement(
                        'beforebegin', createTooltip("Provider is eligible to be registered and paid effective the date CPR and First Aid trainings are complete; however, the Service Authorization start date is the completion date for any required age-based trainings or SfS.", "top", "position: absolute; width: 24%; text-align: right;")
                    );
                    let registrationArray = evalData({ caseProviderNumber: ccpProvIdValue, pageName: 'ProviderRegistrationAndRenewal.htm', evalString: '0.0', caseOrProvider: 'provider', }).then(registrationResult => {
                        let matchedRegistration = registrationResult.financiallyResponsibleAgency === "Dept of Children, Youth & Families(DCYF)" ? registrationResult : {}
                        if ("financiallyResponsibleAgency" in matchedRegistration) {
                            let registrationGroup = ptd.querySelector('#registrationGroup'), registrationHTML = ''
                            let registrationData = new Map([
                                ['statusEffective', { dataName: "statusEffective", title: "LNL Registration Effective Date", label: "Registration", class: "col-lg-2" }],
                                ['registrationStatus', { dataName: "registrationStatus", title: "LNL Registration Status", label: "Status", class: "col-lg-1" }]
                            ]).forEach((item, key) => {
                                registrationHTML += '<label for="' + item.dataName + '" class="' + item.class + ' control-label textR textInherit marginTop10">' + item.label + ':</label> <div class="col-lg-3 padL0 textInherit"> <div id="' + item.dataName + '" type="text" tabindex="-1" title="' + item.title + '">' + matchedRegistration[key] + '</div> </div> '
                            })
                            registrationGroup.insertAdjacentHTML('beforeend', registrationHTML)
                        };
                        lnlTrainingFormatting()
                    }).catch(err => { console.trace(err) })
                    function lnlTrainingFormatting() {
                        Array.from(ptd.querySelectorAll('.form-group, .col-lg-12'), ele => { doUnwrap(ele); });
                        Array.from(ptd.querySelectorAll('label.col-lg-2'), ele => { ele.classList = "col-lg-4 textR" });
                        Array.from(ptd.querySelectorAll('label.col-lg-1'), ele => { ele.classList = "col-lg-2 textR" });
                        ptd.removeAttribute('class')
                        ptd.setAttribute('style', "display: grid; grid-template-columns: 1fr 1fr;")
                        checkIfRelated()
                        sessionStorage.setItem('lnlSS.' + ccpProvIdValue, document.getElementById(lnlDataProvId).outerHTML)
                    };
                    providerIdEle.insertAdjacentElement('afterbegin', ptd)
                });
            }();
            let tableRow = -1
            function checkIfRelated() {
                let underOne = '<span>Under 1:</span>', underFive = '<span>Under 5:</span>', overFive = '<span>Over 5:</span>'
                let yieldSign = '<div style="background: center center / cover; line-height: 14px;"><span style="background: yellow; color: black;">⚠.</span>.</div>'
                let careBreakdown = {
                    relatedLTone: "<span>Under 1: ❌.</span>", relatedLTfive: "<span>Under 5: ❌.</span>", relatedGTfive: "<span>Over 5: ✅.</span>",
                    unrelatedLTone: "<span>Under 1: ❌.</span>", unrelatedLTfive: "<span>Under 5: ❌.</span>", unrelatedGTfive: overFive + yieldSign, sfsValue: 0 }
                const lnlTrainings = {
                    elements: {
                        aht: document.getElementById('headTraumaDate'),
                        suids: document.getElementById('suidsDate'),
                        sfs: document.getElementById('orientationDate'),
                        hasRelatedCare: document.getElementById('hasRelatedCare'),
                        relatedCare: document.getElementById('relatedCare'),
                        hasUnrelatedCare: document.getElementById('hasUnrelatedCare'),
                        unrelatedCare: document.getElementById('unrelatedCare'),
                    },
                    dateDiff: {},
                    aht: { related: careBreakdown.relatedLTfive, relatedVal: "Under 5: ✅.", unrelatedCat: careBreakdown.unrelatedLTfive, ageCat: underFive, },
                    suids: { related: careBreakdown.relatedLTone, relatedVal: "Under 1: ✅.", unrelatedCat: careBreakdown.unrelatedLTone, ageCat: underOne, },
                };
                lnlTrainings.dateDiff.sfs = dateFuncs.dateDiffInDays(lnlTrainings.elements.sfs.textContent)
                if (inRange(lnlTrainings.dateDiff.sfs, 0, 730)) {
                    lnlTrainings.dateDiff.aht = lnlTrainings.dateDiff.sfs; lnlTrainings.dateDiff.suids = lnlTrainings.dateDiff.sfs;
                    careBreakdown.sfsValue = 1
                    careBreakdown.relatedLTone = "<span>Under 1: ✅.</span>"
                    careBreakdown.relatedLTfive = "<span>Under 5: ✅.</span>"
                    careBreakdown.unrelatedLTone = "<span>Under 1: ✅.</span>"
                    careBreakdown.unrelatedLTfive = "<span>Under 5: ✅.</span>"
                    careBreakdown.unrelatedGTfive = "<span>Over 5: ✅.</span>"
                } else {
                    lnlTrainings.elements.sfs.style = 'color: var(--textColorNegative) !important;';
                    ['aht', 'suids'].forEach(training => {
                        lnlTrainings.dateDiff[training] ??= ( dateFuncs.dateDiffInDays(lnlTrainings.elements[training].textContent) ?? "" )
                        if (inRange(lnlTrainings.dateDiff[training], 0, 730)) {
                            lnlTrainings[training].related = lnlTrainings[training].relatedVal;
                            lnlTrainings[training].unrelatedCat = lnlTrainings[training].ageCat + (careBreakdown.sfsValue === 1 ? "✅." : yieldSign)
                        } else { lnlTrainings.elements[training].style = 'color: var(--textColorNegative) !important;' }
                    });
                };
                lnlTrainings.elements.relatedCare.innerHTML = careBreakdown.relatedLTone + careBreakdown.relatedLTfive + careBreakdown.relatedGTfive
                lnlTrainings.elements.unrelatedCare.innerHTML = careBreakdown.unrelatedLTone + careBreakdown.unrelatedLTfive + careBreakdown.unrelatedGTfive
                switch (ccpEle.relatedToChild.value) {
                    case "Y": { lnlTrainings.elements.hasRelatedCare.classList.remove('hidden'); lnlTrainings.elements.hasUnrelatedCare.classList.add('hidden'); break; }
                    case "N": { lnlTrainings.elements.hasRelatedCare.classList.add('hidden'); lnlTrainings.elements.hasUnrelatedCare.classList.remove('hidden'); break; }
                    default: { lnlTrainings.elements.hasRelatedCare.classList.add('hidden'); lnlTrainings.elements.hasUnrelatedCare.classList.add('hidden'); break; }
                };
            };
        };
    };
    childProviderPage()
    !function updateValuesAndFocusEventsAndFunc() { // listens for primary/secondary start date changes, copies down to care start date, then focuses hours input;
        let listenForDateChange = [ "primaryBeginDate", "secondaryBeginDate" ].forEach(ele => {
            ccpEle[ele].addEventListener( 'keydown', updateValuesAndFocus )
            ccpEle[ele].addEventListener( 'change', updateValuesAndFocus )
        });
        function updateValuesAndFocus(event) {
            if (event.key && event.key !== "Tab") { return }
            if (!ccpEle.carePeriodBeginDate.value && event.target.value?.length === 10) {
                event.preventDefault()
                ccpEle.carePeriodBeginDate.value = event.target.value
                eleFocus(ccpEle.hoursOfCareAuthorized)
            };
        };
    }();
}(); // SECTION_END CaseChildProvider (major_subsection) =====================================================================================;
!function CaseCreateEligibilityResults() {
    if (!("CaseCreateEligibilityResults.htm").includes(thisPageNameHtm)) { return };
    if ( rederrortextContent.includes('Results successfully submitted.') ) {
        doNotDupe.pages.push(thisPageNameHtm)
        let eligibilityResults = gbl.eles.tertiaryActionArea?.insertAdjacentElement('afterbegin', createNewEle( 'button', { type: 'button', id: 'eligibilityResults', classList: 'form-button', textContent: 'Eligibility Results', }) )
        eligibilityResults.addEventListener('click', () => doClick(document.getElementById('Eligibility Results Selection')?.firstElementChild) );
        eleFocus(eligibilityResults)
    } else { focusEle = '#createDB' };
}(); // SECTION_END Case_Create_Eligibility_Results;
!function CaseCreateServiceAuthorizationResults() {
    if (!"CaseCreateServiceAuthorizationResults.htm".includes(thisPageNameHtm)) { return };
    if ( rederrortextContent.includes("Results successfully submitted.") ) {
        doNotDupe.pages.push(thisPageNameHtm)
        const postWrap = new Map([
            [ "goSAOverview", { page: "CaseServiceAuthorizationOverview", name: "SA Overview" }],
            [ "goSAApproval", { page: "CaseServiceAuthorizationApproval", name: "SA Approval" }],
        ]);
        gbl.eles.tertiaryActionArea?.append(...Array.from(postWrap, ([key, item] = []) => createNewEle( 'button', { classList: 'form-button', type: 'button', id: key, textContent: item.name }) ) )
        eleFocus('#goSAApproval')
        gbl.eles.tertiaryActionArea?.addEventListener('click', clickEvent => {
            if (clickEvent.target.nodeName !== "BUTTON") { return }
            window.open('/ChildCare/' + postWrap.get(clickEvent.target.id).page + '.htm?parm2=' + caseIdVal + '&parm3=' + selectPeriodDates.parm3, '_self')
        });
    } else { focusEle = '#createDB' };
}();
!function CaseCSE() {
    if (!("CaseCSE.htm").includes(thisPageNameHtm)) { return };
    let cse = {
        eles: {
            csePriTable: document.getElementById('csePriTable'),
            // childrenTable: document.getElementById('childrenTable'),
            cseDetailsFormsCompleted: document.getElementById('cseDetailsFormsCompleted'),
            cseChildrenGridParentalStatus: document.getElementById('cseChildrenGridParentalStatus'),
        },
        createdEles: {
        },
    }
    !function autoFillFieldsForFosterChildren() {
        if (!editMode) { return };
        cse.createdEles.fosterChildButton = createNewEle( 'button', { type: 'button', classList: 'cButton float-right-imp', tabIndex: '-1', style: 'margin-top: 5px;', id: 'fosterChild', textContent: 'Foster Child', title: "Auto-fills fields based on PRI being the foster parent" })
        h4objects.details.h4.insertAdjacentElement('afterend', cse.createdEles.fosterChildButton)
        cse.createdEles.fosterChildButton.addEventListener('click', () => { // auto-fill values for Foster Care children //
            Array.from([
                [ 'csePriNewReferenceNumber', '01' ], [ 'cseDetailsFormsCompleted', 'Not Required' ], [ 'cseDetailsCooperationStatus', 'Cooperating' ],
                [ 'cseGoodCauseClaimStatus', 'Not Claimed' ], [ 'cseChildrenGridParentalStatus', 'Parental Rights Severed' ], [ 'cseChildrenGridCustodyStatus', 'Majority of Time with Caregiver' ],
            ], (value, key) => {
                let keyEle = document.getElementById(key);
                if (keyEle) { keyEle.value = value };
            });
            let childSelect = document.getElementById('cseChildrenGridChildNewReferenceNumber')
            eleFocus( !childSelect?.value ? childSelect : gbl.save )
        });
    }();
    // !function fillChildSupportPdfForms(){
    //     if (editMode) { return };
    //     cse.createdEles.csFormsButton = createNewEle( 'button', { type: 'button', classList: 'cButton float-right-imp hidden', tabIndex: '-1', style: 'margin-top: 5px;', id: 'csForms', textContent: 'Generate CS Forms', })
    //     h4objects.details.h4.insertAdjacentElement('afterend', cse.createdEles.csFormsButton)
    //     function checkIfButtonShouldBeVisible() {
    //         if (!["Yes", "Not Required"].includes(cse.eles.cseDetailsFormsCompleted?.value) && !["Parental Rights Severed", "Absent Parent  Deceased"].includes(cse.eles.cseChildrenGridParentalStatus?.value)) { cse.createdEles.csFormsButton.classList.remove('hidden') }
    //         else { cse.createdEles.csFormsButton.classList.add('hidden') }
    //     };
    //     cse.eles.csePriTable.addEventListener('click', checkIfButtonShouldBeVisible)
    //     checkIfButtonShouldBeVisible()
    //     cse.createdEles.csFormsButton.addEventListener('click', () => {
    //         let workerName = countyInfo.info?.workerFormName ?? countyInfo.countyInfoPrompt('Enter the case worker name as you want it to appear on forms.', 'workerFormName')
    //         let workerPhone = countyInfo.info?.workerPhoneNumber ?? countyInfo.countyInfoPrompt('Enter the case worker phone number.', 'workerPhoneNumber')
    //         if (!workerName || !workerPhone) { return };
    //         let [, cpName, ncpName ] = cse.eles.csePriTable.querySelector('tr.selected').children
    //         let childList = Array.from( cse.eles.childrenTable.querySelectorAll('tbody tr'), row => nameFuncs.toTitleCase(row.children[1].innerText) )
    //         let cpInfo = nameFuncs.commaNameObject(getCleanTdText( cpName ))
    //         let ncpInfoText = ncpName.textContent
    //         let ncpInfo = !ncpInfoText ? { first: "", last: "" } : nameFuncs.commaNameObject( ncpInfoText )
    //         const formInfo = { pdfType: "ChildSupportForms", workerName, workerPhone, caseNumber: caseIdVal, cpInfo, ncpInfo, childList };
    //         window.open("https://mech2-at-github.github.io/MEC2FormFiller/?parm1=" + encodeURIComponent( (JSON.stringify(formInfo).toWellFormed() ), "_blank") );
    //     });
    // }();
    evalData().then(({ 0: memberData } = {}) => {
        let caseMemberTableChildren = cse.eles.csePriTable.querySelector('tbody').children
        let memberDataObject = {
            cseDetailsCooperationStatus: { label: 'Cooperation', keywords: ["Not Cooperating", ], },
            cseDetailsFormsCompleted: { label: 'Forms', keywords: ["No", ], },
        };
        checkTablesForBlankOrNo(memberData, memberDataObject, caseMemberTableChildren)
    }).catch(err => { console.trace(err) });
}(); // SECTION_END Case_CSE;
!function CaseCSIA() {
    if (!("CaseCSIA.htm").includes(thisPageNameHtm)) { return };
    let csiahidden = ['middleInitial', 'birthDate', 'ssn', 'gender'].map(itemId => document.getElementById(itemId).parentElement.parentElement)
    let deceased = document.getElementById('deceased'), deceasedDateFormGroup = document.getElementById('deceasedDate').parentElement.parentElement
    let toggleAbsentParentName = createSlider({ textContent: "Show extra info", title: "Toggle displaying some name fields", id: "toggleAbsentParentNameSlider", classes: "h4-line float-right-imp", })
    h4objects.absentparent.h4.insertAdjacentElement('afterend', toggleAbsentParentName.container)
    toggleAbsentParentName.checkbox.addEventListener( 'click', ele => unhideElement(csiahidden, ele.target.checked) )
    unhideElement(csiahidden, false)
    h4objects.address.h4.click()
    deceasedDateFormGroup.classList.add('hidden')
    if (editMode) {
        if (document.getElementById('lastName').value !== '') {
            addValueClassdoChange(document.getElementById('nameKnown'), 'Yes', 'red-outline', false)
            eleFocus(deceased)
        } else { eleFocus('#nameKnown') };
    };
    deceased.addEventListener('change', changeEvent => {
        changeEvent.target.value === "Yes" ? deceasedDateFormGroup.classList.remove('hidden') : deceasedDateFormGroup.classList.add('hidden')
    });
}(); // SECTION_END Case_CSIA;
!function CaseDisability() {
    if (!("CaseDisability.htm").includes(thisPageNameHtm)) { return };
    if (editMode) { return };
    let generateCaseNote = addTertEle('button', { type: "button", classList: "form-button hidden", id: "generateCaseNote", textContent: "Auto Case Note" })
    let memberDisabilityType = document.getElementById('memberDisabilityType'), disabilityMemberTableTbody = document.querySelector('#disabilityMemberTable > tbody')
    disabilityMemberTableTbody.addEventListener('click', checkDisabilityType)
    gbl.eles.tertiaryActionArea.addEventListener('click', doTertiaryAction)
    function doTertiaryAction({ target: clickEventTarget } = {}) {
        if (clickEventTarget.nodeName !== "BUTTON") { return };
        switch (clickEventTarget.id) {
            case "generateCaseNote": {
                evalData().then(({ 1: disabilityData } = {}) => {
                    let membersWithExemptions = disabilityData.filter(data => data.memberDisabilityType === "Medical Condition Absent Day Exemption")
                    if (!membersWithExemptions) { return };
                    let membersWithExemptionsData = membersWithExemptions.map(data => ({
                        name: nameFuncs.commaNameObject(data.memberName).first,
                        startDate: dateFuncs.formatDate(data.memberDisabilityPeriodFrom, "mdyy"),
                        endDate: data.memberDisabilityPeriodTo ? dateFuncs.formatDate(data.memberDisabilityPeriodTo, "mdyy") : 'ongoing',
                        verification: data.memberVerification.replace(/( ){2,}|(\n){2,}/g, '$1$2')
                    }) );
                    let membersWithExemptionsFormatted = membersWithExemptionsData.map(data => "Entered absent day exemption for " + data.name + " for " + data.startDate + " - " + data.endDate + ". Verification: " + data.verification + ".").join('\n');
                    yellowTextBox({ textContent: "If billing needs to reprocess this period, an email template can be found on the Billing page (button: 'Template').", classList: "blackText" })
                    gbl.eles.buttonPanelTwo.querySelector('#Billing\\.btn').click()
                    let financialBillingButton = gbl.eles.buttonPanelThree.querySelector('#FinancialBilling\\.htm')
                    financialBillingButton.classList.add('browsing')
                    eleFocus(financialBillingButton)
                    formStoreEnterAutoNote({
                        caseIdVal,
                        noteCategory: "Absent Days",
                        noteSummary: "Absent day exemption: " + membersWithExemptionsData[0].startDate + " - " + membersWithExemptionsData[0].endDate,
                        noteMessage: membersWithExemptionsFormatted,
                    });
                });
            }
        };
    };
    clickTableOnLoad()
    function checkDisabilityType() { unhideElement(generateCaseNote, (memberDisabilityType?.value === "Medical Condition Absent Day Exemption") ?? false) }
}();
!function _Case_Activity_Pages() {
    if ( !["CaseEmploymentActivity.htm", "CaseEducationActivity.htm", "CaseSupportActivity.htm", "CaseJobSearchTracking.htm"].includes(thisPageNameHtm) ) { return };
    !function CaseJobSearchTrackingViewMode() {
        if (editMode || !("CaseJobSearchTracking.htm").includes(thisPageNameHtm)) { return };
        waitForTableCells('#jobSearchDetailsTable > tbody').then(({ waitForTable } = {}) => {
            setTimeout(() => {
                let selectedTableRowNumber = getChildNum(waitForTable.querySelector('.selected'));
                if (selectedTableRowNumber > 0) { waitForTable?.children?.[selectedTableRowNumber+1]?.click() }
            }, 250)
        });
    }();
    Array.from(document.querySelectorAll('#leaveDetailExtendedEligibilityBegin, #leaveDetailExpires, #redeterminationDate, #extendedEligibilityBegin, #extendedEligibilityExpires, #leaveDetailRedeterminationDue'), ele => { ele.tabIndex = "-1"; ele.classList.add('borderless') }) //extelig
    if (!editMode) { return };
    tabIndxNegOne('#tempLeavePeriodBegin, #leaveDetailTemporaryLeavePeriodFrom')
    if (document.querySelector('#tempLeavePeriodBegin, #leaveDetailTemporaryLeavePeriodFrom')?.value === "") { tabIndxNegOne('#tempLeavePeriodEnd, #leaveDetailTemporaryLeavePeriodTo') }
    !function __CaseSupportActivity() {
        if (!("CaseSupportActivity.htm").includes(thisPageNameHtm)) { return }
        let doNotReset = [ "#tempLeavePeriodBegin", "#tempLeavePeriodEnd", "#activityEnd" ]
        let memberDescription = document.getElementById('memberDescription'), verification = document.getElementById('verification'), planRequired = document.getElementById('planRequired'), planApproved = document.getElementById('planApproved')
        let activityEnd = document.getElementById('activityEnd'), activityBegin = document.getElementById('activityBegin')
        activityBegin.addEventListener('blur', () => {
            if (["PE", "NP"].includes(memberDescription.value)) { addValueClassdoChange(activityEnd, activityBegin.value, false, true); eleFocus(gbl.eles.save) }; //extended elig
        });
        gbl.eles.save.addEventListener('click', fixExtEligDate);
        function fixExtEligDate(clickEvent) {
            if (["PE", "NP"].includes(memberDescription.value) && !activityEnd.value) {
                clickEvent.preventDefault()
                clickEvent.stopPropagation()
                clickEvent.stopImmediatePropagation()
                activityEnd.value = activityBegin.value
                gbl.eles.save.removeEventListener('click', fixExtEligDate)
                gbl.eles.save.click()
            };
        };
        let beforeFirst = rederrortextContent.find(arrItem => arrItem.indexOf('before the first day') > -1) && eleFocus(gbl.eles.save)
        memberDescription.addEventListener('change', changeEvent => {
            const autofillValues = supportAutoFill.get(changeEvent.target.value)
            addValueClassdoChange(verification, autofillValues.verif, false, true)
            addValueClassdoChange(planRequired, autofillValues.plan, false, true)
            autofillValues.plan === "Yes" && addValueClassdoChange(planApproved, "Yes", false, true)
            activityBegin.value && autofillValues.focus && eleFocus(autofillValues.focus)
        });
        const supportAutoFill = new Map([
            [ "JS", { verif: "Other", plan: "No", focus: "#hoursPerWeek" } ],
            [ "ES", { verif: "Employment Plan", plan: "Yes" } ],
            [ "NP", { verif: "Other", plan: "No" } ],
            [ "PE", { verif: "Other", plan: "No" } ],
        ]);
        void doChange(planRequired)
    }(); // SECTION_END Case_Support_Activity;
    !function CaseJobSearchTracking() {
        if (!("CaseJobSearchTracking.htm").includes(thisPageNameHtm)) { return };
        document.getElementById('hoursUsed').addEventListener('keydown', keydownEvent => {
            if ( keydownEvent.key === 'Enter' ) {
                keydownEvent.preventDefault()
                keydownEvent.stopPropagation()
                keydownEvent.stopImmediatePropagation()
                gbl.eles.save.click()
            };
        });
    }(); // SECTION_END Case_Job_Search_Tracking;
}(); // SECTION_END _Case_Activity_Pages;
!function _Case_Eligibility_Pages() {
if (thisPageNameHtm.indexOf("CaseEligibilityResult") !== 0) { return };
!function __reviewing_Eligibility() {
    if (!reviewingEligibility) { return };
    let alreadyRedirecting = 0
    intervalCallbackLimited(() => {
        if ( !alreadyRedirecting && document.querySelector('[id$="TableAndPanelData"]')?.style?.display === "none" ) {
            window.open(document.getElementById("Eligibility Results Selection").firstElementChild?.href, '_self')
            alreadyRedirecting = 1
        };
    }, 200, 5)
    if ( ["CaseEligibilityResultApprovalPackage.htm"].includes(thisPageNameHtm) ) {
        doNotDupe.doNotUnderline.push('cancel')
        Array.from(document.querySelectorAll('table > tbody td:nth-child(3)'), ele => { if (ele.textContent === "Ineligible") { ele.style.color = "var(--textColorNegative" } })
    };
    !function fixCopayLabels() {
        const copayElements = new Map([
            [ "CaseEligibilityResultOverview.htm", [ 'div[title="Current Copay"]', 'div[title="New Copay"]', 'div[title="Effective Date"]', 'Copay' ] ],
            [ "CaseEligibilityResultFinancial.htm", [ 'div[title="Current Copay"]', 'div[title="New Amount"]', 'div[title="Effective Date"]', 'Copay' ] ],
            [ "CaseEligibilityResultApproval.htm", [ 'div[title="Current Copay"]', 'div[title="New Copay"]', 'div[title="Effective Date"]', 'Copay' ] ],
        ]);
        const recoupElements = new Map([
            [ "CaseEligibilityResultOverview.htm", [ 'div[title="Current Recoupment"]', 'div[title="New Recoupment"]', 'label[for=recoupmentEffDate]+div', 'Recoupment' ] ],
            [ "CaseEligibilityResultApproval.htm", [ 'div[title="Current Recoupment"]', 'div[title="New Recoupment"]', 'label[for=recoupEffective]+div', 'Recoupment' ] ],
        ]);
        const fixCopayRecoup = [ copayElements, recoupElements ].forEach(map => {
            if (map.get(thisPageNameHtm)) {
                const [ currentAmount, newAmount, effectiveDate, paymentType ] = map.get(thisPageNameHtm)
                copayRecoupChanges(document.querySelector(currentAmount), document.querySelector(newAmount), document.querySelector(effectiveDate), paymentType)
            };
        });
        function copayRecoupChanges(currAmt, newAmt, effDate, payType) {
            if (effDate.innerText) {
                if (Date.parse(effDate.innerText) < Date.parse(selectPeriodDates.start)) { // eff. before period //
                    currAmt.style.opacity = '.5'
                    let currAmtLabel = currAmt.previousElementSibling ?? currAmt.parentElement.previousElementSibling
                    currAmtLabel.style.opacity = '.5'
                    currAmtLabel.innerText = "Previous " + payType + ": "
                    let newAmtLabel = newAmt.previousElementSibling ?? newAmt.parentElement.previousElementSibling
                    newAmtLabel.innerText = "Current " + payType + ": "
                } else if (Date.parse(effDate.innerText) > Date.parse(selectPeriodDates.end)) { // eff. after period //
                    let newAmtLabel = newAmt.previousElementSibling ?? newAmt.parentElement.previousElementSibling
                    newAmtLabel.innerText = "Future " + payType + ": "
                } else { // eff. during period //
                    currAmt.style.opacity = '.5'
                    let currAmtLabel = currAmt.previousElementSibling ?? currAmt.parentElement.previousElementSibling
                    currAmtLabel.style.opacity = '.5'
                    currAmtLabel.innerText = "Previous " + payType + ": "
                };
            } else if (!effDate.innerText) {
                Array.from([ newAmt.previousElementSibling ?? newAmt.parentElement.previousElementSibling, effDate.previousElementSibling ?? effDate.parentElement.previousElementSibling ], ele => { ele.style.opacity = '.5' });
            };
        };
    }();
}(); // SECTION_END reviewing_Eligibility_Redirect;
!function __CaseEligibilityResult() {
    if ( ["CaseEligibilityResultSelection.htm", "CaseEligibilityResultApprovalPackage.htm"].includes(thisPageNameHtm) ) { return };
    let tableRows = Array.from(document.querySelectorAll('table > tbody > tr'))
    let setTrIds = tableRows?.forEach(ele => { ele.id = "ref" + (ele.firstElementChild?.innerText) })
    function eligHighlight() {
        Array.from(document.querySelectorAll('select, input:is(.eligibility-highlight)'), ele => { ele.classList.remove('eligibility-highlight', 'ineligible') })
        Array.from( document.querySelectorAll('.panel-box-format :is(select, input') ).filter(ele => (/^\bF\b|^\bFail\b/).test(ele.value) ).forEach(ele2 => ele2.classList.add('eligibility-highlight', 'ineligible'));
    };
    function eligHighlightPageLoad() {
        Array.from( document.querySelectorAll('#caseEligibilityResultFamilyDetail div.form-group > div') ).filter(ele => ele.innerText === "Fail").forEach(ele2 => ele2.classList.add('eligibility-highlight', 'ineligible')) // Pages: Family //
        if (["CaseEligibilityResultPerson.htm", "CaseEligibilityResultOverview.htm"].includes(thisPageNameHtm)) {
            let eligTableMatch = new Map([ // [ "Page", { result.category: ["TextToMatch", tableColumnToHighlight] }]
               [ "CaseEligibilityResultPerson.htm", { eligibility: ["Ineligible", 3], inFamilySize: ["No", 5], }],
               [ "CaseEligibilityResultOverview.htm", { eligibility: ["Ineligible", 2], inFamilySize: ["No", 4] }],
            ]).get(thisPageNameHtm)
            evalData().then(({ 0: people } = {}) => {
                people.forEach((person, i) => {
                    let personRow = tableRows.find(row => row.id === 'ref' + (person.reference ?? person.ref)), personRowChildren = personRow.children
                    if (person.role === "Not in Unit") {
                        personRow.classList.add('notInUnit')
                        return;
                    };
                    if ( person.ageUnderThresholdTest?.length && person.role === "PRI") {
                        Object.entries(eligTableMatch).forEach( ([category, [value, cell, negateValue=undefined, negateTableCellLoc=undefined] = []]) => {
                            if (person[category] === value && (negateValue !== undefined ? ( cell.parentElement.children[cell+negateTableCellLoc]?.innerText !== negateValue) : 1)) { personRowChildren[cell].classList.add('eligibility-highlight', 'ineligible') }
                        })
                        return;
                    };
                    if (person.role === "Child" && person.eligibility === "Ineligible" && person.ageUnderThresholdTest?.length < 1) {
                        personRowChildren[eligTableMatch.eligibility[1]].classList.add('eligibility-highlight', 'ineligible')
                        if (person.inFamilySize === "No") {
                            personRowChildren[eligTableMatch.inFamilySize[1]].classList.add('eligibility-highlight', 'ineligible')
                        };
                    };
                });
            }).catch(err => { console.trace(err) });
            document.querySelector('div[title="Family Result"]')?.innerText === "Ineligible" && document.querySelector('div[title="Family Result"]').classList.add('eligibility-highlight', 'ineligible')
        };

        if (["CaseEligibilityResultFinancial.htm", "CaseEligibilityResultActivity.htm"].includes(thisPageNameHtm)) {
            let eligTableMultiRefNums = new Map([
                [ "CaseEligibilityResultFinancial", [ ["No", 8, "No", -1], ] ],
                [ "CaseEligibilityResultActivity", [ ["Ineligible", 6], ["Fail", 7], ] ]
            ]).get(thisPageName);
            if (eligTableMultiRefNums) {
                eligTableMultiRefNums.forEach( ([ eleValue, tableCol, negateEleValue=undefined, negateTableCellLoc=undefined ] = []) => {
                    tableRows.map(tRow => tRow.children[tableCol])
                    .filter(tdCell => tdCell.innerText === eleValue && (negateEleValue !== undefined ? ( tdCell.parentElement.children[tableCol+negateTableCellLoc]?.innerText !== negateEleValue) : 1) )
                    .forEach(match => { match.classList.add('eligibility-highlight', 'ineligible') })
                });
            };
            if (["CaseEligibilityResultFinancial.htm"].includes(thisPageNameHtm)) {
                tableRows.filter(tRow => tRow.children[7].innerText === "No").forEach(ele => { ele.classList.add('notInUnit') }) // "Included: No" //
            };
        };
    };
    queueMicrotask(() => { eligHighlightPageLoad(); eligHighlight() })
    document.querySelector('tbody')?.addEventListener('click', () => eligHighlight() )
}(); // SECTION_END Highlight_eligibility_results;
!function __CaseEligibilityResultApproval() {
    if (!("CaseEligibilityResultApproval.htm").includes(thisPageNameHtm)) { return };
    // if (editMode) {
        let beginDate = document.getElementById('beginDate'), reason = document.getElementById('reason'), type = document.getElementById('type'), allowedExpirationDate = document.getElementById('allowedExpirationDate')
        if (sessionStorage.getItem('MECH2.TI.' + caseIdVal) !== null) {
            let tempInelig = sanitize.json(sessionStorage.getItem('MECH2.TI.' + caseIdVal))
            type.value = tempInelig.type
            reason.value = tempInelig.reason
            beginDate.value = tempInelig.start
            allowedExpirationDate.value = tempInelig.end
            closeDatePicker()
            eleFocus(gbl.eles.save)
            return;
        };
        gbl.eles.save.addEventListener("click", () => {
            let tempInelig = { type: type.value, reason: reason.value, start: beginDate.value, end: allowedExpirationDate.value }
            sessionStorage.setItem('MECH2.TI.' + caseIdVal, JSON.stringify(tempInelig))
        });
        triggerFnOnInputKeyupValuechangedDates(beginDate, beginDateChanged)
        function beginDateChanged() {
            let beginDateVal = beginDate.value
            if (beginDateVal.length < 10) { return };
            beginDateVal = dateFuncs.formatDate(beginDateVal, "mmddyyyy"); if (!beginDateVal) { return };
            if (dateFuncs.dateDiffInDays(beginDateVal) > 365) { return };
            let extEligPlus90 = dateFuncs.formatDate( dateFuncs.addDays(beginDateVal, 90), "mmddyyyy" )
            allowedExpirationDate.value = extEligPlus90
            doChange('#allowedExpirationDate')
            eleFocus(gbl.eles.save)
        };
    // };
}(); // SECTION_END Case_Eligibility_Result_Approval;
!function __CaseEligibilityResultFinancial() {
    if (!("CaseEligibilityResultFinancial.htm").includes(thisPageNameHtm)) { return };
    let totalAnnualizedIncome = sanitize.number(document.querySelector('label[for="totalAnnualizedIncome"]+div').innerText), maxAllowed = sanitize.number(document.querySelector('label[for="maxIncomeAllowed"]+div').innerText)
    if (totalAnnualizedIncome > maxAllowed) {["totalAnnualizedIncome", "maxIncomeAllowed"].forEach( ele => document.querySelector('label[for=' + ele + ']').closest('div').classList.add('eligibility-highlight', 'ineligible') )}
    !function parensAroundExpenses() {
        Array.from( document.querySelectorAll('table tbody tr'), tRow => {
            let [,, financialType,,, financialAmount] = tRow.children
            if (financialType?.innerText === "Expense") {
                financialAmount.innerText = "(" + financialAmount.innerText + ")"
            };
        });
    }();
}(); // SECTION_END Case_Eligibility_Result_Financial;
!function __CaseEligibilityResultSelection() {
    if (!("CaseEligibilityResultSelection.htm").includes(thisPageNameHtm)) { return };
    let eligibilityTableRows = [...document.querySelector('#caseEligibilitySelectionTable > tbody').children]
    if (eligibilityTableRows[0].children?.length === 1) { return };
    const eligibilityResults = {}
    function arrayCreatePush(arr, value) { !Array.isArray(arr) ? arr = [value] : arr.unshift(value); return arr };
    eligibilityTableRows.forEach(ele => {
        let [version, ofVersion] = ele.firstElementChild?.textContent?.split(" of "), [,,,,, eligStatus, approvalStatus] = ele.children
        if (version === ofVersion) {
            ele.classList.add("current"); eligibilityResults.current = arrayCreatePush(eligibilityResults.current, ele)
            if (approvalStatus.textContent === "Unapproved") { ele.classList.add("unapproved"); eligibilityResults.unapproved = arrayCreatePush(eligibilityResults.unapproved, ele) }
            if (eligStatus.textContent.indexOf("Ineligible") > -1) { ele.classList.add("ineligible"); if (approvalStatus.textContent === "Unapproved") { eligibilityResults.ineligible = arrayCreatePush(eligibilityResults.ineligible, ele) } }
            if (eligStatus.textContent === "Eligible") { ele.classList.add("eligible"); if (approvalStatus.textContent === "Unapproved") { eligibilityResults.eligible = arrayCreatePush(eligibilityResults.eligible, ele) } }
        };
    });
    let priorityEligResult = "unapproved" in eligibilityResults ? ("eligible" in eligibilityResults ? eligibilityResults.eligible[0] : eligibilityResults.ineligible[0]) : eligibilityResults.current[0]
    priorityEligResult.click()
    if (!("unapproved" in eligibilityResults)) {
        document.getElementById('delete')
            .insertAdjacentElement( 'afterend', createNewEle('div', { id: "goSA", style: "display: inline-block; margin-left: 5rem;" }) )
            .appendChild( createNewEle('button', { type: "button", id: "goSAOverview", classList: "form-button", textContent: "SA Overview" }) )
            .insertAdjacentElement( 'afterend', createNewEle('button', { type: "button", id: "goSAApproval", classList: "form-button", textContent: "SA Approval" }) )
        document.getElementById('goSA').addEventListener('click', clickEvent => {
            if (clickEvent.target.nodeName !== "BUTTON") { return };
            clickEvent.preventDefault()
            window.open('/ChildCare/CaseServiceAuthorization' + clickEvent.target.id.slice(4) + '.htm?parm2=' + caseIdVal + '&parm3=' + selectPeriodDates.parm3, '_self');
        });
    };
    tbodiesFocus('#selectDB')
    if ("current" in eligibilityResults) { document.getElementsByClassName('sorting')[1].click() }; // sort by program type;
}(); // SECTION_END CaseEligibilityResultSelection;
!function __CaseEligibilityResultPerson() {
    if (!("CaseEligibilityResultPerson.htm").includes(thisPageNameHtm)) { return };
    let toLabel = document.createElement('label')
    toLabel.classList.add('to'); toLabel.innerHTML = "to";
    document.getElementById('eligibilityPeriodStart').nextSibling.replaceWith(toLabel)
}(); // SECTION_END Case_Eligibility_Result_Person;
}(); // SECTION_END _Case_Eligibility_Pages;
!function _Case_Income_Expense_Pages() {
!function __CaseEarnedIncome() {
    if (!("CaseEarnedIncome.htm").includes(thisPageNameHtm)) { return };
    const ceiIncomeType = document.getElementById('ceiIncomeType'), ceiEmpCountry = document.getElementById('ceiEmpCountry'), ceiTotalIncome = document.getElementById('ceiTotalIncome'), ceiGrossIncome = document.getElementById('ceiGrossIncome'), ceiGrossAllowExps = document.getElementById('ceiGrossAllowExps')
    let ceiAddressLabels = ['ceiEmpCountry', 'ceiEmpStreet', 'ceiEmpStreet2', 'ceiEmpCity', 'ceiEmpStateOrProvince', 'ceiEmpZipOrPostalCode', 'ceiPhone', ].map(ele => document.querySelector('label[for=' + ele + ']'))
    let ceiAddressLabelsAndDivs = [...ceiAddressLabels, ...ceiAddressLabels.map(ele => ele.nextElementSibling) ]
    let ceiAddressGroups = ['ceiEmpCountry', 'ceiEmpStreet', 'ceiEmpStreet2', 'ceiEmpCity', 'ceiEmpStateOrProvince', 'ceiEmpZipOrPostalCode', 'ceiPhone', ].map(ele => document.getElementById(ele)?.closest('.form-group'))
    // self-employment //
    const getCeiGrossIncomeFiftyPct = () => Math.trunc( Math.max(0, sanitize.number(ceiGrossIncome.value)) * 100 / 2 ) /100
    let selfEmployCalcEles = {
        seiHoursCalcDiv: createNewEle('div', { classList: "col-lg-12 hidden", style: "text-align: center; cursor: pointer;", id:"seiHoursCalcDiv", title: "Click to copy" }),
        seiHoursText: createNewEle('output', { id:"seiHoursText" }),
        seiHoursCalculation: createNewEle('output', { style: "padding-left: 0 !important;", id: "seiHoursCalculation" }),
        autoFiftyPercent: createNewEle('div', { id: "autoFiftyPercent" }),
        fiftyPercentOfGross: createNewEle('output', { id: "fiftyPercentOfGross" }),
        useFiftyPercent: createNewEle('button', { type: "button", id: "useFiftyPercent", classList: "cButton", tabIndex: "27", textContent: "Use 50%" })
    };
    h4objects.annualselfemploymentcalculation.h4.parentElement.append( ...arrangeElements(
        [selfEmployCalcEles.seiHoursCalcDiv,
         [createNewEle('label', { textContent: "Hours Per Week: " }),
          selfEmployCalcEles.seiHoursText,
          selfEmployCalcEles.seiHoursCalculation
         ],
        ]
    ));
    function addHoursPerWeekToSelfEmployment() {
        selfEmployCalcEles.seiHoursText.textContent = '"Total Income" of ' + (ceiTotalIncome.value < 0 ? "-$" : "$") + Intl.NumberFormat('en-US').format(Math.abs(ceiTotalIncome.value) || 0) + ' / 52 weeks / $7.25 = '
        let hoursPerWeekCalc = Math.trunc( Math.max(0, ceiTotalIncome.value) * 10 / (52*7.25) )/10
        selfEmployCalcEles.seiHoursCalculation.value = hoursPerWeekCalc + " hours/week"
    };
    function updateFiftyPct() { selfEmployCalcEles.fiftyPercentOfGross.value = getCeiGrossIncomeFiftyPct() };
    if (selfEmployCalcEles.seiHoursCalculation.value) { addHoursPerWeekToSelfEmployment() };
    if (editMode) {
        ceiGrossIncome.parentElement.insertAdjacentElement( 'afterend', selfEmployCalcEles.autoFiftyPercent).append( createNewEle('label', { classList: 'textR', textContent: "50%: " }), selfEmployCalcEles.fiftyPercentOfGross, selfEmployCalcEles.useFiftyPercent)
        updateFiftyPct()
        triggerFnOnInputValuechanged(ceiGrossIncome, updateFiftyPct)
        triggerFnOnInputValuechanged(ceiTotalIncome, addHoursPerWeekToSelfEmployment)
        selfEmployCalcEles.useFiftyPercent.addEventListener('click', () => {
            ceiGrossAllowExps.value = getCeiGrossIncomeFiftyPct()
            doChange(ceiGrossAllowExps)
            eleFocus(gbl.eles.save)
        });
    };
    selfEmployCalcEles.seiHoursCalcDiv.addEventListener('click', clickEvent => copy(selfEmployCalcEles.seiHoursCalcDiv.textContent, selfEmployCalcEles.seiHoursCalcDiv.textContent, "Copied!", "center"))
    // all employment //
    h4objects.actualincome.h4.click();
    tabIndxNegOne('#providerId, #providerSearch, #ceiCPUnitType, #ceiNbrUnits, #ceiTotalIncome, #ceiPaymentChange')
    function checkEmploymentType() {
        let ceiIncomeTypeValue = ceiIncomeType?.value
        if (ceiIncomeTypeValue === "Self-employment") {
            unhideElement(h4objects.annualselfemploymentcalculation.siblings, true)
            unhideElement(h4objects.incomeprojection.siblings, false)
            unhideElement(selfEmployCalcEles.seiHoursCalcDiv, true)
            addHoursPerWeekToSelfEmployment()
        } else if (ceiIncomeTypeValue !== "Self-employment" || (!editMode && !ceiTotalIncome?.value)) {
            unhideElement(h4objects.annualselfemploymentcalculation.siblings, false)
            unhideElement(h4objects.incomeprojection.siblings, true)
            unhideElement(selfEmployCalcEles.seiHoursCalcDiv, false)
        };
    };
    checkEmploymentType()
    let toggleEmployerAddress = createSlider({ textContent: "Display Employer Address", title: "Toggle displaying Employer Address labels and fields", id: "toggleEmployerAddressSlider", classes: "float-right-imp h4-line", })
    h4objects.details.h4.insertAdjacentElement('afterend', toggleEmployerAddress.container)
    toggleEmployerAddress.checkbox.addEventListener('click', ele => unhideElement(ceiAddressGroups, ele.target.checked) )
    unhideElement(ceiAddressGroups, false)
    if (editMode) {
        ceiIncomeType.addEventListener('change', changeEvent => {
            checkEmploymentType()
            if ( changeEvent.target.value === "Self-employment") { return }
            addValueClassdoChange(ceiEmpCountry, 'USA', false, true)
        })
        ifNoPersonUntabEndAndReadOnlyChange('#memberReferenceNumberNewMember', '#ceiPaymentEnd')
    } else if (!editMode) {
        document.getElementById('earnedIncomeMemberTable').addEventListener('click', () => checkEmploymentType() );
    };
}(); // SECTION_END Case_Earned_Income;
!function __CaseExpense() {
    if (!("CaseExpense.htm").includes(thisPageNameHtm)) { return };
    h4objects.actualexpense.h4.click();
    if (editMode) {
        let paymentEndDate = document.getElementById('paymentEndDate')
        ifNoPersonUntabEndAndReadOnlyChange('#refPersonName', paymentEndDate, '#paymentChangeDate')
        paymentEndDate.addEventListener('keydown', paymentChangeRemoveTab)
        function paymentChangeRemoveTab(keydownEvent) {
            if (keydownEvent.key === "2") {
                document.getElementById('paymentChangeDate').tabIndex = -1
                paymentEndDate.removeEventListener('keydown', paymentChangeRemoveTab)
            }
        };
        tempIncomesToggleHotkey('#temporaryExpense', paymentEndDate)
    };
}(); // SECTION_END Case_Expense;
!function __CaseUnearnedIncome() {
    if (!("CaseUnearnedIncome.htm").includes(thisPageNameHtm)) { return };
    let paymentFrequency = document.getElementById('paymentFrequency'), paymentFrequencyFormGroup = paymentFrequency.closest('.form-group'), paymentChangeDate = document.getElementById('paymentChangeDate').parentElement, paymentChangeDateLabel = paymentChangeDate.previousElementSibling
    paymentFrequencyFormGroup.appendChild(paymentChangeDateLabel)
    paymentFrequencyFormGroup.insertAdjacentText('beforeend', " ")
    paymentFrequencyFormGroup.appendChild(paymentChangeDate)
    h4objects.actualincome.h4.click();
    h4objects.studentincome.h4.click();
    if (editMode) {
        let paymentEndDate = document.getElementById('paymentEndDate'), tempIncome = document.getElementById('tempIncome')
        ifNoPersonUntabEndAndReadOnlyChange('#memberReferenceNumberNewMember', paymentEndDate, '#paymentChangeDate')
        paymentEndDate.addEventListener('keydown', keydownEvent => { if (keydownEvent.key === "2") { document.getElementById('paymentChangeDate').tabIndex = -1 } }, { once: true } );
        document.getElementById('incomeType').addEventListener('blur', blurEvent => {
            switch (blurEvent.target.value) {
                case "Unemployment Insurance":
                    tempIncome.value = "Yes"
                    paymentEndDate.tabIndex = "9"
                    break;
            };
        });
        tempIncomesToggleHotkey(tempIncome, paymentEndDate)
    };
    // if (!editMode) { // table row red word //
    //     evalData().then(({ 0: unearnedData } = {}) => {
    //     }).catch(err => { console.trace(err) });
    // }
}(); // SECTION_END Unearned_Income;
    function tempIncomesToggleHotkey(tempIncomeEle, endDateEle) {
        tempIncomeEle = sanitize.query(tempIncomeEle)
        endDateEle = sanitize.query(endDateEle)
        if (!tempIncomeEle) { return };
        document.querySelector('label[for=' + tempIncomeEle.id + ']').parentElement.append(createNewEle('style', { textContent: "label[for=" + tempIncomeEle.id + "]:first-letter { text-decoration:underline; } }" }))
        window.addEventListener('keydown', keydownEvent => { //Keyboard shortcut
            if (keydownEvent.altKey && keydownEvent.key === 't') {
                keydownEvent.preventDefault()
                if (tempIncomeEle.value === "") {
                    tempIncomeEle.value = "Yes";
                    endDateEle.tabIndex = 0;
                    eleFocus(endDateEle)
                } else { tempIncomeEle.value = ""; endDateEle.tabIndex = -1; eleFocus(gbl.eles.save) }
            }
        })
    };
}(); // SECTION_END _Case_Income_Expense_Pages;
!function _Case_ServiceAuthorization_Copay_Pages() {
!function __CaseCopayDistribution() {
    if (!("CaseCopayDistribution.htm").includes(thisPageNameHtm)) { return };
    waitForTableCells('#providerInformationTable').then(providerTable => {
        let providerTableTbody = providerTable.waitForTable.querySelector('tbody')
        const waitForSelectedProviderObserver = new MutationObserver(() => {
            let selectedProvider = providerTableTbody.querySelector('.selected')
            if (!selectedProvider) { return };
            waitForSelectedProviderObserver.disconnect()
            listPageLinksAndList([ { listPageParm2Col: 0, listPageLinkTo: "ProviderOverview" }, ])
            if (!editMode) { focusEle = '#nextDB'; return };
            let copayproviderIdVal = document.querySelector('#providerInformationTable > tbody > tr.selected > td:nth-child(1)'), overrideReason = document.getElementById('overrideReason'), recoupment = document.getElementById('recoupment'), copay = document.getElementById('copay')
            let storedCopayInfo = sessionStorage.getItem('MECH2.copayDist.' + caseIdVal + '.' + copayproviderIdVal.textContent)
            if (storedCopayInfo !== null) {
                let copayDist = sanitize.json(storedCopayInfo)
                copay.value = copayDist.copay
                recoupment.value = copayDist.recoupment
                overrideReason.value = copayDist.overrideReason
                eleFocus(gbl.eles.save)
            } else {
                addValueClassdoChange(overrideReason, 'Copay Distribution Adjustment', 'red-outline', false)
                eleFocus(copay)
            };
            gbl.eles.save.addEventListener("click", () => {
                let copayDist = {
                    copay: copay.value,
                    recoupment: recoupment.value,
                    overrideReason: overrideReason.value,
                    copayproviderIdVal: copayproviderIdVal.textContent,
                };
                sessionStorage.setItem('MECH2.copayDist.' + caseIdVal + '.' + copayDist.copayproviderIdVal, JSON.stringify(copayDist))
            });
        });
        waitForSelectedProviderObserver.observe(providerTableTbody, { childList: true, attributes: true, attributeFilter: ['class'], });
    });
}(); // SECTION_END Case_Copay_Distribution;
!function __CaseServiceAuthorizationApproval() {
    if (!["CaseServiceAuthorizationApproval.htm"].includes(thisPageNameHtm)) { return };
    listPageLinksAndList([ { listPageParm2Col: 0, listPageLinkTo: "ProviderOverview" }, ])
    evalData().then( ({ 0: versions, 1: dataByProvider } = {}) => {
        let previousVersion = versions.slice(-2, -1)[0]
        if ( versions.length === 1 ) { return };
        !function checkForPreviousOverrides() {
            const versionWithOverrides = versions.slice(0, -1)?.find(item => item.overrideReason === "Copay Distribution Adjustment")?.version
            if (!versionWithOverrides) { return };
            yellowTextBox({ textContent: 'Copay Override found in Version: ' + versionWithOverrides })
        }();
        async function fetchProviderEmail(billProviderId, billProviderName) {
            const providerEmailLink = await fetchHTML('/ChildCare/ProviderOverview.htm?providerId=' + billProviderId, '#contactEmailURL', 'element')
                .then(emailEle => {
                    let encodedEmailSubject = encodeURIComponent( (nameFuncs.LastFirstToFirstL(pageTitle) + ' - CCAP case ' + caseIdVal + ' (authorization resumed in the ' + dateFuncs.formatDate(selectPeriodDates.start, 'mdyy') + ' period)').toWellFormed() )
                    return '<a href="mailto:' + emailEle?.firstElementChild?.value + '?subject=' + encodedEmailSubject + '">' + billProviderName + '</a>'
                });
            return providerEmailLink
        };
        !async function checkIfResumingSA() {
            if (previousVersion.dataSource !== "Eligibility Approval") { return };
            const latestVersionByProvider = dataByProvider.filter( item => item.version.slice(0, 2) === item.version.slice(-2) )
            const billingApproval = await evalData({caseProviderNumber: caseIdVal, pageName: "FinancialBillingApproval.htm", dateRange: dateFuncs.parm3date(selectPeriodDates.range), evalString: '0', caseOrProvider: 'case'})
            if (!billingApproval) { return };
            const billingEntered = latestVersionByProvider.map( item => billingApproval.find(billed => billed.totalAmountAllowed && billed.memberProviderId === item.providerId) ).filter(notEmpty => notEmpty)
            billingEntered.forEach(async bill => {
                let paymentStatus = bill.status, eBill = !!bill.submittedElectronicallyBy, billProviderName = bill.memberProviderName, billProviderId = bill.memberProviderId
                let whoToEmail = eBill ? await fetchProviderEmail(bill.memberProviderId, bill.memberProviderName) : 'the Payment Worker'
                let instructionsToWorker = eBill ? ' and inform them the SA has resumed if they need to submit a correction.' : ' and inform them the SA has resumed so the remainder of the period can be paid.'
                yellowTextBox({ innerHTML: 'Email ' + whoToEmail + instructionsToWorker, classList: "blackText" },
                             { innerHTML: 'If the provider is a four-week biller, compare the last paid date to the 4-week date range. Reference: <a href="FinancialBilling.htm?parm2=' + caseIdVal + '&parm3=' + dateFuncs.parm3date(selectPeriodDates.range) + '" target="_blank">Processed bill.</a>', classList: "blackText" })
            });
        }();
    });
}();
!function __CaseServiceAuthorization_And_Copay() { // Hide_Duplicate_Buttons_when_no_SA
    if (!["CaseServiceAuthorizationOverview.htm", "CaseCopayDistribution.htm", "CaseServiceAuthorizationApproval.htm"].includes(thisPageNameHtm)) { return };
    if (rederrortextContent.find(arrItem => arrItem.indexOf('No results') > -1)) {
        doNotDupe.pages.push(thisPageNameHtm)
        eleFocus(gbl.eles.submitButton)
    }
    !function checkFra() {
        let fraSelect = document.getElementById('fra')
        if (fraSelect?.value?.indexOf(userCountyObj?.county) < 0) { fraSelect.classList.add('red-outline') }
    }();
}(); // SECTION_END Hide_Duplicate_Buttons_when_no_SA;
!function __CaseServiceAuthorizationApprovalPackage() {
    if (!("CaseServiceAuthorizationApprovalPackage.htm").includes(thisPageNameHtm)) { return };
    let serviceAuthorizationInfoTable = document.getElementById('serviceAuthorizationInfoTable'), providerInfoTable = document.getElementById('providerInfoTable')
    doNotDupe.doNotUnderline.push('cancel')
    !function reselectProvider() {
        queueMicrotask(() => {
            serviceAuthorizationInfoTable.rows[1].classList.add('selected')
            providerInfoTable.rows[1].classList.add('selected')
        });
        waitForTableCells().then(() => {
            let confirmDB = document.getElementById('confirmDB')
            serviceAuthorizationInfoTable.rows[1].classList.add('selected')
            providerInfoTable.rows[1].classList.add('selected')
            let providerInfoTableSelectedProviderId = providerInfoTable.querySelector('tbody > tr.selected > td').textContent
            providerInfoTable.addEventListener('click', clickEvent => {
                if (clickEvent.screenX !== 0) {
                    providerInfoTableSelectedProviderId = providerInfoTable.querySelector('tbody > tr.selected > td').textContent
                    verbose(providerInfoTableSelectedProviderId)
                }
            });
            serviceAuthorizationInfoTable.addEventListener('click', () => {
                Array.from(providerInfoTable.querySelectorAll('tbody > tr > td:first-child')).find(cell => cell.textContent === providerInfoTableSelectedProviderId)?.click()
                eleFocus(confirmDB)
                providerInfoTableSelectedProviderId = providerInfoTable.querySelector('tbody > tr.selected > td').textContent
            });
        });
    }();
    !function summarizeAuthorizations() {
        return;
    //     let tableHead = createNewEle('thead'), tableBody = createNewEle('tbody')
    //     document.getElementById('serviceAuthorizationApprovalPackageActionsArea').insertAdjacentElement( 'beforebegin', createNewEle('div', { id="saSummaryTableData", classList: "panel panel-default panel-box-format", }))
    //         .appendChild( createNewEle('h4', { textContent: "Summary"}))
    //         .insertAdjacentElement( 'afterend', createNewEle('table', {}))
    //         .appendChild(tableHead)
    //         .insertAdjacentElement('afterend', tableBody)
    //     tableHead.append(createTableRow(['Child', 'Provider', 'Hours', 'SA Begin', 'SA End']))
    //     function createTableRow(cellArray, cellsWide) { // make thead and tbody outside of function // thead > tr: { style: "color: white; background: "url(images/honeycomb-header-bg.jpg) no-repeat;" }
    //         let tableRow = createNewEle('tr')
    //         if (cellsWide && cellArray.length < Number(cellsWide)-1) {
    //             cellArrayLen = cellArray.length; cellArray.length = cellsWide; cellArray = cellArray.fill("", cellArray.length)
    //             cellArray.forEach( cell => tableRow.appendChild( createNewEle('td', { textContent: cell })) )
    //             return tableRow
    //         }
    //     }
    //     Issues: For SA changes, list SA hours comma separated? "M03: 40, 100". Would need to use Set or reduceArrToUniques()
    //     For multiple start or end dates: Add check if start/end is the same date? Exclude from start/end dates if true and SA is 1? Leave hours in list if not 1?
    //         Some SAs are dumb, and include a previously ended provider. Check end dates. If only 1, and date < SA range start, exclude?
    //         End result: (1865134, 9/1/25. Examples case has 2 providers, one of which is present for 2/4 periods, the other 4/4 periods. There are 2 start dates for one provider. 9/8/25 - 9/8/25, and 9/15/25 - . )
    //     on load, build object. object = { bwps: {}, providers: {} }.
    //         .bpws populated by Result[1].parentRowIndex (BWP). object.bwps: { 0: [], 1: [], 2: [], 3: [] }. if (![1].parentRowIndex in object.bwps)...
    //             .providers populated by Result[2].parentRowIndex. object.providers: { 0: {}, 1: {} }.
    //             object.providers[#]: { childRefNumber: { childAuthorizedHours: [], childSABegin: "", childSAEnd: "" }, }
    // Result[0]: BWPs, FRA, Copay.
    // Result[1] and [2] will have an item for each provider in each period the SA exists for. If SA ending, may have 6 items for 2 providers over 4 BWPs.
    // Result[1]: providerName, providerId, rowIndex (=== Result[2].parentRowIndex), rowIndex (BWP of Result[0])
    // Result[2]: childSABegin, childSAEnd, childAuthorizedHours, childRefNumber, rowIndex (=== child), parentRowIndex (=== Result[1].rowIndex)
    }();
}(); // SECTION_END Case_SA_Approval_Package;
!function __CaseServiceAuthorizationOverview() {
if (!("CaseServiceAuthorizationOverview.htm").includes(thisPageNameHtm)) { return };
    let status = document.getElementById('status'), providerInfoTable = document.getElementById('providerInfoTable')
    listPageLinksAndList([{listPageParm2Col: 0, listPageLinkTo: "ProviderOverview"}])
    !function billingFormGenerator() {
        let providerAddressButton = createNewEle( 'button', { type: 'button', classList: 'cButton', tabIndex: '-1', id: 'providerAddressButton', style: 'display: inline-flex;', textContent: 'Copy Provider Address', }),
            copayAmountGet = createNewEle( 'input', { id: 'copayAmountGet', classList: 'form-control', style: 'display: inline-flex; margin-left: -10px; width: 7.2ch; visibility: hidden;', }),
            copayAmountGetLabel = createNewEle( 'label', { for: 'copayAmountGet', classList: 'control-label', style: 'display: inline-flex;', textContent: ' Copay Amount: $' }),
            billingForm = createNewEle( 'button', { type: 'button', classList: 'cButton', tabIndex: '-1', id: 'billingForm', style: 'display: inline-flex;', textContent: 'Create Billing Form', }),
            copySAinfo = createNewEle( 'button', { type: 'button', classList: 'cButton float-right-imp', tabIndex: '-1', id: 'copySAinfo', style: 'display: inline-flex;', textContent: 'Copy for Email', })
        let billingFormDiv = createNewEle( 'div', { style: 'overflow: hidden', id: 'billingFormDiv', })
        billingFormDiv.appendChild( createNewEle( 'div', { classList: 'form-group', style: 'display: flex; gap: 15px; margin-left: 10px; align-items: center;', }) )
            .append(billingForm, copayAmountGetLabel, copayAmountGet, providerAddressButton)
        document.getElementById('csicTableData1')?.insertAdjacentElement('beforebegin', billingFormDiv)
        let copayAmountManual = createNewEle( 'input', { classList: 'centered-text form-control', style: 'height: 22px; width: 40px;', id: 'copayAmountManual', })
        status.style.width = "15ch"
        status?.closest('.col-lg-4').appendChild(copySAinfo)
        providerAddressButton?.addEventListener('click', () => {
            let selectedProviderChildren = providerInfoTable.querySelector('.selected').children, providerIdValInTable = selectedProviderChildren[0].textContent, providerNameInTable = selectedProviderChildren[1].textContent
            evalData({ caseProviderNumber: providerIdValInTable, pageName: 'ProviderAddress.htm', evalString: '0.0', caseOrProvider: 'provider', }).then(providerAddress => {
                const providerMailToAddress = determineProviderAddress(providerAddress, providerNameInTable)
                copy(providerMailToAddress, providerMailToAddress, 'notitle')
            }).catch(err => { console.trace(err) });
        });
        function determineProviderAddress(providerAddr, providerName) {
            if (providerAddr.mailingStreet1 === '') { return providerName + "\n" + providerAddr.mailingSiteHomeStreet1 + " " + providerAddr.mailingSiteHomeStreet2 + "\n" + providerAddr.mailingSiteHomeCity + ", " + providerAddr.mailingSiteHomeState + " " + providerAddr.mailingSiteHomeZipCode }
            else { return providerName + "\n" + providerAddr.mailingStreet1 + " " + providerAddr.mailingStreet2 + "\n" + providerAddr.mailingCity + ", " + providerAddr.mailingState + " " + providerAddr.mailingZipCode }
        };
        billingForm?.addEventListener('click', () => fetchCopay("billingForm"))
        copySAinfo?.addEventListener('click', () => fetchCopay("clipboard"))
        async function fetchCopay(destination) {
            if (destination === "billingForm" && !countyInfo.info?.billingName) {
                document.getElementById('mec2functionsOpenSettings')?.click()
                document.getElementById('billingAddress')?.click()
                return;
            };
            let providerNameInTable = providerInfoTable.querySelector('tbody > tr.selected > td:nth-child(2)').textContent
            if (copayAmountGet?.value) { saFilterEvalData(sanitize.number(copayAmountGet.value), destination, providerNameInTable) }
            else if (copayAmountGet.nextElementSibling.nodeName === "A") { snackBar('Enter copay manually.', 'notitle'); return undefined }
            else {
                evalData({ caseProviderNumber: caseIdVal, pageName: 'CaseCopayDistribution.htm', dateRange: selectPeriodDates.parm3, caseOrProvider: 'case', })
                    .then(result => { getCopayFromResult(result, destination) }).catch(err => { console.trace(err) });
            };
            function getCopayFromResult(result, destination) {
                copayAmountGet.style.visibility = "visible"
                if (!copayAmountGet?.value && !Object.keys(result).length) {
                    copayAmountGet.outerHTML = '<a href="/ChildCare/CaseCopayDistribution.htm?parm2=' + caseIdVal + '&parm3=' + selectPeriodDates.parm3 + '" target="_blank">Copay Page</a>'
                    copayAmountGet.insertAdjacentHTML('afterend', '<a href="/ChildCare/CaseCopayDistribution.htm?parm2=' + caseIdVal + '&parm3=' + selectPeriodDates.parm3 + '" target="_blank">Copay Page</a>')
                    copayAmountGet.append( copayAmountManual, createNewEle( 'a', { href: "/ChildCare/CaseCopayDistribution.htm?parm2=" + caseIdVal + '&parm3=' + selectPeriodDates.parm3, target: '_blank', textContent: 'Copay Page', }) )
                    snackBar('Auto-retrieval of copay failed.', 'notitle')
                    return undefined
                } else {
                    let { 1: copayArray } = result
                    const providerMatch = copayArray.find(provider => {
                        let [ versionA, versionB ] = provider.version.split(' of ')
                        return (versionA === versionB) && providerNameInTable === sanitize.html(provider.providerName)
                    });
                    const copayAmt = sanitize.number(providerMatch.copay).toString()
                    copayAmountGet.value = copayAmt
                    return saFilterEvalData(copayAmt, destination, providerNameInTable)
                };
            };
        };
        async function saFilterEvalData(copayAmount, destination, providerNameInTable) {
            evalData().then(({ 0: providers, 1: children } = {}) => {
                const providerMatch = providers.find( saRow => providerNameInTable === sanitize.html(saRow.providerName.replace(/\\/g, "")) )
                return billingFormInfo(children.filter( child => child.providerRowIndex === providerMatch.providerRowIndex ), copayAmount, destination)
            }).catch(err => { console.trace(err) });
        };
        function billingFormInfo(childMatches, copayAmount, destination) {
            let childList = childMatches.map( thisChild => ({ name: nameFuncs.commaNameObject(thisChild.childName).full, authHours: thisChild.authorizedHours, ageCat0: thisChild.ageRateCategory, ageCat1: thisChild.ageRateCategory2, hourly: thisChild.hourly || thisChild.hourly2, weekly: thisChild.weekly || thisChild.weekly2, daily: thisChild.daily || thisChild.daily2, providerDesignation: thisChild.providerDesignation || thisChild.providerDesignation2, saBegin: thisChild.saBegin }) )
            let formCaseName = nameFuncs.commaNameObject(pageTitle)
            const formInfo = {
                pdfType: "BillingForm",
                workerName: countyInfo.info?.workerFormName,
                workerPhone: countyInfo.info?.workerPhoneNumber,
                mailingAddress: countyInfo.info?.mailBilling,
                caseFirstName: formCaseName.first,
                caseLastName: formCaseName.last,
                caseName: formCaseName.full,
                caseNumber: caseIdVal,
                startDate: selectPeriodDates.start,
                providerIdVal: providerInfoTable.querySelector('.selected td:nth-child(1)').textContent,
                providerName: providerInfoTable.querySelector('.selected td:nth-child(2)').textContent,
                copayAmount: String(copayAmount) ?? String(copayAmountManual?.value),
                children: childList,
            };
            switch(destination) {
                case "billingForm": { window.open("https://mech2-at-github.github.io/MEC2FormFiller/?parm1=" + encodeURIComponent( (JSON.stringify(formInfo)).toWellFormed() ), "_blank"); break }
                case "clipboard": {
                    let joinedChildInfoArray = [
                        formInfo.caseName + " - CCAP case number: " + formInfo.caseNumber + "\nCopayment for biweekly period " + selectPeriodDates.range + ": $" + formInfo.copayAmount,
                        childList.map(thisChild => [
                            ["Child: " + thisChild.name, "Authorized Hours: " + thisChild.authHours, "Age Category: " + (thisChild.ageCat0 || thisChild.ageCat1), "Authorization Start Date: " + thisChild.saBegin].join(",  "), // joining child data line 1
                            ["Max Rates: Hourly: $" + thisChild.hourly + ", Daily: $" + thisChild.daily + ", Weekly: $" + thisChild.weekly, "Provider Primary/Secondary Designation: " + thisChild.providerDesignation].join(",  ") // joining child data line 2
                        ].join("\n")) // joining child data lines together
                        .join('\n\n') // joining children data together
                    ].join('\n\n') // joining children data and case data
                    navigator.clipboard.writeText(joinedChildInfoArray)
                    snackBar('Copied Service Authorization Info!', 'notitle')
                    break
                }
            };
        };
    }();
}(); // SECTION_END Case SA_Overview Fill_manual_Billing_Forms;
}();
!function CaseMember() {
    if (!("CaseMember.htm").includes(thisPageNameHtm) || !caseIdVal) { return };
    let memberReferenceNumberLabel = document.querySelector('label[for="memberReferenceNumber"]'), memberBirthDate = document.getElementById('memberBirthDate')
    memberReferenceNumberLabel.onclick = () => void window.open('/ChildCare/CaseMemberHistory.htm?parm2=' + caseIdVal, '_blank')
    memberReferenceNumberLabel.style.cursor = "pointer"
    let firstDateOfPeriod = new Date(selectPeriodDates.start), birthMonths = createNewEle( 'div', { style: 'display: inline-block; margin-left: 15px;', id: 'birthMonths', })
    memberBirthDate?.insertAdjacentElement('afterend', birthMonths)
    let caseMemberTable = document.getElementById('caseMemberTable'), caseMemberTableChildren = caseMemberTable?.children[1]?.children
    function determineAge({ determinationDate, memberAge, birthDate } = {}) {
        let plusAge = memberAge?.includes("+") ? '+' : ''
        let monthsAge = dateFuncs.dateDiffInMonths(determinationDate, birthDate)
        let age = { years: ~~(monthsAge / 12), months: monthsAge % 12 }
        let birthMonthsText = monthsAge < 48 ? age.years + 'y ' + age.months + 'm' + plusAge + ' (' + monthsAge + 'm)' : age.years + 'y ' + age.months + 'm' + plusAge
        if (monthsAge < 13) { birthMonthsText = monthsAge + (monthsAge === 1 ? ' month' : ' months') }
        return birthMonthsText
    };
    evalData().then(({ 0: memberData} = {}) => {
        let memberDataObject = {
            memberBirthDateVerification: { label: 'BD', keywords: ["No Verification Provided"], },
            memberIdVerification: { label: 'ID', keywords: ["No Verification Provided"], },
            memberSsn: { label: 'SSN', keywords: [""], requiredFunc(membObj) { return membObj.memberRelationshipToApplicant !== "Not Related" }},
            memberKnownRace: { label: 'Race', keywords: [""], },
        };
        checkTablesForBlankOrNo(memberData, memberDataObject, caseMemberTableChildren)
        let memberObject = {};
        for (let member in memberData) {
            let memberAge = memberData[member].memberAge
            if (!memberData[member].memberBirthDate || parseInt(memberAge, 10) > 5) { continue };
            let memberTableAgeCell = caseMemberTableChildren[member].children[2]
            let birthDate = memberData[member].memberBirthDate
            memberTableAgeCell.textContent = determineAge({ determinationDate: firstDateOfPeriod, memberAge, birthDate})
            memberObject[memberData[member].memberReferenceNumber] = determineAge({ determinationDate: dateFuncs.today, birthDate })
        };
        document.querySelector('table > thead > tr > td:nth-child(3)').textContent = "Age (BWP start)"
        caseMemberTable?.addEventListener('click', () => {
            let memberNumber = [...caseMemberTableChildren].find(ele => ele.classList.contains("selected")).firstElementChild.textContent
            if (memberObject[memberNumber]) {
                birthMonths.textContent = "Curr: " + memberObject[memberNumber]
            } else { birthMonths.textContent = "" };
        });
    }).catch(err => { console.trace(err) });
    if (!editMode) {
        document.getElementById('raceCheckBoxes')?.parentElement.classList.add('hidden')
    };
    if (editMode && !appModeNotEdit) {
        let raceLabels = Array.from(document.querySelectorAll('#raceCheckBoxes label'))
        raceLabels.find(ele => ele.innerText.includes('Alaskan Native')).innerText = 'American Indian or AK Native';
        raceLabels.find(ele => ele.innerText.includes('Pacific Islander')).innerText = 'Pacific Islander or HI Native';
        tabIndxNegOne('#memberAlienId, #memberDateOfDeath')
        let membRefNum = document.getElementById('memberReferenceNumber') //hidden when editing existing
        membRefNum?.addEventListener('blur', fillMemberData)
        function fillMemberData() { //autofilling
            const memberFillData = {
                memberSsnVerification: { id: "memberSsnVerification", value: "SSN Not Provided", class: "red-outline", doChange: false, },
                memberBirthDateVerification: { id: "memberBirthDateVerification", value: "No Verification Provided", class: "red-outline", doChange: false, },
                memberIdVerification: { id: "memberIdVerification", value: "No Verification Provided", class: "red-outline", doChange: false, },
                memberKnownRace: { id: "memberKnownRace", value: "No", class: "red-outline", doChange: true, },
                memberSpokenLanguage: { id: "memberSpokenLanguage", value: "English", class: "red-outline", doChange: true, },
                memberWrittenLanguage: { id: "memberWrittenLanguage", value: "English", class: "red-outline", doChange: true, },
                memberNeedsInterpreter: { id: "memberNeedsInterpreter", value: "No", class: "red-outline", doChange: false, },
            };
            for (let memberData in memberFillData) {
                let member = memberFillData[memberData];
                let memberDataField = document.getElementById(member.id)
                !memberDataField.value && addValueClassdoChange(memberDataField, member.value, member.class, member.doChange)
            };
            if (membRefNum.value > 2 && membRefNum.value < 11 && dateFuncs.dateDiffInMonths(dateFuncs.today, document.getElementById('memberBirthDate').value) < 216) { // Younger than 18, within typical child member ref #s;
                let memberRelationshipToApplicant = document.getElementById('memberRelationshipToApplicant')
                if (!memberRelationshipToApplicant.value) { addValueClassdoChange(memberRelationshipToApplicant, "Child", "red-outline", true) }
            };
            let arrivalDate = document.querySelector('#arrivalDate:not(:disabled)')
            arrivalDate && addValueClassdoChange(arrivalDate, "", 'red-outline', false)
        };
        fillMemberData()
    }
}(); // SECTION_END Case_Member;
!function CaseMemberII() {
    if (!("CaseMemberII.htm").includes(thisPageNameHtm) || !caseIdVal) { return };
    !function memberIIeditMode() {
        if (!editMode || appModeNotEdit) { return };
        let memberMaritalStatus = document.getElementById('memberMaritalStatus'), memberCitizenshipVerification = document.getElementById('memberCitizenshipVerification'), memberSpouseReferenceNumber = document.getElementById('memberSpouseReferenceNumber'), membRef = document.getElementById('memberReferenceNumberNewMember')
        function fillMemberIIDataForChildren() {
            membRef ??= document.querySelector('table > tbody > tr.selected > td:nth-child(1)')
            let membRefNum = membRef.nodeName === "SELECT" ? parseInt(membRef.value, 10) : parseInt(membRef.textContent, 10)
            if ( isNaN(membRefNum) || !inRange(membRefNum, 3, 9) ) { return };
            const memberiiFillDataForChildren = {
                memberMaritalStatus: { id: "memberMaritalStatus", value: "Never Married", class: 'red-outline', doChange: true, },
                memberLastGradeCompleted : { id: "memberLastGradeCompleted", value: "Pre-First Grade or Never Attended", class: 'red-outline', doChange: false },
                memberUSCitizen : { id: 'memberUSCitizen', value: "Yes", class: 'red-outline', doChange: true },
                memberCitizenshipVerification : { id: 'memberCitizenshipVerification', value: "No Verification Provided", class: 'red-outline', doChange: false },
            }
            for (let memberFillData in memberiiFillDataForChildren) {
                let member = memberiiFillDataForChildren[memberFillData];
                let memberDataField = document.getElementById(member.id);
                !memberDataField.value && addValueClassdoChange(memberDataField, member.value, member.class, member.doChange);
            };
            memberSpouseReferenceNumber.tabIndex = '-1'
            eleFocus(memberCitizenshipVerification)
        }
        !rederrortextContent.length && fillMemberIIDataForChildren()
        membRef?.addEventListener('blur', fillMemberIIDataForChildren)
    }();
    evalData().then(({ 0: memberData } = {}) => {
        let caseMemberTableChildren = document.querySelector('#memberIITable > tbody').children
        let memberDataObject = {
            memberUSCitizen: { label: 'Cit/Imm', keywords: ["", "Unknown", ], requiredFunc(membObj) { return membObj.memberAge.replace(/\D/g, '') < 15 }},
            memberCitizenshipVerification: { label: 'Cit Ver', keywords: ["No Verification Provided", "", ], requiredFunc(membObj) { return membObj.memberAge.replace(/\D/g, '') < 15 }},
            memberMaritalStatus: { label: 'Marr', keywords: [""], },
        };
        checkTablesForBlankOrNo(memberData, memberDataObject, caseMemberTableChildren)
    }).catch(err => { console.trace(err) });
}(); // SECTION_END Case_Member_II;
!function CaseNotes() { // =====================================================================================================================================;
    if (["ProviderNotes.htm"].includes(thisPageNameHtm)) { restyleCreated(); doNotDupe.buttons.push('#changeType', '#search', '#reset', '#storage'); return };
    if (!["CaseNotes.htm"].includes(thisPageNameHtm)) { return };
    doNotDupe.buttons.push('#changeType', '#search', '#reset', '#storage')
    const notes = {
        eles: {
            noteCategory: document.getElementById('noteCategory'), noteSummary: document.getElementById('noteSummary'), noteStringText: document.getElementById('noteStringText'),
            noteMemberReferenceNumber: document.getElementById('noteMemberReferenceNumber'), newButton: document.getElementById('new'), notesActionsArea: document.getElementById('notesActionsArea')?.firstElementChild,
            caseNotesTableTbody: document.querySelector('table#caseNotesTable > tbody'),
        },
    };
    countyInfo.userSettings?.disableTemplates && notes.eles.noteCategory?.removeAttribute('onchange') // built-in state templates //
    notes.eles.noteTable && (document.querySelector('.dataTables_scrollBody').setAttribute('style', editMode ? "line-height:24px; overflow: auto; max-height: 4lh !important;" : "line-height:24px; overflow: auto; max-height: 7lh !important;"))
    editMode && unhideElement(document.querySelector('div.form-group:has(#noteArchiveType)'), false)
    const notesCategoryMap = new Map([ ...Array.from(notes.eles.noteCategory?.children, createNoteCategoryMap) ]);
    function createNoteCategoryMap(ele) { return [ sanitize.removeNonLettersToLowerCase(ele.textContent), ele.value ]};
    function standarizeAndFindInCategoryMap(str) { return notesCategoryMap.get( sanitize.removeNonLettersToLowerCase(str) ) };
    function restyleCreated() { // Case_Notes_and_Provider_Notes_layout_fix //
        document.getElementById('noteCreateDate')?.closest('div.panel-box-format').classList.add('hidden')
        let noteCreatorChildren = [...document.querySelector('label[for=noteCreator]')?.parentElement.children], noteSummaryRow = document.getElementById('noteSummary')?.closest('.row')
        noteCreatorChildren.forEach(ele => noteSummaryRow.append(ele))
        tabIndxNegOne('#noteArchiveType, #noteSearchStringText, #noteImportant #noteCreator')
    };
    document.addEventListener('paste', pasteEventAHK )
    function pasteEventAHK(pasteEvent) { //pasted from AHK
        let pastedText = (pasteEvent.clipboardData || window.clipboardData).getData("text")
        if (pastedText.indexOf("FromAHKJSON") < 0) { return };
        pasteEvent.preventDefault()
        pasteEvent.stopImmediatePropagation()
        if (!editMode) {
            notes.eles.noteSummary.value = "Click the 'New' button first 🡇"
            notes.eles.noteStringText.value = "Click the 'New' button first 🡇"
            document.getElementById('noteCreator').value = "X1D10T"
            flashRedOutline(notes.eles.newButton)
            return
        } else {
            const noteCategoryObj = {
                Application: { pends: " Incomplete", elig: " Approved", ineligible: " Other" },
                Redetermination: { incomplete: " Incomplete", elig: " Complete", ineligible: " Other" }
            }
            let ahkObj = convertFromAHK(pastedText)
            notes.eles.noteCategory.value = standarizeAndFindInCategoryMap(ahkObj.noteDocType + noteCategoryObj[ahkObj.noteDocType][ahkObj.noteElig])
            notes.eles.noteSummary.value = decodeURIComponent(ahkObj.noteTitle).slice(0, 50)
            notes.eles.noteStringText.value = decodeURIComponent(ahkObj.noteText)
            eleFocus(gbl.eles.save)
        };
    };
    let noteInfo = localStorage.getItem("MECH2.note") !== null ? sanitize.json(localStorage.getItem("MECH2.note"))[caseOrproviderIdVal] : undefined
    evalData().then( ({ 0: notesTableData} = []) => {
        if (notesTableData === undefined) { return };
        !function doAutoNote() { // Auto_Case_Noting
            if (!noteInfo) { return };
            if (!editMode) {
                !function checkForDuplicates() {
                    let continueToMakeNote = 1
                    let firstTenAlerts = notesTableData.slice(0, 10)
                    let twoMonthsValue = 5270400000
                    firstTenAlerts.forEach(alert => {
                        let alertDateValue = sanitize.date(alert.noteCreateDate, "number")
                        if (alertDateValue + twoMonthsValue < dateFuncs.today) { return }
                        if (noteInfo.noteSummary.slice(0, 45) === alert.noteSummary.replace(/\\/g, '').slice(0, 45)) {
                            notes.eles.noteStringText.value = "\n\n\n\t\tNote already exists, duplicate note not entered.\n\t\tClick 'Override Duplicate Check' to enter duplicate note.\n\t\t(Date range for duplicate check: 60 days.)"
                            notes.eles.caseNotesTableTbody?.children[alert.rowIndex]?.setAttribute('style', "color: var(--textColorPositive) !important;")
                            localStorage.removeItem("MECH2.note")
                            continueToMakeNote = 0
                            let overrideDupe = h4objects.note.h4?.insertAdjacentElement('afterend', createNewEle("button", { type: "button", classList: "cButton afterH4", id: "overrideDupe", textContent: "Override Duplicate Check" }))
                            overrideDupe?.addEventListener('click', () => {
                                let noteInfocaseIdVal = {}
                                noteInfocaseIdVal[caseOrproviderIdVal] = noteInfo
                                localStorage.setItem( "MECH2.note", JSON.stringify(noteInfocaseIdVal) )
                                doClick(notes.eles.newButton)
                            });
                            restyleCreated()
                        };
                    });
                    continueToMakeNote && doClick(notes.eles.newButton)
                }();
                return;
            } else if (editMode) {
                let userNameTitle = countyInfo.userSettings?.promptUserNameTitle ? countyInfo.info?.inputUserNameTitle : ""
                let signatureName, workerName = countyInfo.info?.userName
                if (["CaseNotes.htm"].includes(thisPageNameHtm)) {
                    if (noteInfo.xNumber) { signatureName = document.getElementById('noteCreator').value.toLowerCase() === noteInfo.xNumber ? countyInfo.info?.userName + userNameTitle : countyInfo.info?.userName + userNameTitle + " for " + noteInfo.worker }
                    else { signatureName = countyInfo.info?.userName + userNameTitle }
                }
                setTimeout(() => {
                    if (noteInfo.intendedPerson) {
                        notes.eles.noteMemberReferenceNumber.value = Array.from( notes.eles.noteMemberReferenceNumber.querySelectorAll('option') )?.find( ele => ele.innerText.includes(noteInfo.intendedPerson.toUpperCase()) )?.value
                    };
                    notes.eles.noteCategory.value = standarizeAndFindInCategoryMap(noteInfo.noteCategory)
                    notes.eles.noteSummary.value = noteInfo.noteSummary.slice(0, 50)
                    notes.eles.noteStringText.value = noteInfo.noteMessage + "\n=====\n" + signatureName
                    localStorage.removeItem("MECH2.note")
                    gbl.eles.save.click()
                }, 50);
            };
        }(); // END Auto_Case_Noting
        if (noteInfo) { return };
        restyleCreated()
        gbl.eles.secondaryActionArea.style = "justify-content: flex-start; gap: 60px;"
        notes.eles.noteCategory.addEventListener('click', clickEvent => { if (clickEvent.target.nodeName === "OPTION") { notes.eles.noteSummary.select() } });
        !function duplicateNote() { // SECTION_START Duplicate_Note
            let backupNoteDetails = sanitize.json(localStorage.getItem("MECH2.backupNote." + caseOrproviderIdVal)) ?? {}, backupNoteExists = ("noteCategory" in backupNoteDetails);
            if (!backupNoteExists || backupNoteDetails?.noteSummary?.slice(0, 49).trim() === notes.eles.noteSummary?.value?.slice(0, 49).trim()) { localStorage.removeItem("MECH2.backupNote." + caseOrproviderIdVal); backupNoteExists = 0 }; // deletes backupNote if a note exists with the same summary //
            if (!editMode) {
                let duplicate = addTertEle('button', { type: 'button', id: 'duplicate', classList: 'form-button', textContent: 'Duplicate', }), noteExport = addTertEle('button', { type: 'button', classList: 'form-button', textContent: 'Export Notes', id: 'noteExport' });
                if (backupNoteExists) {
                    let deleteUnsaved = createNewEle( 'span', { id: 'deleteUnsaved', style: "cursor: pointer; color: red !important; padding-bottom: 2px;", textContent: '✖' }),
                        unsavedNoteDiv = createNewEle( 'div', { id: 'unsavedNoteDiv', style: 'display: flex; align-items: center; gap: 5px;', })
                    gbl.eles.tertiaryActionArea.append(...arrangeElements(
                    [unsavedNoteDiv,
                     [createNewEle( 'span', { style: 'margin-left: 10px;', title: backupNoteDetails.noteSummary, textContent: 'Unsaved note exists for case', }),
                      createNewEle( 'a', { target: "_self", href: "/ChildCare/CaseNotes.htm?parm2=" + backupNoteDetails.identifier, textContent: backupNoteDetails.identifier }),
                      deleteUnsaved,
                     ],
                    ]))
                    deleteUnsaved?.addEventListener('click', () => { localStorage.removeItem("MECH2.backupNote." + caseOrproviderIdVal); unsavedNoteDiv?.remove() }, { once: true })
                };
                function copyNoteToLS() {
                    let selectedLength = document.getElementsByClassName('selected')?.length
                    if (notes.eles.noteCategory?.value && selectedLength) {
                        saveNoteDetails('copiedNote')
                        snackBar('Copied note!', 'notitle')
                        eleFocus("#newDB")
                    } else if (!selectedLength) { snackBar('No note selected') }
                };

                function noteExporter() {
                    !function noteExportUI() {
                        let noteExportDate
                        let noteExportDialog = document.getElementById('noteExportDialog') ?? createNewEle('dialog', { id: 'noteExportDialog', classList: 'settingsOuter' })
                        if (document.getElementById('noteExportButtonDiv')) { noteExportDialog.showModal(); return; };
                        let noteExportButtonDiv = createNewEle('div', { id: 'noteExportButtonDiv', classList: 'settingsButtons' }),
                            noteExportInner = createNewEle('div', { id: 'noteExportInner', classList: 'settingsInner' }),
                            noteExportConfirm = createNewEle('button', { type: 'button', classList: 'cButton', id: 'noteExportConfirm', textContent: 'Confirm' }),
                            noteExportCancel = createNewEle('button', { type: 'button', classList: 'cButton', id: 'noteExportCancel', textContent: 'Cancel' }),
                            noteExportFourteen = createNewEle('button', { type: 'button', classList: 'cButton', id: 'noteExportFourteen', style: 'width: fit-content; padding: 3px 6px;', textContent: dateFuncs.formatDate(dateFuncs.addMonths(dateFuncs.today, -14), "mdyyyy") }),
                            noteExportTwentySix = createNewEle('button', { type: 'button', classList: 'cButton', id: 'noteExportTwentySix', style: 'width: fit-content; padding: 3px 6px;', textContent: dateFuncs.formatDate(dateFuncs.addMonths(dateFuncs.today, -26), "mdyyyy") }),
                            noteExportDateField = createNewEle('input', { type: 'date', classList: 'form-control', id: 'noteExportDateField', })

                        noteExportInner.addEventListener('click', clickEvent => {
                            if (clickEvent.target.nodeName !== "BUTTON") { return };
                            noteExportDate = dateFuncs.formatDate(clickEvent.target.textContent, "inputElement")
                            noteExportDateField.value = noteExportDate
                            eleFocus(noteExportConfirm)
                        });
                        noteExportButtonDiv.addEventListener('click', clickEvent => {
                            if (clickEvent.target.nodeName !== "BUTTON") { return };
                            switch(clickEvent.target) {
                                case noteExportConfirm: downloadBlob( exportTable(sanitize.date(noteExportDate)) ); break;
                            };
                            noteExportDialog.close()
                        });

                        document.body.append(...arrangeElements(
                            [ createNewEle('div', { classList: 'container', id: 'noteExporterContainer' }),
                             [ noteExportDialog,
                              [ noteExportInner,
                               [ createNewEle('div', { style: 'display: grid; grid-template-columns: 2fr 3fr; align-items: center; gap: 10px;' }), [ createNewEle('label', { textContent: "14 Months" }), noteExportFourteen ],
                                createNewEle('div', { style: 'display: grid; grid-template-columns: 2fr 3fr; align-items: center; gap: 10px;' }), [ createNewEle('label', { textContent: "26 Months" }), noteExportTwentySix ],
                                createNewEle('div', { style: 'display: grid; grid-template-columns: 2fr 3fr; align-items: center; gap: 10px;' }), [ createNewEle('label', { textContent: "Enter Date" }), noteExportDateField ],
                               ],
                               noteExportButtonDiv,
                               [ noteExportConfirm, noteExportCancel ]
                              ]
                             ]
                            ]
                        ));
                        noteExportDialog.showModal()
                    }();
                };
                function exportTable(dateLimit) {
                    dateLimit = sanitize.date(dateLimit)
                    let exceededLimit = 0
                    return notesTableData.map(({ noteSummary, noteCreateDate, noteCreator, noteStringText } = {}) => {
                        if (exceededLimit) { return };
                        let alertDateValue = sanitize.date(noteCreateDate, "number")
                        if (alertDateValue < dateLimit) { exceededLimit = 1; return };
                        return [ [ noteSummary, noteCreateDate, noteCreator].join(', '), noteStringText].join('\n--------------------------------------\n').replace(/\\n/g, '\n').replace(/\\/g, "")
                    }).filter(e => e).join('\n\n====================================================================================================\n\n');
                };
                function downloadBlob(blobData) {
                    const blob = new Blob([blobData], { type: 'text/plain;charset=utf-8;' });
                    const link = document.createElement("a");
                    link.href = URL.createObjectURL(blob);
                    link.setAttribute("download", caseName + ".txt");
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                };
                buttonContClick(gbl.eles.tertiaryActionArea, new Map([
                    [duplicate, copyNoteToLS ],
                    [noteExport, noteExporter ],
                ]) );
            } else if (editMode) {
                !function autoSaveNoteDetails() {
                    window.addEventListener('beforeunload', saveNoteDetails)
                    setInterval(saveNoteDetails, 15000)
                    gbl.eles.cancel?.addEventListener('click', () => {
                        window.removeEventListener('beforeunload', saveNoteDetails)
                        localStorage.removeItem("MECH2.backupNote." + caseOrproviderIdVal)
                    });
                }();
                !function checkForStoredNote() {
                    if (notes.eles.noteStringText?.value) { notes.eles.noteStringText.value = convertLineBreakToSpace(notes.eles.noteStringText.value) };
                    let storedNoteDetails = sanitize.json(localStorage.getItem("MECH2.copiedNote")) ?? {}, noteDetailsExists = ("noteCategory" in storedNoteDetails);
                    if (!noteDetailsExists && !backupNoteExists) { return };

                    if (noteDetailsExists) { addTertEle('button', { type: 'button', id: 'autofill', classList: 'form-button', textContent: 'Autofill', }) };
                    if (backupNoteExists) { addTertEle( 'button', { type: 'button', id: 'backupNote', classList: 'form-button', textContent: 'Stored Note', }) };
                    gbl.eles.tertiaryActionArea?.addEventListener('click', ({ target: clickEventTarget } = {}) => {
                        if (clickEventTarget.nodeName !== "BUTTON" || (!noteDetailsExists && !backupNoteExists) ) { return };
                        fillNoteDetails(( () => {
                            switch(clickEventTarget.id) {
                                case 'autofill': return storedNoteDetails;
                                case 'backupNote': return backupNoteDetails;
                            };
                        })(), clickEventTarget.id);
                    });
                }();
            };
            function saveNoteDetails(copiedOrBackup) {
                if (notes.eles.noteCategory?.value === '') { return };
                copiedOrBackup = typeof copiedOrBackup === "string" ? copiedOrBackup : "backupNote." + caseOrproviderIdVal // copied === string, backup === undefined //
                localStorage.setItem('MECH2.' + copiedOrBackup, JSON.stringify( { noteSummary: notes.eles.noteSummary.value, noteCategory: notes.eles.noteCategory.value, noteMessage: notes.eles.noteStringText.value, noteMemberReferenceNumber: notes.eles.noteMemberReferenceNumber.value, identifier: caseOrproviderIdVal, } ))
            };
            function fillNoteDetails(noteDetails, clickId) {
                !function modifySummaryIfDuplicateNote() {
                    if (clickId === "backupNote") { return };
                    let noteCat = { split0: noteDetails.noteCategory.split(' ')[0], lowerCaseLetters: sanitize.removeNonLettersToLowerCase(noteDetails.noteCategory) };
                    let noteDet = { isHL: noteDetails.noteSummary.slice(0, 3).indexOf("HL") > -1, isPost: noteDetails.noteSummary.slice(0, 5) === "Post-", isOther: noteDetails.noteCategory.slice(-5) === "Other" };
                    if (noteCat.split0 === "Application" && noteDet.isHL) { Object.assign(noteDetails, { noteSummary: "HL Application update", noteCategory: standarizeAndFindInCategoryMap(noteCat.split0 + " Other") }) }
                    else if (!noteDet.isPost && !noteDet.isOther) {
                        if (["application incomplete", "application other", "redetermination incomplete", "redetermination other" ].includes( noteCat.lowerCaseLetters )) { Object.assign(noteDetails, { noteSummary: noteCat.split0 + " update", noteCategory: standarizeAndFindInCategoryMap(noteCat.split0 + " Incomplete") }) }
                        else if (["application approved", "redetermination complete" ].includes( noteCat.lowerCaseLetters )) { Object.assign(noteDetails, { noteSummary: "Post-" + noteCat.split0 + " update", noteCategory: standarizeAndFindInCategoryMap(noteCat.split0 + " Other") }) }
                    };
                }();
                if (!notes.eles.noteSummary.value) { notes.eles.noteSummary.value = noteDetails.noteSummary.slice(0, 50) };
                if (!notes.eles.noteCategory.value) { notes.eles.noteCategory.value = standarizeAndFindInCategoryMap(noteDetails.noteCategory) };
                if (!notes.eles.noteMemberReferenceNumber.value) { notes.eles.noteMemberReferenceNumber.value = noteDetails.noteMemberReferenceNumber };
                if (!notes.eles.noteStringText.value) { notes.eles.noteStringText.value = convertLineBreakToSpace(noteDetails.noteMessage) };
                eleFocus(notes.eles.noteStringText)
                notes.eles.noteStringText.setSelectionRange(0, 0)
            };
        }(); // End Duplicate_Note
        !function caseNotes() { // SECTION_START Case_Notes_Only
            if (!caseIdVal) { return };
            !function noteEvents() {
                if (!editMode || !tableHasRecords(notes.eles.caseNotesTableTbody)) { return };
                let autoFormatSlider = createSlider({ textContent: "Auto-Formatting", title: "Auto-Format Note text when pasting and saving.", id: "autoFormat", checked: "checked", classes: "float-right-imp h4-line", })
                h4objects.note.h4.insertAdjacentElement('afterend', autoFormatSlider.container)
                !function spacingWhenTabKeyPressed() {
                    notes.eles.noteStringText.addEventListener('keydown', keydownEvent => {
                        if (keydownEvent.key !== "Tab" || keydownEvent.shiftKey) { return };
                        keydownEvent.preventDefault()
                        let preceedingCharacter = notes.eles.noteStringText.value.charAt(notes.eles.noteStringText.selectionStart-1)
                        insertTextAndMoveCursor( ["", "\n"].includes(preceedingCharacter) ? "             " : "    " )
                    });
                }();
                !function formatNoteOnPaste() {
                    notes.eles.noteStringText.addEventListener('paste', pasteEvent => {
                        if (!autoFormatSlider.checkbox?.checked) { return };
                        let pastedText = (pasteEvent.clipboardData || window.clipboardData).getData("text")
                        let formattedPastedText = caseNotesStrTextReplace(convertLineBreakToSpace(pastedText))
                        if (pastedText !== formattedPastedText) {
                            pasteEvent.preventDefault()
                            insertTextAndMoveCursor(formattedPastedText)
                        };
                    });
                }();
            }();
            !function hideAndAutoStoreNotes() {
                if (editMode) { return };
                let notesTableDataLength = notesTableData.length
                if (!notesTableDataLength || document.getElementById('noteArchiveType').value !== "Current") { return };

                function autoStoreCheck(autoStoreObj) {
                    let nextStorableNoteRow = (function() { for (let i = notesTableDataLength; i--; i > 0) {
                        if ( autoStoreObj.autoStoreTest(notesTableData[i]) ) { return i };
                    } })();
                    if (!nextStorableNoteRow) { return };
                    let nextStorableNote = notesTableData[nextStorableNoteRow]
                    let isNoteStorable = ( dateFuncs.today - Date.parse(nextStorableNote.noteCreateDate) ) > autoStoreObj.ageThreshold;
                    if (autoStoreObj.autoStoreNotes) {
                        if (!isNoteStorable) { sessionStorage.removeItem(autoStoreObj.autoStoreSS) }
                        else { autoStoreDoArchiving(nextStorableNoteRow, autoStoreObj.autoStoreSS) };
                    } else if (isNoteStorable) {
                        let autoStoreButton = createNewEle('button', autoStoreObj.autoStoreButtonAttribs)
                        notes.eles.notesActionsArea.setAttribute('class', 'col-lg-12 textInherit')
                        document.getElementById('storage').insertAdjacentElement('afterend', autoStoreButton)
                        autoStoreButton.addEventListener('click', () => { autoStoreDoArchiving(nextStorableNoteRow, autoStoreObj.autoStoreSS) });
                    };
                };
                function autoStoreDoArchiving(row, ssName) {
                    window.addEventListener('keydown', autoStoreEscapeToStop, {once: true});
                    sessionStorage.setItem(ssName, true)
                    let rowTarget = document.querySelector('tbody').rows[row]
                    rowTarget?.click()
                    document.getElementById('storage')?.click()
                    pleaseWait("Archiving note from " + dateFuncs.formatDate(rowTarget?.children[1]?.textContent, "mdyy") + ". Press 'Escape' to cancel operation.")
                };
                function autoStoreEscapeToStop(keydownEvent) {
                    if (keydownEvent.key !== "Escape") { return };
                    keydownEvent.preventDefault();
                    sessionStorage.removeItem('MECH2.storeOldNotes.' + caseIdVal)
                    sessionStorage.removeItem('MECH2.storePMIandCSnotes.' + caseIdVal)
                    thankYouForWaiting()
                };

                !function hideMergeDisbursed() {
                    let hiddenTrCount = 0 //Hiding PMI/SMI Merge and Disbursed Child Care Support Payment rows in the first 100 entries;
                    if (!notesTableDataLength) { return };
                    notesTableData.slice(0, 100).forEach(note => {
                        if ( note.noteSummary.indexOf("Disbursed child care") > -1 || note.noteCategory === "PMI/SMI Merge" ) {
                            hiddenTrCount++
                            notes.eles.caseNotesTableTbody.children[note.rowIndex].classList.add('hiddenRow')
                        };
                    });
                    if (!hiddenTrCount) { return };
                    const invisEle = document.createElement('div')
                    let noteStyle = addCSSStyleSheet()
                    noteStyle.replaceSync(doTableStyleToggle(invisEle, 'hiddenRow') + " .hiddenRow { display: none !important; }" );
                    notes.eles.caseNotesTableTbody.parentElement.classList.add('toggledTable')
                    let unhideElementCaseNotes = createSlider({ textContent: 'Show ' + hiddenTrCount + ' Hidden Notes', title: "Shows or hides PMI Merge and CS disbursion auto-notes.", id: 'unhideElementCaseNotes', classes: 'float-right-imp h4-line', })
                    document.getElementById('reset').insertAdjacentElement('afterend', unhideElementCaseNotes.container)
                    let toggleRule = doTableStyleToggle(invisEle, 'hiddenRow')
                    unhideElementCaseNotes.checkbox.addEventListener('click', () => {
                        unhideElementCaseNotes.checkbox.checked === true ? noteStyle.replaceSync(toggleRule + " .hiddenRow { display: table-row; }") : noteStyle.replaceSync(toggleRule + " .hiddenRow { display: none; }")
                    });
                    queueMicrotask(() => { document.querySelector('tbody > tr:not(.hiddenRow)')?.click() })
                }();
                !function autoStoreOldNotes() {
                    let autoStoreSS = "MECH2.storeOldNotes." + caseIdVal
                    const autoStoreObj = {
                        autoStoreSS: autoStoreSS,
                        autoStoreNotes: sessionStorage.getItem(autoStoreSS) ?? false,
                        ageThreshold: 315670320999, // 10 years
                        autoStoreTest: (notesTableDataRow) => ![ "Redetermination", "Application", "Appeal", "Special Needs", ].includes(notesTableDataRow.noteCategory) && !notesTableDataRow.noteImportant,
                        autoStoreButtonAttribs: { classList: 'form-button', title:"Archive notes that are over 10 years old.\n(Not: Application, Redetermination, Fraud, or Special Needs.)", type: 'button', textContent: 'Auto-Store Old', }
                    };
                    autoStoreCheck(autoStoreObj)
                }();
                !function autoStoreHiddenNotes() {
                    let autoStoreSS = "MECH2.storePMIandCSnotes." + caseIdVal
                    const autoStoreObj = {
                        autoStoreSS: autoStoreSS,
                        autoStoreNotes: sessionStorage.getItem(autoStoreSS) ?? false,
                        ageThreshold: 15865482466, // 6 months
                        autoStoreTest: (notesTableDataRow) => ["Child Support Note", "PMI/SMI Merge"].includes(notesTableDataRow.noteCategory) && ["Disbursed child care", "A PMI merge was comp"].includes(notesTableDataRow.noteSummary.slice(20)),
                        autoStoreButtonAttribs: { classList: 'form-button', title: "Archives CS Payment and PMI Merge notes that are over 6 months old.", type: 'button', textContent: 'Auto-Store Merge/CS', }
                    };
                    autoStoreCheck(autoStoreObj)
                }();
            }();
        }(); // SECTION_END Case_Notes_Only
        // };
    }).catch(err => { console.trace(err) });
}(); // SECTION_END _Notes__CaseNotes_ProviderNotes (major_subsection) ===============================================================================;
!function CaseOverview() {
    if (!("CaseOverview.htm").includes(thisPageNameHtm) || !caseIdVal) { return };
    jQueryTableSortOrder('participantInformationData', 1, 'asc')
    let redetLabel = document.querySelectorAll('div.visible-lg > label[for=servicingAgency]')[1], redetDate = redetLabel?.parentElement.nextElementSibling?.nextElementSibling?.innerText
    if (redetDate) {
        let copyFollowUpButton = createNewEle( 'button', { type: 'button', id: 'copyFollowUpButton', classList: 'cButton afterH4', tabIndex: '-1', textContent: 'Redet Follow Up Date', })
        gbl.eles.submitButton.insertAdjacentElement('afterend', copyFollowUpButton);
        copyFollowUpButton.addEventListener('click', () => {
            let redetPlus = dateFuncs.formatDate( dateFuncs.addDays(redetDate, 44), "mmddyyyy")
            copy(redetPlus, redetPlus, 'notitle')
        });
    };
    let programInformationData = document.getElementById('programInformationData')
    waitForElmHeight('#programInformationData > tbody > tr > td').then(() => {
        let programInformationDataTbody = programInformationData?.querySelector('tbody'), programInformationTrows = Array.from(programInformationDataTbody?.children) || []//, trLength = programInformationTrows.length
        let hcWbTrs = programInformationTrows.filter( ele => ["HC", "WB"].includes(ele.firstElementChild?.innerText) )
        let stickyTrs = programInformationTrows.filter( ele => ["MFIP", "DWP", "FS"].includes(ele.firstElementChild?.innerText) )
        if (stickyTrs.length && hcWbTrs.length) {
            hcWbTrs.forEach(ele => { stickyTrs[0].insertAdjacentElement('beforebegin', ele) })
        };
        if (programInformationTrows.length > 15) {
            programInformationTrows.slice(16).forEach(ele => !stickyTrs.includes(ele) && ele.classList.add('hiddenRow'))
            if (document.querySelectorAll('.hiddenRow').length > 0) {
                let overviewStyle = addCSSStyleSheet()
                const invisEle = document.createElement('div')
                overviewStyle.replaceSync(doTableStyleToggle(invisEle, 'hiddenRow') + " .hiddenRow { display: none !important; }" );
                let unhideElementProgInfo = createSlider({ textContent: 'Show hidden rows', title: "Shows or hides rows after the first 15, including all 'HC' / 'WB' rows.", id: 'unhideElementProgInfo', classes: 'float-right-imp h4-line' }) // Reported Firefox bug: sticky rows > 20 break sticky.
                h4objects.programinformation.h4.insertAdjacentElement('afterend', unhideElementProgInfo.container)
                unhideElementProgInfo.checkbox.addEventListener('click', clickEvent => {
                    let toggleRule = doTableStyleToggle(invisEle, 'hiddenRow')
                    clickEvent.target.checked ? overviewStyle.replaceSync(toggleRule + " .hiddenRow { display: table-row; }") : overviewStyle.replaceSync(toggleRule + " .hiddenRow { display: none; }")
                });
            };
            calculateAndSetBottomHeight(programInformationData, stickyTrs);
        } else { calculateAndSetBottomHeight(programInformationData, stickyTrs) }
    });
    function calculateAndSetBottomHeight(tableElement, elementQuery) {
        tableElement = sanitize.query(tableElement)
        elementQuery = Array.isArray(elementQuery) ? elementQuery : sanitize.query(elementQuery)
        let bottomHeights = [...elementQuery].reverse().forEach((ele, index) => { ele.classList.add('stickyRow'); ele.style.bottom = index + 'lh' });
    };
    let personInformationData = document.querySelector('#personInformationData_wrapper table > tbody'), providerInformationData = document.querySelector('#providerInformationData > tbody')
    personInformationData?.addEventListener('click', () => {
        let providerTableTr = providerInformationData.children
        let addLinksToProviders = [...providerTableTr].forEach(ele => {
            if (!ele.children[1]) { return };
            let childTd = ele.firstElementChild
            childTd.innerHTML = '<a href="ProviderOverview.htm?providerId=' + childTd.textContent + '" target="_blank">' + childTd.textContent + '</a>'
        });
    });
}(); // SECTION_END Case_Overview;
!function CasePageSummary() {
    if (!("CasePageSummary.htm").includes(thisPageNameHtm)) { return };
    let wrapUpDropDown = document.querySelector('[id="Wrap Up"] > a')
    if (wrapUpDropDown && !wrapUpDropDown.classList.contains('disabled_lightgray') ) {
        gbl.eles.submitButton.insertAdjacentHTML('afterend', '<a href="/ChildCare/CaseWrapUp.htm?parm2=' + caseIdVal + '&parm3=' + selectPeriodDates.parm3 + '"> <input class="form-button" type="button" name="wrapUp" id="wrapUp" value="Wrap-Up" title="Wrap-Up"></a>')
        doNotDupe.buttons.push('#wrapUp')
    };
}(); // SECTION_END Case_Page_Summary;
!function CaseParent() {
    if (!("CaseParent.htm").includes(thisPageNameHtm) || !caseIdVal) { return };
    doNotDupe.doNotUnderline.push('new', 'deleteParent', 'remove')
    let caseMemberTableChildren = document.querySelector('#parentMemberTable > tbody').children
    evalData().then(({ 0: memberData} = {}) => { // doesn't use checkTablesForBlankOrNo //
        let memberDataArray = [
            { key: "parentVerification", label: 'Parentage', keywords: ["No Verification Provided" ] },
        ];
        memberData?.forEach( member => {
            let noResponses = member.childDetails.map(child => {
                return memberDataArray.map( memberDataItem => { if ( (memberDataItem.keywords).includes(child[memberDataItem.key]) ) { return child.childReferenceNumber } })//.filter(item => item)
            }).flat().filter(item => item).join(', ')
            if (!noResponses) { return };
            caseMemberTableChildren[member.rowIndex]?.firstElementChild?.insertAdjacentElement('beforeend', createNewEle("span", { classList: "float-right-imp", style: "color: var(--textColorNegative);", textContent: noResponses }))
        });
    }).catch(err => { console.trace(err) });
}(); // SECTION_END Case_Parent;
!function CasePaymentHistory() {
    if (!("CasePaymentHistory.htm").includes(thisPageNameHtm) || !caseIdVal) { return };
    renameTheaders(document.querySelector('#paymentHistoryTable_wrapper thead tr'), new Map([ ["Transaction ID", "Transact ID"], ["Recoupment", "Recoup"], ["Payment Status", "Payment"], ["TransType", "Type"] ]))
    listPageLinksAndList([ { listPageParm2Static: caseIdVal, listPageLinkTo: "FinancialBilling", listPageParm3Col: 2, listPageReplace: ["[/-\\s]", "g", ""] }, ])
    let providerTableList = new Set(), childTableList = new Set()
    let getPaymentElements = {
        filterProvider: createNewEle( 'select', { style: 'width: fit-content;', classList: 'form-control', id: 'filterProvider', }),
        filterChild: createNewEle( 'select', { style: 'width: fit-content;', classList: 'form-control', id: 'filterChild', }),
        sendPaymentInfoToCB: createNewEle( 'button', { classList: 'form-button', type: 'button', id: 'sendPaymentInfoToCB', textContent: 'Copy Payments', })
    };
    getPaymentElements.filterProvider.append(createNewEle( 'option', { value: "", textContent: 'Provider Filter...', }))
    getPaymentElements.filterChild.append(createNewEle( 'option', { value: "", textContent: 'Child Filter...', }))
    gbl.eles.tertiaryActionArea?.append( ...Object.values(getPaymentElements) )
    let paymentPeriodBegin = document.getElementById('paymentPeriodBegin'), paymentPeriodEnd = document.getElementById('paymentPeriodEnd'), filterProvider = document.getElementById('filterProvider'), filterChild = document.getElementById('filterChild')
    addDateIncrementalControls("month", paymentPeriodBegin, paymentPeriodEnd)
    evalData().then(({ 0: providerResult, 1: childResult } = {}) => {
        for (let row in providerResult) { providerTableList.add(providerResult[row].providerName) }
        for (let row in childResult) { childTableList.add(childResult[row].childName) }
        const providerSelectList = [...providerTableList].map(provider => createNewEle('option', { textContent: provider }) ),
              childSelectList = [...childTableList].map(child => createNewEle('option', { textContent: child }) )
        filterProvider.append(...providerSelectList)
        filterChild.append(...childSelectList)
        document.getElementById('sendPaymentInfoToCB').addEventListener('click', () => { getProviderAndChildPaymentInfo(filterProvider.value, filterChild.value) });
        function getProviderAndChildPaymentInfo(providerName, childName) {
            let concatPaymentHTML = { providerPaymentsTotal: 0, providerPaymentFilter: '', childPaymentsTotal: 0 }
            const childPaymentTableArray = [], providerPaymentTableArray = [], childDatesArray = [], providerDateArray = []
            let selectedChild = filterChild?.value
            if (selectedChild) {
                concatPaymentHTML.childsProviderSetList = new Set()
                let childNameProper = nameFuncs.commaNameObject(selectedChild).full
                childResult.forEach(thisRow => {
                    let correspondingTableOneRow = providerResult[thisRow.rowIndex2]
                    if (thisRow.childName !== selectedChild || (providerName && !!(correspondingTableOneRow.providerName !== providerName))) { return }
                    concatPaymentHTML.childsProviderSetList.add(correspondingTableOneRow.providerName)
                    concatPaymentHTML.childPaymentsTotal += sanitize.number(thisRow.amount) * 100
                    if (childDatesArray.includes(correspondingTableOneRow.billingPeriod)) { // in case of supplemental payments //
                        let childMatch = childPaymentTableArray.find(cptaArr => cptaArr[0] === correspondingTableOneRow.billingPeriod);
                        if (childMatch[1] === correspondingTableOneRow.providerName) {
                            childMatch[2] = numberFuncs.toUSD(sanitize.number(childMatch[2]) + sanitize.number(thisRow.amount) )
                            return;
                        };
                    };
                    childPaymentTableArray.push([ correspondingTableOneRow.billingPeriod, correspondingTableOneRow.providerName, thisRow.amount, thisRow.childName, ])
                    childDatesArray.push(correspondingTableOneRow.billingPeriod)
                });
                let childPaymentTableHeaderHTML = "<thead><tr><td>Care Period</td><td>Provider</td><td>Pre-Copay $</td><td>Child</td></tr></thead>"
                childPaymentTableArray.sort( (a, b) => Date.parse(b[0].slice(0, 10)) - Date.parse(a[0].slice(0, 10)) )
                let childPaymentTbodyHTML = childPaymentTableArray.map(trow => '<tr><td>' + trow.join('</td><td>') + '</td></tr>').join('')
                concatPaymentHTML.childTable = [ '<p></p><br><div class="marginBottom">Payment filter applied to table below. Child filter selected: ', childNameProper, '.</div><table class="marginBottom">', childPaymentTableHeaderHTML, childPaymentTbodyHTML, '</table>' ].join('')
                let childAmountsTotalCurrency = numberFuncs.toUSD( (concatPaymentHTML.childPaymentsTotal / 100) )
                concatPaymentHTML.footer = "<div>Filtered pre-Copay amounts total: " + childAmountsTotalCurrency + ".</div><div>(Pre-Copay $ means the payment amount calculated for the child prior to deducting the household's copay from the provider payment.)</div>"
            };
            let providerNameList = providerName.length ? [providerName]
            : concatPaymentHTML.childsProviderSetList?.size ? [...concatPaymentHTML.childsProviderSetList]
            : providerTableList
            concatPaymentHTML.style = '<style>table { border: 2px solid green !important; font-size: 24px; white-space: nowrap; table-layout: fixed; } table td { padding: 2px 20px; } table thead td { font-weight: 700; background: #07416f; color: white; } table tbody td { color: black; background: white; } .marginBottom { margin-bottom: 10px; }</style>'
            concatPaymentHTML.tableOneText = [ '<div class="marginBottom" id="casePaymentTitle"><span>', caseName, ' - ', caseIdVal, ' - CCAP payments from ', paymentPeriodBegin.value, ' to ', paymentPeriodEnd.value, '. </span>' ].join('')
            providerNameList.forEach(provider => {
                providerResult.forEach(thisRow => {
                    if (thisRow.providerName !== provider) { return };
                    concatPaymentHTML.providerPaymentsTotal += (sanitize.number( thisRow.issuanceAmount) * 100 )
                    if (providerDateArray.includes(thisRow.billingPeriod)) { // in case of supplemental payments //
                        let providerMatch = providerPaymentTableArray.find(pptaArr => pptaArr[0] === thisRow.billingPeriod);
                        if (providerMatch[1] === thisRow.providerName) {
                            providerMatch[2] = numberFuncs.toUSD( sanitize.number(providerMatch[2]) + sanitize.number(thisRow.issuanceAmount) )
                            providerMatch[3] = numberFuncs.toUSD( sanitize.number(providerMatch[3]) + sanitize.number(thisRow.copayAmount) )
                            providerMatch[4] = numberFuncs.toUSD( sanitize.number(providerMatch[4]) + sanitize.number(thisRow.recoupAmount) )
                            return;
                        };
                    };
                    providerPaymentTableArray.push([ thisRow.billingPeriod, thisRow.providerName, thisRow.issuanceAmount, thisRow.copayAmount, thisRow.recoupAmount ])
                    providerDateArray.push(thisRow.billingPeriod)
                });
                let providerPaymentsTotalCurrency = numberFuncs.toUSD(concatPaymentHTML.providerPaymentsTotal / 100)
                concatPaymentHTML.paymentsTotal = '<span>Payments Total: ' + providerPaymentsTotalCurrency + '.</span></div>'
            });
            providerPaymentTableArray.sort( (a, b) => Date.parse(b[0].slice(0, 10)) - Date.parse(a[0].slice(0, 10)) )
            let providerPaymentTbodyHTML = providerPaymentTableArray.map(trow => '<tr><td>' + trow.join('</td><td>') + '</td></tr>').join('')
            let providerPaymentTableHeaderHTML = '<thead><tr><td>Care Period</td><td>Provider</td><td>Payment</td><td>Copay</td><td>Recoup</td></tr></thead>'
            concatPaymentHTML.providerPaymentFilter = providerName ? '<div class="marginBottom">Payment filter applied to table below. Provider filter selected: ' + providerName + '.</div>' : ''
            concatPaymentHTML.providerTable = '<table><thead><tr><td>Care Period</td><td>Provider</td><td>Payment</td><td>Copay</td><td>Recoup</td></tr></thead>' + providerPaymentTbodyHTML + '</table>'

            let tableHTML = [ concatPaymentHTML.tableOneText, concatPaymentHTML.paymentsTotal, concatPaymentHTML.providerPaymentFilter, concatPaymentHTML.providerTable, (concatPaymentHTML.paymentFilter ?? ''), (concatPaymentHTML.childTable ?? ''), (concatPaymentHTML.footer ?? '') ].join('')
            copyFormattedHTML(formatHTMLtoCopy({ htmlCode: '<div id="paymentStyleAndData">' + tableHTML + '</div>', addTableStyle: true }))
            snackBar('Copied Payments', 'notitle')
        };
    }).catch(err => { console.trace(err) });
}(); // SECTION_END Case_Payment_History;
!function CaseRedetermination() {
    if (!("CaseRedetermination.htm").includes(thisPageNameHtm) || !caseIdVal) { return };
    let redeterminationDueDate = document.getElementById('redeterminationDueDate'), receiveDate = document.getElementById('receiveDate')
    let suspendPlus45 = sessionStorage.getItem('MECH2.suspendPlus45')
    if (iFramed && suspendPlus45) {
        if (!editMode) {
            if ( rederrortextContent.find(arrItem => arrItem.indexOf('CASE LOCKED') > -1) ) { sessionStorage.setItem('MECH2.suspendPlus45', "Case Locked") }
            else if (suspendPlus45 === 'needsWrapUp') { document.getElementById('wrapUp').click() }
            else { gbl.eles.edit.click() }
        };
        if (editMode) {
            suspendPlus45 = sanitize.json(suspendPlus45)
            if (caseIdVal === suspendPlus45.id) {
                redeterminationDueDate.value = suspendPlus45.delayDate
                doChange(redeterminationDueDate)
                sessionStorage.setItem('MECH2.suspendPlus45', 'needsWrapUp')
                gbl.eles.save.click()
            };
        };
    } else if (editMode) {
        sessionStorage.removeItem('MECH2.suspendPlus45')
        triggerFnOnInputKeyupValuechangedDates(receiveDate, receiveDateChanged)
    };
    function receiveDateChanged() {
        if (dateFuncs.dateDiffInDays(receiveDate.value) > 365) { return };
        preventKeys(["Tab"])
        eleFocus(gbl.eles.save)
    };
}(); // SECTION_END Case_Redetermination;
!function CaseReinstate() {
    if (!("CaseReinstate.htm").includes(thisPageNameHtm) || !caseIdVal) { return };
    if (editMode) { gbl.data.textareaWrapQueryText.push("#reason") };
    !function reinstateErrorChangedToLink() {
        let reinstateError = rederrortextContent.find(arrItem => arrItem.indexOf('This case can only be reinstated in the period') > -1)
        if (!reinstateError) { return };
        document.querySelector('div.error_alertbox_new > strong.rederrortext').innerHTML = '<a href="/ChildCare/CaseReinstate.htm?parm2=' + caseIdVal + '&parm3=' + dateFuncs.parm3date(reinstateError) + '" target="_self" style="color: #CC0000 !important; text-decoration: underline;">' + reinstateError + '</a>'
    }();
}(); // SECTION_END Case_Reinstate;
!function CaseSchool() {
    if (!("CaseSchool.htm").includes(thisPageNameHtm) || !caseIdVal) { return }
    if (!editMode) { return };
    let memberSchoolStatus = document.getElementById('memberSchoolStatus'), memberSchoolType = document.getElementById('memberSchoolType'), memberKindergartenStart = document.getElementById('memberKindergartenStart'),
        memberSchoolVerification = document.getElementById('memberSchoolVerification'), memberHeadStartParticipant = document.getElementById('memberHeadStartParticipant'), memberReferenceNumberNewMember = document.getElementById('memberReferenceNumberNewMember')
    function fiftyPercentFinancialSupport() { Object.assign(document.getElementById('memberFinancialSupport50PercentOrMore'), { classList: "form-control borderless", value: "", tabIndex: "-1" }) };
    async function kindergartenStartDate(memberArray, memberNumber) {
        let memberMatch = memberArray.filter(obj => obj.memberReferenceNumber === memberNumber)
        let birthDate = new Date(memberMatch[0].memberBirthDate), approxAge = new Date().getFullYear() - birthDate.getFullYear()
        if (approxAge < 17) { fiftyPercentFinancialSupport() };
        if (approxAge > 10) { return false };
        let fifthBirthDate = new Date(birthDate.setFullYear(birthDate.getFullYear() + 5)), fifthBirthDateValue = sanitize.date(fifthBirthDate, "number")
        let laborDay = dateFuncs.getDateOfWeekdayWithWeek(fifthBirthDate.getFullYear(), 8, 0, 1), laborDayValue = sanitize.date(laborDay, "number")
        if (fifthBirthDateValue > laborDayValue) { laborDay = dateFuncs.getDateOfWeekdayWithWeek(fifthBirthDate.getFullYear() + 1, 8, 0, 1); laborDayValue = sanitize.date(laborDay, "number") }
        let olderThanKindergartenStart = dateFuncs.today > laborDayValue ? 1 : 0
        if (olderThanKindergartenStart) {
            !memberSchoolStatus.value && (memberSchoolStatus.value = "Fulltime")
            !memberSchoolType.value && (memberSchoolType.value = "Preschool Through  Sixth Grade")
        } else {
            !memberSchoolStatus.value && (memberSchoolStatus.value = "Not Attending School")
            !memberSchoolType.value && (memberSchoolType.value = "Child Not in School")
        };
        !memberHeadStartParticipant.value && (memberHeadStartParticipant.value = "No")
        !memberSchoolVerification.value && (memberSchoolVerification.value = "No Verification  Provided")
        !memberKindergartenStart.value && (memberKindergartenStart.value = dateFuncs.formatDate(dateFuncs.addDays(laborDay, 3), "mmddyyyy"))
        if (actualDate.dateField?.disabled || actualDate.dateField?.value) { eleFocus('#saveDB') }
        else { eleFocus(actualDate.dateField) };
    };
    let schoolMemberTableSelected = document.querySelectorAll('#schoolMemberTable > tbody > tr.selected')
    if (schoolMemberTableSelected.length === 1) {
        evalData({ pageName: 'CaseMember.htm', evalString: '0', }).then(memberArray => {
            let memberNumber = schoolMemberTableSelected[0]?.firstElementChild?.textContent
            if (Number(memberNumber) > 2) { kindergartenStartDate(memberArray, memberNumber) }
        }).catch(err => { console.trace(err) });
    };
    !function findKindergartenStartDateNewEntry() {
        if (!memberReferenceNumberNewMember) { return };
        evalData({ pageName: 'CaseMember.htm', evalString: '0', }).then(memberArray => {
            memberReferenceNumberNewMember.addEventListener('blur', ({ target: blurEventTarget } = {}) => {
                let memberNumberValue = blurEventTarget.value
                if (Number(memberNumberValue) > 2) { kindergartenStartDate(memberArray, memberNumberValue) }
                else { fiftyPercentFinancialSupport() }; // shouldn't be set for PRIs //
            });
        }).catch(err => { console.trace(err) });
    }();
}(); // SECTION_END Case_School;
!function CaseSpecialNeeds() {
    if (!["CaseSpecialNeeds.htm"].includes(thisPageNameHtm) || !caseIdVal) { return }
    document.getElementById('reasonText')?.setAttribute('type', 'text')
}(); // SECTION_END Case_Special_Needs;
!function CaseTransfer() {
    if (!("CaseTransfer.htm").includes(thisPageNameHtm)) { return };
    if (iFramed && !editMode) {
        window.onmessage = (messageEvent) => {
            if (messageEvent.origin !== "https://mec2.childcare.dhs.state.mn.us") return false;
            if (messageEvent.data[0] === "newTransfer") { startWorkerTransfer(messageEvent.data[1]) }
        }
    }
    let ssTransferCase = 'MECH2.caseTransfer.' + caseIdVal
    let ssError = "MECH2.transferError"
    let transferWorkerId = countyInfo.info?.closedCaseBank ?? ''
    transferWorkerId = validateTransferWorkerId(transferWorkerId)
    let transferSS = sessionStorage.getItem(ssTransferCase) ?? ''
    if (!editMode && !iFramed) { // TODO: convert to tert buttons and buttonContClick //
        let caseTransferButtons = ''
        // + '<button type="button" class="cButton" tabindex="-1" style="margin-right: 10px; padding: 3px 6px;" id="sendMemo">Memo</button>'
        // + '<button type="button" class="cButton" tabindex="-1" style="margin-right: 30px; padding: 3px 6px;" id="sendMemo">Reset</button>'
        + '<button type="button" class="cButton" tabindex="-1" id="closedTransfer">Transfer to:</button>'
        + '<input type="text" class="form-control" style="width: var(--8numbers);" id="transferWorker" placeholder="Worker #" value=' + transferWorkerId + '></input>'
        gbl.eles.tertiaryActionArea?.insertAdjacentHTML('afterbegin', caseTransferButtons)
        document.getElementById('transferWorker')?.addEventListener( 'blur', blurEvent => { transferWorkerId = validateTransferWorkerId(blurEvent.target.value) })
        document.getElementById('closedTransfer')?.addEventListener('click', () => {
            if (!transferWorkerId) { return };
            sessionStorage.setItem('MECH2.caseTransfer.' + caseIdVal, 'transferActive')
            document.getElementById('new').click()
        })
        // document.getElementById('sendMemo')?.addEventListener('click', () => {
        //     // todo: make into its own function so it can work on CaseList pages
        //     // on active case list page: make a button to "activate transfer mode" which then shows buttons by every case (akin to inactive). Clicking buttons transfers the case and sends a memo. Also shows the xfer worker and memo reset button.
        //     if (localStorage.getItem('transferMemo') === "") { return }
        // })
    }
    if (!iFramed) {
        document.getElementById('caseTransferFromType').addEventListener('blur', () => {
            eleFocus( firstEmptyElement() )
            setTimeout(() => {
                tabIndxNegOne('#workerSearch')
                Array.from(document.querySelectorAll('form :is(input, select).form-control[readonly]'), e => { e.tabIndex = "-1" });
            }, 300);
        });
        addToFooter("https://www.dhs.state.mn.us/main/idcplg?IdcService=GET_DYNAMIC_CONVERSION&RevisionSelectionMethod=LatestReleased&dDocName=mecc-000620020202", "Moving to New County", "_blank", "", "page-specific")
    }
    const redTextMap = new Map([
        ["Transfer To Worker ID is not valid for Servicing Agency.", "Invalid Agency"],
        ["Transfer To Worker ID is invalid.", "Invalid Worker"],
        ["Transfer To Worker ID is missing.", "ID is blank"],
        ["Transfer From Worker ID cannot be the same as Transfer To Worker ID.", "Same Worker ID"],
        ["Case Number is missing.", "No case #"],
        ["Case Number does not exist for this period.", "Check individually"],
    ])
    if (rederrortextContent.length) { queueMicrotask(() => checkRedErrorText()) }

    if (transferSS) {
        if (!editMode) {
            switch (transferSS) {
                case "transferStart":
                    sessionStorage.setItem(ssTransferCase, 'transferActive')
                    document.getElementById('new').click()
                    break
                case "transferError":
                    document.querySelector('form#caseTransferDetail').insertAdjacentHTML('afterbegin', '<div class="error_alertbox_new"><img src="images/error_alert_small.png"><strong class="rederrortext">' + sessionStorage.getItem(ssError) + '</strong></div>')
                    sessionStorage.removeItem(ssError)
                case "transferDone": // eslint-disable-line no-fallthrough
                    sessionStorage.removeItem(ssTransferCase)
                    parent.postMessage(['transferStatus', 'Success'], "https://mec2.childcare.dhs.state.mn.us")
                    break
            }
        }
        if (editMode && transferWorkerId && transferSS === "transferActive") { doCaseTransfer() }
    };
    if (iFramed && !editMode) {
        queueMicrotask(() => {
            if (!caseIdVal) { parent.postMessage(['transferStatus', 'pageLoaded'], "https://mec2.childcare.dhs.state.mn.us") }
        })
    }

    function checkRedErrorText() {
        let firstErrorMessage = rederrortextContent?.length ? rederrortextContent[0] : 0
        if (!firstErrorMessage) { return };
        if (editMode) {
            switch (firstErrorMessage) {
                case "Transfer To Worker ID is not valid for Servicing Agency.":
                case "Transfer To Worker ID is invalid.":
                    countyInfo.updateInfo('closedCaseBank', "delete")
                case "Transfer To Worker ID is missing.": // eslint-disable-line no-fallthrough
                case "Transfer From Worker ID cannot be the same as Transfer To Worker ID.":
                    sessionStorage.setItem(ssTransferCase, 'transferError')
                    sessionStorage.setItem(ssError, firstErrorMessage)
                    gbl.eles.cancel?.click()
                    break
            }
        } else if (!editMode) {
            if (firstErrorMessage === "Case Number is missing.") { return }
            else if (firstErrorMessage.includes("CASE LOCKED")) {
                iFramed && parent.postMessage(['transferError', 'Locked Case'], "https://mec2.childcare.dhs.state.mn.us")
            } else {
                let errorMessage = redTextMap.get(firstErrorMessage)
                sessionStorage.removeItem(ssTransferCase)
                sessionStorage.removeItem(ssError)
                iFramed && parent.postMessage(['transferError', errorMessage], "https://mec2.childcare.dhs.state.mn.us")
            }
        }
    }
    function startWorkerTransfer(transferCase) {
        if (!transferCase) { return };
        sessionStorage.setItem('MECH2.caseTransfer.' + transferCase, 'transferStart')
        window.open("/ChildCare/CaseTransfer.htm?parm2=" + transferCase, '_self')
    }
    function doCaseTransfer() {
        let caseTransferFromType = document.getElementById('caseTransferFromType')
        if (!caseTransferFromType.querySelector('option[value="Worker To Worker"]')) { return }
        sessionStorage.setItem(ssTransferCase, 'transferDone')
        caseTransferFromType.value = "Worker To Worker"
        doChange('#caseTransferFromType')
        document.getElementById('caseTransferToWorkerId').value = transferWorkerId
        doChange('#caseTransferToWorkerId')
        gbl.eles.save.click() // disable for testing
    };
    function validateTransferWorkerId(testedWorkerId) {
        if ((/[a-z0-9]{7}/i).test(testedWorkerId)) {
            if (transferWorkerId !== testedWorkerId) {
                countyInfo.updateInfo('closedCaseBank', testedWorkerId)
            }
        } else {
            testedWorkerId = ''
            countyInfo.updateInfo('closedCaseBank', "delete")
            document.getElementById('transferWorker').placeholder = 'Invalid #'
            flashRedOutline(document.getElementById('transferWorker'))
            eleFocus('#transferWorker')
        }
        return testedWorkerId
    }
}(); // SECTION_END Case_Transfer;
!function CaseWrapUp() {
    if (!("CaseWrapUp.htm").includes(thisPageNameHtm) || !caseIdVal) { return };
    const done = document.getElementById('done')
    if (iFramed) { // iFramed
        let suspendPlus45 = sessionStorage.getItem('MECH2.suspendPlus45')
        switch (suspendPlus45) {
            case "needsWrapUp":
                sessionStorage.setItem('MECH2.suspendPlus45', "wrapUpDone")
                doClick(done)
                break
            case "wrapUpDone":
                sessionStorage.setItem('MECH2.suspendPlus45', "finished")
                break
        }
        return;
    };
    done?.addEventListener( 'click', () => clearStorageItems() )
    if (done.disabled === false) {
        !function checkIfInLastEditPeriod() {
            const earliestEditPeriod = sessionStorage.getItem('MECH2.earliestEditPeriod.' + caseIdVal)
            if (!earliestEditPeriod) { return }
            if ( Date.parse(earliestEditPeriod.slice(0, 10)) < Date.parse(selectPeriodDates.start) ) {
                yellowTextBox({ innerHTML: 'Unwrapped edits were made in the <a href="/ChildCare/CaseWrapUp.htm?parm2=' + caseIdVal + '&parm3=' + dateFuncs.parm3(earliestEditPeriod) + '" target="_self" style="color: #CC0000 !important; text-decoration: underline;">' + earliestEditPeriod + '</a> period.', classList: "blackText" })
            };
        }();
        sessionStorage.setItem('MECH2.previousPage', document.referrer)
    } else {
        const postWrap = new Map([
            [ "goEligibility", { page: "CaseEligibilityResultSelection", name: "Eligibility"}],
            [ "goSAOverview", { page: "CaseServiceAuthorizationOverview", name: "SA Overview" }],
            [ "goSAApproval", { page: "CaseServiceAuthorizationApproval", name: "SA Approval" }],
            [ "goEditSummary", { page: "CaseEditSummary", name: "Edit Summary" }],
            [ "goSpecialLetter", { page: "CaseSpecialLetter", name: "Special Letter" }],
            [ "goCaseTransfer", { page: "CaseTransfer", name: "Case Transfer" }],
        ]);
        gbl.eles.tertiaryActionArea?.append(...Array.from(postWrap, ([key, item] = []) => createNewEle( 'button', { classList: 'form-button', type: 'button', id: key, textContent: item.name }) ))
        gbl.eles.tertiaryActionArea?.addEventListener('click', clickEvent => {
            if (clickEvent.target.nodeName !== "BUTTON") { return }
            window.open('/ChildCare/' + postWrap.get(clickEvent.target.id).page + '.htm?parm2=' + caseIdVal + '&parm3=' + selectPeriodDates.parm3, '_self')
        });
    };
}(); // SECTION_END Case_Wrap_Up;
!function ClientSearch() {
    if (!("ClientSearch.htm").includes(thisPageNameHtm)) { return };
    let searchTableTbody = document.querySelector('#clientSearchTable > tbody')
    let selectBtn = document.getElementById('selectBtn'), programBtn = document.getElementById('programBtn'), h5 = document.querySelector('h5'), returnBtn = document.getElementById('returnBtn')
    !function hideSelectAndCreatePMI() {
        let calledFrom = document.getElementById('calledFrom'), calledFromPage = calledFrom?.value
        if (calledFromPage !== "CaseMember.htm") { return };
        if (rederrortextContent.find(arrItem => arrItem.indexOf("Warning: SSN is missing") > -1)) { [ selectBtn, document.getElementById('createPMIBtn') ].forEach(ele => { ele.style.display = "inline-block" }) };
        returnBtn.style.display = "inline-block"
        returnBtn.removeAttribute('disabled')
    }();
    if (selectBtn) {
        let focusBtn = selectBtn.style.display !== "none" ? selectBtn : programBtn;
        tbodiesFocus(focusBtn)
    };
    !function personResultsTable() {
        if (!document.getElementById('resetbtn')) { return };
        Array.from(document.querySelectorAll('input.form-control, select.form-control'), ele => { ele.removeAttribute('disabled') });
        const clientSearchMapMerged = new Map([ [0, "ssnReq"], [2, "lastNameReq"], [3, "firstNameReq"], [5, "genderReq"], [6, "birthdateReq"], [8, "pmiReq"] ].map( ([tableChild, eleId] = []) => [ tableChild, document.getElementById(eleId).value ]) )
        const ignore = [1,4,7], segmentedValues = [0, 2, 3, 6]; // SSN, First, Last, DoB //
        const searchTableTbodyRows = Array.from(searchTableTbody.children, trow => {
            Array.from(trow.children, (td, i) => {
                if (ignore.includes(i)) { return };
                let searchedValue = clientSearchMapMerged.get(i)
                if (!searchedValue) { return };
                if (searchedValue === td.textContent) { td.classList.add('match') }
                else if (segmentedValues.includes(i)) { findStrChunkDifferences(searchedValue, td) };
            });
        });
        function findStrChunkDifferences(searchStr, tdEle) {
            let tdEleTextContent = tdEle.textContent
            if (!tdEleTextContent) { return };
            let delineatingChar = searchStr.match(/[-/ ]/)?.[0]
            if (!delineatingChar) { return };
            let tdEleSplit = tdEleTextContent.split(delineatingChar)
            let joiningChar = tdEleTextContent.includes(delineatingChar) ? delineatingChar : ''
            let tdEleInnerHTML = searchStr.split(delineatingChar)?.map((strSection, i) => {
                let tdEleSplitComparer = tdEleSplit.length > 1 ? tdEleSplit[i] : tdEleSplit[0]
                let tdEleSplitReturner = tdEleSplit.length > 1 ? tdEleSplit[i] : ''
                return strSection === tdEleSplitComparer ? '<span class="match">' + tdEleSplitComparer + '</span>' : tdEleSplitReturner
            })?.filter(e=>e).join(joiningChar)
            if (searchStr === tdEleInnerHTML || tdEleInnerHTML?.length < 3) { return false };
            tdEle.innerHTML = tdEleInnerHTML
        };
    }();
    !function caseResultsTable() {
        const resultTable = document.querySelector('#clientSearchProgramResults tbody')?.children
        if (!resultTable) { return };
        evalData().then( ({ 0: results } = {}) => {
            if (!results) { return };
            const testPendCurrent = text => { return (["PEND", "Current"].includes(text.split(" ")[1]) ) ? "match" : "disabledText" }
            results.forEach( ({ participationPeriod, affiliatedPeriod }, i) => {
                participationPeriod !== " " && resultTable[i].children[2].classList.add( testPendCurrent(participationPeriod) )
                affiliatedPeriod !== " " && resultTable[i].children[3].classList.add( testPendCurrent(affiliatedPeriod) )
            })
        });
    }();
    if ( programBtn ) {
        tableRowSelection.select()
        programBtn.addEventListener('click', tableRowSelection.store)
    }
}(); // SECTION_END Client_Search;
!function ContactInformation() {
    if (!"ContactInformation.htm".includes(thisPageNameHtm)) { return };
    Array.from(document.querySelector('.content_40pad').querySelectorAll('br'), ele => { let textNode = ele.previousSibling; if (textNode?.nodeName === "#text" && textNode?.length > 5) { doWrap({ target: textNode }) } })
}(); // SECTION_END Contact Information;
!function _Financial_Billing_Pages() {
!function __BillsList() {
    if (!"BillsList.htm".includes(thisPageNameHtm)) { return };
    renameTheaders(document.querySelector('.dataTables_scrollHeadInner thead tr'), new Map([ ["Provider ID", "PID"], ["Electronic Bill", "eBill"], ["Manual Pmt", "Manual"], ]))
    listPageLinksAndList([ { listPageParm2Col: 0, listPageParm3Col: 4, listPageLinkTo: "FinancialBilling", listPageReplace: ["\\D", "g", ""] }, { listPageParm2Col: 2, listPageLinkTo: "ProviderInformation"} ])
    addDateIncrementalControls("day", document.getElementById('searchStartDate'))
}(); // SECTION_END Bills_List;
!function __ElectronicBills() {
    if (!"ElectronicBills.htm".includes(thisPageNameHtm)) { return };
    doNotDupe.buttons.push('#reset, #search')
    renameTheaders(document.querySelector('.dataTables_scrollHeadInner thead tr'), new Map([ ["Provider ID", "PID"], ["Period", "Billing Period"], ["Comments", "Comm."], ]))
    listPageLinksAndList([ { listPageParm2Col: 2, listPageParm3Col: 4, listPageLinkTo: "FinancialBilling", listPageReplace: ["\\D", "g", ""] } ])
    gbl.eles.selectPeriod.insertAdjacentElement('afterbegin', gbl.eles.selectPeriod.querySelector('option[value=""]'))
}(); // SECTION_END Electronic_Bills;
if (thisPageNameHtm.indexOf("Financial") !== 0) { return };
    function fourWeekStart(date) {
        let baseDate = 1702274400000, days28 = 2419200000, bwpToAdd = Math.round((new Date(date).setHours(0, 0, 0, 0) - baseDate) / days28, 0), fourWeekBillingDay1 = dateFuncs.addDays(baseDate, (bwpToAdd*28))
        return { start: dateFuncs.formatDate(fourWeekBillingDay1), end: dateFuncs.formatDate(dateFuncs.addDays(fourWeekBillingDay1, +27), 'mdyy') }
    };
!function __FinancialAbsentDayHolidayTracking() {
    if (!("FinancialAbsentDayHolidayTracking.htm").includes(thisPageNameHtm)) { return };
    let allDays = Array.from(document.querySelectorAll('.fc-daygrid-day-bg'))
    if (!allDays) { return };
    let start = allDays.findIndex(ele => ele === document.querySelector('div.fc-daygrid-day-bg:has(.fc-bg-event.fc-event.fc-event-start')), end = allDays.findIndex(ele => ele === document.querySelector('div.fc-daygrid-day-bg:has(.fc-bg-event.fc-event.fc-event-end'))
    allDays.slice(start, end+1).forEach(ele => { ele.closest('.fc-daygrid-day:not(.fc-day-disabled)')?.classList.add('currentPeriod') })
}(); // SECTION_END Financial_Absent_Day_Holiday_Tracking;
!function __FinancialBillingRegistrationFeeTracking() {
    if (!"FinancialBillingRegistrationFeeTracking.htm".includes(thisPageNameHtm) || !editMode) { return };
    selectPeriodReversal(document.getElementById('providerBillingPeriod'))
}(); // SECTION_END Financial_Billing_Registration_Fee_Tracking;
!function __FinancialBilling() {
    if (!("FinancialBilling.htm").includes(thisPageNameHtm) || !caseIdVal) { return };
    if (!document.querySelector('table#billingProviderTable > tbody')?.firstElementChild?.children[1]) { return };
    listPageLinksAndList([ { listPageParm2Col: 4, listPageLinkTo: "ProviderInformation" } ]);
    !function shrinkBillingPage() {
        if (countyInfo.info?.baseCssOnlyList?.includes(thisPageNameHtm)) { return };
        const regFeeAddDeleteDiv = document.querySelector('div:has(> #addRegistrationFee)'), regFeeAddDeleteDivParent = regFeeAddDeleteDiv.parentElement, regFeeTableParent = document.getElementById('billingRegistrationFeesTable_wrapper').parentElement
        regFeeAddDeleteDiv.removeAttribute('class'); regFeeAddDeleteDiv.setAttribute('style', "width: fit-content; display: inline-block; vertical-align: top; margin: 10px 0 0 4%;"); regFeeTableParent.insertAdjacentElement('afterend', regFeeAddDeleteDiv)
        const addBilledTimeDiv = document.querySelector('div:has(> #addBilledTime)'), addBilledTimeDivInsert = document.querySelector('label[for=totalAmountBilled]').parentElement
        addBilledTimeDivInsert.appendChild(addBilledTimeDiv)
        const calculateDiv = document.querySelector('div:has(> #calculate)'), calculateDivInsert = document.getElementById('carryBilledAmountsForward').parentElement
        calculateDiv.style.margin = "5px 0 0 15%"; calculateDivInsert.appendChild(calculateDiv)
        const cappingInfoDiv = document.getElementById('cappingInfo').parentElement
        cappingInfoDiv.style.verticalAlign = "text-bottom"
        const allowedRegistrationFeeTable = document.getElementById('allowedRegistrationFeeTable_wrapper'); allowedRegistrationFeeTable.style.margin = "0"; allowedRegistrationFeeTable.closest('.form-group').style.lineHeight = "unset";
    }();
    let billingProviderTableTbody = document.querySelector('table#billingProviderTable > tbody')
    let totalHoursBilledWeekOne = document.getElementById('totalHoursBilledWeekOne'), totalHoursBilledWeekTwo = document.getElementById('totalHoursBilledWeekTwo'), totalHoursOfCareAuthorized = document.getElementById('totalHoursOfCareAuthorized'), totalHours = [ totalHoursBilledWeekOne, totalHoursBilledWeekTwo, totalHoursOfCareAuthorized ]
    let daysArray = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], weekOneDays = weekHtmlCollection('weekOne'), weekTwoDays = weekHtmlCollection('weekTwo'), weekOneMonday = weekOneDays[0]
    function weekHtmlCollection(weekOneOrTwo) { return daysArray.map( ele => document.getElementById(weekOneOrTwo + ele) ) }
    let providerName = billingProviderTableTbody.querySelector('tr.selected > td:nth-child(1)').textContent
    let billedHoursTbody = weekOneMonday.closest('tbody'), billedHoursPanel = h4objects.billedhours.h4.parentElement
    if (editMode) {
        document.getElementById('billedTimeType').addEventListener('keydown', keydownEvent => {
            if (keydownEvent.key !== 'Tab' || keydownEvent.target.value !== '') { return };
            keydownEvent.preventDefault()
            keydownEvent.shiftKey ? eleFocus('#registrationFee') : eleFocus(weekOneMonday); weekOneMonday.select()
        });
        setTimeout(() => {
            let childFirstName = nameFuncs.commaNameObject(document.querySelector('#billingChildTable > tbody > tr.selected > td:nth-child(2)').textContent).first, childAndProviderNames = "<span>" + [" for ", childFirstName, " at ", providerName].join('</span><span style="margin-left: 5px;">') + "</span>"
            for (let h4name in h4objects) {
                if (h4objects[h4name].text !== "versioninformation") { h4objects[h4name].h4.innerHTML = h4objects[h4name].h4.textContent + childAndProviderNames }
            };
        }, 100);
        function addBillingRows(changedId) {
            let whichBilledWeek = changedId.indexOf("weekOne") > -1 ? totalHoursBilledWeekOne : totalHoursBilledWeekTwo, weekDaysChanged = changedId.indexOf("weekOne") > -1 ? weekOneDays : weekTwoDays
            whichBilledWeek.value = weekDaysChanged.reduce((partialSum, e) => partialSum + parseInt(e.value, 10), 0 )
            Number(totalHoursBilledWeekOne.value) + Number(totalHoursBilledWeekTwo.value) > Number(totalHoursOfCareAuthorized.value) ? totalHours.forEach( eleAdd => eleAdd.classList.add('red-outline') ) : totalHours.forEach( eleRemove => eleRemove.classList.remove('red-outline') )
        };
        billedHoursTbody.addEventListener('click', clickEvent => { if (clickEvent.target.nodeName === "INPUT") { clickEvent.target.select() } })
        billedHoursTbody.addEventListener('input', inputEvent => {
            if (inputEvent.target.id.indexOf('week') !== 0) { return };
            if (inputEvent.target.value !== '') { addBillingRows(inputEvent.target.id) }
            else if (inputEvent.target.value === '') { inputEvent.target.value = 0; inputEvent.target.select() }
        })
        !function checkForUpdatedSa() {
            if (document.getElementById('status').textContent === "") { return };
            evalData({caseProviderNumber: caseIdVal, pageName: 'CaseServiceAuthorizationApproval.htm', dateRange: selectPeriodDates.parm3, caseOrProvider: 'case'}).then(({0: versionApprovals, 1: providerInfo, 2: childInfo} = {}) => {
                let approvedVersions = {}
                versionApprovals.forEach(thisVersion => {
                    if (thisVersion.approvalStatus === "Approved" && thisVersion.selectedFra === "69") {
                        let noSpaceVersion = thisVersion.version.replace(/\s/g, '')
                        approvedVersions[noSpaceVersion] = {} // "05 of 05"
                    };
                });
                providerInfo.forEach(thisVersion => {
                    let noSpaceVersion = thisVersion.version.replace(/\s/g, '')
                    if (noSpaceVersion in approvedVersions) {
                        approvedVersions[noSpaceVersion][thisVersion.providerId] = {}
                        approvedVersions[noSpaceVersion][thisVersion.saRowIndex] = thisVersion.providerId
                    };
                });
                childInfo.forEach(thisVersion => {
                    let noSpaceVersion = thisVersion.version.replace(/\s/g, '')
                    let providerId = approvedVersions[noSpaceVersion][thisVersion.saRowIndex]
                    if (noSpaceVersion in approvedVersions) {
                        approvedVersions[noSpaceVersion][providerId][thisVersion.childRefNumber] = thisVersion.childAuthorizedHours
                    };

                });
                let selectedProviderId = document.querySelector('table#billingProviderTable .selected td:last-child').textContent, selectedChildId = document.querySelector('table#billingChildTable .selected td:first-child').textContent
                let lastApprovedVersion = Object.entries(approvedVersions)?.at(-1)[1]
                let authorizedHours = lastApprovedVersion?.[selectedProviderId]?.[selectedChildId];
                let totalHoursOfCareAuthorized = document.getElementById('totalHoursOfCareAuthorized')
                totalHoursOfCareAuthorized.closest('.col-lg-12').appendChild( createNewEle('div', { id: "lastApprovedHoursDiv", classList: "col-lg-5" }) ).appendChild( createNewEle('label', { classList: "textR control-label", style: "width: fit-content;", textContent: "Current Authorized Hours:" }) ).insertAdjacentElement( 'afterend', createNewEle('output', { id: "lastApprovedHours", textContent: authorizedHours }) )
                if (Number(authorizedHours) !== Number(totalHoursOfCareAuthorized.value)) { document.getElementById('lastApprovedHoursDiv').classList.add('redcolortext') };
            });
        }();
    };
    !function billingInfoForEmails() {
        if (editMode) { return };
        let twoOrFourWeeks = createSlider({ textContent: "", title: "", id: "twoOrFourWeeks", classes: "slider-always-color" })
        let is2WkBilling = createNewEle('span', { id: 'is2WkBilling', textContent: '2-Week' }), billingEmailTemplate = createNewEle('button', { classList: 'form-button', id: 'billingEmailTemplate', textContent: 'Template', title: "Left click: Generate email using template. Right click: Copy email subject line." }), is4WkBilling = createNewEle('span', { id: 'is4WkBilling', style: 'opacity: .6;', textContent: '4-Week', })
        let weekBillingToggle = addTertEle('div', { id: 'weekBillingToggle', classList: 'db-container', })
        weekBillingToggle.append(is2WkBilling, twoOrFourWeeks.container, is4WkBilling)
        let copyButtons = addTertEle('div', { id: 'copyButtons', classList: 'db-container', })
        copyButtons.append(billingEmailTemplate)
        let fourWeeksRange = fourWeekStart(selectPeriodDates.start)
        twoOrFourWeeks.checkbox.addEventListener('click', clickEvent => {
            switch(twoOrFourWeeks.checkbox.checked) {
                case true: is2WkBilling.style.opacity = ".6"; is4WkBilling.style.opacity = "1"; break;
                case false: is4WkBilling.style.opacity = ".6"; is2WkBilling.style.opacity = "1"; break;
            };
        });
        const billings = { providers: {}, children: {}, issues: {} }
        let workerInfo, absentDays = {}
        evalData().then(({ 0: providersData, 1: billedData } = {}) => {
            if (!providersData[0].providerId) { return };
            const periodStart = Date.parse(selectPeriodDates.start), periodEnd = Date.parse(selectPeriodDates.end)
            providersData.forEach(providerData => {
                billings.providers[providerData.rowIndex] = {
                    providerName: providerData.providerName.replace(/\\/g, ''),
                    providerRow: providerData.rowIndex,
                    providerId: providerData.providerId,
                    providerType: providerData.providerType,
                    childrenInCare: [],
                    buttonTitle: [],
                };
            });
            billedData.forEach(child => {
                billings.children[child.referenceNumber] = { childName: child.childName }
                !billings.providers[child.rowIndex2].childrenInCare.includes(child.referenceNumber) && billings.providers[child.rowIndex2].childrenInCare.push(child.referenceNumber)
            });
            !async function findBillingIssues() {
                for await (let child of billedData) {
                    billings.children[child.referenceNumber][child.rowIndex2] = {
                        providerName: billings.providers[child.rowIndex2].providerName,
                        providerRow: billings.providers[child.rowIndex2].providerRow,
                        childName: nameFuncs.commaNameObject(child.childName).full,
                        totalHoursOfCareAuthorized: Number(child.totalHoursOfCareAuthorized),
                        totalHoursAllowed: (Number(child.totalHoursAllowedWeekOne) + Number(child.totalHoursAllowedWeekTwo)),
                        totalHoursBilled: (Number(child.totalHoursBilledWeekOne) + Number(child.totalHoursBilledWeekTwo)),
                        dailyHours: [
                            [ child.weekOneMonday, child.weekOneTuesday, child.weekOneWednesday, child.weekOneThursday, child.weekOneFriday, child.weekOneSaturday, child.weekOneSunday, child.providerDesignationWeekOne, child.totalHoursBilledWeekOne, child.totalHoursAllowedWeekOne ],
                            [ child.weekTwoMonday, child.weekTwoTuesday, child.weekTwoWednesday, child.weekTwoThursday, child.weekTwoFriday, child.weekTwoSaturday, child.weekTwoSunday, child.providerDesignationWeekTwo, child.totalHoursBilledWeekTwo, child.totalHoursAllowedWeekTwo ],
                        ],
                        startDate: Date.parse(child.effectiveStartDate),
                        endDate: Date.parse(child.effectiveEndDate),
                        childDetailIndex: child.childDetailIndex,
                        childTableDataCommon: [child.childAgeCategory, child.effectiveDateRange, child.amountAllowed ],
                        childTableData: [ child.referenceNumber, child.childName, child.childAgeCategory, child.effectiveDateRange, child.amountAllowed ],
                        childTableDataUnique: [ child.referenceNumber, child.childName ],
                        // billedTableData: (function() { return child.billedTimeList.map(item => { if (item.grandChildIndex == child.childDetailIndex2) { return [ item.billedTimeType, item.billedTimeNumber, item.billedTimeRate, item.billedTimeTotal, ] } }).filter(e => e) }()), // not used?
                    };
                    let childAtProvider = billings.children[child.referenceNumber][child.rowIndex2]
                    let cappingInfo = child.cappingInfoText ? child.cappingInfoText.replace(/<.+?>Week.+?<LI>|<\/.+>|Amount allowed.+?\.00\./g, '') : ''
                    // function createOrAdd(childArray, issueText, startEnd) {
                    function createOrAdd(childArray, issueText, startEnd, firstOrLast) {
                        let existingIssue = billings.issues[childAtProvider.providerRow]?.findIndex(i => i.indexOf(issueText) > -1)
                        if (existingIssue > -1) {
                            billings.issues[childAtProvider.providerRow][existingIssue] = childAtProvider.childName + ", " + billings.issues[childAtProvider.providerRow][existingIssue]
                            let existingButtonTitle = billings.providers[childAtProvider.providerRow].buttonTitle.findIndex(i => i.indexOf(issueText) > -1)
                            billings.providers[childAtProvider.providerRow].buttonTitle[existingButtonTitle] = billings.providers[childAtProvider.providerRow].buttonTitle[existingButtonTitle].slice(0, -1) + ", " + childAtProvider.childName + ")"
                        } else {
                            // addToNewArrInObj(billings.issues, childAtProvider.providerRow, childAtProvider.childName + " - " + startEndData[startEnd].issueText + " (" + dateFuncs.formatDate(childAtProvider[startEnd], "mdyy") + ") is " + startEndData[startEnd].firstOrLast + " date of the period.");
                            addToNewArrInObj(billings.issues, childAtProvider.providerRow, childAtProvider.childName + " - " + issueText + " (" + dateFuncs.formatDate(childAtProvider[startEnd], "mdyy") + ") is " + firstOrLast + " date of the period.");
                            // addToNewArrInObj(billings.providers[childAtProvider.providerRow], "buttonTitle", startEndData[startEnd].issueText + " (" + childAtProvider.childName + ")")
                            addToNewArrInObj(billings.providers[childAtProvider.providerRow], "buttonTitle", issueText + " (" + childAtProvider.childName + ")")
                        };
                    };
                    // if (childAtProvider.startDate > periodStart) { createOrAdd(childAtProvider, "startDate") }
                    if (childAtProvider.startDate > periodStart) { createOrAdd(childAtProvider, "SA start date", "startDate", "after the first") }
                    // if (childAtProvider.endDate < periodEnd) { createOrAdd(childAtProvider, "endDate") }
                    if (childAtProvider.endDate < periodEnd) { createOrAdd(childAtProvider, "SA end date", "endDate", "before the last") }
                    if (childAtProvider.totalHoursBilled > childAtProvider.totalHoursOfCareAuthorized) { addToNewArrInObj(billings.issues, childAtProvider.providerRow, childAtProvider.childName + " - More hours billed than authorized: " + childAtProvider.totalHoursBilled + " billed vs " + childAtProvider.totalHoursOfCareAuthorized + " authorized."); addToNewArrInObj(billings.providers[childAtProvider.providerRow], "buttonTitle", "Exceeds authorized hours (" + childAtProvider.childName + ")") }
                    if (childAtProvider.totalHoursBilled > childAtProvider.totalHoursAllowed && cappingInfo && (/secondary/i).test(cappingInfo)) {
                        addToNewArrInObj(billings.issues, childAtProvider.providerRow, childAtProvider.childName + " - Unpayable hours: " + childAtProvider.totalHoursBilled + " billed vs " + childAtProvider.totalHoursAllowed + " allowed. " + cappingInfo)
                        addToNewArrInObj(billings.providers[childAtProvider.providerRow], "buttonTitle", "Unpayable Hours - Secondary Provider (" + childAtProvider.childName + ")")
                    };
                };
                if (!billings.issues) { return };
                !function makeBillingButtons() {
                    for (let providerObj of Object.entries(billings.providers)) {
                        if (providerObj[0] in billings.issues) {
                            billingEmailTemplate.insertAdjacentHTML('afterend', '<button class="form-button" id="' + providerObj[0] + '" title="' + providerObj[1].buttonTitle.join(", ") + '">' + providerObj[1].providerName.slice(0, 29) + '</button>')
                        };
                    };
                }();
            }();
        });
        let billingTextIterator = 0;
        function billingTextCounter() { return billingTextIterator++ }
        document.getElementById('copyButtons')?.addEventListener( 'click', clickEvent => copyBillingInfoForEmails(clickEvent.target.id, clickEvent.target.textContent, twoOrFourWeeks.checkbox.checked ? 4 : 2, "email" ) )
        document.getElementById('copyButtons')?.addEventListener( 'contextmenu', clickEvent => { clickEvent.preventDefault(); copyBillingInfoForEmails(clickEvent.target.id, clickEvent.target.textContent, twoOrFourWeeks.checkbox.checked ? 4 : 2, "clipboard" ) })
        async function copyBillingInfoForEmails(buttonPID, clickedButtonName, billingWeeks, emailOrClipboard) {
            workerInfo ??= await getWorkerName()
            let typeAndNameColumns = { FinancialBilling: { type: 1, name: 0, id: 4 }, FinancialBillingApproval: { type: 2, name: 1, id: 0 }, }
            let billingFormDates = !twoOrFourWeeks.checkbox.checked ? { start: dateFuncs.formatDate(selectPeriodDates.start, "mdyy"), end: dateFuncs.formatDate(selectPeriodDates.end, "mdyy"), } : fourWeeksRange
            let selectedTRow = billingProviderTableTbody.querySelector('tr.selected')
            let selectedTRowChildren = selectedTRow.children
            let selectedProviderName = clickedButtonName !== "Template" ? clickedButtonName : selectedTRowChildren[typeAndNameColumns[thisPageName].name].textContent
            let emailSubject = selectedProviderName + '  Case: ' + caseIdVal + ', ' + caseName + '  ' + billingFormDates.start + '-' + billingFormDates.end
            let emailBody = clickedButtonName === "Template" ? "" : billings.issues[buttonPID].join("%0A")
            // if (buttonPID !== "billingEmailTemplate") { createCopy(buttonPID) }
            if (emailOrClipboard === "email") {
                copyTableData(createCopy( (buttonPID === "billingEmailTemplate" ? getChildNum( document.querySelector('#billingProviderTable .selected') ) : buttonPID) ));
                if (clickedButtonName === "Template") {
                    window.open('mailto:' + workerInfo + '?subject=' + emailSubject, "_self")
                } else {
                    window.open('mailto:' + workerInfo + '?subject=' + emailSubject + '&body=' + emailBody + "%0A%0A%0A", "_self")
                };
            } else if (emailOrClipboard === "clipboard") {
                let isTemplate = clickedButtonName === "Template", subjectOrBody = isTemplate ? true : billingTextCounter() % 2 === 0
                let billingTextToCopy = isTemplate ? emailSubject : subjectOrBody ? emailSubject : emailBody
                copy(billingTextToCopy, billingTextToCopy, subjectOrBody ? "Copied email subject!" : "Copied email body!", "center")
            };
        };
        function copyTableData(copiedData) {
            Array.from( copiedData.querySelectorAll('.dataTables_sizing'), ele => { ele.removeAttribute('class') })
            copyFormattedHTML( formatHTMLtoCopy({ htmlCode: copiedData, extraStyle: 'table.display, table.table { width: 60em; }' }) )
        };
        function createCopy(buttonPID) {
            let cloneHouse = document.querySelector('form').appendChild(document.createElement('div')), lineBreak = () => document.createElement('p') //'<p></p>'
            cloneHouse.style.display = "none"
            let billingProviderTableClone = document.getElementById('billingProviderTable').cloneNode(true),
                billingProviderTableCloneChildren = billingProviderTableClone.querySelector('tbody').children,
                billingProviderTableCloneProvider = Array.from(billingProviderTableCloneChildren[buttonPID])
            Array.from(billingProviderTableCloneChildren, providers => { if (providers !== billingProviderTableCloneProvider) { providers.remove() } })
            cloneHouse.appendChild(billingProviderTableClone)
            cloneHouse.appendChild(lineBreak())

            // !function testing() {
            //     return;
            //     const childBillingDataUnique = { children: [], dataArrays: [] };
            //     const childBillingData = billings.providers[buttonPID].childrenInCare.forEach(childId => {
            //         if (billings.children[childId][buttonPID].totalHoursBilled === 0) { return };
            //         let childBillingData = [ billings.children[childId][buttonPID].totalHoursOfCareAuthorized, billings.children[childId][buttonPID].childTableData, billings.children[childId][buttonPID].dailyHours ];
            //         let childBillingIndex = findIndexOfArrs( childBillingData, childBillingDataUnique.dataArrays )
            //         if (childBillingIndex < 0) {
            //             childBillingDataUnique.children.push(childId)
            //         }
            //     });
            // }();

            // let testObj = { membs: [["01", "02"], ["03"]], stringified: ['["a", "b", ["c", "d"]]', '["a", "b", ["c", "e"]]'], nonStringified: [["a", "b", ["c", "d"]], ["a", "b", ["c", "e"]]] }
            // or could nonStringified.map(arr => JSON.stringify(arr)) each time;
            // let dupeIndex = findIndexOfArrays()
            // if (dupeIndex > -1) { testObj.membs[dupeIndex].push(childId); }
            // else { testObj.membs.push(childId); testObj.stringified.push(JSON.stringify(newArray)); testObj.nonStringified.push(newArray); }
            // testObj.membs.forEach(groupOfMembs => mimic the below)

            billings.providers[buttonPID].childrenInCare.forEach(childId => {
                let childAtProviderData = billings.children[childId][buttonPID]
                if (billings.children[childId][buttonPID].totalHoursBilled === 0) { return };
                cloneHouse.append(createNewEle('p'), createNewEle('label', { textContent: "Total Hours of Care Authorized:" }), createNewEle('div', { textContent: billings.children[childId][buttonPID].totalHoursOfCareAuthorized }))
                // cloneHouse.insertAdjacentHTML('beforeend', '<p></p><label>Total Hours of Care Authorized:</label><div>' + billings.children[childId][buttonPID].totalHoursOfCareAuthorized + '</div>')
                // let billingChildTableClone = document.getElementById('billingChildTable').cloneNode(true), billingChildTableCloneChildren = billingChildTableClone.querySelector('tbody').children
                // let billingChildTableCloneSolo = [...billingChildTableCloneChildren].forEach(row => { if (row !== billingChildTableCloneChildren[0]) { row.remove() } })
                // let rewriteDataChildren = [...billingChildTableCloneChildren[0].children].forEach((cell, i) => { cell.textContent = billings.children[childId][buttonPID].childTableData[i] })
                // cloneHouse.appendChild(billingChildTableClone)
                // let billedTimeTableClone = document.getElementById('billedTimeTable').cloneNode(true)
                // cloneHouse.appendChild(billedTimeTableClone)
                let tableTableClone = (function() {
                    let tableTable = document.querySelector('table.table').cloneNode(true)
                    let dailyHoursData = billings.children[childId][buttonPID].dailyHours
                    Array.from( tableTable.querySelectorAll('tbody tr'), (tRow, tRowEnum) => { Array.from(tRow.querySelectorAll('input'), (input, inputEnum) => { input.parentElement.outerHTML = '<td class="col-lg-1">' + (dailyHoursData[tRowEnum][inputEnum] ?? "") + '</td>' }) });
                    return tableTable
                })();
                cloneHouse.append(tableTableClone, lineBreak())
            });
            Array.from( cloneHouse.querySelectorAll('.dataTables_paginate, .paging_simple_numbers, .dataTables_scrollHead'), ele => { ele.remove() })
            let cloneToReturn = cloneHouse.cloneNode(true)
            cloneHouse.remove()
            return cloneToReturn
        };
        // gbl.eles.tertiaryActionArea?.insertAdjacentHTML('beforeend', '<button id="copyBillingForEmailForTesting" class="form-button">Copy</button>')
        function findIndexOfArrs(needleArray, haystackArray) {
            if (!haystackArray.length) { return }
            haystackArray = haystackArray.map(arr => JSON.stringify(arr))
            needleArray = JSON.stringify(needleArray)
            return haystackArray.findIndex(arr => arr === needleArray)
        };
    }(); // END financial_info_for_emails
}(); // SECTION_END Financial_Billing;
!function __FinancialBillingApproval() {
    if (!("FinancialBillingApproval.htm").includes(thisPageNameHtm) || !caseIdVal) { return };
    doNotDupe.doNotUnderline.push('fundingSourceDetails')
    listPageLinksAndList([ { listPageParm2Col: 0, listPageLinkTo: "ProviderInformation" } ])
    const caseNotesData = {}
    const periodShortDates = dateFuncs.formatDate(selectPeriodDates.start, 'mdyy') + ' - ' + dateFuncs.formatDate(selectPeriodDates.end, 'mdyy')
    function checkReasons(reprocessData) {
        const userCommentArr = (reprocessData.remittanceComments + ' ' + reprocessData.userComments).toLowerCase().replace(/ +/g, " ").replace(/[^a-z0-9 ]/g, '').split(' ')
        const reasonsArr = [
            [ "correction", "Provider submitted a correction on " + reprocessData.receivedDate + ". SA reopened, and the billing correction includes hours on the days that were previously grayed out." ],
            [ "exemption", "Medical Exemption - Absent Days form received." ],
        ];
        return reasonsArr.find( entry => userCommentArr.includes(entry[0]) )
    };

    evalData({evalString: '0'}).then(billingApproval => {
        !function autoCaseNoteButtons() {
            return; // FUNCTION NOT YET READY //
            // if (editMode) { return };
            // Object.entries(billingApproval).forEach( ([, reprocess] = []) => {
            //     if (reprocess.underpaymentAmount === "$0.00") { return };
            //     reprocess.userComments = reprocess.userComments.replace(/\\n/g, ' ').replace(/\\\//g, '/')
            //     let matchedReason = checkReasons(reprocess)
            //     if (!matchedReason) { return };
            //     caseNotesData[reprocess.memberProviderId] = Object.assign( reprocess, { matchReason: matchedReason[1] } )
            // });
            // Object.entries(caseNotesData).forEach( ([, paymentData] = []) => {
            //     addTertEle('button', { id: paymentData.memberProviderId, classList: "form-button", textContent: paymentData.memberProviderName })
            // });
            // gbl.eles.tertiaryActionArea.addEventListener('click', ({ target: clickEventTarget } = {}) => {
            //     if (clickEventTarget.nodeName !== "BUTTON") { return };
            //     const caseNoteData = caseNotesData[clickEventTarget.id]
            //     caseNoteData.paymentReason = prompt("Enter reason for supplement", caseNoteData.userComments ?? caseNoteData.remittanceComments) ?? caseNoteData.matchReason
            // });
            // function createCaseNote(caseNoteData) {
            //     let billingCaseNote = {
            //         noteSummary: 'Supplemental Payment: ' + periodShortDates + ' period',
            //         noteMessage: 'Billing form correction received for supplemental payment.'
            //         + '\n\nBilling Period: ' + periodShortDates
            //         + '\nProvider: ' + [ caseNoteData.memberProviderName, caseNoteData.memberProviderId ].join(' ')
            //         + '\nReason for payment: ' + caseNoteData.paymentReason
            //         + '\nPayment Amount: ' + caseNoteData.underpaymentAmount + ' (supplement) + ' + caseNoteData.amountAlreadyIssued + ' (previous payment) = ' + caseNoteData.amountToBeIssued
            //         + '\nAction Taken: Bill reprocessed for supplemental issuance.'
            //         + '\nWorker Name: ',
            //         noteCategory: 'Billing/Payment'
            //     };
            //     localStorage.setItem("MECH2.copiedNote", JSON.stringify(billingCaseNote))
            //     snackBar('Create new case note then click Autofill button.', 'Stored case note', "center")
            // };
        }();
        !function autoCommentButtons() {
            if (!editMode) { return };
            let commentsButtonsDiv = createNewEle('div', { id: "commentsButtons", classList: "absPos", style: "right: 2em; top: 1em;" })
            h4objects.comments.h4.insertAdjacentElement('afterend', commentsButtonsDiv)
            const commentButtons = [
                { id: "unpaidCopayNote", textContent: "Unpaid Copay", },
                { id: "paymentPlanNote", textContent: "Payment Plan", },
                { id: "absentDayExemptionNote", textContent: "Absent Day Exemption", },
                { id: "absentDayLimitNote", textContent: "Absent Day Limit", },
                { id: "saReopenedNote", textContent: "SA Reopened", },
                { id: "providerCorrectionNote", textContent: "Provider Correction", },
                { id: "workerCorrectionNote", textContent: "Worker Correction", },
            ].forEach(buttonObj => commentsButtonsDiv.appendChild( createNewEle('button', Object.assign(buttonObj, { classList: "cButton inColumn", tabindex: "-1", type: "button"}) )));

            commentsButtonsDiv.addEventListener('click', async ({ target: clickEventTarget} = {}) => {
                if (clickEventTarget.nodeName !== "BUTTON") { return };
                insertTextAndMoveCursor(await getUserCommentsText(), document.getElementById('userComments'))
                // document.getElementById('userComments').value = await getUserCommentsText()
                function getUserCommentsText() {
                    const selectedProviderRow = getChildNum(document.querySelector('.selected')), selectedProviderData = billingApproval[Number(selectedProviderRow)]
                    switch (clickEventTarget.id) {
                        case "unpaidCopayNote": return 'Copay is unpaid, provider did not indicate if there is a payment plan. '
                        case "paymentPlanNote": return 'Provider indicated there is a payment plan for the unpaid copay. '
                        case "absentDayExemptionNote": return '"Medical Condition - Absent Days" documentation received that exempts absent days during this period. '
                        case "absentDayLimitNote": return 'Absent days expended. '
                        case "saReopenedNote": return 'SA reopened. Provider submitted a correction on ' + selectedProviderData.receivedDate + ' and the billing correction includes days that were previously not authorized. '
                        case "providerCorrectionNote": return 'Provider submitted a correction on ' + selectedProviderData.receivedDate + '.  '
                        case "workerCorrectionNote": return 'Case Worker updated SA. New billing version generated and approved. '
                        default: return ''
                    };
                };
            });
        }();
    });
}(); // SECTION_END Financial_Billing_Approval;
!function __FinancialBilling_FinancialBillingApproval() {
    if (!["FinancialBillingApproval.htm", "FinancialBilling.htm"].includes(thisPageNameHtm)) { return };
    // let screenshotButton = addTertEle('button', { type: 'button', id: 'screenshotButton', classList: 'form-button', textContent: 'Screenshot' })
    // screenshotButton.addEventListener('click', () => {})
    let billingProviderTableTbody = document.querySelector('table#billingProviderTable > tbody, table#financialBillingApprovalTable > tbody'), billingChildTable = document.getElementById('billingChildTable')
    if (!billingProviderTableTbody?.firstElementChild?.children[1]) { return };
    !function reselectSelectedProviderAndChild() { // when switching between these pages or editing Billing, remembers selected provider and child, and reselects on page load //financialBillingApprovalTable
        if (editMode) { return };
        let billingLookupMap = new Map([ ["FinancialBilling.htm", { providerTd: 4, providerIdInArr: "providerId" }], ["FinancialBillingApproval.htm", { providerTd: 0, providerIdInArr: "memberProviderId" }] ]).get(thisPageNameHtm);
        let billingProviderTableChildren = billingProviderTableTbody?.children
        gbl.eles.buttonPanelThree?.addEventListener('click', storeSelectedProviderAndChild)
        gbl.eles.edit?.addEventListener('click', storeSelectedProviderAndChild)
        function storeSelectedProviderAndChild() {
            let selectedProviderTRow = billingProviderTableTbody.querySelector('tr.selected')
            let selectedChildTRow = billingChildTable?.querySelector('tr.selected')?.rowIndex ?? ''
            let providerChildObj = { provider: selectedProviderTRow.children[billingLookupMap.providerTd]?.textContent, child: selectedChildTRow }
            if (selectedProviderTRow) { sessionStorage.setItem('MECH2.billingApproval.' + caseIdVal, JSON.stringify(providerChildObj) ) }
        };
        evalData().then(({ 0: billingProviderListDataArr } = {}) => {
            if (!billingProviderListDataArr) { return };
            let lastSelected = sanitize.json( sessionStorage.getItem('MECH2.billingApproval.' + caseIdVal) ),
                billingReferAndSelectedProvider = ( document.referrer.indexOf("FinancialBilling") > -1 && lastSelected?.provider )
            if (!billingReferAndSelectedProvider) { return };
            let match = billingProviderListDataArr.find( (item, i) => { if (item[billingLookupMap.providerIdInArr] === lastSelected?.provider) { billingProviderTableChildren[i].click() } });
            lastSelected?.child && billingChildTable?.rows[lastSelected?.child]?.click()
            }).catch(err => { console.trace(err) });
    }();
}(); // SECTION_END Financial_Billing_Financial_Billing_Approval_page_switch;
!function __FinancialManualPayment() {
    if (!("FinancialManualPayment.htm").includes(thisPageNameHtm)) { return };
    selectPeriodReversal( document.getElementById('mpSelectBillingPeriod') )
}(); // SECTION_END Financial_Manual_Payment;
!function __FinancialPaymentDetail() {
    if (!"FinancialPaymentDetail.htm".includes(thisPageNameHtm)) { return };
    listPageLinksAndList([ { listPageParm2Col: 2, listPageLinkTo: "CasePaymentHistory"} ])
}(); // SECTION_END Financial_Payment_Detail;
}(); // SECTION_END _Financial_Pages;
!function FundingAvailability() {
    if (!("FundingAvailability.htm").includes(thisPageNameHtm) || !caseIdVal) { return };
    if (!editMode) {
        focusEle = document.getElementById('new').disabled ? '#wrapUpDB' : '#newDB'
    } else if (editMode) {
        let basicSlidingFeeFundsAvailableCode = document.getElementById('basicSlidingFeeFundsAvailableCode'), bSfEffectiveDate = document.getElementById('bSfEffectiveDate')
        if (countyInfo.userSettings?.fundsAvailable) { basicSlidingFeeFundsAvailableCode.value = 'Y' }
        focusEle = basicSlidingFeeFundsAvailableCode.value && bSfEffectiveDate.value ? '#saveDB' : bSfEffectiveDate
    }
}(); // SECTION_END Funding_Availability;
!function MaximumRates() {
    if (!("MaximumRates.htm").includes(thisPageNameHtm)) { return };
    addToFooter("https://www.dhs.state.mn.us/main/idcplg?IdcService=GET_DYNAMIC_CONVERSION&RevisionSelectionMethod=LatestReleased&dDocName=CCAP_0927", "Accreditations", "_blank", "", "page-specific")
    addToFooter("https://www.dhs.state.mn.us/main/idcplg?IdcService=GET_DYNAMIC_CONVERSION&RevisionSelectionMethod=LatestReleased&dDocName=CCAP_092406", "Age Provisions", "_blank", "", "page-specific")
    let ratesProviderType = document.getElementById('ratesProviderType'), providerType = ratesProviderType.value, maxRatesTable = document.querySelector('table')
    let maximumRatesCounty = document.getElementById('maximumRatesCounty'), maximumRatesPeriod = document.getElementById('maximumRatesPeriod'), firstNonBlankPeriod = maximumRatesPeriod.children[1]
    !function fixLayout() {
        let wrongSettingsDiv = document.querySelector('.col-lg-16')
        wrongSettingsDiv.setAttribute("class", "col-lg-6 col-md-6 col-sm-6 col-xs-6 textInherit")
        wrongSettingsDiv.style.textAlign = "right"
        maxRatesTable.insertAdjacentElement('afterbegin', document.createElement('thead'))
        maxRatesTable.querySelector('thead').insertAdjacentElement('afterbegin', maxRatesTable.querySelector('tr'))
    }();
    ratesProviderType.addEventListener('change', () => { maximumRatesPeriod.value = firstNonBlankPeriod.value; doChange(maximumRatesPeriod) })
    maximumRatesCounty.addEventListener('change', () => { maximumRatesPeriod.value = firstNonBlankPeriod.value; doChange(maximumRatesPeriod) })
    if (maximumRatesCounty.value === "" && typeof userCountyObj !== undefined) { maximumRatesCounty.value = userCountyObj.county; doChange('#maximumRatesCounty') }
    if (providerType === '') { ratesProviderType.value = "Child Care Center"; doChange(ratesProviderType) }
    if (maximumRatesPeriod.value === '') { maximumRatesPeriod.value = firstNonBlankPeriod.value; doChange(maximumRatesPeriod) }
    if (!maxRatesTable.querySelector('tbody > tr > td:nth-child(2)').textContent) { return };
    !function fixRegFeeAgesHTML() {
        let regFeeLabel = document.querySelector('label[for=registrationFee]'), regFeeFormGroup = createNewEle('div', { classList: "form-group" })
        regFeeLabel.closest('.form-group').replaceWith(regFeeFormGroup)
        regFeeFormGroup.append( createNewEle( 'label', { for: 'registrationFee', classList: "control-label textR textInherit", textContent: 'Registration Fee: ', }), createNewEle('span', { textContent: regFeeLabel.parentElement.nextElementSibling.innerText }) )
        let ageDefCenter = [ [ 'Infant:', 'Birth until 16 months.'], [ 'Toddler:', '16 months until 33 months.' ], [ 'Preschooler:', '33 months until the August prior to the Kindergarten date.' ] ]
        let ageDefFamLnl = [ [ 'Infant:', 'Birth until 12 months.'], [ 'Toddler:', '12 months until 24 months.' ], [ 'Preschooler:', '24 months until the August prior to the Kindergarten date.' ] ]
        let ageDefinitionEles = providerType === "Child Care Center" ? ageDefCenter : ageDefFamLnl
        let ageDefinitionElesMap = ageDefinitionEles.map( ([ label, span ] = []) => {
            let formGroupDiv = createNewEle('div', { classList: "form-group" })
            formGroupDiv.append( createNewEle('label', { textContent: label + " " }), createNewEle('span', { textContent: span }) )
            return formGroupDiv
        })
        document.querySelector('div.panel-box-format > div.form-group').insertAdjacentElement('afterend', createNewEle('div', { id: "ageCategories" })).append( ...ageDefinitionElesMap )
    }();
    !function addTextToTable() {
        if (providerType === '') { return };
        if (providerType !== "Legal Non-licensed") {
            Array.from(document.querySelectorAll('thead > tr > th:nth-child(n+2):nth-child(-n+4)'), ele => ele.appendChild( createNewEle('span', { classList: 'maxRates', textContent: ' (+15%, +20%)', }) ) )
            Array.from( document.querySelectorAll('tbody > tr > td'), ele2 => {
                if (!ele2.textContent || ele2.textContent === "0.00" || isNaN(Number(ele2.textContent))) { return }
                ele2.insertAdjacentHTML('beforeend', '<span class="maxRates"> (' + (ele2.textContent * 1.15).toFixed(2) + ", " + (ele2.textContent * 1.2).toFixed(2) + ')</span>')
            })
            maxRatesTable.insertAdjacentElement( 'afterend', createNewEle('span', { id: 'diffDisclaimer', classList: 'maxRates', style: 'display: block; width: 100%; font-style: italic; text-align: center;', textContent: 'Note: Table includes max rates for providers with approved accreditations (+15%) and Parent Aware 3★ (+15%) and 4★ (+20%) ratings.', }) )
        } else if (providerType === "Legal Non-licensed") {
            document.querySelector('thead > tr > th:nth-child(2)').appendChild( createNewEle('span', { classList: "maxRates", textContent: " (+15%)" }) )
            Array.from( document.querySelectorAll('tbody > tr > td'), ele3 => {
                if ( !ele3.textContent || ele3.textContent === "0.00" || isNaN(Number(ele3.textContent)) ) { return }
                ele3.appendChild( createNewEle('span', { classList: "maxRates", textContent: ' (' + (ele3.textContent * 1.15).toFixed(2) + ')' }) )
            });
            maxRatesTable.insertAdjacentElement( 'afterend', createNewEle('span', { id: 'diffDisclaimer', classList: 'maxRates', style: "display: block; width: 100%; font-style: italic; text-align: center;", textContent: 'Note: Table includes max rates for providers with approved accreditations (+15%).' }))
        }
        document.querySelector('h4').innerText = "Maximum Rates for " + providerType + " effective " + maximumRatesPeriod.value
    }();
    !function copyRatesData() {
        let toggleDifferentialRatesSlider = createSlider({ textContent: "Show Differential Rates", title: "Toggle differential rates being added to the provider payment rate table", id: "toggleDifferentialRatesSlider", checked: "checked" })
        addTertMulti( toggleDifferentialRatesSlider.container )
        let copyRates = addTertEle( 'button', { type: 'button', classList: 'form-button', id: 'copyRates', textContent: 'Copy Rates', } )
        copyRates.addEventListener('click', copyRatesTable)
        let maxRatesSpans = Array.from(document.querySelectorAll('.maxRates'))
        toggleDifferentialRatesSlider.checkbox.addEventListener( 'click', () => unhideElement(maxRatesSpans, toggleDifferentialRatesSlider.checkbox.checked) );
    }();
    function copyRatesTable() {
        let maxRatesClone = maxRatesTable.parentElement.cloneNode(true)
        Array.from(maxRatesClone.querySelectorAll('.hidden'), ele => { ele.remove() })
        copyFormattedHTML(formatHTMLtoCopy({ htmlCode: maxRatesClone.innerHTML, addTableStyle: true, removeStyles: true, extraStyle: 'table.display { width: 50em; }' }))
        maxRatesClone.remove()
    }
}(); // SECTION_END Maximum_Rates;
!function _CaseNotices_CaseSpecialLetter_CaseMemo() {
    if (!["CaseSpecialLetter.htm", "CaseMemo.htm", "CaseNotices.htm", "ProviderNotices.htm"].includes(thisPageNameHtm)) { return };
    let editableTextbox = document.querySelector('textarea:not([disabled])')
    if (thisPageNameHtm === "CaseSpecialLetter.htm" && !editMode) { document.getElementById('changeAgency').style.display = "none"; };
    !function _caseNotices() {
        if (!["CaseNotices.htm", "ProviderNotices.htm"].includes(thisPageNameHtm)) { return };
        if (!editMode) { addDateIncrementalControls("month", '#selectionBeginDate', '#selectionEndDate') };
        !function Notices_PdfExport() {
            let textbox1 = document.getElementById('textbox1'), textbox2 = document.getElementById('textbox2')
            if ( textbox2?.disabled ) {
                textbox2.style.fieldSizing = "content"
                function mergeTextboxesText() {
                    let letterTextboxText = textbox2.value ? textbox1.value + '\nPAGEBREAK\n\n                      WORKER COMMENTS\n============================================================\n\n' + textbox2.value + '\n\n============================================================' : textbox1.value
                    return letterTextboxText
                };
                /* globals download, PDFLib */
                function createPdfThenDownload(pdfText, pdfName) {
                    pleaseWait()
                    let dynamicScript = createNewEle('script', { src: "https://unpkg.com/downloadjs@1.4.7" })
                    document.head.append( dynamicScript )
                    dynamicScript.addEventListener('load', () => { createPdf(pdfText, pdfName).then( thankYouForWaiting() )} )
                };
                async function createPdf(text, fileName) {
                    import("https://unpkg.com/pdf-lib").then(async ({ PDFDocument, StandardFonts, rgb, PageSizes } = {}) => {
                        text = text.replaceAll(/(\n)(?=.+Page \d)/g, '\nPAGEBREAK\n')
                        text = text.replaceAll(/(?: {74}\n){2,}(?![\s\w])/g, '') // removes the last set of repeated spaces/returns
                        text = text.replaceAll(/(?: {74}\n){1,}(?=PAGEBREAK)/g, '') //removes the others
                        let textArray = text.split("PAGEBREAK")
                        const pdfDoc = await PDFLib.PDFDocument.create()
                        const courierFont = await pdfDoc.embedFont(PDFLib.StandardFonts.Courier)
                        for await (let pagesText of textArray) {
                            const page = pdfDoc.addPage(), { width, height } = page.getSize(), fontSize = 12
                            page.drawText(pagesText, { lineHeight: 12, x: 35, y: height - 55, size: 12, font: courierFont, })
                        }
                        const pdfBytes = await pdfDoc.save()
                        download(pdfBytes, fileName + ".pdf", "application/pdf")
                    })
                }
                textbox2.insertAdjacentHTML('afterend', '<button type="button" class="form-button" style="vertical-align: top;" id="downloadAsPdf">Download as PDF</button>')
                document.getElementById('downloadAsPdf').addEventListener( 'click', () => createPdfThenDownload(mergeTextboxesText(), pageTitle + " " + caseOrproviderIdVal) )
            } else if ( textbox2?.disabled === false ) { focusEle = textbox2 }
        }(); // SECTION_END Notices__Export_to_PDF;
        !function emailButton() {
            if ("CaseNotices.htm" !== thisPageNameHtm || editMode) { return };
            evalData().then( ({ 0: noticesData } = []) => {
                let emailButton = addTertEle('button', { id: 'emailClient', type: 'button', classList: 'form-button', textContent: 'Email Client' })
                emailButton.addEventListener('click', () => {
                    evalData({caseProviderNumber: caseIdVal, pageName: 'CaseAddress.htm', evalString: '0.0.email', caseOrProvider: 'case'}).then(emailAddress => {
                        if ( !emailAddress || /[,? ]/.test(emailAddress) ) {
                            yellowTextBox({ textContent: "Failed to retrieve email address from Address page.", classList: "blackText" })
                            return
                        };
                        const emailSubject = encodeURIComponent( (nameFuncs.LastFirstToFirstL(pageTitle) + ' - CCAP case ' + caseIdVal).toWellFormed() )
                        window.open('mailto:' + emailAddress + '?subject=' + emailSubject, '_self')
                    })
                })
            })
        }(); // gbl.eles.tertiaryActionArea: Button with case email address, opens CaseAddress mailto.
        if (!editableTextbox) { return };
        !function removeBreakingEvents() { Array.from( ['onpaste', 'onkeydown'], event => editableTextbox.removeAttribute(event) ) }();
    }();
    !function providerNotices() {
        if ("ProviderNotices.htm" !== thisPageNameHtm) { return };
        listPageLinksAndList([{ listPageParm2Col: 4, listPageLinkTo: "CaseNotes" }])
    }();
    if (!editableTextbox) { return };
    let status = document.getElementById('status')
    if (status) {
        status.value = "Application"
        void doChange(status)
        status.value = ""
    };
    document.querySelector('.panel-default.panel-box-format')?.addEventListener('click', clickEvent => { //click checkbox if clicking label
        if (clickEvent.target.nodeName !== "STRONG") { return }
        let checkboxParent = clickEvent.target.closest('div.col-lg-4')
        checkboxParent?.querySelector('input[type="checkbox"]:not(:disabled)')?.click()
    });
    document.querySelector('#caseData input#other')?.addEventListener('click', clickEvent => { document.getElementById('otherTextbox').value = clickEvent.target.checked ? 'See Worker Comments below' : '' })
    Array.from(document.querySelectorAll('div.col-lg-offset-3'), ele => ele.firstElementChild?.setAttribute("for", ele.querySelector('input.checkbox').id) )
    function checkForSpecLetterText(pastedText) {
        if ( [ "CaseMemo.htm", "CaseNotices.htm" ].includes(thisPageNameHtm) && (/above the|to the above/).test(pastedText) ) {
            yellowTextBox({ textContent: "Warning: The added text includes references to checkbox text found on the Special Letter." }, { textContent: "Adding this text to this letter may omit requesting some required documents." })
        };
        document.querySelector('#caseTableAndPanelData, #memoPanelData')?.append(document.querySelector('.error_alertbox_new'))
    };
    function pasteEventAHK(pasteEvent) { //AHK code: "LetterTextFromAHKJSON{"IdList":"List, comma separated", "CaseStatus":"status", "LetterText":"letter text"}
        let pastedText = (event.clipboardData || window.clipboardData).getData("text")
        if (pastedText.indexOf("FromAHKJSON") < 0) { checkForSpecLetterText(pastedText); return }
        pasteEvent.preventDefault()
        pasteEvent.stopImmediatePropagation()
        let ahkObj = convertFromAHK(pastedText)
        if (!status) {
            let letterText = decodeURIComponent(ahkObj.LetterText)
            checkForSpecLetterText(letterText)
            editableTextbox.value = letterText
            eleFocus(gbl.eles.save)
        } else if (status) {
            let decodedCaseStatus = decodeURIComponent(ahkObj.CaseStatus)
            if (!decodedCaseStatus && !status.value) {
                alert('ERROR: You must first either select a "Case Status" on this page or select an Eligibility status in CaseNotes.')
            } else {
                status.value = decodedCaseStatus
                void doChange(status)
                queueMicrotask(() => { ahkObj.IdList.split(',').forEach( ele => document.getElementById(ele)?.click() ) }) /* [ "proofOfIdentity", "proofOfActivitySchedule", "proofOfBirth", "providerInformation", "proofOfRelation", "childSchoolSchedule", "citizenStatus", "proofOfDeductions", "proofOfResidence", "scheduleReporter", "proofOfAty", "twelveMonthReporter", "proofOfFInfo", "other" ] */
                editableTextbox.value = decodeURIComponent(ahkObj.LetterText)
                eleFocus(gbl.eles.save)
            }
        }
    };
    document.addEventListener('paste', pasteEventAHK )
    !function addTextareaButtons() {
        let editableTextboxParentDiv = function() { // can't do Map for this as it attempts to evaluate each value on creation //
            switch(thisPageNameHtm) {
                case "CaseMemo.htm": return editableTextbox.closest('.form-group');
                case "CaseNotices.htm": return editableTextbox.closest('.form-group')?.firstElementChild;
                case "CaseSpecialLetter.htm": return editableTextbox.closest('.col-lg-12');
            };
        }();
        if (!editableTextbox || !editableTextboxParentDiv) { return };
        if (editableTextboxParentDiv.className?.includes("col-lg-12")) { doWrap({ target: editableTextbox }); editableTextboxParentDiv.style.display = "flex" };
        let textareaButtonTextRightClick = {
            docSubmitInst() { docSubmitInstructions(true) },
            // otherButtonIds() {},
        };
        function docSubmitInstructions(docReset) {
            if (countyInfo.info?.docSubmitLocs && !docReset) { return countyInfo.info.docSubmitLocs };
            let docLocationQuestions = [ ["Email?", "docEmailAddress", "input", "width: 100%;"], ["Fax?", "docFaxNumber", "input", "width: 100%;"], ["Mailing?", "docMailingAddress", "textarea", "height: 4lh; width: 93%; resize: none;"] ];
            let docDialogBox = document.body.appendChild( createNewEle('dialog', { id: "docDialogBox", style: "margin: auto; padding: 5px; width: 25cqw; border: none !important; outline: 2px solid var(--borderColor3);" }) ),
                docForm = docDialogBox.appendChild( createNewEle('form', { method: "dialog", style: "display: flex; flex-direction: column; gap: 8px; margin: 0 auto !important; padding: 6px;" }) )
            docForm.append(...docLocationQuestions.map(([textContent, id, docNodeName, style] = []) => {
                let questionContainer = createNewEle('div');
                questionContainer.append( createNewEle('label', { textContent, style: "width: 100%;" }), createNewEle( docNodeName, { id, style, classList: "form-control", value: countyInfo.info?.docSubmitLocs?.[id] ?? "" }) );
                return questionContainer;
            }) );
            let docButtonContainer = docForm.appendChild( createNewEle('div', { id: "docButtonContainer", style: "display: flex; gap: 10px; justify-content: center;" }) )
            // createNewEle('textarea', { id: 'docMailingAddress', style: '', })
            // createNewEle('input', { id: 'docEmailAddress', style: '', })
            // createNewEle('input', { id: 'docFaxNumber', style: '', })
            docButtonContainer.append( createNewEle( 'button', { type: "button", classList: "cButton", id: "docCancel", textContent: "Cancel" }), createNewEle( 'button', { type: "button", classList: "cButton", id: "docSave", textContent: "Save" }) );
            docDialogBox.showModal()
            docButtonContainer.addEventListener('click', ({ target: clickEventTarget } = {}) => {
                if (clickEventTarget.nodeName !== "BUTTON") { return };
                switch(clickEventTarget.id) {
                    case "docCancel": docDialogBox.close(); break;
                    case "docSave": {
                        countyInfo.info.docSubmitLocs = { docEmailAddress: docForm.querySelector('#docEmailAddress').value, docFaxNumber: docForm.querySelector('#docFaxNumber').value, docMailingAddress: docForm.querySelector('#docMailingAddress').value }
                        countyInfo.updateInfo('docSubmitLocs', countyInfo.info.docSubmitLocs)
                        docDialogBox.close()
                        return countyInfo.info.docSubmitLocs;
                    }
                };
            });
            return "docSubmitInst"
        };
        let eligAct = {
            emp: "\n* Employment",
            plusAvg: " of an average of 20+ hours per week",
            eduEsPlan: "\n* Education with an approved education plan\n* Activities listed on a DWP/MFIP Employment Plan",
            mHealth: "\n* Mental Health (child-only MFIP + doctor recommendation)", // separated for future enhancement of checking CaseOverview for M01 being on MFIP, or the subprogram being Child-only MFIP //
            provideCare: "\n* Unable to provide care alone (requires form completion)", // two-parent HH only //
        };
        function textareaPrompt(promptText) {
            let planEndsName = prompt(promptText)
            if (planEndsName === null) { return };
            return planEndsName ? { name: planEndsName, possessive() { return this.name + "'s" }, have: " has " } : { name: "you", possessive() { return "your" }, have: " have " };
        };
        let textareaButtonText = {
            abpsInHh() {
                let priInputObj = textareaPrompt("What is the absent parent's name?")
                if (priInputObj === null || priInputObj.name === "You") { return };
                return "We have been notified by Child Support that " + priInputObj.possessive() + " address has been changed to match your address. If " + priInputObj.name + " is residing in your household, please submit the following verifications:"
                    + "\n1. " + priInputObj.possessive() + " participation in a CCAP eligible activity, such as employment or education;"
                    + "\n2. " + priInputObj.possessive() + " most recent 30 days income;"
                    + "\n3. ID for " + priInputObj.name + ";"
                    + "\n\nIf this household change is not accurate, please contact me for further instructions. Otherwise " + priInputObj.name + " will be added to your household in 15 days, which may impact your CCAP eligibility."
            },
            // Case Closing //
            jsHoursUsed() {
                let priInputObj = textareaPrompt("What is the name of the PRI with Job Search?\nLeave blank and click OK if there's only 1 PRI in the household.")
                if (priInputObj === null) { return };
                return "Your case is closing because " + priInputObj.possessive() + " 240 job search hours have been expended.\nTo continue to be eligible for Child Care Assistance, " + priInputObj.name + " must have an eligible activity from one of the following:"
                    + eligAct.emp + eligAct.plusAvg + eligAct.eduEsPlan + eligAct.mHealth
            },
            extEligEnds() {
                let priInputObj = textareaPrompt("What is the name of the PRI with Extended Eligibility?\nLeave blank and click OK if there's only 1 PRI in the household.")
                if (priInputObj === null) { return };
                return "Your case is closing because " + priInputObj.possessive() + " 3-month Extended Eligibility period is ending and participation in an eligible activity has not been reported.\nTo continue to be eligible for Child Care Assistance, " + priInputObj.name + " must have an eligible activity from one of the following:"
                    + eligAct.emp + eligAct.eduEsPlan + eligAct.mHealth
            },
            unpaidCopay() {
                return "Your case is closing because your provider indicated that you are not up-to-date paying your CCAP copayments.\nBefore your case closes, you must either submit a receipt confirming your copay has been paid, or your provider must contact us and confirm payment.\n"
                    + "If your case closes, you will need to reapply and your copays must be paid in full as a requirement of eligibility."
            },
            // Extended Elig //
            extEligPlanEnds() {
                let priInputObj = textareaPrompt("Whose plan ended?\nLeave blank and click OK if there's only 1 PRI in the household.")
                if (priInputObj === null) { return };
                return nameFuncs.toTitleCase( priInputObj.possessive() ) + " Cash Assistance Employment Plan is no longer an eligible activity for Child Care Assistance and no other eligible activity has been reported.\n"
                    + nameFuncs.toTitleCase(priInputObj.name) + priInputObj.have + "a 3-month grace period called 'Extended Eligibility' where your Child Care Assistance continues at the same hours as before."
                    + "\n\nTo continue to be eligible for Child Care Assistance, by the end of the Extended Eligibility period " + priInputObj.name + " must have an eligible activity from one of the following:"
                    + eligAct.emp + eligAct.eduEsPlan + eligAct.mHealth
            },
            extEligNewPRI() {
                let priInputObj = textareaPrompt("What is the new PRI's name?")
                if (priInputObj === null || priInputObj.name === "You") { return };
                return priInputObj.name + " has been added to your CCAP case. When a parent is added to the household and they do not have a reported eligible activity, they are given a 3-month grace period called 'Extended Eligibility' where your Child Care Assistance continues at the same hours as before."
                    + "\n\nTo continue to be eligible for Child Care Assistance, by the end of the Extended Eligibility period " + priInputObj.name + " must have an eligible activity from one of the following:"
                    + eligAct.emp + eligAct.eduEsPlan + eligAct.mHealth + eligAct.provideCare
            },
            // Application Denied //
            deniedOpen() {
                return "Recently you submitted an application for the Child Care Assistance Program (CCAP). Your request has been denied for the following reason:\nYour CCAP case is currently open."
                    + "\n\nYour CCAP case status has not changed and has been updated with the information reported on the application."
            },
            deniedTiOpen() {
                return "Recently you submitted an application for the Child Care Assistance Program (CCAP). Your request has been denied for the following reason:\nYour CCAP case is currently Temporarily Ineligible."
                    + "\n\nYour CCAP case has been updated with the information reported on this application.\n\nPlease contact me if you are unsure why your CCAP is temporarily ineligible."
            },
            deniedPregnant() {
                return "To be eligible for the Child Care Assistance Program, you must have an eligible child in the household. Your application was denied as you do not meet this requirement."
                    + "\n\nIf you reapply before your child is born, note that you must meet the eligibility requirements before the application's 30-day auto-deny date."
                    + "\n(Children must be 6 weeks (42 days) old before they can start attending a Child Care Center or Family Child Care.)\n\nIf you are looking for help finding a daycare, visit https://parentaware.org/search or call 888-291-9811."
                    + "\n\nChild Care Assistance cannot help pay a deposit fee to hold a position at a daycare; we are limited to registration fees and attendance fees."
            },
            // Informational //
            sharedCustodySa() {
                return "* IMPORTANT: Your Child Care Assistance case can only pay a daycare when you have custody. You may be financially responsible for the time that you do not have custody, based on your contract with your daycare provider."
            },
            noNoticeProviderSwitch() {
                return "CCAP is required to give your currently authorized daycare provider notice 15 days in advance of an adverse change."
                    + "\n\nYou reported a provider switch to CCAP that is sooner than the 15-day period, so we must confirm with your provider if they were given proper notice and won't be billing after the switch date."
                    + "\n\nOtherwise, the provider can bill absent days during those 15 days, and we may not be able to pay your new provider until after those 15 days."
            },
            fosterChildCcap() {
                return "You must report receiving Child Care Assistance for a foster child if you receive payments from:"
                    + "\n• Foster Care maintenance\n    (Report to: child's Tribal or county case manager.)"
                    + "\n• Northstar Kinship/Adoption Assistance\n    (Report to: adoption.assistance@state.mn.us.)"
            },
            lnlSfsTraining() {
                return "You must complete the free 'Supervising for Safety' training through DevelopMN to receive CCAP payments for care provided past 90 days for any unrelated children.\n"
                    + "Visit: https://app.developtoolmn.org/v7/trainings/search\nand search for Course Title:\n 'Supervising for Safety - Legal Nonlicensed'\nContact DCYF through the Provider Hub with questions about trainings or your registration."
            },
            // NOT YET IMPLEMENTED //
            docSubmitInst() { return docSubmitInstructions(false) },
        };
        const buttonSettings = [
            // { nodeName: 'div', textContent: "" },
            { nodeName: "button", title: "To client:\nABPS allegedly in the household.\nNeed client to confirm or deny.\n(Prompt will ask for ABPS name.)", id: "abpsInHh", textContent: "ABPS in HH", },
            { nodeName: "div", textContent: "Case Closing" },
            { nodeName: "button", title: "To client:\nJob Search hours are expended.\nDefines eligible activities.", id: "jsHoursUsed", textContent: "JS Hours Used", },
            { nodeName: "button", title: "To client:\nExtended Eligibility ending.\nDefines eligible activities.", id: "extEligEnds", textContent: "Ext Elig Ends", },
            { nodeName: "button", title: "To client:\nProvider reported copay as unpaid.\nRequesting verification of it being paid.", id: "unpaidCopay", textContent: "Unpaid Copay", },
            { nodeName: "div", textContent: "Extended Elig" },
            { nodeName: "button", title: "To client:\nActivity is Extended Eligibility\nbecause MFIP plan is no longer eligible\nand no plan activities are eligible.\nDefines eligible activities.", id: "extEligPlanEnds", textContent: "Ext Elig - Plan Ends", },
            { nodeName: "button", title: "To client:\nActivity is Extended Eligibility\nbecause of a new PRI.\nDefines eligible activities.", id: "extEligNewPRI", textContent: "Ext Elig - New PRI", },
            { nodeName: "div", textContent: "Application Denied" },
            { nodeName: "button", title: "To client:\nDenied: Applied for CCAP when CCAP already open.", id: "deniedOpen", textContent: "CCAP Case Open", },
            { nodeName: "button", title: "To client:\nDenied: Applied for CCAP when CCAP already open\nand case is Temporarily Ineligible.", id: "deniedTiOpen", textContent: "CCAP Case Open, TI", },
            { nodeName: "button", title: "To client:\nDenied: Applied for CCAP before their child was born.", id: "deniedPregnant", textContent: "Pregnant & No Children", },
            { nodeName: "div", textContent: "Informational" },
            { nodeName: "button", title: "To client:\nExplains CCAP hours when there is shared custody.", id: "sharedCustodySa", textContent: "Shared Custody SA", },
            { nodeName: "button", title: "To client:\nClient didn't give CCAP a 15-day notice\nof their provider switch, so confirmation\nof the last billing date is needed.", id: "noNoticeProviderSwitch", textContent: "Provider Switch: Notice", },
            { nodeName: "button", title: "To client:\nFoster child SA approved.\nClient must report receiving CCAP\nto their Foster Care case manager.\n(Tells client who to contact.)", id: "fosterChildCcap", textContent: "CCAP for Foster", },
            !"CaseSpecialLetter.htm".includes(thisPageNameHtm) ? { nodeName: "button", title: "To LNL provider:\nSupervising for Safety training info.", id: "lnlSfsTraining", textContent: "LNL SfS Training", } : {}, // can"t send letters to the provider on the Special Letter page //
            // { nodeName: 'button', title: 'Locations for submitting documents. Right click to update.', id: 'docSubmitInst', textContent: 'Document Submittal', },
        ];
        let textareaButtonsStyle = addCSSStyleSheet("@scope (#textareaButtonsDiv) { display: flex; flex-direction: column; gap: 8px; div { border-top: double; width: 100%; margin: 10px 0 -10px; text-align: center; } }")
        let textareaButtonsDiv = createNewEle('div', { classList: 'float-right-imp', id: 'textareaButtonsDiv', });
        editableTextboxParentDiv.appendChild(textareaButtonsDiv).append(...buttonSettings.map( buttonData => createTextareaButtonsDivEles(buttonData) ).filter(e => e));
        function createTextareaButtonsDivEles({ nodeName, title, id, textContent } = {}) {
            switch(nodeName) {
                case "button": return createNewEle( 'button', { type: "button", classList: "cButton", tabIndex: "-1", title, id, textContent });
                case "div": return createNewEle('div', { textContent });
            };
        };
        textareaButtonsDiv?.addEventListener('click', clickEvent => {
            if (clickEvent.target.nodeName !== "BUTTON") { return };
            // function getTextToInsert(targetId) { return textareaButtonText[targetId]() };
            // let textToInsert = getTextToInsert(clickEvent.target.id)
            let textToInsert = textareaButtonText[clickEvent.target.id]()
            if (!textToInsert) { return };
            insertTextAndMoveCursor( (editableTextbox.value ? '\n\n' : '') + textToInsert, editableTextbox )
            doKeyup(editableTextbox)
        });
        textareaButtonsDiv?.addEventListener('contextmenu', contextmenuEvent => {
            if (contextmenuEvent.target.nodeName !== "BUTTON") { return };
            contextmenuEvent.preventDefault();
            textareaButtonTextRightClick[contextmenuEvent.target.id]()
        });
    }();
}(); // SECTION_END _Notices_SpecialLetter_Memo__Case_Provider;
!function _Provider_Pages() {
    if ( ["0", "3"].includes(thisPageNameHtm.indexOf("Provider")) ) { return }; // Provider or getProvider //
    !function __ProviderAccreditation() {
        if (!"ProviderAccreditation.htm".includes(thisPageNameHtm)) { return };
        let relevantKey = "accreditationPeriodEnd"
        !function enhanceTable() {
            let tbodyChildren = Array.from(document.querySelector('table > tbody').children);
            evalData().then(({ 0: accredData} = {}) => {
                if (!accredData) { return };
                accredData.forEach((data, i) => {
                    if (Date.parse(data[relevantKey]) < dateFuncs.today) { tbodyChildren[i].classList.add('disabledRow') };
                });
            }).catch(err => { console.trace(err) });
        }();
    }(); // SECTION_END Provider_Accreditation;
    !function __ProviderAddress() {
        if (!("ProviderAddress.htm").includes(thisPageNameHtm) || editMode) { return };
        let mailingStreet1 = document.getElementById('mailingStreet1'), addrBillFormDisplay = document.getElementById('addrBillFormDisplay'), mailingCountry = document.getElementById('mailingCountry')
        let providerType = document.getElementById('providerData')?.children[3]?.firstElementChild?.childNodes[2]?.textContent?.trim()
        let providerName = ["Legal Non-licensed", "MN DHS Licensed Family"].includes(providerType) && pageTitle.indexOf(',') ? nameFuncs.commaNameObject(gbl.data.pageTitle).full : pageTitle
            addTertMulti(createNewEle("button", { type: "button", classList: "form-button", tabIndex: "-1", id: "copySiteHome", textContent: "Copy Site/Home Address" }),
            createNewEle("button", { type: "button", classList: "form-button", tabIndex: "-1", id: "copyMailing", textContent: "Copy Mailing Address" }) )
        evalData().then( ({ 0: addressData } = {}) => {
            let childNum = 0
            function copyAddress(addressType) {
                let addressDatum = addressData[ childNum ], addMid = addressType === "copySiteHome" ? "SiteHome" : ""
                if (addressType === "copyMailing" && !addressDatum.mailingStreet1) { snackBar('No mailing address.', 'notitle'); return };
                const mailingDataCheck = () => {
                    return {
                        streetData: [addressDatum["mailing" + addMid + "Street1"], addressDatum["mailing" + addMid + "Street2"]].join(' '),
                        cityData: addressDatum["mailing" + addMid + "City"],
                        stateData: stateDataSwap.swapStateNameAndAcronym(addressDatum["mailing" + addMid + "State"]),
                        zipData: [addressDatum["mailing" + addMid + "ZipCode"], addressDatum["mailing" + addMid + "ZipCodePlus4"]].join('-'),
                        zipData: addressDatum["mailing" + addMid + "ZipCodePlus4"] !== "" ? [ addressDatum.mailingZipCode, addressDatum["mailing" + addMid + "ZipCodePlus4"] ].join('-') : addressDatum["mailing" + addMid + "ZipCode"],
                    };
                };
                let mailingData = mailingDataCheck()
                let copyText = providerName + "\n" + mailingData.streetData + "\n" + mailingData.cityData + ", " + mailingData.stateData + " " + mailingData.zipData;
                copy(copyText, copyText)
            };
            gbl.eles.tertiaryActionArea?.addEventListener('click', clickEvent => {
                if (clickEvent.target.nodeName !== "BUTTON") { return };
                copyAddress(clickEvent.target.id)
            });
            !function makeSelectsDoAddressCopy() {
                let whereinfoissentParent = h4objects.whereinfoissent.h4.parentElement
                whereinfoissentParent.id = "whereinfoissentParent"
                whereinfoissentParent.append( createNewEle("style", { textContent: "#whereinfoissentParent select { cursor: pointer !important; }" }) )
                whereinfoissentParent.addEventListener('click', clickEvent => {
                    if (clickEvent.target.nodeName !== "SELECT") { return };
                    copyAddress(clickEvent.target.value === "Mailing" ? "copyMailing" : "copySiteHome")
                });
            }();
            !mailingStreet1?.value && !gbl.eles.edit?.disabled && (checkMailingAddress()) // Collapses mailing address fields if blank;
            checkMailingAddress()
            function checkMailingAddress() {
                mailingCountry.value ? h4objects.mailingaddress.siblings.forEach(ele => ele.classList.remove('hidden')) : h4objects.mailingaddress.siblings.forEach(ele => ele.classList.add('hidden'))
                childNum = getChildNum(document.querySelector('.selected'))
            };
            document.getElementById('providerAddressData').addEventListener('click', () => { checkMailingAddress() });
        }).catch(err => { console.trace(err) });
    }(); // SECTION_END Provider_Address;
    !function __ProviderInformation() {
        if (!("ProviderInformation.htm").includes(thisPageNameHtm)) { return };
        document.querySelector('label[for=contactEmail]').innerHTML = '<a href="mailto:' + document.getElementById('contactEmail').value + '?subject=CCAP">Email:</a>'
    }(); // SECTION_END Provider_Information;
    !function __ProviderLicense() {
        if (!("ProviderLicense.htm").includes(thisPageNameHtm)) { return };
        if (Array.from(document.querySelectorAll('.licenseInfoRow')).at(-1).innerText === "Out of State") { return };
        Array.from([ "licenseNumber", "certificateNumber" ], field => {
            let fieldEle = document.getElementById(field)
            if (fieldEle?.value) {
                let fieldLabel = document.querySelector('label[for=' + field + ']'), fieldLabelText = fieldLabel.innerText
                fieldLabel.textContent = ""
                fieldLabel.appendChild( createNewEle('a', { href: "https://licensinglookup.dhs.state.mn.us/Details.aspx?l=" + fieldEle.value, target: "_blank", textContent: fieldLabelText }) )
            };
        });
        let certificateNumber = document.getElementById('certificateNumber'), licenseNumber = document.getElementById('licenseNumber')
    }(); // SECTION_END Provider_Information;
    !function __ProviderNotices() {
        if (!("ProviderNotices.htm").includes(thisPageNameHtm)) { return };
        let resendButton = document.getElementById('resend')
        let providerNoticesTableTbody = document.querySelector('#providerNoticesSearchData > tbody')
        !function controlCancelResendButtons() {
            if ( !resendButton || !tableHasRecords(providerNoticesTableTbody) ) { return };
            function addRemDisabled(target) {
                if (!gbl.eles.cancel) { return };
                if (!gbl.eles.cancel?.disabled && target.nodeName === "TR" && target.children[5].innerText.indexOf("Waiting") > -1) { gbl.eles.cancel.disabled = false; resendButton.disabled = true }//says waiting, cancel is disabled: disable resend, remove disable cancel;
                else if (resendButton.disabled && target.nodeName === "TR" && target.children[5].innerText.indexOf("Waiting") < 0) { resendButton.disabled = false; gbl.eles.cancel.disabled = true }//doesn't say waiting, disable cancel, remove disable resend;
            };
            waitForTableCells('#providerNoticesSearchData').then( () => addRemDisabled( providerNoticesTableTbody.firstElementChild ) )
            providerNoticesTableTbody.addEventListener('click', clickEvent => { addRemDisabled( walkToTableRow(clickEvent.target) ) })
        }();
    }(); // SECTION_END Provider_Notices;
    !function __ProviderOverview() {
        if (!["ProviderOverview.htm", "getProviderOverview.htm"].includes(thisPageNameHtm)) { return }
        let licenseNumber = document.querySelector('label[for=providerLicenseNumber]').closest('.form-group').querySelector('div:not(.visible-lg, .visible-sm)')
        if (licenseNumber?.innerText) {
            licenseNumber.replaceChildren( createNewEle('a', { href: "https://licensinglookup.dhs.state.mn.us/Details.aspx?l=" + licenseNumber.innerText, target: "_blank", textContent: licenseNumber.innerText }) )
        };
        let contactEmailURL = document.getElementById('contactEmailURL'), contactEmailURLaddress = contactEmailURL?.querySelector('input')?.value
        if (!contactEmailURLaddress) { return };
        contactEmailURL.replaceWith( createNewEle("a", { id: "contactEmailURL", href: "mailto:" + contactEmailURLaddress + "?subject=CCAP", textContent: contactEmailURLaddress }) )
    }(); // SECTION_END Provider_Information;
    !function __ProviderPaymentHistory() {
        if (!("ProviderPaymentHistory.htm").includes(thisPageNameHtm)) { return };
        addDateIncrementalControls("month", "#paymentPeriodBegin", "#paymentPeriodEnd")
    }(); // SECTION_END Provider_Payment_History;
    !function __ProviderParentAware() {
        if (!"ProviderParentAware.htm".includes(thisPageNameHtm)) { return };
        let relevantKey = "parentAwarePeriodEnd"
        !function enhanceTable() {
            let tbodyChildren = Array.from(document.querySelector('table > tbody').children);
            evalData().then(({ 0: accredData} = {}) => {
                if (!accredData) { return };
                accredData.forEach((data, i) => {
                    if (Date.parse(data[relevantKey]) < dateFuncs.today) { tbodyChildren[i].classList.add('disabledRow') };
                });
            }).catch(err => { console.trace(err) });
        }();
    }(); // SECTION_END Provider_Parent_Aware;
    !function __ProviderRates() {
        if (!("ProviderRates.htm").includes(thisPageNameHtm)) { return }
        doNotDupe.buttons.push('#ratePeriodSelectButton')
    }(); // SECTION_END Provider_Rates;
    !function __ProviderRegistrationAndRenewal() {
        if (!("ProviderRegistrationAndRenewal.htm").includes(thisPageNameHtm)) { return };
        doNotDupe.buttons.push('#providerIdSubmit')
    }(); // SECTION_END Provider_Registration_and_Renewal;
    !function __ProviderTraining() {
        if (!("ProviderTraining.htm").includes(thisPageNameHtm)) { return };
        document.querySelector('div#providerTrainingData > div.form-group').insertAdjacentHTML('beforebegin', '<div style="text-align: right;"><a href="https://www.dhs.state.mn.us/main/idcplg?IdcService=GET_DYNAMIC_CONVERSION&RevisionSelectionMethod=LatestReleased&dDocName=CCAP_090118" target="_blank">CCAP Policy Manual - Legal Non-Licensed Provider Trainings</a></div>')
    }(); // SECTION_END Provider_Training;
}(); // SECTION_END _Provider_Pages;
!function ProviderSearch() {
    if (!("ProviderSearch.htm").includes(thisPageNameHtm)) { return };
    document.getElementById('providerSearchTable')?.classList.add('toggledTable')
    let providerSearchTableTbody = document.querySelector('#providerSearchTable > tbody'), providerSearchTableTbodyChildren = providerSearchTableTbody?.children, providerSearchResultsLength = providerSearchTableTbodyChildren?.length ?? 0
    tabIndxNegOne('#ssn, #itin, #fein, #licenseNumber, #middleInitName')
    if (providerSearchResultsLength > 1) {
        // providerSearchTableTbody?.addEventListener('contextmenu', contextmenuCopy)
        let localCounties = { neighborsAndSelf: [...userCountyObj?.neighbors, userCountyObj?.county], outOfState: userCountyObj?.outOfState };
        const invisEle = document.createElement('div')
        document.body.append(invisEle)
        invisEle.classList.add('inactiveToggle')
        const hiddenClassSet = new Set(['inactiveToggle', 'outOfAreaToggle'])
        let searchStyle = addCSSStyleSheet(), replaceStyle = doTableStyleToggle(invisEle, 'outOfAreaToggle')
        searchStyle.replaceSync( replaceStyle + " tbody .inactiveToggle { display: none !important; } tbody .outOfAreaToggle { display: none !important; }" );
        evalData().then(providerObj => {
            const { 0: providerArray } = providerObj
            for (let index in providerArray) {
                let providerData = providerArray[index], countyName = providerData.county.replace(/<.*?>/g, '')
                if (providerData.status.indexOf("Inactive") > -1) { providerSearchTableTbodyChildren[providerData.selectedRowIndex].classList.add('inactiveToggle') } // adding inactive
                if ( !localCounties.neighborsAndSelf?.includes(countyName) ) { // not local county
                    let providerZip = providerData.address.split("  ")[1]?.slice(0, 5)
                    if (!providerZip) { continue };
                    if (countyName === "Out-of-State" && localCounties.outOfState) { if ( inRange(providerZip, localCounties.outOfState[0], localCounties.outOfState[1]) ) { continue } }; // skip zip codes within the ranges from userCountyObj.outOfState
                    providerSearchTableTbodyChildren[providerData.selectedRowIndex].classList.add('outOfAreaToggle')
                };
            };
            let openActiveNearby = providerSearchTableTbody.querySelectorAll('tr:not(.inactiveToggle, .outOfAreaToggle').length, openActive = providerSearchTableTbody.querySelectorAll('tr:not(.inactiveToggle').length
            let inactiveCount = document.getElementsByClassName('inactiveToggle').length, outOfAreaCount = document.getElementsByClassName('outOfAreaToggle').length
            let inactiveToggle = inactiveCount > 0 ? createSlider({ textContent: "Show Inactive", title: "Toggle showing providers that are inactive", id: "inactiveToggle", }) : { container: '', checkbox: '' },
                outOfAreaToggle = outOfAreaCount > 0 ? createSlider({ textContent: "Show Out-of-Area", title: "Toggle showing providers that are further than 1 county away", id: "outOfAreaToggle", }) : { container: '', checkbox: '' },
                searchFilters = createNewEle('div', { id: 'searchFilters', style: 'gap: 30px; display: flex; justify-content: center; margin: -2px 0 5px;', })
            if ( (inactiveCount + outOfAreaCount) > 0 ) {
                let h5element = document.querySelector('h5')
                if (h5element.textContent.includes("100 matches found.")) { h5element.textContent = h5element.textContent.split(" System maximum is 100.")[0] };
                let h5elementText = h5element.textContent.split(".")
                h5element.textContent = h5elementText[0] + ". " + openActiveNearby + " active local providers. " + openActive + " active providers total." + h5elementText[1] + "."
                h5element.insertAdjacentElement('afterend', searchFilters)
                .appendChild(inactiveToggle.container).insertAdjacentElement('afterend', outOfAreaToggle.container)
                searchFilters?.addEventListener('click', clickEvent => {
                    if (clickEvent.target.nodeName !== "INPUT") { return };
                    let replaceStyle = doTableStyleToggle(invisEle, clickEvent.target.id)
                    let nonHidden = hiddenClassSet.difference(new Set([...invisEle.classList])), hidden = hiddenClassSet.difference(nonHidden)
                    let nonHiddenRule = Array.from(nonHidden, item1 => " ." + item1 + " { display: table-row; }").join(''), hiddenRule = Array.from(hidden, item2 => " ." + item2 + " { display: none; }").join('')
                    searchStyle.replaceSync( replaceStyle + nonHiddenRule + hiddenRule )
                });
            };
            queueMicrotask(() => { providerSearchTableTbody.querySelector('tr:not(.inactiveToggle, .outOfAreaToggle)')?.click() })
        }).catch(err => { console.trace(err) });
    };
    if (providerSearchResultsLength === 1 && tableHasRecords(providerSearchTableTbody) ) {
        Array.from(providerSearchTableTbody.querySelectorAll('a'), ele => { ele.target = '_self' })
    };
    !function hideReturnBtn() {
        let calledFromScript = Array.from(document.querySelectorAll('head script')).find(e => e.textContent.includes("getCalledFrom"))
        let calledFromPage = calledFromScript.textContent.match(/getCalledFrom = '[a-z]+\.htm'/i)?.[0]?.split("'")[1]?.split("'")[0]
        if (!calledFromPage) { return };
        let returnBtn = document.getElementById('back')
        if (calledFromPage === "CaseChildProvider.htm" || returnBtn.style.display === "none") { return };
        verbose("Hiding the Return button")
        returnBtn.style.display = "none"
    }();
}(); // SECTION_END Provider_Search;
!function _Transfers_ServicingAgency_Incoming_Outgoing() {
    if (!["ServicingAgencyIncomingTransfers.htm", "ServicingAgencyOutgoingTransfers.htm"].includes(thisPageNameHtm)) { return };
    listPageLinksAndList([{ listPageParm2Col: 5, listPageLinkTo: "CaseAddress" }])
}(); // SECTION_END _Transfers_ServicingAgency_Incoming_Outgoing;
!function _WorkerPages_ProviderRegistrationList() {
    if (!["CaseWorker.htm", "lastUpdateWorker.htm", "WorkerSearch.htm", "ProviderWorker.htm", "ProviderRegistrationList.htm"].includes(thisPageNameHtm)) { return };
    document.querySelector('form').addEventListener('click', clickEvent => {
        if (clickEvent.target.nodeName !== "LABEL") { return }
        let inputSiblingsText = Array.from(clickEvent.target.parentNode.querySelectorAll('input, output, textarea'), ele => ele.value).filter(item => item.length).join('\n')
        inputSiblingsText && copy(inputSiblingsText, inputSiblingsText, 'Copied!')
    });
    let selectWorker = document.getElementById('selectWorker')
    if (selectWorker) { document.getElementById('workerSearchTable_wrapper').insertAdjacentElement('afterend', selectWorker); selectWorker.style.marginBottom = "10px" }
}(); // SECTION_END _WorkerPages_ProviderRegistrationList;
// } catch(err) { console.trace(err) }; }();
// ////////////////////////////////////////////////////////////////////////// PAGE_SPECIFIC_CHANGES SECTION END \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\
// 〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓
!function duplicateFormButtons() { // SECTION_START Duplicate_Form_Buttons_Above_Form
    if (iFramed || !gbl.eles.duplicateButtons || !countyInfo.userSettings?.duplicateFormButtons) { return };
    if ("CaseWrapUp.htm".includes(thisPageNameHtm) && document.querySelector('.rederrortext')?.innerText === 'Case Wrap-Up successfully submitted.') { return };
    if (thisPageNameHtm.indexOf('List.htm') > -1 || doNotDupe.pages.includes(thisPageNameHtm)) { return; }
    if (thisPageNameHtm.indexOf('Provider') > -1 && rederrortextContent.find(arrItem => arrItem.indexOf("This page is not available") > -1)) { return };
    let mutable = document.getElementsByClassName('mutable')
    try {
        Array.from(document.querySelectorAll('tbody'), table => { table.addEventListener( 'click', () => checkDBclickability() ) })
        let doNotDupeButtons = doNotDupe.buttons.length ? ', ' + doNotDupe.buttons.join() : ''
        Array.from(document.querySelectorAll('input.form-button:not(.panel-box-format input.form-button, form > div.form-group input.form-button, .modal-button, .modal .form-button, [hidden]' + doNotDupeButtons + ')'), button => {
            if (!button.value) { return };
            let idName = button.id + "DB";
            let underlineFirst = !doNotDupe.doNotUnderline.includes(button.id) ? ' ulfl' : ''
            gbl.eles.duplicateButtons.insertAdjacentHTML('beforeend', '<button type="button" class="form-button mutable' + underlineFirst + '" id="' + idName + '" disabled="disabled">' + button.value + '</button>');
        });
        !gbl.eles.duplicateButtons.children.length && (gbl.eles.duplicateButtons.classList.add('hidden'))
        gbl.eles.duplicateButtons.addEventListener('click', clickEvent => {
            if (clickEvent.target.nodeName !== "BUTTON") { return }
            clickEvent.preventDefault()
            let clickedButton = clickEvent.target.closest('button.mutable:not(:disabled)')
            document.getElementById(clickedButton.id.slice(0, -2))?.click()
        })
    }
    catch (err) { console.trace(err) }
    finally { setTimeout(() => checkDBclickability(), 100) };
    function checkDBclickability() {
        Array.from(mutable, ele => {
            let oldButtonId = ele.id.split('DB')[0];
            if ( document.getElementById(oldButtonId)?.disabled ) { ele.disabled = true }
            else { ele.disabled = false }
        })
    }
}(); // SECTION_END Duplicate_Form_Buttons_Above_Form; must be after page specific changes //
// 〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓
// ////////////////////////////////////////////////////////////////////////// ELEMENT_FOCUS SECTION START \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\
const firstEmptyElement = (values = ['']) => Array.from( document.querySelectorAll('.panel-box-format .form-control:not(:disabled, [readonly], .emptyExempt)') ).find( ele => values.includes(ele.value) );
!function focusElement() {
    if (iFramed) { return };
    let ignoreRedTextErrors = false
    // !function autoFocusOnPageLoad() {
    try { //========== Auto_Focus_On_Page_Load Start =================
        if ( gbl.eles.caseIdElement && !caseIdVal ) { focusEle = gbl.eles.caseIdElement; return; }
        else if ( gbl.eles.providerIdElement && !providerIdVal ) { focusEle = gbl.eles.providerIdElement; return; };
        if (!countyInfo.userSettings?.eleFocus) { return };
        !function autoFocusCase() {
            if (("CaseApplicationInitiation.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#new' : document.getElementById('pmiNumber').disabled ? '#next' : '#pmiNumber' };
            if (!caseIdVal) { return };
            !function activity_income_tab_pages() {
                if (["CaseEarnedIncome.htm", "CaseUnearnedIncome.htm", "CaseExpense.htm"].includes(thisPageNameHtm)) {
                    if (!editMode) { focusEle = '#newDB'; return };
                    let warning = rederrortextContent.find(arrItem => arrItem.indexOf('Warning: This data will expire') > -1)
                    let newMember = document.querySelector('#memberReferenceNumberNewMember, #refPersonName'), hasVerif = document.querySelector('#ceiVerification, #verification, #verificationType')
                    focusEle = warning ? '#saveDB'
                    : newMember ? newMember
                    : hasVerif?.value === 'No Verification Provided' ? hasVerif
                    : document.getElementById('ceiIncomeType')?.value === "Self-employment" ? "#ceiGrossIncome" : document.querySelector('#ceiPrjAmount, #incomeProjectionAmount, #projectionExpenseAmount')
                }
                if (("CaseLumpSum.htm").includes(thisPageNameHtm)) {
                    focusEle = !editMode ? '#newDB' : document.getElementById('lumpSumVerification').value === 'No Verification Provided' ? '#lumpSumVerification' : '#memberReferenceNumberNewMember'
                }
                //activity pages that aren't the elig result one
                if ( thisPageNameHtm.indexOf("Activity.htm") > -1 && !("CaseEligibilityResultActivity.htm").includes(thisPageNameHtm) ) {
                    if (!editMode) { focusEle = '#newDB' }
                    else if (rederrortextContent.find(arrItem => arrItem.indexOf('Warning: This data will expire') > -1)) { focusEle = '#saveDB' }
                    else if (document.querySelector('#employmentActivityVerification, #verification').value === 'No Verification Provided') { focusEle = document.querySelector('#employmentActivityVerification, #verification') }
                    else if (document.querySelector('#memberReferenceNumberNewMember, #pmiNbrNew')) { focusEle = document.querySelector('#memberReferenceNumberNewMember, #pmiNbrNew'); tabIndxNegOne('#activityEnd, #employmentActivityEnd, #activityPeriodEnd, #leaveDetailExtendedEligibilityBegin, #leaveDetailRedeterminationDue') }
                    else { focusEle = document.querySelector('#activityEnd, #employmentActivityEnd, #activityPeriodEnd') }
                }
                if (("CaseJobSearchTracking.htm").includes(thisPageNameHtm)) {
                    if (editMode) { focusEle = '#hoursUsed'; setTimeout(document.getElementById('hoursUsed').select(), 1) }
                    else if (!editMode) { focusEle = '#editDB' }
                } //SUB-SECTION Activity_and_Income_tab_pages
            }();
            !function member_tab_pages() {
                if (("CaseCSE.htm").includes(thisPageNameHtm)) {
                    if (!editMode) {
                        tbodiesFocus('#addChildDB')
                        focusEle = document.referrer.indexOf(thisPageNameHtm) > -1 ? '#newDB' : document.getElementById('addChild')?.disabled === false ? '#addChildDB' : '#newDB'
                    } else {
                        let csePriNewReferenceNumber = document.getElementById('csePriNewReferenceNumber'), cseDetailsFormsCompleted = document.getElementById('cseDetailsFormsCompleted'), cseDetailsCooperationStatus = document.getElementById('cseDetailsCooperationStatus'), cseChildrenGridChildNewReferenceNumber = document.getElementById('cseChildrenGridChildNewReferenceNumber')
                        focusEle = csePriNewReferenceNumber?.value !== undefined ? csePriNewReferenceNumber
                        : cseChildrenGridChildNewReferenceNumber && !document.getElementById('cseChildrenGridChildNewReferenceNumber').value ? '#cseChildrenGridChildNewReferenceNumber'
                        : actualDate.dateField && !actualDate.dateField.disabled && !actualDate.dateField.value ? actualDate.dateField
                        : cseDetailsFormsCompleted?.value === "No" ? cseDetailsFormsCompleted
                        : cseDetailsCooperationStatus?.value === "Not Cooperating" ? cseDetailsCooperationStatus
                        : firstEmptyElement(["No Verification Provided", 'No', 'Not Cooperating', ''])
                    }
                };
                if (("CaseChildProvider.htm").includes(thisPageNameHtm)) {
                    if (!editMode) { focusEle = '#newDB' }
                    else if (editMode) {
                        focusEle = rederrortextContent.find(arrItem => arrItem.indexOf("Warning") > -1) ? '#saveDB'
                        : document.getElementById('memberReferenceNumberNewMember') && !document.getElementById('memberReferenceNumberNewMember')?.value ? '#memberReferenceNumberNewMember'
                        : document.getElementById('providerType').value === "Legal Non-licensed" ? '#hoursOfCareAuthorized'
                        : (!document.getElementById('primaryBeginDate').value && !document.getElementById('secondaryBeginDate').value) && document.getElementById('providerType').value !== "Legal Non-licensed" ? '#primaryBeginDate'
                        : '#hoursOfCareAuthorized'
                    }
                }
                if (["CaseFraud.htm", "CaseImmigration.htm"].includes(thisPageNameHtm)) { if (!editMode) { focusEle = '#newDB' } }
                if (("CaseMember.htm").includes(thisPageNameHtm)) {
                    tbodyFocusNextEdit()
                        focusEle = !editMode ? '#newDB'
                        : document.getElementById('next')?.disabled === false ? '#next'
                        : !document.getElementById('memberReferenceNumber')?.value ? '#memberReferenceNumber'
                        : firstEmptyElement(["No Verification Provided", 'No', 'Not Cooperating', ''])
                }
                if (("CaseMemberII.htm").includes(thisPageNameHtm)) {
                    const membRefNumNewMemb = document.getElementById('memberReferenceNumberNewMember'), membCitVer = document.getElementById('memberCitizenshipVerification')
                    setTimeout(() => {
                        tbodyFocusNextEdit()
                        if ( document.getElementById('new')?.disabled === false ) { focusEle = '#newDB' }
                        else {
                            if ( document.getElementById('next')?.disabled === false ) { focusEle = '#next' }
                            else if (!editMode) { focusEle = '#editDB' }
                            else if (editMode) {
                                if (membRefNumNewMemb && !membRefNumNewMemb?.value) { focusEle = membRefNumNewMemb }
                                else if (actualDate.dateField?.value === '') { focusEle = actualDate.dateField }
                                else if ( ['', 'No Verification Provided'].includes(membCitVer.value) ) { focusEle = membCitVer }
                                else { focusEle = firstEmptyElement(["No Verification Provided", 'No', 'Not Cooperating', '']) }
                            }
                        }
                    }, 75)
                }
                if (("CaseParent.htm").includes(thisPageNameHtm)) {
                    if (editMode) {
                        let parentReferenceNumberNewMember = document.getElementById('parentReferenceNumberNewMember')
                        if ( parentReferenceNumberNewMember ) { focusEle = parentReferenceNumberNewMember }
                        else if ( !parentReferenceNumberNewMember && document.getElementById('childReferenceNumberNewMember') ) { focusEle = '#childReferenceNumberNewMember' }
                        else if ( ['No Verification Provided', ''].includes(document.getElementById('parentVerification')?.value) ) { focusEle = '#parentVerification' }
                        else { focusEle = document.querySelector('#cancel, #revert') }
                    }
                    else if (!editMode) {
                        tbodiesFocus('#editDB')
                        if (document.referrer.indexOf(thisPageNameHtm) > -1) { focusEle = '#newDB' }
                        else { focusEle = document.getElementById('add')?.disabled === false ? '#addDB' : '#newDB' }
                    }
                }
                if (("CaseRemoveMember.htm").includes(thisPageNameHtm)) {
                    focusEle = editMode ? '#memberReferenceNumberNewMember, #actualReturnDate' : '#newDB'
                }
                if (("CaseSchool.htm").includes(thisPageNameHtm)) {
                    if (!editMode) { focusEle = '#newDB' }
                    else {
                        let memberReferenceNumberNewMember = document.getElementById('memberReferenceNumberNewMember')
                        focusEle = memberReferenceNumberNewMember ? memberReferenceNumberNewMember : !actualDate.dateField?.value ? actualDate.dateField : '#saveDB'
                    }
                }
            }();
            !function case_tab_pages() {
                if (("CaseAction.htm").includes(thisPageNameHtm)) {
                    if (!editMode) {
                        if (document.referrer.match(thisPageNameHtm)) { focusEle = '#wrapUpDB' }
                        else { focusEle = document.getElementById('delete').disabled ? '#newDB' : '#deleteDB' }
                    } else { focusEle = '#failHomeless' }
                };
                if (("CaseAddress.htm").includes(thisPageNameHtm)) {
                    ignoreRedTextErrors = true
                    tbodyFocusNextEdit()
                    let residenceStreet1 = document.getElementById('residenceStreet1')
                    if (!residenceStreet1?.value) { focusEle = '#new' }
                    else if ( (editMode && rederrortextContent.length === 1) ) { focusEle = (!actualDate.dateField.value || !inCurrentBWP(actualDate.dateField.value)) ? actualDate.dateField : gbl.eles.save } // editing && date blank or not in period //
                    else {
                        if (appModeNotEdit) { focusEle = '#wrapUpDB' }
                        else if (!appMode && gbl.eles.edit?.disabled === false) { focusEle = '#editDB' }
                        else if (editMode || appModeEdit) {
                            let subsidizedHousing = document.getElementById('subsidizedHousing')
                            if (!subsidizedHousing?.value) { focusEle = gbl.eles.useActualDate ? gbl.eles.useActualDate : subsidizedHousing }
                        }
                    }
                };
                if (("CaseDisability.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#newDB' : '#memberReferenceNumberNewMember' };
                if (("CaseRedetermination.htm").includes(thisPageNameHtm)) {
                    if (!editMode) { focusEle = document.getElementById('redeterminationStatus').value === 'Updates Required' ? '#wrapUpDB' : '#editDB' }
                    else if ( rederrortextContent.find(arrItem => arrItem.indexOf("Warning") > -1 )) { focusEle = '#saveDB' }
                    else { document.getElementById('redeterminationStatus').value = 'Updates Required'; focusEle = '#receiveDate' }
                };
                if (("CaseReinstate.htm").includes(thisPageNameHtm)) {
                    focusEle = !editMode ? document.getElementById('reason')?.value?.length ? '#wrapUpDB' : '#editDB'
                    : document.getElementById('reason')?.value?.length ? '#saveDB' : '#reason'
                };
            }();
            !function eligibility_SA_tabs_pages() {
                if (["CaseEligibilityResultSelection.htm", "CaseServiceAuthorizationApproval.htm"].includes(thisPageNameHtm)) {
                    !function checkIfBackground() {
                        let proceedButton = document.querySelector('#approveDB, #selectDB')
                        setTimeout(() => { // eleFocus due to timeout;
                            if (rederrortextContent.find(arrItem => arrItem.indexOf("Background transaction") > -1 || arrItem.indexOf("	No results for case") > -1) ) {
                                document.querySelector('#approve, #select').disabled = true
                                proceedButton.disabled = true
                                eleFocus(gbl.eles.submitButton)
                            } else {
                                eleFocus(proceedButton)
                                tbodiesFocus(proceedButton)
                            }
                        }, 400)
                    }();
                }
                if ([ "CaseEligibilityResultOverview.htm", "CaseEligibilityResultFamily.htm", "CaseEligibilityResultPerson.htm", "CaseEligibilityResultActivity.htm", "CaseEligibilityResultFinancial.htm", ].includes(thisPageNameHtm)) {
                    focusEle = !editMode ? '#nextDB' : '#overrideReason'
                    tbodiesFocus('#nextDB')
                }
                if (("CaseEligibilityResultApproval.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#approveDB' : '#type' }
                if (["CaseEligibilityResultApprovalPackage.htm", "CaseServiceAuthorizationApprovalPackage.htm"].includes(thisPageNameHtm)) {
                    tbodiesFocus('#confirmDB')
                    focusEle = '#confirmDB'
                }
                // if (["CaseCreateEligibilityResults.htm", "CaseCreateServiceAuthorizationResults.htm"].includes(thisPageNameHtm) && !editMode) { focusEle = !rederrortextContent.includes("Results successfully submitted.") ? '#createDB' : '#postWrapUpButtons > button' }
                if (("CaseServiceAuthorizationOverview.htm").includes(thisPageNameHtm)) { focusEle = !editMode && !noResultsForCase ? '#nextDB' : "#ageRateCategory" }
            }();
            !function case_other_pages() {
                if (["CaseSpecialLetter.htm", "CaseMemo.htm"].includes(thisPageNameHtm)) { focusEle = !editMode ? '#newDB' : document.querySelector('#memberComments, #status') }
                if (("CaseTransfer.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#newDB' : '#caseTransferFromType' }
                if (["CaseCSIA.htm", "CaseCSIB.htm", "CaseCSIC.htm", "CaseCSID.htm"].includes(thisPageNameHtm)) {
                    focusEle = !editMode ? '#newDB' : firstEmptyElement(["No Verification Provided", 'No', 'Not Cooperating', ''])
                    tbodiesFocus('#newDB')
                }
                if (("CaseNotes.htm").includes(thisPageNameHtm)) {
                    if (!editMode) {
                        waitForElmHeight('#caseNotesTable > tbody > tr:not(.hidden-tr)').then(() => {
                            let nothiddenTrCounts = document.querySelectorAll('#caseNotesTable > tbody > tr:not(.hidden-tr)')
                            if (nothiddenTrCounts.length) { nothiddenTrCounts[0].click(); focusEle = '#newDB' }
                        })
                    } else if (!localStorage.getItem("MECH2.note")?.length) {
                        let noteMemberReferenceNumber = document.getElementById('noteMemberReferenceNumber')
                        noteMemberReferenceNumber.addEventListener( 'focus', () => setTimeout(gbl.eles.save.scrollIntoView({ behavior: 'smooth', block: 'end' }), 0) )
                        focusEle = noteMemberReferenceNumber
                    }
                };
                if (("CaseWrapUp.htm").includes(thisPageNameHtm)) {
                    if ( document.getElementById('done').disabled === false ) {
                        if (sessionStorage.getItem('processingApplication') && document.referrer.indexOf("CaseAddress.htm") > -1) {
                            document.getElementById('Member.btn').click()
                            focusEle = document.getElementById('CaseParent.htm')
                        } else { focusEle = '#doneDB' }
                    } else {
                        let previousPage = sessionStorage.getItem('MECH2.previousPage')
                        focusEle = previousPage?.indexOf("https://mec2.childcare.dhs.state.mn.us/ChildCare/CaseChildProvider.htm") > -1 ? '#goSAApproval' : '#goEligibility'
                        window.addEventListener( 'unload', () => sessionStorage.removeItem('MECH2.previousPage') )
                    }
                }
                if (("CaseReapplicationAddCcap.htm").includes(thisPageNameHtm)) {
                    if ( document.getElementById('next')?.disabled ) {
                        let unchecked = Array.from( document.querySelectorAll('#countiesTable td>input.form-check-input') ).filter(ele => ele.hasAttribute('checked') === false)
                        if (unchecked.length) {
                            unchecked.forEach(ele2 => ele2.classList.add('required-field'))
                            focusEle = '#' + unchecked[0].id
                        } else { focusEle = '#addccap' }
                    }
                    else { focusEle = '#next' }
                }
            }();
            // Billing_Pages
            !function financial_tab_pages() {
                if (("FinancialBilling.htm").includes(thisPageNameHtm)) { !editMode ? focusEle = '#editDB' : setTimeout(() => { eleFocus('#billedTimeType') }, 1000) }
                if (("FinancialBillingApproval.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#approveBillingDB' : '#remittanceComments' }
                if (("FinancialBillingRegistrationFeeTracking.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#addDB' : '#providerSiteId' }
                if (("FinancialAbsentDayHolidayTracking.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#addDB' : '#dayType' }
                if (("FinancialManualPayment.htm").includes(thisPageNameHtm)) { focusEle = '#mpproviderIdVal' }
            }();
        }();
        !function autoFocusProvider() {
            if (!gbl.eles.providerIdElement || !providerIdVal || rederrortextContent[0] === "This page is not available for this provider type.") { return };
            //SUB-SECTION START Provider_Pages
            if (("ProviderAccreditation.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#editDB' : '#accreditationType' }
            if (("ProviderAddress.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#editDB' : '#mailingSiteHomeStreet1' }
            if (("ProviderAlias.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#addBusiness' : '#name' }
            if (("ProviderInformation.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#editDB' : '#contactEmail' }
            if (("ProviderLicense.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#editButtonDB' : '#licenseNumber' }
            if (("ProviderSpecialLetter.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#newDB' : '#activity' }
            if (("ProviderTaxInfo.htm").includes(thisPageNameHtm)) { focusEle = !editMode ? '#newDB' : '#taxType' }
        }();
        if (("ClientSearch.htm").includes(thisPageNameHtm)) { document.querySelector('#clientSearchTable > tbody > tr > td.dataTables_empty') && (focusEle = '#ssnReq') }
        if (("ProviderSearch.htm").includes(thisPageNameHtm)) { document.querySelector('#providerSearchTable > tbody > tr > td.dataTables_empty') && (focusEle = '#providerIdNumber') }
        if (("ServicingAgencyIncomingTransfers.htm").includes(thisPageNameHtm) && editMode) { focusEle = '#workerIdTo' }
        !function check_for_redtext_errors() {
            if (!editMode || ignoreRedTextErrors || !rederrortextContent.length) { return }
            if ( rederrortextContent.find( errors => errors.indexOf('is missing') > -1 ) ) {
                let errordivContainer = document.querySelector('errordiv')?.closest('div')
                if (!errordivContainer) { return };
                focusEle = errordivContainer?.querySelector('input, select') ?? errordivContainer?.previousElementSibling.querySelector('input, select')
            };
        }();
    } catch (error) { console.trace( ...arguments, "  (eleFocus error line: " + ((new Error).stack.split('\n')[1].split(':').at(-2)-1) + ")", focusEle, error ) }; //========== Auto_Focus_On_Page_Load End =================
}();
function eleFocus(ele) {
    focusEle = undefined
    if ( [ "blank", undefined ].includes(ele) ) { return };
    let eleToFocus = sanitize.query(ele)
    eleToFocus = eleToFocus instanceof NodeList ? eleToFocus[0] : eleToFocus
    if (!eleToFocus) {
        console.trace("eleFocus failed to find element based on query:", ele, ". Check query for missing #.")
        return
    };
    docReady(doEleFocus)
    function doEleFocus() {
        if ( eleToFocus.nodeName === "INPUT" && eleToFocus.classList.contains('form-control') ) { eleToFocus.select() }
        else { eleToFocus.focus() }
    };
};
// ////////////////////////////////////////////////////////////////////////// ELEMENT_FOCUS SECTION END \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\
// 〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓〓
!function keyboardHotkeys() {
    if (iFramed) { return };
    let altKeyList = ["FinancialPaymentDetail.htm"].includes(thisPageNameHtm) ? [ "a", "c", "d", "e", "n", "o", "p", "r", "s", "w", "y", ] : [ "a", "c", "d", "e", "n", "o", "p", "r", "s", "w", "y", "ArrowLeft", "ArrowRight", ]
    window.addEventListener('keydown', keydownEvent => {
        if (keydownEvent.key === "Alt") { keydownEvent.preventDefault(); return; }; // alt pressed without additional key;
        if (keydownEvent.key === "Tab" && keydownEvent.target.classList?.contains('hasDatepicker') && keydownEvent.target.value.length > 0 && keydownEvent.target.value.length < 10) { keydownEvent.preventDefault() }; // no tabbing out of date fields prematurely //
        if (keydownEvent.altKey) {
            if (!altKeyList.includes(keydownEvent.key)) { return };
            keydownEvent.preventDefault()
            let visibleModal = Array.from(document.querySelectorAll('.modal')).filter(ele => ele.checkVisibility())[0]
            if (!visibleModal) {
                switch (keydownEvent.key) {
                    case 'a': document.querySelector(':is(#add, #approve, #approveBilling):not(:disabled)')?.click(); break;
                    case 'c': document.querySelector(':is(#confirm, #Cancel, #cancel, #cancelnotice, #cancelOperation, #revert, #exit):not(:disabled)')?.click(); break;
                    // case 'c': document.querySelector(':is(#confirm:not(.modal #confirm), #Cancel, #cancel, #cancelnotice, #cancelOperation, #revert, #exit):not(:disabled)')?.click(); break;
                    case 'd': document.querySelector(':is(#done, #delete):not(:disabled)')?.click(); break;
                    case 'e': document.querySelector('#edit:not(:disabled)')?.click(); break;
                    case 'n': document.querySelector(':is(#new, #next):not(:disabled)')?.click(); break;
                    case 'p': document.querySelector(':is(#previous):not(:disabled)')?.click(); break;
                    case 'r': document.querySelector(':is(#resend, #return, #removecancel):not(:disabled)')?.click(); break;
                    case 's': document.querySelector(':is(#save, #select):not(:disabled)')?.click(); break;
                    case 'w': document.querySelector('#wrapUp:not(:disabled)')?.click(); break;
                    case 'y': document.querySelector(':is(#yes, #confirm):not(:disabled)')?.click(); break;
                    case 'ArrowLeft': document.querySelector('#previous:not(:disabled)')?.click(); break;
                    case 'ArrowRight': document.querySelector('#next:not(:disabled)')?.click(); break;
                };
            } else {
                switch (keydownEvent.key) {
                    case 'o':
                    case 'y': visibleModal.querySelectorAll('.in input.form-button')[0].click(); break; // value: Ok, Yes // visibleModal.querySelector(':is(#yes, #confirm, #okActualDateEntry):not(:disabled)')?.click(); //
                    case 'c':
                    case 'n': visibleModal.querySelectorAll('.in input.form-button')[1].click(); break; // value: Cancel, No // visibleModal.querySelector(':is(#cancelActualDateEntry, #cancelOperation):not(:disabled)')?.click(); //
                };
            };
        } else if (keydownEvent.ctrlKey) {
            if (keydownEvent.target.classList.contains('hasDatepicker') || ['ssnReq'].includes(keydownEvent.target.id) || !["v", "s", "w" ].includes(keydownEvent.key)) { return };
            if (keydownEvent.target.nodeName === "INPUT" && keydownEvent.key === "v" && keydownEvent.target.closest('.panel-box-format') && !keydownEvent.target.classList.contains('form-button')) {
                pasteInput(keydownEvent)
            } else if ([ "s", "w" ].includes(keydownEvent.key)) {
                keydownEvent.preventDefault()
                switch (keydownEvent.key) {
                    case 's': document.querySelector('#save:not(:disabled)')?.click(); break;
                };
            }
        };
    });
    async function pasteInput(event) {
        event.preventDefault()
        let clipboardContents = await getClipboardText()
        if ( /[\{\}\[\]]/.test(clipboardContents) || clipboardContents.trim().length > 50 ) { return }; // attempts to prevents code by removing brackets and braces //
        insertTextAndMoveCursor(clipboardContents.trim().replace(/(?<=\d),(?=\d)|\$/g, ''), event.target) // remove '$,' from paste. Checks for #,# //
        doChange(event.target)
        doInput(event.target)
    };
    !function hotkeysForModals() {
        let popupModal = [...document.getElementsByClassName('modal')]
        if (popupModal?.length) {
            popupModal.forEach(ele => {
                let popupModalObserver = new MutationObserver(() => { if ( ele.checkVisibility() ) { eleFocus(ele.querySelector('input')) } });
                popupModalObserver.observe(ele, { attributes: true });
            });
        };
    }();
}();
!function openIdOnPasteFromAnywhere() { // Accepts paste input from non-input fields, assumes it to be case or provider #, loads the page with that #. Also allows pasting into the Provider ID field. Also switches worker ID on case list pages. //
    try {
        let caseProviderNumberOrWorkerIdInput = gbl.eles.caseIdElement ?? gbl.eles.providerIdElement ?? ( thisPageNameHtm.indexOf("CaseList") > -1 && document.querySelector('form input.form-control:not(.borderless)') ) // ID element or input element on CaseList page //
        if (editMode || iFramed || caseProviderNumberOrWorkerIdInput?.disabled || document.querySelector('textarea:not(:disabled, :read-only)')) { return };
        window.addEventListener('paste', async () => { // paste event never triggers on CaseList pages when in the input field //
            if ("TEXTAREA" === document.activeElement.nodeName && ![document.activeElement.readOnly, document.activeElement.disabled].includes(true)) { verbose("active element: ", document.activeElement, document.activeElement.nodeName); return };
            if ("INPUT" === document.activeElement.nodeName && document.activeElement.className.includes('form-control') && document.activeElement !== caseProviderNumberOrWorkerIdInput) { verbose("active element: ", document.activeElement, document.activeElement.nodeName); return };
            navigator.clipboard.readText().then(pastedText => {
                let onCaseListPage = (thisPageNameHtm.indexOf("CaseList") > -1)
                pastedText = pastedText.trim()
                if ( onCaseListPage && (/^x[0-9]{3}[0-9A-Z]{3}$/i).test(pastedText) ) {
                    let nameDisplay = document.getElementById('nameDisplay')
                    if (!nameDisplay) { return };
                    triggerFnOnInputValuechanged(nameDisplay, clickSearch) // waits for page to do a javascript thing, then activates function //
                    caseProviderNumberOrWorkerIdInput.value = pastedText.toUpperCase()
                    doChange(caseProviderNumberOrWorkerIdInput) // attempting to force page to do the javascript thing //
                } else if ( (/^[0-9]{1,8}$/).test(Number(pastedText)) ) {
                    if (onCaseListPage || !caseProviderNumberOrWorkerIdInput) { window.open('/ChildCare/CaseNotes.htm?parm2=' + Number(pastedText), '_blank'); return };
                    caseProviderNumberOrWorkerIdInput.value = Number(pastedText)
                    gbl.eles.submitButton.click()
                };
            });
        });
    } catch (error) { console.trace(error) };
    function clickSearch() { document.getElementById('search')?.click() };
}();
//
//           datePicker related;
!function autoHideDatePicker() {
    let datepickerDivEle = datepickerDiv()
    if (!countyInfo.userSettings?.autoHideDatePicker || !datepickerDivEle) { return };
    datepickerDivEle?.classList.add('hidden')
    Array.from(document.querySelectorAll('.hasDatepicker'), ele => {
        ele.addEventListener('click', () => datepickerDivEle.classList.remove('hidden') ); // show when clicked //
        ele.addEventListener('input', inputEvent => { if (inputEvent.data && parseInt(inputEvent.data, 10) < 10) { datepickerDivEle.classList.add('hidden') } }); // hide when typing //
        ele.addEventListener('keydown', datepickerCtrlKeys); // allow copy/paste //
    });
    async function datepickerCtrlKeys(keydownEvent) {
        if (keydownEvent.ctrlKey && ["a", "x", "c", "v"].includes(keydownEvent.key)) {
            keydownEvent.preventDefault();
            switch (keydownEvent.key) {
                case 'x': navigator.clipboard.writeText(keydownEvent.target.value); keydownEvent.target.value = ""; break;
                case 'a': keydownEvent.target.select(); break;
                case 'c': navigator.clipboard.writeText(keydownEvent.target.value); break;
                case 'v': {
                    let clipboardContents = await getClipboardText()
                    clipboardContents = dateFuncs.formatDate(clipboardContents.trim(), "mmddyyyy")
                    if (clipboardContents) { keydownEvent.target.value = clipboardContents }
                    doKeyup(keydownEvent.target)
                    doChange(keydownEvent.target)
                    doInput(keydownEvent.target)
                    break;
                }
            };
        };
    };
}();
!function jQueryDatePickerSettings() {
    if (iFramed || jQuery.datepicker === undefined) { return }; // Sets jQ calendar to show 3 months
    try { jQuery.datepicker.setDefaults({ numberOfMonths: 3, showCurrentAtPos: 1, stepMonths: 3, maxDate: "+5y", }) } catch (error) { console.trace(error) }; // forced jQuery // no workaround :( //
}(); // Sets jQ calendar to show 3 months //
//
function caseNotesStrTextReplace(textboxText) {
    return textboxText
        // .replace(/:,/g, ': ,') // Not sure what this was meant to fix // ":," to ": ," ??? //
        .replace(/^( {0,6}[A-Z ]{2,8}: *)/gm, (wholeMatch, captured1) => captured1.trim().padStart(9, ' ').padEnd(13, ' ') ) // Spacing around categories //
        .replace(/([a-z0-9]+)(\()/gi, "$1 $2").replace(/(\))([a-z0-9]+)/gi, "$1 $2") // Spacing around parentheses //
        .replace(/(?<!^x)([a-z]+)(?![0-9]+@)([0-9]+)$/gi, "$1 $2") // Spacing between letters and numbers // (unless it starts with "x") // (or followed by @ for email) //
};
!function textareaWordWrapAndEvents() {
    if (["CaseEditSummary.htm"].includes(thisPageNameHtm)) { return };
    if (!document.querySelector('textarea:not(:read-only)')) { return };
    const editableTextareas = Array.from(document.querySelectorAll('textarea:not(:read-only)'))?.map(ele => [ ele, ele.cols ]); // CaseNotices breaks if missing :not(:read-only) //
    gbl.data.textareaWrapQueryText.forEach(queryText => { doWrap({ target: document.querySelector(queryText) }) });
    editableTextareas.forEach(([textbox] = []) => {
        if (textbox.parentElement.nodeName !== "DIV") { doWrap({ target: textbox }) };
        textbox.parentElement.classList.add('textareaParent')
        textbox.parentElement.addEventListener('click', () => { textbox.focus() })
        if (textbox.parentElement.previousSibling.nodeName === "#text") { textbox.parentElement.previousSibling.remove() };
    });

    let saveButton = gbl.eles.save ?? gbl.eles.submitButton
    saveButton?.addEventListener('click', formatOnSave)
    function formatOnSave(saveEvent) {
        let dontClickSave = 0, maxColumns
        saveEvent.preventDefault()
        editableTextareas.forEach(([textbox] = []) => {
            if (!textbox.value) { return };
            let textboxRegExd = textAreaRegExReplacements(textbox.value)
            maxColumns = getMaxColumns(textbox.cols)
            let maxRows = 30
            textbox.style.width = textbox.getBoundingClientRect().width + 'px'
            textbox.removeAttribute("cols")
            textbox.removeAttribute("wrap")
            let [ newTextboxText, totalRows] = splitStrAtWordBoundary(textboxRegExd, maxColumns, maxRows)
            textbox.value = newTextboxText
            if (totalRows > maxRows) {
                if (!document.getElementById('maxRowsExceeded')) {
                    saveEvent.preventDefault()
                    let maxRowsExceeded = yellowTextBox({ id: "maxRowsExceeded", textContent: "Warning: Number of lines of text (' + totalRows + ') exceeds maximum textbox lines (' + maxRows + ') and you will be logged out if you save." })
                    flashRedOutline(maxRowsExceeded)
                    textbox.addEventListener('keydown', () => { maxRowsExceeded?.remove(); }, { once: true });
                    dontClickSave = 1
                };
            };
        });
        if (dontClickSave) { editableTextareas.forEach(([textbox, textboxCols] = []) => { textbox.setAttribute("cols", textboxCols) }); return }; // textarea will default to 20 columns if attribute not present //
        saveButton?.removeEventListener('click', formatOnSave)
        doClick(saveButton)
    };
    function getMaxColumns(textboxCols) {
        switch(thisPageNameHtm) {
            case "AlertWorkerCreatedAlert.htm": return 51
            default: return (Math.round(textboxCols/10)*10) // rounding because they set casenotes to be 97 and letters to 58 instead of coding the html/css correctly //
        };
    };
    function textAreaRegExReplacements(textboxText) {
        !function caseNotesChanges() {
            if (!"CaseNotes.htm".includes(thisPageNameHtm)) { return };
            const noteSummary = document.getElementById('noteSummary')
            noteSummary.value = noteSummary.value.slice(0, 50)
            if (document.getElementById('autoFormat')?.checked === false) { return };
            textboxText = caseNotesStrTextReplace(textboxText)
        }();
        return textboxText
            .replace(/–|—/g, '-').replace(/“|”/g, '"').replace(/‘|’/g, "'").replace(/•/g, '*').replace("​", "") // replacing unsupported characters with generics // red dot is zero-width space //
            .replace(/\u0009/g, "    ") // excel "tab" //
            .replace(/^\n+/g, "\n") // Multiple new lines to single new line //
            .replace(/(?<!%.*)\bSMI\b/i, "VMN") // replaces SMI with VMN (VerifyMN), but makes sure it's not referencing State Median Income (47% SMI) //
    };
    function splitStrAtWordBoundary(textboxText, maxColumns=60, maxRows=30) {
        if (textboxText.indexOf('\n') === -1 && textboxText.trimEnd().length <= maxColumns) { return [ textboxText, 1 ] }; // No new lines, length less than 1 line //
        const splitStrParagraphArray = textboxText.split('\n').map( item => getSplitStrSentencesArr(item, maxColumns) )
        return [ splitStrParagraphArray.flat().join('\n'), splitStrParagraphArray.length ];

        function getSplitStrSentencesArr(stringItem, maxColumns) { // operates from start of string to end of string //
            if (stringItem.length === 0) { return [""] };
            const tempStringArray = []
            while (stringItem.trimEnd().length > maxColumns) {
                let [ splitItemStart, splitItemEnd ] = splitAtLastSpaceOrDashSlash(stringItem, maxColumns), strItemStartLen = stringItem.length
                tempStringArray.push(splitItemStart)
                stringItem = splitItemEnd
                if (stringItem.length >= strItemStartLen) { throw new Error("Error in getSplitStrSentencesArr logic. Length of stringItem either did not change or it increased.") }; // no infinite loops //
            };
            stringItem.length && tempStringArray.push(stringItem) // last/only line;
            return tempStringArray;
        };
        function splitAtLastSpaceOrDashSlash(strItem, maxCols) {
            const lastSpaceIndex = strItem.lastIndexOf(' ', maxCols)+1; // position for (after the) last space within the limit of max columns //
            let [ splitStrItemStart, splitStrItemEnd ] = [strItem.slice(0, lastSpaceIndex), strItem.slice(lastSpaceIndex)] // split after space prior to maxCols //
            let nextWord = splitStrItemEnd.slice(0, splitStrItemEnd.search(/[A-Z]\b(?![/-])(?<![/-])/i)), nextWordAfter = nextWord.search(/(?<![0-9])[/-](?![0-9])/)+1 // no dashSlash in next word = 0, else loc after dashSlash //
            return (!nextWordAfter || splitStrItemStart.length + nextWordAfter > maxCols) // does next word have a dashSlash? //
                ? [ splitStrItemStart, splitStrItemEndPlusIndent(splitStrItemEnd) ] // no dashSlash. new line after space, next line starts with indent if needed //
            : splitAtDash(splitStrItemStart, splitStrItemEnd, nextWordAfter) // yes dashSlash. new line after dashSlash (dashSlash ends at location "nextWordAfter" //

            function splitStrItemEndPlusIndent(strItemEnd) { return (strItemEnd.indexOf("             ") === -1 && splitStrItemStart.search(/^             |^ *[A-Z]{2,8}:    /) > -1) ? "             " + strItemEnd : strItemEnd }; // if string starts with indent/category, prepend indent //
            function splitAtDash(splitStrItemStart, splitStrItemEnd, nextWordAfter) {
                let wordPlusDash = splitStrItemEnd.slice(0, nextWordAfter), stringAfterDash = splitStrItemEnd.slice(nextWordAfter)
                return [ splitStrItemStart + wordPlusDash, splitStrItemEndPlusIndent(stringAfterDash) ];
            };
        };
    };
}();
//
setTimeout(() => { if (focusEle !== "blank" && !document.querySelector('.modal.in')) { eleFocus(focusEle) } }, 200); // must be after page specific changes //
//
!function starFall() {
    if (!countyInfo.userSettings?.starFall) { return };
    document.body.classList.add('starfall')
    let start = Date.now()
    const originPosition = { x: 0, y: 0 };
    const last = { starTimestamp: start, starPosition: originPosition, mousePosition: originPosition }
    const config = {
        starAnimationDuration: 1000,
        minimumTimeBetweenStars: 350,
        minimumDistanceBetweenStars: 75,
        glowDuration: 75,
        maximumGlowPointSpacing: 10,
        colors: ["var(--star1)", "var(--star2)", "var(--star3)", "var(--star4)", "var(--star5)", "var(--star6)"],
        sizes: ["2.2rem", "1.8rem", "1.2rem"],
        animations: ["fall-1", "fall-2", "fall-3"]
    };
    const starSizesSvg = [
        'url("data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2025%2025%22%20width=%2225%22%20height=%2225%22%3E%3Cpath%20d=%22M13.34%201.762c-.16-.313-.484-.512-.836-.512s-.676.199-.836.512L8.793%207.395l-6.246.992a.939.939%200%200%200-.519%201.59l4.468%204.473-.984%206.246a.94.94%200%200%200%201.352.984l5.64-2.866%205.637%202.868a.938.938%200%200%200%201.352-.984l-.988-6.246%204.468-4.473c.25-.25.336-.618.227-.953s-.394-.583-.746-.637l-6.242-.993z%22/%3E%3C/svg%3E");',
        'url("data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2019%2019%22%20width=%2219%22%20height=%2219%22%3E%3Cpath%20d=%22M10.139%201.339a.715.715%200%200%200-1.272%200L6.682%205.62l-4.747.754a.713.713%200%200%200-.395%201.209l3.395%203.4-.748%204.747a.715.715%200%200%200%201.027.748L9.501%2014.3l4.284%202.179a.713.713%200%200%200%201.027-.748l-.751-4.747%203.395-3.4a.712.712%200%200%200-.395-1.209l-4.744-.754z%22/%3E%3C/svg%3E");',
        'url("data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2013%2013%22%20width=%2213%22%20height=%2213%22%3E%3Cpath%20d=%22M6.937.916a.489.489%200%200%200-.87%200L4.572%203.845l-3.248.516a.488.488%200%200%200-.27.827l2.323%202.326-.512%203.248a.489.489%200%200%200%20.703.512l2.933-1.49%202.931%201.491a.488.488%200%200%200%20.703-.512l-.514-3.248%202.323-2.326a.487.487%200%200%200-.27-.827l-3.246-.516z%22/%3E%3C/svg%3E");'
    ];
    let count = 0;
    const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min,
        selectRandom = items => items[rand(0, items.length - 1)];
    const calcDistance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
    const calcElapsedTime = (start, end) => end - start;
    const removeElement = (element, delay) => setTimeout(() => document.body.removeChild(element), delay);
    const createStar = position => {
        const randColor = selectRandom(config.colors);
        const star = createNewEle('span', { classList: "star fa-solid fa-sparkle", style: 'color: '+ randColor +'; left: '+ position.x +'px; top: '+ position.y +'px; font-size: '+ selectRandom(config.sizes) +'; filter: drop-shadow(0px 0px 1.5rem '+ randColor +' / 0.5); animation-name: '+ config.animations[count++ % 3] +'; star-animation-duration: '+ config.starAnimationDuration +'ms;' })
        document.body.append(star)
        removeElement(star, config.starAnimationDuration);
    };
    const updateLastStar = position => { last.starTimestamp = Date.now(); last.starPosition = position; };
    const updateLastMousePosition = position => { last.mousePosition = position };
    const adjustLastMousePosition = position => { if (last.mousePosition.x === 0 && last.mousePosition.y === 0) { last.mousePosition = position } };
    const handleOnMove = e => {
        const mousePosition = { x: e.clientX, y: e.clientY }
        adjustLastMousePosition(mousePosition);
        const hasMovedFarEnough = calcDistance(last.starPosition, mousePosition) >= config.minimumDistanceBetweenStars,
            hasBeenLongEnough = calcElapsedTime(last.starTimestamp, Date.now()) > config.minimumTimeBetweenStars;
        if (hasMovedFarEnough || hasBeenLongEnough) {
            createStar(mousePosition);
            updateLastStar(mousePosition);
        };
        updateLastMousePosition(mousePosition);
    };
    window.onmousemove = mousemoveEvent => handleOnMove(mousemoveEvent);
    document.body.onmouseleave = () => updateLastMousePosition(originPosition);
}(); // personal amusement //
//
!function postLoadChanges() {
    !function fixToLabels() {
        Array.from(document.querySelectorAll('div.col-md-2 + label.col-lg-1:has(+ div.col-md-2)'), label => {
            let nextSibling = label?.nextElementSibling, prevSibling = label?.previousElementSibling
            if ( ["DIV", "INPUT"].includes(nextSibling?.nodeName) && Array.from(nextSibling?.children).some(ele => ele.nodeName === "INPUT" && ele.type === "text") ) { Array.from([prevSibling, nextSibling], sibling => { sibling.classList.add('to-next')}); };
            label.classList.add('to-label')
        });
    }();
    !function tabIndexFixes() {
        queueMicrotask(() => { // Removing items from the tabindex // also see resetTabIndex()
            let negOneElements = '#quit, #countiesTable #letterChoice, #reset, #noteCreator, #leaveDetailTemporaryLeavePeriodFrom, #leaveDetailTemporaryLeavePeriodTo, #leaveDetailExtendedEligibilityBegin, #tempLeavePeriodBegin, #tempLeavePeriodEnd'
            + '#extendedEligibilityBegin, #extendedEligibilityExpires, #redeterminationDate, #tempPeriodStart, #tempPeriodEnd, #deferValue, #leaveDetailRedeterminationDue, #leaveDetailExpires, #caseInputSubmit, #caseIdVal, #selectPeriod'
            tabIndxNegOne(negOneElements); //quit, countiesTable=application; redet date, eEE=activity pages; cIS=submit button; lC=specialletter; reset=caseNotes; tempLeave = activities; defer=redet
            !countyInfo.userSettings?.userAccessibility && tabIndxNegOne(document.querySelectorAll('table>thead>tr>td'))
            tabIndxNegOne(document.querySelectorAll('.borderless'))
        });
    }();
    !function changeTargetAttribToBlank() { if (!editMode) { ['Report\ a\ Problem', 'Maximum\ Rates'].forEach(ele => document.getElementById(ele)?.firstElementChild?.setAttribute('target', '_blank')) }; }();
    document.querySelector('h1')?.closest('div.row')?.classList.add('h1-parent-row');
    !function disableAutoComplete() {
        if (!document.querySelector('form') || !editMode || ["CaseNotes.htm", "CaseMemo.htm", "CaseSpecialLetter.htm", "CaseLetter.htm", ].includes(thisPageNameHtm)) { return };
        document.querySelector('form').autocomplete = "off"
    }();
}();
console.timeEnd('mec2functions load time');
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
