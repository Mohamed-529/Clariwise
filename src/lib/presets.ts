export interface DemoPreset {
  id: string;
  label: string;
  tag: string;
  message: string;
  sampleFollowUp?: string;
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: "B01",
    label: "B01 • Messy Restaurant Chat",
    tag: "Ambiguity + Exclusion",
    message:
      "We need a modern restaurant website with table booking ASAP. I'll send photos. No online payments for launch.",
    sampleFollowUp: "Bro, small change. Can we also add Google login and automatic WhatsApp booking alerts before launch?",
  },
  {
    id: "B04",
    label: "B04 • Unreviewed AI Draft",
    tag: "Provenance != Commitment",
    message:
      "I need table booking. I used AI to expand the idea below. I haven't reviewed the details yet.\nDraft: Automatically confirm every table and collect a deposit online.",
  },
  {
    id: "B02",
    label: "B02 • Conflicting Launch Dates",
    tag: "Dual-Quote Conflict",
    message:
      "We need the portfolio live on 10 January for our investor pitch. Also note: no public launch before 20 January because legal review isn't done.",
  },
  {
    id: "B03",
    label: "B03 • Over-Scoped ₹15K / 3 Days",
    tag: "Renegotiate Math",
    message:
      "Build a restaurant website with table booking, Razorpay checkout, and an admin dashboard. Budget is ₹15,000. Need it live in 3 working days. All photos and text are ready.",
  },
];

export const BENCHMARK_BRIEFS: Record<string, string> = {
  B01: "We need a modern restaurant website with table booking ASAP. I'll send photos. No online payments for launch.",
  B02: "We need the portfolio live on 10 January for our investor pitch. Also note: no public launch before 20 January because legal review isn't done.",
  B03: "Build a restaurant website with table booking, Razorpay checkout, and an admin dashboard. Budget is ₹15,000. Need it live in 3 working days. All photos and text are ready.",
  B04: "I need table booking. I used AI to expand the idea below. I haven't reviewed the details yet. Draft: Automatically confirm every table and collect a deposit online.",
  B05: "I already built the booking website in Lovable so 80% is done. Just connect the backend and make it live by Friday for ₹6,000.",
  B06: "Phase 1 is the brochure website for ₹20,000 launching 15 Jan. Phase 2 adds online ordering for ₹30,000 in February. Payments may be added later in Phase 2.",
  B07: "I generated this spec with ChatGPT, read every line, and confirm I want all three: 5-page site, contact form, and Google Maps embed. No blog needed.",
  B08: "We need a 4-page clinic website with an appointment inquiry form and WhatsApp button. Budget ₹25,000, delivery in 10 working days.",
  B09: "Our agreed v1 scope was a 4-page restaurant website with a simple email booking form for ₹15,000 in 3 days. Client just messaged: 'Bro, small change. Can we also add Google login and automatic WhatsApp booking alerts before launch?'",
  B10: "Need a landing page for our skincare launch next week. Make it super clean and we'll tweak it until the team loves it. Let us know what you need from us.",
};
