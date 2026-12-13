import { isGreetingOrCasualQuery, isOffTopicForNavBot } from "./guardrails";
import { isGibberishOrAmbiguous } from "../routing/text-utils";
import { isQuestionLikeQuery } from "../routing/matcher";

/**
 * Observability keputusan NavBot (WS4): deteksi anomali navigasi yang
 * berasal dari query ter-suppression (sapaan/gibberish/off-topic/
 * pertanyaan), plus counter in-memory untuk metrik per proses.
 *
 * Counter bersifat per-instance (sama seperti rate limiter Fase 6) —
 * untuk alert lintas-instance, arahkan log `[nav-bot] ALERT` ke sistem
 * monitoring log yang sudah ada.
 */
export interface NavDecisionFields {
  status?: string;
  action?: string;
  reason?: string;
  source?: string;
  needsConfirmation?: boolean;
  terminalReply?: boolean;
}

export type NavNavigationAlertCode =
  | "NAVIGATE_FROM_TERMINAL_REPLY"
  | "NAVIGATE_FROM_SUPPRESSED_QUERY"
  | "LLM_NAVIGATE_FROM_SUPPRESSED_QUERY";

const EXPLICIT_ACTION_PATTERN =
  /\b(buka|membuka|pergi|arahkan|tambah|buat|create|add|input|isi|catat|daftarkan|bikin)\b/i;

function isAutoNavigation(fields: NavDecisionFields): boolean {
  return (
    fields.action === "navigate" ||
    fields.action === "open_form" ||
    (fields.status === "matched" && !fields.needsConfirmation)
  );
}

/**
 * Nilai navigasi-otomatis yang berasal dari query ter-suppression.
 * Mengembalikan null untuk navigasi sah (termasuk matched deterministik
 * dengan tujuan eksplisit dan saran berkonfirmasi).
 */
export function evaluateNavigationAlert(
  fields: NavDecisionFields,
  query: string
): NavNavigationAlertCode | null {
  if (!isAutoNavigation(fields)) return null;

  if (fields.terminalReply || fields.reason === "terminal_reply") {
    return "NAVIGATE_FROM_TERMINAL_REPLY";
  }

  const tokenCount = query.trim().split(/\s+/).filter(Boolean).length;
  const pureGreeting =
    tokenCount <= 3 && isGreetingOrCasualQuery(query) && !EXPLICIT_ACTION_PATTERN.test(query);
  const suppressed =
    pureGreeting ||
    isGibberishOrAmbiguous(query) ||
    isOffTopicForNavBot(query) ||
    isQuestionLikeQuery(query);

  if (!suppressed) return null;
  return fields.source === "llm"
    ? "LLM_NAVIGATE_FROM_SUPPRESSED_QUERY"
    : "NAVIGATE_FROM_SUPPRESSED_QUERY";
}

export interface NavBotDecisionMetrics {
  total: number;
  byAction: Record<string, number>;
  byReason: Record<string, number>;
  alerts: number;
  byAlert: Record<string, number>;
}

let metrics: NavBotDecisionMetrics = {
  total: 0,
  byAction: {},
  byReason: {},
  alerts: 0,
  byAlert: {},
};

function incrementInto(record: Record<string, number>, key: string) {
  record[key] = (record[key] ?? 0) + 1;
}

/** Catat satu keputusan (dan alert-nya bila ada) ke counter in-memory. */
export function recordNavDecision(
  fields: NavDecisionFields,
  query: string
): NavNavigationAlertCode | null {
  const alert = evaluateNavigationAlert(fields, query);
  metrics.total += 1;
  incrementInto(metrics.byAction, fields.action || fields.status || "unknown");
  if (fields.reason) incrementInto(metrics.byReason, fields.reason);
  if (alert) {
    metrics.alerts += 1;
    incrementInto(metrics.byAlert, alert);
  }
  return alert;
}

export function getNavBotDecisionMetrics(): NavBotDecisionMetrics {
  return JSON.parse(JSON.stringify(metrics)) as NavBotDecisionMetrics;
}

export function resetNavBotDecisionMetrics(): void {
  metrics = { total: 0, byAction: {}, byReason: {}, alerts: 0, byAlert: {} };
}
