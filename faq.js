/*
  NAME: Neha Dalia
  DATE: 6/7/2022

  faq.js contains functions used by faq.html.
*/
(function () {
    "use strict";
    /**
     * Adds event listeners for the window loading
     */
    function init() {
        window.addEventListener("load", showFAQ);
    }

    /**
     * Gets the FAQ details from the API and displays it
     */
     async function showFAQ() {
        let display = id("faq");
        while (display.firstChild) {
            display.removeChild(display.firstChild);
        }
        let url = "/faq"; 
        try {
            let resp = await (window.storeFetch || fetch)(url);
            resp = checkStatus(resp);
            const data = await resp.json();
            for (let i = 0; i < data.length; i++) {
                let q = gen("h3");
                q.textContent = data[i]["question"];
                let a = gen("p");
                a.textContent = data[i]["answer"];
                display.appendChild(q);
                display.appendChild(a);
            }
        } catch (err) {
            handleError("Unable to load the FAQ info.", "faq");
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