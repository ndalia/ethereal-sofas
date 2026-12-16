/*
  NAME: Neha Dalia
  DATE: 6/7/2022

  cart.js contains functions used by cart.html.
*/
(function () {
    "use strict";
    /**
     * Adds event listeners for the loading of the page
     */
    function init() {
        window.addEventListener("load", showCart);
    }

    /**
     * Gets and displays the items in the cart
     */
     async function showCart() {
        let display = id("cart");
        while (display.firstChild) {
            display.removeChild(display.firstChild);
        }
        try {
            let resp = await (window.storeFetch || fetch)("/cart");
            checkStatus(resp);
            const data = await resp.json();
            if (Object.keys(data).length === 0) {
                display.textContent = "Your cart is empty.";
            }
            for (let key in data) {
                let img = await getProductImage(key);
                let h3 = gen("h3");
                h3.textContent = `${key} - Quantity: ${data[key]}`;
                display.appendChild(h3);
                display.appendChild(img);
                let cartButton = gen("button");
                cartButton.textContent = "Remove Product From Cart";
                cartButton.addEventListener("click", () => {
                    removeProductFromCart(key);
                });
                display.appendChild(cartButton);
            }
        } catch (err) {
            handleError("Error loading the cart.", "cart");
        }
    }

    /**
     * Gets the image associated with a product given its name
     * @param {string} productName - the product's name
     */
    async function getProductImage(productName) {
        let url = "/product?product_name=" + productName; 
        try {
            let resp = await (window.storeFetch || fetch)(url);
            resp = checkStatus(resp);
            let img = gen("img");
            const data = await resp.json();
            for (let key in data) {
                let arr = data[key]["img"].split("/");
                img.src = "imgs/" + arr[arr.length - 1];
                img.alt = arr[arr.length - 2];
            }
            return img;
        } catch (err) {
            handleError(`Error displaying the product: ${productName}.`, "remove");
        }
    }

    /**
     * Removes a product from the cart given it's name
     * @param {string} productName - the product's name
     */
    async function removeProductFromCart(productName) {
        let display = id("remove");
        while (display.firstChild) {
            display.removeChild(display.firstChild);
        }
        let params = new FormData();
        params.append("product_name", productName);
        try {
            let resp = await (window.storeFetch || fetch)("/removeCart", { method : "POST", body : params });
            checkStatus(resp);
            resp = await resp.text();
            let p = gen("p");
            p.textContent = resp;
            display.appendChild(p);
            showCart();
        } catch (err) {
            handleError("Unable to remove this item from the cart.", "remove");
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