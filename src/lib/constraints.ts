import type { ConflictItem } from "./types";
import { numberValue } from "./terms";

// A quantifier or prohibition within an obligation is not a request to
// remove the obligation. Missing policy and explicit exclusions stay distinct.
export function ruleKind(text:string) {
  if(/\b(?:no .{0,45}(?:priority|rule|decision|policy|order|method|deadline|budget)|no (?:priority|rule|decision|policy|order|method|deadline|budget)) (?:has been|is|was) (?:established|defined|specified|agreed|provided|set)\b/i.test(text))return "missing";
  if(/\b(?:ensure|guarantee|verify|confirm|require|prevent|protect)\w*\b[^.!?]{0,60}\b(?:no|not|never|without)\b|\b(?:no|not) (?:more|less|later|earlier|greater|fewer) than|\b(?:prohibited|barred|restricted) from\b|\bmust (?:not|never) (?:combine|remove|suppress|identify|reveal|disclose|exceed|share|publish|collect|retain|store|alter|access|apply)\b|\bno .{1,50} (?:may|can|shall) (?:be |ever )?\w+|\b(?:cannot|may not|must not) .*\b(?:more than|before|unless|until)\b/i.test(text)) return "constraint";
  return null;
}

export function accessEdges(sentence:string) {
  const patterns = [
    /\bonly (?:route|path|way|entrance|access) (?:to|into) (.+?) (?:is|requires) .{0,90}?(?:requiring|requires|using|with|needs) (.+?)$/i,
    /^(.+?) (?:is|are) (?:permanently |only )?(?:stored|located|kept|held|locked) (?:inside|within|in) (.+)$/i,
    /^(.+?) can only be (?:entered|accessed|opened|activated|reached|unlocked) (?:after|using|with|by) (.+)$/i,
  ];
  const result:{from:string;to:string;sentence:string}[]=[];
  for(const pattern of patterns){
    const pair=sentence.match(pattern);
    if(!pair)continue;
    const clean=(s:string)=>s.replace(/^(?:\w+ )?(?:activate|obtain|open|unlock|collect|use) /i,"").replace(/[.!?]+$/,"").trim();
    const from=clean(pair[1]);
    const [to,container]=clean(pair[2]).split(/ (?:located|stored|printed|held|kept) (?:inside|within|on|in) (?:the (?:reverse|back|front) of )?/i);
    if(!from||!to)continue;
    result.push({from,to,sentence});
    if(container)result.push({from:to,to:container,sentence});
    break;
  }
  return result;
}

export function sequentialLimit(source:string):ConflictItem[] {
  const lines=source.split(/(?<=[.!?])\s+|\n+/).filter(s=>!/(?:optional|maybe|previously|cancelled|could instead)/i.test(s));
  function single(re:RegExp, numericGroup=1) {
    const hits=lines.flatMap(line=>{const match=line.match(re);return match && numberValue(match[numericGroup])>0?[{line,match}]:[]});
    return hits.length===1?hits[0]:null;
  }
  const step=single(/\b(?:each|every) (\w+) (?:must|shall|has to) .{0,45}?\b(\w+)[ -](minute|hour)s?\b/i,2);
  const deadline=single(/\b(?:within|at most|no more than|limited to) (\w+) (minutes?|hours?)\b/i);
  if(!step||!deadline||deadline.line===step.line)return [];
  const noun=step.match[1];
  const group=single(new RegExp("\\b(\\w+) "+noun+"s\\b","i"));
  const serial=single(new RegExp("(?:only |at most )(\\w+) "+noun+"s?\\b.*(?:at a time|simultaneously|at once)","i"));
  if(!group||!serial||/\b(?:multiple|parallel|simultaneous) (?:stations|resources|lines)\b/i.test(source))return [];
  const minutes=(s:string,u:string)=>numberValue(s)*(/^hour/i.test(u)?60:1);
  const n=numberValue(group.match[1]), lanes=numberValue(serial.match[1]), unit=minutes(step.match[2],step.match[3]);
  const max=minutes(deadline.match[1],deadline.match[2]);
  if(Math.min(n,lanes,unit,max)<=0)return [];
  const min=Math.ceil(n/lanes)*unit;
  if(min<=max)return [];
  const a=source.indexOf(step.line),b=source.indexOf(deadline.line);
  return [{id:"bounds-duration",title:"Minimum duration exceeds the time limit",severity:"critical",
    quoteA:step.line,quoteB:deadline.line,spanAStart:a,spanAEnd:a+step.line.length,spanBStart:b,spanBEnd:b+deadline.line.length,
    evidence:[group.line,serial.line],affectedItemIds:[],resolved:false,resolutionNote:"",
    question:`At ${lanes} at a time, ${n} × ${unit} minutes needs at least ${min} minutes. Can the ${max}-minute limit or concurrency change?`}];
}
