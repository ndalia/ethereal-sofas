/*
  NAME: Neha Dalia
  DATE: 6/7/2022

  home.js contains functions used by index.html.
*/
(function () {
    "use strict";
    /**
     * Adds event listeners for the window loading and the radio buttons
     */
    function init() {
        window.addEventListener("load", showAllImages);
        id("all").addEventListener("click", showAllImages);
        id("beige").addEventListener("click", () => {
            showAllImagesInCategory("beige");
        });
        id("blue").addEventListener("click", () => {
            showAllImagesInCategory("blue");
        });
        id("gray").addEventListener("click", () => {
            showAllImagesInCategory("gray");
        });
    }

    /**
     * Switches between the main-view and product-view being hidden
     */
     function toggleView() {
        id("main-view").classList.toggle("hidden");
        id("product-view").classList.toggle("hidden");
    }

    /**
     * Gets all of the products from the API and displays them on the page
     */
     async function showAllImages() {
        let display = id("products");
        while (display.firstChild) {
            display.removeChild(display.firstChild);
        }
        let url = "/all"; 
        try {
            let resp = await (window.storeFetch || fetch)(url);
            resp = checkStatus(resp);
            const data = await resp.json();
            for (let key in data) {
                let img = gen("img");
                let arr = data[key]["img"].split("/");
                img.src = "imgs/" + arr[arr.length - 1];
                img.alt = arr[arr.length - 2];
                img.addEventListener("click", () => {
                    showProduct(img.alt);
                });
                display.appendChild(img);
            }
        } catch (err) {
            handleError("Error displaying all of the products.", "products");
        }
    }

    /**
     * Gets all of the products associated with a certain category from the API and 
     * displays them on the page
     * @param {string} category - the category's name
     */
     async function showAllImagesInCategory(category) {
        let display = id("products");
        while (display.firstChild) {
            display.removeChild(display.firstChild);
        }
        let url = "/category?color=" + category; 
        try {
            let resp = await (window.storeFetch || fetch)(url);
            resp = checkStatus(resp);
            const data = await resp.json();
            for (let key in data) {
                let img = gen("img");
                let arr = data[key]["img"].split("/");
                img.src = "imgs/" + arr[arr.length - 1];
                img.alt = arr[arr.length - 2];
                img.addEventListener("click", () => {
                    showProduct(img.alt);
                });
                display.appendChild(img);
            }
        } catch (err) {
            handleError(`Error displaying all of the products in ${category}.`, "products");
        }
    }

    /**
     * Gets the product associated with a given name from the API and displays it in the
     * product view
     * @param {string} productName - the product's name
     */
    async function showProduct(productName) {
        let display = id("product-view");
        while (display.firstChild) {
            display.removeChild(display.firstChild);
        }
        let url = "/product?product_name=" + productName; 
        try {
            let resp = await (window.storeFetch || fetch)(url);
            resp = checkStatus(resp);
            const data = await resp.json();
            for (let key in data) {
                displayProduct(display, key, data);
            }
            toggleView();
        } catch (err) {
            handleError(`Error displaying the product: ${productName}.`, "products");
        }
    }

    /**
     * Adds the product associated with a certain key in data to a given display
     * @param {Object} display - the display to add the product to
     * @param {string} key - the product's key
     * @param {JSON} data - the data containing the product(s)
     */
    function displayProduct(display, key, data) {
        let button = gen("button");
        button.textContent = "Return to Main View";
        button.addEventListener("click", toggleView);
        display.appendChild(button);
        let name = gen("h2");
        let arr = data[key]["img"].split("/");
        name.textContent = arr[arr.length - 2];
        display.appendChild(name);
        let img = gen("img");
        img.src = "imgs/" + arr[arr.length - 1];
        img.alt = arr[arr.length - 2];
        display.appendChild(img);
        let price = data[key]["info"]["price"];
        let features = data[key]["info"]["features"];
        let p = gen("p");
        p.textContent = "Price: $" + price;
        display.appendChild(p);
        let h2 = gen("h2");
        h2.textContent = "Features"
        display.appendChild(h2);
        let ul = gen("ul");
        for (let i = 0; i < features.length; i++) {
            let li = gen("li");
            li.textContent = features[i];
            ul.appendChild(li);
        }
        display.appendChild(ul);
        let div = gen("div");
        div.id = "result-display";
        display.append(div);
        let cartButton = gen("button");
        cartButton.textContent = "Add to Cart";
        cartButton.addEventListener("click", () => {
            addProductToCart(img.alt);
        });
        display.appendChild(cartButton); 
    }

    /**
     * Adds a product associated with a certain name to the cart
     * @param {string} productName - the product's name
     */
    async function addProductToCart(productName) {
        let display = id("result-display");
        while (display.firstChild) {
            display.removeChild(display.firstChild);
        }
        let params = new FormData();
        params.append("product_name", productName);
        try {
            let resp = await (window.storeFetch || fetch)("/addCart", { method : "POST", body : params });
            checkStatus(resp);
            resp = await resp.text();
            let p = gen("p");
            p.textContent = resp;
            display.appendChild(p);
        } catch (err) {
            handleError("Unable to add this item to the cart.", "result-display");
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