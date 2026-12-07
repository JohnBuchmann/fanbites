import { logger } from "firebase-functions";
import { defineSecret, defineString } from "firebase-functions/params";
import { onRequest } from "firebase-functions/v2/https";

import { db } from "../firestore";
import type {
  PromoReportReason,
  PromoReportRequest,
  PromoReportResponse,
  PromoRule,
  Team,
  TriggeredPromo,
} from "../types";
import { EmailRateLimitError, sendReportEmail } from "./email";

const apiKey = defineSecret("RESEND_API_KEY");
const sender = defineString("PROMO_REPORT_FROM");
const recipient = defineString("PROMO_REPORT_TO");
const reasons = new Set<PromoReportReason>([
  "missing_promo",
  "incorrect_details",
  "unavailable",
  "not_honored",
  "broken_link",
  "other",
]);
const idPattern = /^[a-zA-Z0-9_-]{1,200}$/;
const requestIdPattern = /^[a-zA-Z0-9_-]{16,100}$/;

interface ReportDependencies {
  read: (collection: string, id: string) => Promise<unknown>;
  send: (
    report: PromoReportRequest,
    rule: PromoRule | undefined,
    team: Team,
    trigger: TriggeredPromo | undefined,
  ) => Promise<void>;
}

interface ReportHttpRequest {
  method: string;
  contentType: string;
  size: number;
  body: unknown;
}

type Result = { status: number; body: PromoReportResponse | { error: string } };

// parses the request body and validates it
function parseReport(value: unknown): PromoReportRequest | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  const data = value as Record<string, unknown>;
  if (
    Object.keys(data).some(
      (key) =>
        ![
          "requestId",
          "ruleId",
          "teamId",
          "triggeredPromoId",
          "reason",
          "notes",
        ].includes(key),
    )
  )
    return;
  if (data.teamId !== undefined) {
    if (typeof data.teamId !== "string" || !idPattern.test(data.teamId) ||
      data.ruleId !== undefined || data.triggeredPromoId !== undefined ||
      !["missing_promo", "other"].includes(data.reason as string)) return;
  } else if (typeof data.ruleId !== "string" || !idPattern.test(data.ruleId)) return;
  if (
    typeof data.requestId !== "string" ||
    !requestIdPattern.test(data.requestId)
  )
    return;
  if (
    typeof data.reason !== "string" ||
    !reasons.has(data.reason as PromoReportReason)
  )
    return;
  if (
    data.triggeredPromoId !== undefined &&
    (typeof data.triggeredPromoId !== "string" ||
      !idPattern.test(data.triggeredPromoId))
  )
    return;
  if (
    data.notes !== undefined &&
    (typeof data.notes !== "string" || data.notes.length > 1000)
  )
    return;
  return {
    requestId: data.requestId,
    ruleId: data.ruleId as string | undefined,
    teamId: data.teamId as string | undefined,
    triggeredPromoId: data.triggeredPromoId as string | undefined,
    reason: data.reason as PromoReportReason,
    notes: (data.notes as string | undefined)?.trim() ?? "",
  };
}

// creates a handler for the report endpoint
export function createReportHandler(deps: ReportDependencies) {
  let windowStart = 0;
  let requests = 0;
  return async (request: ReportHttpRequest): Promise<Result> => {
    const error = (status: number, code: string): Result => ({
      status,
      body: { error: code },
    });
    if (request.method !== "POST") return error(405, "method_not_allowed");
    if (
      request.contentType.split(";")[0].trim().toLowerCase() !==
      "application/json"
    )
      return error(415, "invalid_content_type");
    if (request.size > 8192) return error(413, "payload_too_large");
    const report = parseReport(request.body);
    if (!report) return error(400, "invalid_report");
    const now = Date.now();
    if (now - windowStart >= 60_000) {
      windowStart = now;
      requests = 0;
    }
    if (++requests > 60) return error(429, "rate_limited");
    try {
      if (report.teamId) {
        const team = await deps.read("teams", report.teamId) as Team | undefined;
        if (!team) return error(404, "promo_not_found");
        await deps.send(report, undefined, team, undefined);
        return { status: 200, body: { sent: true } };
      }
      if (!report.ruleId) return error(400, "invalid_report");
      const rule = (await deps.read("promoRules", report.ruleId)) as
        | PromoRule
        | undefined;
      if (
        !rule ||
        typeof rule.teamId !== "string" ||
        !idPattern.test(rule.teamId)
      )
        return error(404, "promo_not_found");
      const team = (await deps.read("teams", rule.teamId)) as Team | undefined;
      if (!team) return error(404, "promo_not_found");
      const trigger = report.triggeredPromoId
        ? ((await deps.read("triggeredPromos", report.triggeredPromoId)) as
            | TriggeredPromo
            | undefined)
        : undefined;
      if (
        report.triggeredPromoId &&
        (!trigger ||
          trigger.ruleId !== report.ruleId ||
          trigger.teamId !== rule.teamId)
      ) {
        return error(404, "promo_not_found");
      }
      await deps.send(report, rule, team, trigger);
      return { status: 200, body: { sent: true } };
    } catch (cause) {
      const limited = cause instanceof EmailRateLimitError;
      logger.warn("Promo email request failed", {
        category: limited ? "rate_limited" : "send_failed",
      });
      return error(
        limited ? 429 : 503,
        limited ? "rate_limited" : "send_failed",
      );
    }
  };
}

const handleReport = createReportHandler({
  read: async (collection, id) =>
    (await db.collection(collection).doc(id).get()).data(),
  send: (report, rule, team, trigger) =>
    sendReportEmail(report, rule, team, trigger, {
      apiKey: apiKey.value(),
      from: sender.value(),
      to: recipient.value(),
    }),
});

export const submitPromoReport = onRequest(
  {
    secrets: [apiKey],
    cors: true,
    invoker: "public",
    timeoutSeconds: 20,
    maxInstances: 2,
    concurrency: 10,
  },
  async (request, response) => {
    response.set("Cache-Control", "no-store");
    const result = await handleReport({
      method: request.method,
      contentType: request.get("content-type") ?? "",
      size: request.rawBody.length,
      body: request.body,
    });
    if (result.status === 405) response.set("Allow", "POST, OPTIONS");
    if (result.status === 429) response.set("Retry-After", "60");
    response.status(result.status).json(result.body);
  },
);
