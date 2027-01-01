import {expect,it} from "vitest";
import {detectGeneralConflicts,runDeterministicOfflineAnalysis as review,verifyAndGateSuggestion} from "../lib/deterministic";
import {RawAiSuggestionSchema} from "../lib/types";
import {applyReplyProposals,generateReplyProposals} from "../lib/reconcile";

it.each(["The study must guarantee that no reader can identify an employee.","A guest is prohibited from holding more than one ticket.","The analyst must not remove identifying details.","No priority rule has been established."])("preserves %s",text=>{
 const raw=RawAiSuggestionSchema.parse({projectTitle:"Test",summary:text,items:[{title:"Rule",detail:text,category:"constraint",sourceQuote:text,status:"confirmed"}]});
 expect(verifyAndGateSuggestion(text,raw,"gemini_verified").items[0].status).toBe(text.startsWith("No priority")?"missing":"confirmed");
});
it("finds an access cycle and links every edge to the conflict",()=>{
 const source=["The only route into the studio is through a gate requiring the blue pass.","The blue pass is stored inside the office.","The office can only be entered after visitors activate the terminal located inside the studio."];
 const conflicts=detectGeneralConflicts(source.join(" "));
 expect(conflicts.find(c=>c.title.includes("Circular"))?.evidence?.sort()).toEqual([...source].sort());
 expect(detectGeneralConflicts(source.join(" ").replace("inside the office","inside the lobby")).filter(c=>c.title.includes("Circular"))).toHaveLength(0);
});
it.each([[8,6,30,1],[5,6,30,0],[12,4,25,1]])("checks serial time %d × %d within %d",(n,t,limit,count)=>{
 const msg=`Each visitor must complete a ${t}-minute test. The session accommodates ${n} visitors. Only one visitor may use the instrument at a time. The session ends within ${limit} minutes.`;
 expect(review(msg).conflicts.filter(c=>c.id==="bounds-duration")).toHaveLength(count);
});
it("keeps genuine exclusions and explicit acceptance",()=>{
 const brief=review("No external hosting. Acceptance requires all records to match.");
 expect(brief.items.some(i=>i.status==="excluded")).toBe(true);
 expect(brief.items.some(i=>i.id==="missing-acceptance_criteria")).toBe(false);
});
it("keeps uncertain corrections out of the checklist",()=>{
 const b=review("Deliver the signed final report.");
 const text="Correction: the recipient has changed.";
 const next=applyReplyProposals(b,text,generateReplyProposals(b,text));
 expect(next.items.find(i=>i.detail===text)).toMatchObject({humanApproved:false,status:"unclear"});
});
it("requires review of a withdrawal and preserves unrelated conflicts",async()=>{
 const {applyReplyProposals,generateReplyProposals}=await import("../lib/reconcile");
 const b=review("Prepare a report.");
 b.conflicts=["named refusal list","data retention"].map((title,i)=>({
 id:String(i),title,severity:"critical",quoteA:title,quoteB:"disallowed",question:"Clarify "+title,affectedItemIds:[],spanAStart:null,spanAEnd:null,spanBStart:null,spanBEnd:null,resolutionNote:"",resolved:false
 }));
 const text="Management withdraws the named refusal list.";
 const proposals=generateReplyProposals(b,text);
 expect(proposals.find(p=>p.action==="resolve_conflict")).toMatchObject({accepted:false,targetId:"0"});
 expect(applyReplyProposals(b,text,proposals.map(p=>({...p,accepted:true}))).conflicts.map(c=>c.resolved)).toEqual([true,false]);
});
