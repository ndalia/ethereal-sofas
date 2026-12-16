# *Ethereal* API Documentation
*The API's purpose is to give information about Ethereal Sofas' products 
and allow users to interact with the cart, join the loyalty program, 
and post feedback*
**Author:** Neha Dalia
**Last Updated:** 06/08/22

Summary of endpoints:
* GET /all
* GET /category
* GET /product
* GET /faq
* GET /cart
* POST /feedback
* POST /loyal
* POST /addCart
* POST /removeCart

## *GET /all*
**Returned Data Format**: JSON

**Description:**
Returns a JSON collection of all of the products available for purchase.

**Example Request:** `all`

**Example Response:**
```json
{
    "products/beige/bonnatera" : {
        "img":"products/beige/bonnatera/bonnatera.png",
        "info":{"price":200,"features":["Cozy","Beige","3 seats"]}
        },
    "products/beige/darup" : {
        "img":"products/beige/darup/darup.png",
        "info":{"price":400,"features":["Modern","Beige","2 seats"]}
    },
    "products/blue/finnala" : {
        "img":"products/blue/finnala/finnala.png",
        "info":{"price":200,"features":["Modern","Blue","2 seats"]}
    },
    "products/gray/vedbo" : {
        "img":"products/gray/vedbo/vedbo.png",
        "info":{"price":700,"features":["Aesthetic","Gray","3 seats"]}
    }
}
```

## *GET /category*
**Returned Data Format**: JSON

**Description:**
Returns a JSON collection of all of the products available for purchase
in a given color category.

**Supported parameters**
* color (required)
  * Color category name for items to search for.

**Example Request:** `category?color=beige`

**Example Response:**
```json
{
    "products/beige/bonnatera" : {
        "img":"products/beige/bonnatera/bonnatera.png",
        "info":{"price":200,"features":["Cozy","Beige","3 seats"]}
        },
    "products/beige/darup" : {
        "img":"products/beige/darup/darup.png",
        "info":{"price":400,"features":["Modern","Beige","2 seats"]}
    }
}
```

**Error Handling:**
*400: Invalid request if a color isn't passed in*

## *GET /product*
**Returned Data Format**: JSON

**Description:**
Returns the JSON information of a given product given its name.

**Supported parameters**
* product_name (required)
  * Product name of the item to search for.

**Example Request:** `product?product_name=darup`

**Example Response:**
```json
{
    "products/beige/darup" : {
        "img":"products/beige/darup/darup.png",
        "info":{"price":400,"features":["Modern","Beige","2 seats"]}
    }
}
```

**Error Handling:**
*400: Invalid request if a product name isn't passed in*

## *GET /faq*
**Returned Data Format**: JSON

**Description:**
Returns the JSON information of the faq.

**Example Request:** `faq`

**Example Response:**
```json
[
    {
        "question" : "Where does Ethereal ship to?", 
        "answer" : "Ethereal ships to just the USA currently."
    },
    {
        "question" : "How long does it take for a product to arrive from Ethereal once I have purchased it?", 
        "answer" : "It should take about 1-2 weeks. We pride ourselves on getting our products to our customers as soon as we can."
    },
    {
        "question" : "What do I do if my sofa arrived damaged?", 
        "answer" : "Contact our customer service at 123-456-7890."
    },
    {
        "question" : "How much does shipping cost?", 
        "answer" : "Shipping is $50 per item and includes installing the furniture."
    },
    {
        "question" : "Does Ethereal have sales?", 
        "answer" : "The only sale Ethereal has is an annual sale in mid-July."
    }
]
```

## *GET /cart*
**Returned Data Format**: JSON

**Description:**
Returns the JSON information of what's in the cart.

**Example Request:** `cart`

**Example Response:**
```json
{
  "applar": 3,
  "finnala": 2
}
```

## *POST /feedback*
**Returned Data Format**: Plain Text

**Description:** 
Sends information to the service for a "Feedback" endpoint, including the name of the user, their email, and a text message. Returns a response about whether the information was successfully sent.

**Supported Parameters**
* POST body parameters: 
  * `name` (required) - name of customer
  * `body` (required) - contact message
  * `email` (required) - email of customer

**Example Request:** `/feedback`
* POST body parameters: 
  * `name='John Doe'`
  * `body='Lorem says hello'`
  * `email='lorem@ipsum.edu'`

**Example Response:**
```Your feedback was retrieved```

**Error Handling:**
* 400: Invalid request if name, body, or email isn't passed in.

## *POST /loyal*
**Returned Data Format**: Plain Text

**Description:** 
Sends information to the service for a "Join Loyalty Program" endpoint, including the name of the user,
their email, their phone number, and their age. Returns a response about whether the information was
successfully sent.

**Supported Parameters**
* POST body parameters: 
  * `name` (required) - name of customer
  * `phone` (required) - phone number of customer
  * `email` (required) - email of customer
  * `age` (required) - age of customer

**Example Request:** `/loyal`
* POST body parameters: 
  * `name='John Doe'`
  * `email='lorem@ipsum.edu'`
  * `phone='123-456-7890'`
  * `age='2`

**Example Response:**
```Thanks for being a loyal customer!```

**Error Handling:**
* 400: Invalid request if name, email, phone, or age isn't passed in.

## *POST /addCart*
**Returned Data Format**: Plain Text

**Description:** 
Adds a product to the cart endpoint. Returns a response about whether the item was
successfully added.

**Supported Parameters**
* POST body parameters: 
  * `product_name` (required) - name of product

**Example Request:** `/addCart`
* POST body parameters: 
  * `product_name='darup'`

**Example Response:**
```Added item to cart!```

**Error Handling:**
* 400: Invalid request if product name isn't passed in.

## *POST /removeCart*
**Returned Data Format**: Plain Text

**Description:** 
Removes a product from the cart endpoint. Returns a response about whether the item was
successfully removed.

**Supported Parameters**
* POST body parameters: 
  * `product_name` (required) - name of product

**Example Request:** `/removeCart`
* POST body parameters: 
  * `product_name='darup'`

**Example Response:**
```Added item to cart!```

**Error Handling:**
* 400: Invalid request if product name isn't passed in.
* 400: Invalid request if the product isn't present in the cart.