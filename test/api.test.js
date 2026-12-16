"use strict";
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
let server, base, directory;
before(async () => {
  directory = await fs.mkdtemp(path.join(os.tmpdir(), "ethereal-test-"));
  process.env.DATA_DIR = directory;
  const { app, initializeData } = require("../app");
  await initializeData();
  await new Promise((resolve) => { server = app.listen(0, "127.0.0.1", resolve); });
  base = "http://127.0.0.1:" + server.address().port;
});
after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await fs.rm(directory, { recursive: true });
});
async function post(endpoint, data) {
  return fetch(base + endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
}
test("catalog and every product image are available", async () => {
  const catalog = await (await fetch(base + "/all")).json();
  assert.equal(Object.keys(catalog).length, 15);
  for (const product of Object.values(catalog)) {
    const image = product.img.split("/").pop();
    assert.equal((await fetch(base + "/imgs/" + image)).status, 200);
  }
});
test("invalid requests cannot alter cart or feedback", async () => {
  for (const endpoint of ["/category", "/product", "/category?color=../data", "/product?product_name=*"]) {
    assert.equal((await fetch(base + endpoint)).status, 400);
  }
  assert.equal((await post("/addCart", { product_name: "nonexistent" })).status, 400);
  assert.equal((await post("/feedback", {})).status, 400);
  assert.deepEqual(await (await fetch(base + "/cart")).json(), {});
  assert.deepEqual(JSON.parse(await fs.readFile(path.join(directory, "feedback.json"))), []);
});
test("concurrent cart changes persist and failed removal does not break later writes", async () => {
  const responses = await Promise.all(Array.from({ length: 10 }, () => post("/addCart", { product_name: "darup" })));
  assert.ok(responses.every((response) => response.status === 200));
  assert.deepEqual(await (await fetch(base + "/cart")).json(), { darup: 10 });
  for (let i = 0; i < 10; i++) assert.equal((await post("/removeCart", { product_name: "darup" })).status, 200);
  assert.equal((await post("/removeCart", { product_name: "darup" })).status, 400);
  assert.equal((await post("/addCart", { product_name: "darup" })).status, 200);
  assert.deepEqual(await (await fetch(base + "/cart")).json(), { darup: 1 });
});
