// ==UserScript==
// @name         Reveal Enviornment Variable Values
// @namespace    http://tampermonkey.net/
// @version      2025-07-23
// @description  Reveal environemnt variable values on the Liferay Cloud Console
// @author       You
// @match        https://console.liferay.cloud/*
// @icon         data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==
// @grant        none
// ==/UserScript==

(function() {
    'use strict';
    function revealEnvironentVariables() {
        document.querySelectorAll('input[type="password"]').forEach((field) => {
            console.log(field)
            field.type = 'text';
        });
    }

    window.addEventListener('load', () => {
        setTimeout(revealEnvironentVariables, 3000);
    });
})();