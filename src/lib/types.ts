import { z } from "zod";

export const RequirementStatusSchema = z.enum([
  "confirmed",
  "unclear",
  "missing",
  "excluded",
  "future",
]);
export type RequirementStatus = z.infer<typeof RequirementStatusSchema>;

export const RequirementCategorySchema = z.enum([
  "deliverable",
  "feature",
  "constraint",
  "date",
  "budget",
  "responsibility",
  "dependency",
]);
export type RequirementCategory = z.infer<typeof RequirementCategorySchema>;

export const CommitmentStateSchema = z.enum([
  "client_committed",
  "unreviewed_draft",
  "conditional_future",
  "excluded_by_client",
  "unverified",
]);
export type CommitmentState = z.infer<typeof CommitmentStateSchema>;

export const RequirementIntentSchema = z.enum([
  "mandatory",
  "optional",
  "tentative",
  "conditional",
  "excluded",
]);
export type RequirementIntent = z.infer<typeof RequirementIntentSchema>;

export const ResolutionEventSchema = z.object({
  timestamp: z.string(),
  action: z.string(),
  source: z.enum(["initial", "client_reply", "manual_edit", "conflict_resolution", "guardrail"]),
  note: z.string(),
});
export type ResolutionEvent = z.infer<typeof ResolutionEventSchema>;

export const AuthorityLevelSchema = z.enum([
  "authorized_decision_maker",
  "non_authoritative_suggestion",
  "previous_project_reference",
  "untrusted_reference",
  "unspecified",
]);
export type AuthorityLevel = z.infer<typeof AuthorityLevelSchema>;

export const BriefItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  detail: z.string(),
  category: RequirementCategorySchema,
  status: RequirementStatusSchema,
  owner: z.enum(["freelancer", "client", "shared", "tbd"]).default("tbd"),
  sourceQuote: z.string().nullable().default(null),
  spanStart: z.number().int().nullable().default(null),
  spanEnd: z.number().int().nullable().default(null),
  sourceVersion: z.number().int().default(1),
  authorityLevel: AuthorityLevelSchema.default("unspecified"),
  intent: RequirementIntentSchema.default("mandatory"),
  commitment: CommitmentStateSchema.default("unverified"),
  humanApproved: z.boolean().default(false),
  conflictIds: z.array(z.string()).default([]),
  dependencies: z.array(z.string()).default([]),
  supersededBy: z.string().nullable().default(null),
  resolutionHistory: z.array(ResolutionEventSchema).default([]),
  guardrailReason: z.string().nullable().default(null),
  smells: z.array(z.string()).default([]),
  phase: z.string().nullable().default(null),
  minHours: z.number().nonnegative().nullable().default(null),
  maxHours: z.number().nonnegative().nullable().default(null),
});
export type BriefItem = z.infer<typeof BriefItemSchema>;

export const ConflictItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  severity: z.enum(["critical", "warning"]),
  evidence: z.array(z.string()).optional(),
  quoteA: z.string(),
  spanAStart: z.number().int().nullable().default(null),
  spanAEnd: z.number().int().nullable().default(null),
  quoteB: z.string(),
  spanBStart: z.number().int().nullable().default(null),
  spanBEnd: z.number().int().nullable().default(null),
  affectedItemIds: z.array(z.string()).default([]),
  question: z.string(),
  resolved: z.boolean().default(false),
  resolutionNote: z.string().default(""),
});
export type ConflictItem = z.infer<typeof ConflictItemSchema>;

export const ClarificationQuestionSchema = z.object({
  id: z.string(),
  priority: z.enum(["P0", "P1", "P2"]),
  reason: z.string(),
  question: z.string(),
  answered: z.boolean().default(false),
  clientAnswer: z.string().default(""),
});
export type ClarificationQuestion = z.infer<typeof ClarificationQuestionSchema>;

export const GuardrailEventSchema = z.object({
  id: z.string(),
  itemTitle: z.string(),
  rawStatus: RequirementStatusSchema,
  verifiedStatus: RequirementStatusSchema,
  rule: z.string(),
  explanation: z.string(),
});
export type GuardrailEvent = z.infer<typeof GuardrailEventSchema>;

export const RawAiSuggestionSchema = z.object({
  projectTitle: z.string().min(1),
  summary: z.string().min(1),
  items: z.array(
    z.object({
      title: z.string().min(1),
      detail: z.string().min(1),
      category: RequirementCategorySchema,
      status: RequirementStatusSchema,
      owner: z.enum(["freelancer", "client", "shared", "tbd"]).default("tbd"),
      sourceQuote: z.string().nullable().default(null),
      phase: z.string().nullable().default(null),
    })
  ),
  conflicts: z
    .array(
      z.object({
        title: z.string().min(1),
        severity: z.enum(["critical", "warning"]),
        quoteA: z.string().min(1),
        quoteB: z.string().min(1),
        question: z.string().min(1),
      })
    )
    .default([]),
  questions: z
    .array(
      z.object({
        priority: z.enum(["P0", "P1", "P2"]),
        reason: z.string().min(1),
        question: z.string().min(1),
      })
    )
    .default([]),
  statedBudgetInr: z.number().nonnegative().nullable().default(null),
  statedWorkingDays: z.number().positive().nullable().default(null),
});
export type RawAiSuggestion = z.infer<typeof RawAiSuggestionSchema>;

export interface BriefAnalysis {
  terms?: import("./terms").Terms;
  id: string;
  createdAt: string;
  mode: "gemini_verified" | "offline_deterministic";
  projectTitle: string;
  summary: string;
  originalText: string;
  redactedText: string;
  items: BriefItem[];
  conflicts: ConflictItem[];
  questions: ClarificationQuestion[];
  guardrails: GuardrailEvent[];
  statedBudgetInr: number | null;
  statedWorkingDays: number | null;
  clientReplyLog: ClientReplyEntry[];
  lockedVersion: LockedBaseline | null;
  aiNotice: string | null;
}

export interface ClientReplyEntry {
  id: string;
  timestamp: string;
  rawReply: string;
  notes: string;
  applied: boolean;
  changesAppliedCount?: number;
}

export interface ReplyProposal {
  id: string;
  action:
    | "review_terms"
    | "record_revision"
    | "confirm_item"
    | "exclude_item"
    | "add_confirmed"
    | "add_excluded"
    | "update_budget"
    | "update_deadline"
    | "resolve_conflict"
    | "answer_question"
    | "flag_tentative";
  targetId: string | null;
  label: string;
  evidenceQuote: string;
  newStatus?: RequirementStatus;
  numericValue?: number;
  accepted: boolean;
}

export interface LockedBaseline {
  version: number;
  lockedAt: string;
  fingerprint: string;
  clientApprovalQuote: string;
  confirmedItems: BriefItem[];
  exclusions: BriefItem[];
  statedBudgetInr: number | null;
  statedWorkingDays: number | null;
  hourlyRate: number;
}

export interface FreelancerParams {
  hourlyRate: number | null;
  hoursPerDay: number;
  availableDays: number | null;
  clientBudget: number | null;
}

export type FeasibilityVerdict = "Blocked" | "Renegotiate" | "Caution" | "Ready";

export interface FeasibilityResult {
  verdict: FeasibilityVerdict;
  reasons: string[];
  totalMinHours: number | null;
  totalMaxHours: number | null;
  availableHours: number | null;
  minCost: number | null;
  maxCost: number | null;
  estimatedItemsCount: number;
  totalActiveItemsCount: number;
  negotiationOptions: Array<{
    label: string;
    summary: string;
  }>;
}

export type ScopeChangeKind =
  | "new_scope"
  | "approved_change"
  | "proposed_change"
  | "removed_scope"
  | "modified_scope"
  | "rejected_change"
  | "unchanged_constraint"
  | "commercial_term";

export interface ScopeDeltaItem {
  id: string;
  title: string;
  sourceQuote: string;
  kind: ScopeChangeKind;
  approvalState: "approved" | "proposed" | "rejected" | "informational";
  clientApprovedAdditionalInr: number | null;
  unitQuantity?: number | null;
  unitPrice?: number | null;
  currency?: string;
  minHours: number | null;
  maxHours: number | null;
  accepted: boolean;
}
