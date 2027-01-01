import { expect, it } from "vitest";
import { detectGeneralConflicts, runDeterministicOfflineAnalysis as review, verifyAndGateSuggestion } from "../lib/deterministic";
import { RawAiSuggestionSchema } from "../lib/types";
import { applyReplyProposals, generateReplyProposals } from "../lib/reconcile";

it.each([
  "Measure 812 kilometres of track.",
  "Our previous annual budget was ₹9,00,000.",
  "A ₹71,000 advance will be paid.",
  "The incentive bonus is ₹7,000.",
  "An additional one-time fee of ₹450 applies.",
  "Budget ₹10,000. Budget ₹19,000.",
  "A proposed budget of ₹800 is subject to approval.",
  "The rate is ₹70 per file.",
])("does not accept an ungrounded model total for %s", text => {
  const raw = RawAiSuggestionSchema.parse({projectTitle:"Review",summary:text,items:[],statedBudgetInr:812});
  expect(verifyAndGateSuggestion(text,raw,"gemini_verified").statedBudgetInr).toBeNull();
  expect(review(text).statedBudgetInr).toBeNull();
});

it("keeps paid and contingent amounts outside the agreed cap",()=>{
  const brief=review("Budget ₹76,000. Advance ₹25,000. Performance bonus ₹30,000.");
  expect(brief.statedBudgetInr).toBe(76000);
  expect(brief.conflicts).toHaveLength(0);
  for (const text of ["Advance paid ₹25,000.", "Historical reference only. Budget ₹3,000.", "An old email says: Budget ₹1,200."]) {
    const changes=generateReplyProposals(brief,text);
    expect(applyReplyProposals(brief,text,changes).statedBudgetInr).toBe(76000);
  }
});

it("replaying an accepted reply cannot restore superseded pricing",()=>{
  const base=review("We need a repair estimate.");
  const a="Budget is ₹6,500.", b="Budget is ₹9,000.";
  const props=generateReplyProposals(base,a);
  const first=applyReplyProposals(base,a,props);
  const second=applyReplyProposals(first,b,generateReplyProposals(first,b));
  expect(generateReplyProposals(second,a)).toEqual([]);
  expect(applyReplyProposals(second,a,props)).toBe(second);
  expect(second.statedBudgetInr).toBe(9000);
});

it("protects approval gates even when incorrectly labelled as exclusions",()=>{
  const text="The contractor must not issue receipts before receiving written approval.";
  const raw=RawAiSuggestionSchema.parse({projectTitle:"Review",summary:text,items:[
    {title:"Issue receipts",detail:text,status:"excluded",category:"feature",sourceQuote:text}]});
  expect(verifyAndGateSuggestion(text,raw,"gemini_verified").items[0]).toMatchObject({category:"dependency",status:"unclear",humanApproved:false});
});

it("compares compatible dimensions and preserves a feasible control",()=>{
  const text="Minimum installed capacity of 40 kW using exactly 12 identical motors. Each motor is rated at 3000 watts. No more than 18 square metres. Each motor occupies 2 square metres. No overlapping allowed.";
  const bounds=(s:string)=>detectGeneralConflicts(s).filter(c=>c.id.startsWith("bounds-"));
  expect(bounds(text)).toHaveLength(2);
  expect(bounds(text.replace("40 kW","36 kW").replace("18 square","24 square"))).toHaveLength(0);
});
it("checks a minimum labour cost against a stated cap",()=>{
  const text="Assessment requires at least 31 person-hours. Agreed rate ₹300 per hour. Maximum fee ₹9,000. All required hours must be paid at that rate.";
  expect(detectGeneralConflicts(text).some(c=>c.title==="Minimum fee exceeds cap")).toBe(true);
});
it("compares summed headcount against group capacity",()=>{
  const text="We approved three groups of 9 participants each. The roster is final:\nEast: 19 participants.\nWest: 10 participants.\nAll registered participants must attend.";
  expect(detectGeneralConflicts(text).some(c=>c.title==="Roster exceeds available places")).toBe(true);
});
