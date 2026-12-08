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

test("storefront brand is consistently Bostro Bhabna", async ({ page }) => {
  await expect(page).toHaveTitle(/বস্ত্র ভাবনা/);
  await expect(page.locator("#shopName .brand-bn")).toHaveText("বস্ত্র ভাবনা");
  await expect(page.locator("#heroBrand .brand-bn")).toHaveText("বস্ত্র ভাবনা");
  await expect(page.locator("#menuBrandName .brand-bn")).toHaveText("বস্ত্র ভাবনা");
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

test("hero rotates through four fashion scenes without text overlay", async ({ page }) => {
  await expect(page.locator("#heroArtwork .hero-banner-photo")).toHaveCount(1);
  await expect(page.locator("#heroArtwork .hero-banner-overlay")).toHaveCount(0);
  await expect(page.locator("#heroBox > .hero-copy #heroBrand")).toBeVisible();
  await expect(page.locator("#heroGo")).toBeVisible();
  await expect(page.locator("#heroSceneDots [data-hero-scene]")).toHaveCount(4);
  await page.locator('#heroSceneDots [data-hero-scene="2"]').click();
  await expect(page.locator("#heroArtwork")).toHaveAttribute("data-scene", "2");
  await expect(page.locator("#heroSceneDots [aria-current='true']")).toHaveAttribute("data-hero-scene", "2");
  await page.waitForTimeout(4700);
  await expect.poll(() => page.locator("#heroArtwork").getAttribute("data-scene")).not.toBe("2");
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


test("Humayra reference stylesheet is included in the published site and loaded last", async ({ page }) => {
  await expect(page.locator('link[href="/humayra-reference.css"]')).toHaveCount(1);
  const response = await page.request.get(new URL("/humayra-reference.css", page.url()).toString());
  expect(response.status()).toBe(200);
  const stylesheets = await page.locator('link[rel="stylesheet"]').evaluateAll(links => links.map(link => link.getAttribute("href")));
  expect(stylesheets.at(-1)).toBe("/humayra-reference.css");
});

test("hero rotates one unobstructed full-frame fashion image with brand copy below", async ({ page }) => {
  await expect(page.locator("#heroArtwork .hero-banner-photo")).toHaveCount(1);
  await expect(page.locator("#heroArtwork .hero-banner-overlay")).toHaveCount(0);
  await expect(page.locator("#heroBox > .hero-copy #heroBrand")).toBeVisible();
  await expect(page.locator("#heroGo")).toBeVisible();
  await expect(page.locator("#heroSceneDots [data-hero-scene]")).toHaveCount(4);
  const first = await page.locator("#heroArtwork").getAttribute("data-scene");
  await page.waitForTimeout(4700);
  await expect.poll(() => page.locator("#heroArtwork").getAttribute("data-scene")).not.toBe(first);
});

test("the banner below the hero contains four scenes, supports dot navigation, and auto-advances", async ({ page }) => {
  await expect(page.locator("#slides > div")).toHaveCount(4);
  await expect(page.locator("#dots [data-slide-to]")).toHaveCount(4);
  const start = await page.locator("#slides").evaluate(el => el.scrollLeft);
  await page.waitForTimeout(5100);
  await expect.poll(() => page.locator("#slides").evaluate(el => el.scrollLeft)).toBeGreaterThan(start);
  await page.locator('#dots [data-slide-to="3"]').click();
  await expect(page.locator('#dots [data-slide-to="3"]')).toHaveAttribute("aria-current", "true");
});

test("each stock display mode produces its own layout and swipeable colour rail", async ({ page }) => {
  const photo = n => "/api/img/00000000-0000-4000-8000-" + String(n).padStart(12, "0");
  await page.route("**/api/state", route => route.fulfill({
    status: 200, contentType: "application/json",
    body: JSON.stringify({ extra: [
      { id: 9101, b: "Mode test", m: "Double stock", p: 1200, t: "shirt", col: "#ff0000", stk: 5, stockMode: "double-stock", imgs: [photo(1)] },
      { id: 9102, b: "Mode test", m: "Double banner", p: 1300, t: "shirt", col: "#ff0000", stk: 5, stockMode: "double-banner", imgs: [photo(2), photo(3)] },
      { id: 9103, b: "Mode test", m: "One stock", p: 1400, t: "shirt", col: "#ff0000", stk: 5, stockMode: "one-stock", imgs: [photo(4)] },
      { id: 9104, b: "Mode test", m: "Color slider", p: 1500, t: "shirt", col: "#ff0000", stk: 5, stockMode: "color-slider", clr: "লাল:#ff0000,নীল:#0000ff,সবুজ:#00ff00", cimgs: { "লাল": [photo(5)], "নীল": [photo(6)], "সবুজ": [photo(7)] }, imgs: [photo(5)] },

    ] })
  }));
  await page.reload({ waitUntil: "domcontentloaded" });
  if (await page.locator("#more").isVisible()) await page.locator("#more").click();
  for (const [id, mode] of [[9101,"double-stock"],[9103,"one-stock"],[9104,"color-slider"]]) {
    await expect(page.locator('#grid [data-open="' + id + '"]')).toHaveAttribute("data-stock-mode", mode);
  }
  await expect(page.locator('#grid [data-open="9104"] .stock-color-slide')).toHaveCount(3);
  await expect(page.locator('#grid [data-open="9104"] .stock-color-track')).toHaveCSS("overflow-x", "auto");
  await expect(page.locator('#grid [data-open="9103"] .one-stock-photo')).toHaveCount(1);
  const wide = await page.locator('#grid [data-open="9103"]').evaluate(el => ({ start: getComputedStyle(el).gridColumnStart, width: el.getBoundingClientRect().width, gridWidth: el.parentElement.getBoundingClientRect().width }));
  expect(wide.start).toBe("1");
  expect(Math.abs(wide.width - wide.gridWidth)).toBeLessThan(2);
});

test("colour options are visual swatches and selecting one loads its matching photo gallery", async ({ page }) => {
  const redPhoto = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12'%3E%3Crect width='12' height='12' fill='%23ff0000'/%3E%3C/svg%3E";
  const bluePhoto = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12'%3E%3Crect width='12' height='12' fill='%230000ff'/%3E%3C/svg%3E";
  await page.route("**/api/state", route => route.fulfill({
    status: 200, contentType: "application/json",
    body: JSON.stringify({
      extra: [{
        id: 9001, b: "শার্ট", m: "কালার গ্যালারি টেস্ট", c: "new", imp: false,
        p: 1500, o: 0, t: "shirt", col: "#ff0000", sz: "M,L",
        clr: "লাল:#ff0000,নীল:#0000ff", fab: "কটন", fit: "রেগুলার",
        cat: "পুরুষ", stk: 10, r: 0, n: 0, imgs: [redPhoto],
        cimgs: { "লাল": [redPhoto], "নীল": [bluePhoto] }
      }]
    })
  }));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator('#grid [data-open="9001"]').click();
  const swatches = page.locator("#detail [data-cl]");
  await expect(swatches).toHaveCount(2);
  await expect(swatches.first()).toHaveText("");
  await expect(page.locator("#detail .detail-info-card")).not.toContainText("লাল");
  await expect(page.locator("#detail .detail-info-card")).not.toContainText("নীল");
  await expect(page.locator("#dmain img")).toHaveAttribute("src", redPhoto);
  await swatches.nth(1).click();
  await expect(page.locator('#detail [data-cl="নীল"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#dmain img")).toHaveAttribute("src", bluePhoto);
});

test("default customer benefits describe an online store instead of a physical showroom", async ({ page }) => {
  await expect(page.locator("#why")).toContainText("অনলাইনে সহজ অর্ডার");
  await expect(page.locator("#why")).toContainText("ফোন ও WhatsApp সহায়তা");
  await expect(page.locator("#why")).not.toContainText("শোরুমে সরাসরি দেখুন");
  await expect(page.locator("#why")).not.toContainText("কেন আমাদের শোরুম");
});

test("promotional banner keeps two images side-by-side without squeezing three tiles", async ({ page }) => {
  const slides = page.locator("#slides .poshak-default-banner");
  await expect(slides).toHaveCount(4);
  await expect(slides.first()).toHaveClass(/is-double/);
  await expect(slides.first().locator(".poshak-default-banner-art img")).toHaveCount(2);
  const geometry = await page.locator("#slides").evaluate(el => ({ width: el.clientWidth, children: [...el.children].map(x => x.getBoundingClientRect().width) }));
  expect(geometry.children.every(width => Math.abs(width - geometry.width) < 2)).toBeTruthy();
});

test("admin can choose one large promotional banner with plain Bengali guidance", async ({ page }) => {
  await page.route("**/api/login", route => route.fulfill({
    status: 200, contentType: "application/json",
    headers: { "set-cookie": "sid=mock-session; HttpOnly; Secure; SameSite=Strict; Path=/" },
    body: JSON.stringify({ ok: true, csrf: "mock-csrf-token" })
  }));
  for (let i = 0; i < 5; i++) await page.locator("#shopName").click({ delay: 40 });
  await page.locator("#pin").fill("test-admin-password");
  await page.locator('#sheet [data-do="login"]').click();
  await expect(page.locator("#admBadge")).toBeVisible();
  await page.locator("#admBadge").click();
  await page.locator('#sheet [data-s="slides"]').click();
  await expect(page.locator("#sheet")).toContainText("একটি বড় ছবি");
  await expect(page.locator("#sheet")).toContainText("দুটি ছবি পাশাপাশি");
  await expect(page.locator("#sheet")).toContainText("কালার স্লাইডার");
  await page.locator("#sl_layout").selectOption("single");
  await page.locator('#sheet [data-do="slsave"]').click();
  await expect(page.locator("#slides .poshak-default-banner-art img")).toHaveCount(4);
  expect(await page.locator("#slides .poshak-default-banner").evaluateAll(nodes => nodes.every(node => !node.classList.contains("is-double")))).toBeTruthy();
  await page.locator("#admBadge").click();
  await page.locator("#sheet [data-s=\"slides\"]").click();
  await page.locator("#sl_layout").selectOption("colors");
  await expect(page.locator("#sheet")).toContainText("১০–১২টি ছবি");
  await expect(page.locator("#sl_file")).toHaveAttribute("multiple", "");
  await page.locator("#sheet [data-do=\"slsave\"]").click();
  await expect(page.locator("#slides .poshak-default-banner .slide-color-track")).toHaveCount(4);
  await expect(page.locator("#slides .poshak-default-banner .slide-color-track img")).toHaveCount(8);
  await expect(page.locator("#slides .poshak-default-banner .slide-color-track").first()).toHaveCSS("overflow-x", "auto");
});

test("product prices stay fully visible inside narrow two-column cards", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.route("**/api/state", route => route.fulfill({
    status: 200, contentType: "application/json",
    body: JSON.stringify({ extra: [
      { id: 9201, b: "বস্ত্র ভবন", m: "দীর্ঘ নামের প্রিমিয়াম শার্ট", p: 987654321, o: 1234567890, t: "shirt", col: "#aabbcc", stk: 8, stockMode: "double-stock", imgs: [] },
      { id: 9202, b: "বস্ত্র ভবন", m: "প্রিমিয়াম পাঞ্জাবি", p: 1250, o: 1850, t: "shirt", col: "#aabbcc", stk: 8, stockMode: "double-stock", imgs: [] }
    ] })
  }));
  await page.reload({ waitUntil: "domcontentloaded" });
  for (const id of [9201, 9202]) {
    const card = page.locator('#grid [data-open="' + id + '"]');
    await expect(card).toBeVisible();
    const price = card.locator(".mt-auto > .flex.items-center > div").last();
    await expect(price).toBeVisible();
    const geometry = await price.evaluate(el => {
      const r = el.getBoundingClientRect();
      const card = el.closest(".stock-card").getBoundingClientRect();
      const style = getComputedStyle(el);
      return { left: r.left, right: r.right, cardLeft: card.left, cardRight: card.right, width: r.width, fontSize: style.fontSize, text: el.textContent.trim() };
    });
    expect(geometry.width).toBeGreaterThan(0);
    expect(geometry.left).toBeGreaterThanOrEqual(geometry.cardLeft + 1);
    expect(geometry.right).toBeLessThanOrEqual(geometry.cardRight - 1);
    expect(geometry.text.length).toBeGreaterThan(0);
  }
});
