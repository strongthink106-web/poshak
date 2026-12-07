const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.route("https://images.pexels.com/**", route => route.abort());
  await page.route("**/api/state", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({ ofr: { on: "1", pop: "1" } })
  }));
  await page.route("**/api/me", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({ admin: false, csrf: "" })
  }));
  await page.route("**/api/orders", route => {
    if (route.request().method() === "POST") {
      return route.fulfill({
        status: 200, contentType: "application/json",
        body: JSON.stringify({ ok: true, confirmed: true, orderId: "BSB-TEST-0001", status: "received" })
      });
    }
    return route.continue();
  });
  page.on("pageerror", error => console.log("STOREFRONT_PAGE_ERROR:", error.message));
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#grid [data-open]")).not.toHaveCount(0, { timeout: 10000 });
  await page.waitForFunction(() => {
    const el = document.querySelector("#why>.space-y-3");
    return el && el.style.getPropertyValue("grid-template-columns").includes("repeat(2");
  }, null, { timeout: 10000 });
  await page.waitForTimeout(900);
  await expect(page.locator("#pop")).toBeHidden();
});

test("Bengali and English search both return matching products", async ({ page }) => {
  await page.locator('nav [data-n="search"]').click();
  await expect(page.locator("#q")).toBeFocused();
  await page.locator("#q").fill("পাঞ্জাবি");
  await expect(page.locator("#grid [data-open]")).not.toHaveCount(0);
  await page.locator("#q").fill("shirt");
  await expect(page.locator("#grid [data-open]")).not.toHaveCount(0);
  await page.locator("#q").fill("no-such-product-xyz");
  await expect(page.locator("#empty")).toBeVisible();
});

test("side-menu and bottom navigation work without exposing admin login", async ({ page }) => {
  await page.locator("#menuToggle").click();
  await expect(page.locator("#siteMenu")).toBeVisible();
  await expect(page.locator("#siteMenu").getByText("অ্যাডমিন প্যানেল")).toHaveCount(0);
  await page.locator('#siteMenu [data-menu="search"]').click();
  await expect(page.locator("#q")).toBeFocused();
  await page.locator('nav [data-n="home"]').click();
  await expect(page.locator("#siteMenu")).toBeHidden();
});

test("all product and content grids render in two columns", async ({ page }) => {
  const countColumns = el => new Set([...el.children].map(child => Math.round(child.getBoundingClientRect().left))).size;
  await page.locator("#why").evaluate(el => el.classList.remove("hidden"));
  const gridColumns = await page.locator("#grid").evaluate(countColumns);
  expect(gridColumns).toBe(2);
  const whyColumns = await page.locator("#why>.space-y-3").evaluate(countColumns);
  expect(whyColumns).toBe(2);
  const trustColumns = await page.locator("#trust .tr").evaluate(countColumns);
  expect(trustColumns).toBe(2);
  const offerColumns = await page.locator("#why").evaluate(() => {
    const probe = document.createElement("div");
    probe.className = "grid grid-cols-3";
    probe.style.width = "300px";
    probe.innerHTML = "<div></div><div></div><div></div><div></div>";
    document.body.appendChild(probe);
    const count = new Set([...probe.children].map(child => Math.round(child.getBoundingClientRect().left))).size;
    probe.remove();
    return count;
  });
  expect(offerColumns).toBe(2);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.locator("#grid").evaluate(countColumns)).toBe(2);
  expect(await page.locator("#why>.space-y-3").evaluate(countColumns)).toBe(2);
  expect(await page.locator("#trust .tr").evaluate(countColumns)).toBe(2);
});

test("customer sees a helpful order receipt and must press OK to dismiss it", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("cart2", JSON.stringify([
    { id: 0, sz: "M", cl: "নেভি", q: 1 }
  ])));
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("#grid [data-open]")).not.toHaveCount(0, { timeout: 10000 });
  await page.locator('nav [data-n="cart"]').click();
  await page.locator('#cartOrderForm input[name="name"]').fill("Test Customer");
  await page.locator('#cartOrderForm input[name="phone"]').fill("01712345678");
  await page.locator('#cartOrderForm select[name="deliveryArea"]').selectOption("শহরের মধ্যে");
  await page.locator('#cartOrderForm input[name="district"]').fill("ঢাকা");
  await page.locator('#cartOrderForm input[name="subdistrict"]').fill("ধানমন্ডি");
  await page.locator('#cartOrderForm textarea[name="address"]').fill("Test address, Dhaka");
  await page.locator('#cartOrderForm button[type="submit"]').click();
  await expect(page.locator("#sheet")).toBeVisible();
  await expect(page.locator("#sheet")).toContainText("ফোন বা WhatsApp মেসেজের মাধ্যমে");
  await expect(page.locator("#sheet")).toContainText("BSB-TEST-0001");
  await expect(page.locator("#sheet")).not.toContainText(/MongoDB|Google Sheets|API|ডেটাবেস/);
  await page.locator("#sheet").click({ position: { x: 10, y: 10 } });
  await expect(page.locator("#sheet")).toBeVisible();
  await page.locator('#sheet [data-do="closeorder"]').click();
  await expect(page.locator("#sheet")).toBeHidden();
});

test("contact sheet and bottom navigation never expose placeholder phone or WhatsApp links", async ({ page }) => {
  // Keep all six original actions visible; only hide invalid contact URLs.
  await expect(page.locator('nav [data-n="call"]')).toBeVisible();
  await expect(page.locator('nav [data-n="wa"]')).toBeVisible();
  await page.locator("#helpFab").click();
  await expect(page.locator("#sheet")).toContainText("যোগাযোগের তথ্য শিগগিরই যোগ করা হবে।");
  await expect(page.locator('#sheet a[href^="tel:"]')).toHaveCount(0);
  await expect(page.locator('#sheet a[href*="wa.me"]')).toHaveCount(0);
});

test("configured shop phone and WhatsApp numbers produce working contact actions", async ({ page }) => {
  await page.route("**/api/state", route => route.fulfill({
    status: 200, contentType: "application/json",
    body: JSON.stringify({
      ofr: { on: "1", pop: "1" },
      cfg: { tel: "01712345678", wa: "8801712345678", email: "shop@example.com", addr: "Dhaka, Bangladesh" }
    })
  }));
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("#grid [data-open]")).not.toHaveCount(0, { timeout: 10000 });
  await expect(page.locator('nav [data-n="call"]')).toBeVisible();
  await expect(page.locator('nav [data-n="wa"]')).toBeVisible();
  await page.locator("#helpFab").click();
  await expect(page.locator('#sheet a[href="tel:01712345678"]')).toHaveCount(1);
  await expect(page.locator('#sheet a[href*="wa.me/8801712345678"]')).toHaveCount(1);
  await expect(page.locator('#sheet a[href^="mailto:shop@example.com"]')).toHaveCount(1);
});

test("top search opens the shared product filter and returns matching products", async ({ page }) => {
  await page.locator("#searchToggle").click();
  await expect(page.locator("#filters")).toHaveClass(/search-mode/);
  await expect(page.locator("#q")).toBeFocused();
  await page.locator("#q").fill("shirt");
  await expect(page.locator("#grid [data-open]")).not.toHaveCount(0);
});

test("demo and internal setup notices are never exposed on the customer storefront", async ({ page }) => {
  await expect(page.locator("#demoBar")).toBeHidden();
  await page.locator("#menuToggle").click();
  await expect(page.locator("#siteMenu")).not.toContainText(/অ্যাডমিন|MongoDB|Google Sheets|API|ডেটাবেস/);
});

test("formatted phone and WhatsApp numbers are normalized before customer actions", async ({ page }) => {
  await page.route("**/api/state", route => route.fulfill({
    status: 200, contentType: "application/json",
    body: JSON.stringify({
      ofr: { on: "1", pop: "1" },
      cfg: { tel: "+880 1712-345678", wa: "880 1712-345678" }
    })
  }));
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator('nav [data-n="wa"]')).toBeVisible();
  await expect(page.locator('nav [data-n="call"]')).toBeVisible();
  await page.evaluate(() => {
    window.open = (url) => { window.__openedContactUrl = url; return null; };
  });
  await page.locator('nav [data-n="wa"]').click();
  await expect.poll(() => page.evaluate(() => window.__openedContactUrl))
    .toBe("https://wa.me/8801712345678");
});

test("bottom navigation always retains all six original actions", async ({ page }) => {
  await page.route("**/api/state", route => route.fulfill({
    status: 200, contentType: "application/json",
    body: JSON.stringify({ cfg: { tel: "", wa: "" } })
  }));
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("nav [data-n]")).toHaveCount(6);
  await expect(page.locator('nav [data-n="home"]')).toBeVisible();
  await expect(page.locator('nav [data-n="search"]')).toBeVisible();
  await expect(page.locator('nav [data-n="fav"]')).toBeVisible();
  await expect(page.locator('nav [data-n="cart"]')).toBeVisible();
  await expect(page.locator('nav [data-n="wa"]')).toBeVisible();
  await expect(page.locator('nav [data-n="call"]')).toBeVisible();
});

test("customer side menu does not expose the admin login entry", async ({ page }) => {
  await page.locator("#menuToggle").click();
  await expect(page.locator("#siteMenu")).not.toContainText("অ্যাডমিন প্যানেল");
  await expect(page.locator("#siteMenu [data-menu]")).toHaveCount(6);
});

test("admin can sign in, open order management, and submit a delivery status update", async ({ page }) => {
  await page.route("**/api/login", route => route.fulfill({
    status: 200, contentType: "application/json",
    headers: { "set-cookie": "sid=mock-session; HttpOnly; Secure; SameSite=Strict; Path=/" },
    body: JSON.stringify({ ok: true, csrf: "mock-csrf-token" })
  }));
  await page.route("**/api/orders/sync-pending", route => route.fulfill({
    status: 200, contentType: "application/json",
    body: JSON.stringify({ ok: true, checked: 0, synced: 0, failed: 0 })
  }));
  await page.route(url => url.pathname === "/api/orders" && url.searchParams.has("limit"), route => route.fulfill({
    status: 200, contentType: "application/json",
    body: JSON.stringify({ ok: true, orders: [{
      orderId: "BSB-TEST-0002", createdAt: "2026-12-07T10:00:00.000Z",
      status: "received", deliveryStatus: "pending_confirmation",
      customer: { name: "Test Customer", phone: "01712345678", deliveryArea: "শহরের মধ্যে", district: "ঢাকা", subdistrict: "ধানমন্ডি", area: "", address: "Test address" },
      items: [], subtotal: 1200, sheetSync: { status: "not_configured" }
    }] })
  }));
  let statusPayload = null, statusHeaders = null;
  await page.route(url => url.pathname === "/api/orders/BSB-TEST-0002/status", async route => {
    statusPayload = route.request().postDataJSON();
    statusHeaders = route.request().headers();
    await route.fulfill({
      status: 200, contentType: "application/json",
      body: JSON.stringify({ ok: true, orderId: "BSB-TEST-0002", deliveryStatus: statusPayload.status })
    });
  });

  for (let i = 0; i < 5; i++) await page.locator("#shopName").click({ delay: 40 });
  await page.locator("#pin").fill("test-admin-password");
  await page.locator('#sheet [data-do="login"]').click();
  await expect(page.locator("#admBadge")).toBeVisible();
  await page.locator("#admBadge").click();
  await page.locator('#sheet [data-s="orders"]').click();
  await expect(page.locator("#sheet")).toContainText("ফোনে নিশ্চিতকরণ বাকি");
  await page.locator("[data-status-select]").selectOption("confirmed");
  await page.locator('[data-order-status="BSB-TEST-0002"]').click();
  await expect.poll(() => statusPayload && statusPayload.status).toBe("confirmed");
  expect(statusHeaders["x-csrf-token"]).toBe("mock-csrf-token");
  expect(statusHeaders["content-type"]).toContain("application/json");
});

test("retrying a timed-out order reuses its idempotency key instead of duplicating the order", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("cart2", JSON.stringify([
    { id: 0, sz: "M", cl: "নেভি", q: 1 }
  ])));
  let calls = 0, requestIds = [];
  await page.route(url => url.pathname === "/api/orders" && url.search === "", async route => {
    if (route.request().method() !== "POST") return route.continue();
    calls++;
    requestIds.push(route.request().postDataJSON().requestId);
    if (calls === 1) {
      await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "যোগাযোগ বিচ্ছিন্ন হয়েছে" }) });
      return;
    }
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({
      ok: true, confirmed: true, orderId: "BSB-RETRY-0001", status: "received"
    }) });
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator('nav [data-n="cart"]').click();
  await page.locator('#cartOrderForm input[name="name"]').fill("Retry Customer");
  await page.locator('#cartOrderForm input[name="phone"]').fill("01712345678");
  await page.locator('#cartOrderForm select[name="deliveryArea"]').selectOption("শহরের মধ্যে");
  await page.locator('#cartOrderForm input[name="district"]').fill("ঢাকা");
  await page.locator('#cartOrderForm input[name="subdistrict"]').fill("ধানমন্ডি");
  await page.locator('#cartOrderForm textarea[name="address"]').fill("Test address");
  await page.locator('#cartOrderForm button[type="submit"]').click();
  await expect(page.locator("#cartOrderError")).toContainText("যোগাযোগ বিচ্ছিন্ন");
  await page.locator('#cartOrderForm button[type="submit"]').click();
  await expect(page.locator("#sheet")).toContainText("BSB-RETRY-0001");
  expect(calls).toBe(2);
  expect(requestIds[0]).toMatch(/^[0-9a-f-]{36}$/i);
  expect(requestIds[1]).toBe(requestIds[0]);
});


test("reference hero banner cycles through four coordinated fashion scenes", async ({ page }) => {
  const dots = page.locator("#heroSceneDots [data-hero-scene]");
  await expect(dots).toHaveCount(4);
  const initialTitle = await page.locator("#heroT").textContent();
  await dots.nth(1).click();
  await expect(page.locator("#heroL")).toHaveText("পুরুষদের কালেকশন");
  await expect(page.locator("#heroT")).toHaveText("স্মার্ট লুকে প্রতিদিন");
  await expect(page.locator("#heroT")).not.toHaveText(initialTitle || "");
  await expect(dots.nth(1)).toHaveAttribute("aria-pressed", "true");
});

test("the compact brand-story panel has three manually selectable auto-rotating scenes", async ({ page }) => {
  await expect(page.locator("#brandStory")).toBeVisible();
  const dots = page.locator("#storyDots [data-story]");
  await expect(dots).toHaveCount(3);
  await dots.nth(1).click();
  await expect(page.locator("#storyName")).toHaveText("নতুন কালেকশন");
  await expect(dots.nth(1)).toHaveClass(/is-active/);
});

test("product colour selection uses visual swatches without showing colour-name text", async ({ page }) => {
  await page.locator("#grid [data-open]").first().click();
  const swatches = page.locator("#detail .detail-colors .color-choice");
  await expect(swatches).toHaveCount(3);
  await expect(swatches.first()).toHaveText("");
  await swatches.nth(1).click();
  await expect(swatches.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#detail")).not.toContainText("উপলব্ধ রং");
});


test("online-only customer copy never advertises a physical showroom", async ({ page }) => {
  await page.route("**/api/state", route => route.fulfill({
    status: 200, contentType: "application/json",
    body: JSON.stringify({
      ofr: { on: "1", pop: "1" },
      txt: {
        "trust.3": "শোরুমে দেখে কিনুন",
        "why.t": "কেন আমাদের শোরুম",
        "why.1t": "শোরুমে সরাসরি দেখুন",
        "why.1d": "কাপড় ছুঁয়ে, রং মিলিয়ে, ট্রায়াল দিয়ে তবেই কিনুন।"
      },
      site: { story: { title: "আমাদের শোরুম" } }
    })
  }));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator("#why").evaluate(el => el.classList.remove("hidden"));
  await expect(page.locator("#trust")).not.toContainText("শোরুম");
  await expect(page.locator("#why")).not.toContainText("শোরুম");
  await expect(page.locator("#why")).not.toContainText("দোকানে");
  await expect(page.locator("#trust")).not.toContainText("দোকানে");
  await expect(page.locator("#why")).toContainText("ঘরে বসেই পছন্দের পোশাক অর্ডার করুন");
  await expect(page.locator("#storyName")).not.toContainText("শোরুম");
});
