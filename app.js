/* Neha Dalia, CS 132, Spring 2022. Restored for a local portfolio demo in 2026. */
"use strict";
const fsp = require("node:fs/promises");
const path = require("node:path");
const globby = require("globby");
const express = require("express");
const multer = require("multer");
const app = express();
const dataDir = process.env.DATA_DIR || path.join(__dirname, ".data");
let writes = Promise.resolve();

app.disable("x-powered-by");
app.use(express.urlencoded({ extended: false, limit: "16kb" }));
app.use(express.json({ limit: "16kb" }));
app.use(multer({ limits: { fields: 8, fieldSize: 4096 } }).none());
app.use(express.static(path.join(__dirname, "public")));

async function initializeData() {
  await fsp.mkdir(dataDir, { recursive: true });
  for (const name of ["cart", "feedback", "loyal"]) {
    try {
      await fsp.copyFile(path.join(__dirname, "data", name + ".json"),
        path.join(dataDir, name + ".json"), require("node:fs").constants.COPYFILE_EXCL);
    } catch (err) {
      if (err.code !== "EEXIST") throw err;
    }
  }
}

function invalid(message) {
  const err = new Error(message);
  err.status = 400;
  return err;
}

function text(value, field, max = 4096) {
  if (typeof value !== "string" || !value.trim() || value.length > max) {
    throw invalid("Pass in a valid " + field + ".");
  }
  return value.trim();
}

function identifier(value, field) {
  const result = text(value, field, 64);
  if (!/^[a-z][a-z0-9-]*$/.test(result)) throw invalid("Invalid " + field + ".");
  return result;
}

const route = (fn) => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
const read = async (name) => JSON.parse(await fsp.readFile(path.join(dataDir, name + ".json"), "utf8"));
function update(name, change) {
  const operation = writes.then(async () => {
    const data = await read(name);
    change(data);
    const file = path.join(dataDir, name + ".json");
    await fsp.writeFile(file + ".tmp", JSON.stringify(data, null, 2) + "\n");
    await fsp.rename(file + ".tmp", file);
  });
  writes = operation.catch(() => {}); // A rejected request must not block later writes.
  return operation;
}

async function products(pattern = "products/*/*") {
  const directories = await globby(pattern, { cwd: __dirname, onlyDirectories: true });
  const result = {};
  for (const directory of directories.sort()) {
    const images = await globby(directory + "/*.(png|jpg|jpeg|webp|avif)", { cwd: __dirname });
    const info = JSON.parse(await fsp.readFile(path.join(__dirname, directory, "info.json"), "utf8"));
    result[directory] = { img: images[0], info };
  }
  return result;
}

async function productName(value) {
  const name = identifier(value, "product name");
  if (!Object.keys(await products("products/*/" + name)).length) throw invalid("Unknown product.");
  return name;
}

app.get("/all", route(async (req, res) => res.json(await products())));
app.get("/category", route(async (req, res) => {
  const category = identifier(req.query.color, "color category");
  if (!["beige", "blue", "gray"].includes(category)) throw invalid("Unknown color category.");
  res.json(await products("products/" + category + "/*"));
}));
app.get("/product", route(async (req, res) => {
  const name = await productName(req.query.product_name);
  res.json(await products("products/*/" + name));
}));
app.get("/faq", route(async (req, res) => {
  res.json(JSON.parse(await fsp.readFile(path.join(__dirname, "data/faq.json"), "utf8")));
}));
app.get("/cart", route(async (req, res) => res.json(await read("cart"))));
app.post("/feedback", route(async (req, res) => {
  const feedback = {
    name: text(req.body.name, "name", 120),
    email: text(req.body.email, "email", 254),
    body: text(req.body.body, "feedback")
  };
  await update("feedback", (data) => data.push(feedback));
  res.type("text").send("Your feedback was received.");
}));
app.post("/loyal", route(async (req, res) => {
  const name = text(req.body.name, "name", 120);
  const entry = {
    email: text(req.body.email, "email", 254),
    phone_number: text(req.body.phone, "phone number", 40),
    age: text(req.body.age, "age", 3)
  };
  if (["__proto__", "constructor", "prototype"].includes(name)) throw invalid("Invalid name.");
  await update("loyal", (data) => { data[name] = entry; });
  res.type("text").send("Thanks for being a loyal customer!");
}));
app.post("/addCart", route(async (req, res) => {
  const name = await productName(req.body.product_name);
  await update("cart", (data) => { data[name] = (data[name] || 0) + 1; });
  res.type("text").send("Added item to cart!");
}));
app.post("/removeCart", route(async (req, res) => {
  const name = await productName(req.body.product_name);
  await update("cart", (data) => {
    if (!data[name]) throw invalid("This item isn't present in the cart.");
    if (--data[name] === 0) delete data[name];
  });
  res.type("text").send("Removed item from cart!");
}));
app.use((err, req, res, next) => {
  const status = err.status === 400 || err instanceof multer.MulterError ? 400 : 500;
  if (status === 500) console.error("Request failed:", err.message);
  res.status(status).type("text").send(status === 400 ? err.message : "Unable to complete this request.");
});

if (require.main === module) {
  initializeData().then(() => {
    const port = process.env.PORT || 8000;
    app.listen(port, "127.0.0.1", () => console.log("Ethereal Sofas: http://127.0.0.1:" + port));
  }).catch((err) => { console.error(err.message); process.exitCode = 1; });
}
module.exports = { app, initializeData };
