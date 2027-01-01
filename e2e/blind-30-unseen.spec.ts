import { expect, test } from "@playwright/test";

const BASE_URL = process.env.E2E_BASE_URL || "http://localhost:3005";

interface UnseenCase {
  id: string;
  domain: string;
  message: string;
  expectConflict?: boolean;
  expectNoBudgetConflict?: boolean;
  expectExcluded?: boolean;
  expectNullInrBudget?: boolean;
  expectApprovalGate?: boolean;
}

const UNSEEN_30: UnseenCase[] = [
  { id: "X01", domain: "Catering", message: "Cater lunch for 180 delegates at ₹450 per plate plus ₹3,500 transport fee. No peanuts. Work is complete when trays are cleared.", expectNoBudgetConflict: true, expectExcluded: true },
  { id: "X02", domain: "Legal Translation", message: "Translate 35 patent filings from German to English by 15 September. Total budget $3,800 USD. Certified stamp required.", expectNullInrBudget: true },
  { id: "X03", domain: "Solar Installation", message: "Install 10 kW rooftop solar array for ₹4,20,000. Do not start installation until net-metering permit is approved.", expectApprovalGate: true },
  { id: "X04", domain: "Event Logistics", message: "Arrange 60 exhibition booths at ₹6,000 per booth. Additional charge of ₹12,000 for night unloading.", expectNoBudgetConflict: true },
  { id: "X05", domain: "Medical Clinic", message: "Prepare 500 patient intake folders in dark colour but not black. Inspect before acceptance.", expectExcluded: true },
  { id: "X06", domain: "Apparel Manufacturing", message: "Manufacture 300 polo shirts. Last time another supplier did ₹290 per shirt. Back print vendam.", expectNullInrBudget: true, expectExcluded: true },
  { id: "X07", domain: "Freight Forwarding", message: "Ship 4 temperature-controlled pallets from Chennai to Rotterdam. Budget €2,800 EUR. Proof of delivery required.", expectNullInrBudget: true },
  { id: "X08", domain: "Commercial Construction", message: "Paint 6 office floors by 25 October. Material cost alone is ₹3,20,000 while total budget is ₹2,50,000.", expectConflict: true },
  { id: "X09", domain: "Film Production", message: "Shoot 3-minute documentary. Do not book actors until casting shortlist is approved.", expectApprovalGate: true },
  { id: "X10", domain: "Agriculture Supply", message: "Supply 200 drip-irrigation kits at ₹1,200 per kit plus ₹4,500 delivery fee.", expectNoBudgetConflict: true },
  { id: "X11", domain: "Corporate Training", message: "Deliver 2-day safety workshop for 40 engineers. Written approval confirms completion. Budget ₹65,000." },
  { id: "X12", domain: "Eco Packaging", message: "Print 10,000 kraft cartons. Maybe add foil stamping in Phase 2. No plastic lamination.", expectExcluded: true },
  { id: "X13", domain: "Veterinary Clinic", message: "Build 8 stainless steel kennel enclosures. Final delivery on 12 November. No public launch before 24 November.", expectConflict: true },
  { id: "X14", domain: "Bakery Supply", message: "Supply 400 sourdough loaves weekly at ₹160 per loaf. Additional charge of ₹800 for refrigerated van.", expectNoBudgetConflict: true },
  { id: "X15", domain: "Warehouse Racking", message: "Install 30 pallet racks. Final framing depends on floor anchoring. Floor anchoring depends on final framing.", expectConflict: true },
  { id: "X16", domain: "Museum Exhibition", message: "Prepare 15 display plinths in premium stylish finish. Budget maximum ₹1,50,000. Total fixed fee is ₹2,20,000.", expectConflict: true },
  { id: "X17", domain: "HVAC Retrofit", message: "Replace 4 rooftop chiller units. Final delivery by 10 August 2027. Client will provide electrical specs on 18 August 2027.", expectConflict: true },
  { id: "X18", domain: "Book Publishing", message: "Typeset 280-page textbook. Hardcover edition nahi chahiye. Proofread before printing.", expectExcluded: true },
  { id: "X19", domain: "Fleet Branding", message: "Wrap 14 delivery vans in bright colour except red. Do not start printing until mockup is approved.", expectExcluded: true, expectApprovalGate: true },
  { id: "X20", domain: "Dental Lab", message: "Produce 50 zirconia crowns. I think we could maybe have around ₹1,20,000 for this.", expectNullInrBudget: true },
  { id: "X21", domain: "Hydroponics", message: "Install 12 vertical nutrient towers for ₹1,80,000. Phase 1 budget ₹1,00,000. Phase 2 budget ₹80,000.", expectNoBudgetConflict: true },
  { id: "X22", domain: "Wedding Floristry", message: "Arrange stage florals for 300 guests. Artificial flowers venam. Setup complete by 6 AM.", expectExcluded: true },
  { id: "X23", domain: "Drone Survey", message: "Survey 45 acres of farmland and deliver orthomosaic map. Budget £1,900 GBP.", expectNullInrBudget: true },
  { id: "X24", domain: "Cold-Chain Courier", message: "Deliver 25 vaccine coolers across 5 districts. Mandatory phone number required. Zero PII or personal data allowed.", expectConflict: true },
  { id: "X25", domain: "Textile Dyeing", message: "Dye 800 metres of organic linen. Last time previous vendor charged ₹95 per metre. Wait until shade card is approved.", expectNullInrBudget: true, expectApprovalGate: true },
  { id: "X26", domain: "Architectural Signage", message: "Fabricate 22 wayfinding plaques at ₹2,400 per plaque plus ₹2,500 installation fee.", expectNoBudgetConflict: true },
  { id: "X27", domain: "Soundproofing Studio", message: "Install acoustic foam and bass traps in 2 podcast rooms. Budget ₹1,40,000. Work is complete when noise floor hits -60 dB." },
  { id: "X28", domain: "School Furniture", message: "Supply 80 classroom benches at ₹3,200 per bench. Extra ₹6,000 for transport. No sharp steel edges.", expectNoBudgetConflict: true, expectExcluded: true },
  { id: "X29", domain: "Lab Calibration", message: "Calibrate 18 analytical balances in AED 9,500. Certificate of traceability required for sign-off.", expectNullInrBudget: true },
  { id: "X30", domain: "Community Theatre", message: "Build 3 movable stage backdrops. Confirmed: total budget is ₹95,000. Just an idea, I think we could maybe spend ₹1,60,000 instead.", expectNoBudgetConflict: true },
];

test.describe("Live Browser Verification — Architectural Fixes + 30 Unseen Scenarios", () => {
  test("UI E2E: Hard-blocked Version 1 Lock, /api/reconcile multi-turn reply, and unit-price scope change", async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto(BASE_URL, { waitUntil: "networkidle" });

    // 1. Submit conflicting brief -> Version 1 Lock MUST be disabled with inline conflict reason
    const msgInput = page.getByLabel("Client project request");
    await msgInput.fill(
      "Supply 200 printed banners. Final delivery on 10 May. No public launch before 20 May."
    );
    await page.getByRole("button", { name: "Review brief" }).click();
    await expect(page.getByText(/Conflicting statements/i)).toBeVisible({ timeout: 25000 });

    const lockBtn = page.getByRole("button", { name: /Lock version 1/i });
    await expect(lockBtn).toBeDisabled();
    await expect(page.getByText(/Resolve all \d+ open conflict/i)).toBeVisible();

    // 2. Reconcile client reply via live /api/reconcile (resolves conflict + adds Tanglish exclusion + derived budget)
    const replyBox = page.getByLabel("Client reply text");
    await replyBox.fill(
      "Confirm 250 banners at ₹400 each. Back print vendam. Final delivery on 20 May."
    );
    await page.getByRole("button", { name: "Reconcile reply" }).click();
    await expect(page.getByRole("button", { name: /Apply \d+ update/i })).toBeVisible({ timeout: 10000 });
    await page.getByRole("button", { name: /Apply \d+ update/i }).click();

    // After conflict is resolved via reply, lock version 1 becomes enabled
    await expect(lockBtn).toBeEnabled({ timeout: 10000 });
    await lockBtn.click();
    await expect(page.getByText(/Version 1 locked/i)).toBeVisible();

    // 3. Switch to Feasibility & changes -> verify unit-price add-on arithmetic (3 x ₹8,500 = ₹25,500)
    await page.getByRole("tab", { name: /Feasibility & changes/i }).click();
    const changeBox = page.getByLabel("New client change request");
    await changeBox.fill(
      "We approve adding 3 additional banners at ₹8,500 each. Deliver them with the second batch."
    );
    await page.getByRole("button", { name: /Compare against version 1/i }).click();
    await expect(page.getByText(/Approved unit-price delta: ₹25,500/i)).toBeVisible();
    await expect(page.getByText(/Schedule \/ constraint/i)).toBeVisible();

    // 4. Reload persistence check
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByText(/v1 locked/i).first()).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("30 Fresh Unseen Blind Scenarios via Live API (reporting live Gemini vs fallback transparently)", async ({ request }) => {
    test.setTimeout(180_000);
    let geminiVerifiedCount = 0;
    let offlineFallbackCount = 0;
    let totalLatencyMs = 0;
    const failures: string[] = [];

    for (const sc of UNSEEN_30) {
      const start = Date.now();
      const res = await request.post(`${BASE_URL}/api/analyze`, {
        headers: { "x-forwarded-for": `10.0.1.${UNSEEN_30.indexOf(sc) + 1}` },
        data: {
          originalText: sc.message,
          aiInputText: sc.message,
          useAi: true,
        },
      });
      const elapsed = Date.now() - start;
      totalLatencyMs += elapsed;

      if (res.status() !== 200) {
        failures.push(`${sc.id} (${sc.domain}): HTTP ${res.status()}`);
        continue;
      }

      const body = (await res.json()) as {
        analysis: {
          mode: "gemini_verified" | "offline_deterministic";
          statedBudgetInr: number | null;
          items: Array<{ status: string; category: string; title: string; detail: string }>;
          conflicts: Array<{ title: string }>;
        };
      };
      const a = body.analysis;
      if (a.mode === "gemini_verified") geminiVerifiedCount += 1;
      else offlineFallbackCount += 1;

      if (sc.expectConflict && a.conflicts.length === 0) {
        failures.push(`${sc.id} (${sc.domain}): expected conflict, got 0`);
      }
      if (sc.expectNoBudgetConflict && a.conflicts.some((c) => /budget/i.test(c.title))) {
        failures.push(`${sc.id} (${sc.domain}): false budget conflict raised`);
      }
      if (sc.expectExcluded && !a.items.some((i) => i.status === "excluded")) {
        failures.push(`${sc.id} (${sc.domain}): expected excluded item, got none`);
      }
      if (sc.expectNullInrBudget && a.statedBudgetInr !== null) {
        failures.push(`${sc.id} (${sc.domain}): expected null statedBudgetInr, got ${a.statedBudgetInr}`);
      }
      if (
        sc.expectApprovalGate &&
        !a.items.some((i) => i.status === "unclear" && i.category === "dependency")
      ) {
        failures.push(`${sc.id} (${sc.domain}): expected approval gate dependency item`);
      }
    }

    const avgLatencyMs = Math.round(totalLatencyMs / UNSEEN_30.length);
    console.log(
      `[UNSEEN-30 SUMMARY] total=${UNSEEN_30.length} gemini_verified=${geminiVerifiedCount} offline_fallback=${offlineFallbackCount} avg_latency_ms=${avgLatencyMs} failures=${failures.length}`
    );
    expect(failures).toEqual([]);
  });
});
