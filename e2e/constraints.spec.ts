import {expect,test} from "@playwright/test";
test("network failure is visible and edited nested conditions survive reload",async({page})=>{
  await page.goto("/");
  await page.route("**/api/analyze",r=>r.abort("internetdisconnected"));
  const input=page.getByLabel("Client project request");
  const message="Prepare the review report for the association.";
  await input.fill(message);
  await page.getByRole("button",{name:"Review brief"}).click();
  await expect(page.locator(".guide [role=status]")).toContainText(/offline/i);
  const detail=page.getByLabel(/^Details for Requested deliverable/).first();
  const nested="Include all teams except visitors, unless a visitor holds a guest pass.";
  await detail.fill(nested);
  await expect(detail).toHaveValue(nested);
  await page.reload();
  await expect(input).toHaveValue(message);
  await expect(detail).toHaveValue(nested);
  await expect(page.locator(".guide [role=status]")).toContainText(/offline/i);
});
test("interdependent resources and serial bottlenecks block locking",async({page})=>{
  await page.goto("/");
  await page.getByLabel("Client project request").fill("Design a studio. The only route into the studio is through a door requiring the blue pass. The blue pass is permanently stored inside the office. The office can only be entered after visitors activate the terminal located inside the studio. Every visitor must complete a six-minute individual task. The event accommodates eight visitors. Only one visitor can use the station at a time. The event must end within 30 minutes.");
  await page.getByRole("button",{name:"Review brief"}).click();
  await expect(page.getByText("Minimum duration exceeds the time limit",{exact:true})).toBeVisible();
  await expect(page.getByText("Circular task dependency",{exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:/Lock version 1/i})).toBeDisabled();
});
