/*
  NAME: Neha Dalia
  DATE: 6/7/2022

  loyalty.js contains functions used by loyalty.html.
*/
(function () {
    "use strict";
    /**
     * Adds event listeners for the buttons
     */
    function init() {
        id("submit-loyalty").addEventListener("click", sendLoyaltyInfo);
    }

    /**
     * Sends the loyalty program information on the form to the API
     * so the user can become a loyal customer
     */
    async function sendLoyaltyInfo() {
        let display = id("result-display");
        while (display.firstChild) {
            display.removeChild(display.firstChild);
        }
        let name = id("name").value;
        let email = id("email").value;
        let phone = id("phone").value;
        let age = id("age").value;
        if (!name || !email || !phone || !age) {
            handleError("Missing an argument.", "result-display");
        }
        else {
            let params = new FormData(id("loyalty-form"));
            try {
                let resp = await (window.storeFetch || fetch)("/loyal", { method : "POST", body : params });
                checkStatus(resp);
                resp = await resp.text();
                let p = gen("p");
                p.textContent = resp;
                display.appendChild(p);
            } catch (err) {
                handleError("Unable to send this information.", "result-display");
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