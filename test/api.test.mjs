import test from "node:test";
import assert from "node:assert/strict";
import { cleanProduct } from "../api.mjs";

const img = (n) => "/api/img/00000000-0000-4000-8000-" + String(n).padStart(12, "0");

test("keeps up to twelve valid images for each configured colour only", () => {
  const product = cleanProduct({
    id: 101,
    m: "Cotton shirt",
    p: 1200,
    sz: "S,M",
    clr: "লাল:#ff0000,নীল:#0000ff",
    imgs: [img(1)],
    cimgs: {
      "লাল": Array.from({ length: 12 }, (_, i) => img(i + 2)),
      "নীল": ["javascript:alert(1)", img(8)],
      "অন্য রং": [img(9)]
    }
  });
  assert.deepEqual(product.cimgs, {
    "লাল": Array.from({ length: 12 }, (_, i) => img(i + 2)),
    "নীল": [img(8)]
  });
  assert.deepEqual(product.imgs, [img(1)]);
});

test("legacy products without colour galleries remain valid", () => {
  const product = cleanProduct({
    id: 102,
    m: "Legacy item",
    p: 800,
    clr: "কালো:#111111",
    imgs: [img(10)]
  });
  assert.deepEqual(product.cimgs, {});
  assert.deepEqual(product.imgs, [img(10)]);
});

test("invalid products are rejected", () => {
  assert.equal(cleanProduct({ id: 103, m: "", p: 100 }), null);
  assert.equal(cleanProduct({ id: "104", m: "Invalid id", p: 100 }), null);
});

test("preserves the selected stock presentation mode and defaults unknown modes safely", () => {
  for (const stockMode of ["double-banner", "double-stock", "one-stock", "color-slider"]) {
    assert.equal(cleanProduct({ id: 200, m: "Mode item", p: 500, stockMode }).stockMode, stockMode);
  }
  assert.equal(cleanProduct({ id: 201, m: "Legacy item", p: 500, stockMode: "unknown" }).stockMode, "double-stock");
});
