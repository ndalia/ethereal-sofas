/*
  NAME: Neha Dalia
  DATE: 6/7/2022

  contact.js contains functions used by contact.html.
*/
(function () {
    "use strict";
    /**
     * Adds event listeners for the buttons
     */
    function init() {
        id("submit-cs").addEventListener("click", sendFeedback);
    }

    /**
     * Sends the feedback that is filled in on the form to the API
     */
     async function sendFeedback() {
        let display = id("result-display");
        while (display.firstChild) {
            display.removeChild(display.firstChild);
        }
        let name = id("name").value;
        let email = id("email").value;
        let body = id("body").value;
        if (!name || !email || !body) {
            handleError("Missing an argument.", "result-display");
        }
        else {
            let params = new FormData(id("cs-form"));
            try {
                let resp = await (window.storeFetch || fetch)("/feedback", { method : "POST", body : params });
                checkStatus(resp);
                resp = await resp.text();
                let p = gen("p");
                p.textContent = resp;
                display.appendChild(p);
            } catch (err) {
                handleError("Unable to send this feedback.", "result-display");
            }
        }
    }
    
    /**
     * Called when the fetch calls to the API run into an error. It displays that there
     * was an issue loading the data from the API
     * @param {string} err - the Error information from fetching the data from the API
     * @param {string} displayLocation - the location (id) where this error information should be 
     * displayed
     */
    function handleError(err, displayLocation) { 
        let display = id(displayLocation);
        let errorInfo = document.createElement("p");
        errorInfo.textContent = err;
        if (display.children.length === 0) {
            display.appendChild(errorInfo);
        }
        else {
            display.replaceChild(errorInfo, display.lastChild);
        }
    }

    init();
 })();