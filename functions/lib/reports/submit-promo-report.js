"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitPromoReport = void 0;
exports.createReportHandler = createReportHandler;
const firebase_functions_1 = require("firebase-functions");
const params_1 = require("firebase-functions/params");
const https_1 = require("firebase-functions/v2/https");
const firestore_1 = require("../firestore");
const email_1 = require("./email");
const apiKey = (0, params_1.defineSecret)("RESEND_API_KEY");
const sender = (0, params_1.defineString)("PROMO_REPORT_FROM");
const recipient = (0, params_1.defineString)("PROMO_REPORT_TO");
const reasons = new Set([
    "missing_promo",
    "incorrect_details",
    "unavailable",
    "not_honored",
    "broken_link",
    "other",
]);
const idPattern = /^[a-zA-Z0-9_-]{1,200}$/;
const requestIdPattern = /^[a-zA-Z0-9_-]{16,100}$/;
// parses the request body and validates it
function parseReport(value) {
    if (!value || typeof value !== "object" || Array.isArray(value))
        return;
    const data = value;
    if (Object.keys(data).some((key) => ![
        "requestId",
        "ruleId",
        "teamId",
        "triggeredPromoId",
        "reason",
        "notes",
    ].includes(key)))
        return;
    if (data.teamId !== undefined) {
        if (typeof data.teamId !== "string" || !idPattern.test(data.teamId) ||
            data.ruleId !== undefined || data.triggeredPromoId !== undefined ||
            !["missing_promo", "other"].includes(data.reason))
            return;
    }
    else if (typeof data.ruleId !== "string" || !idPattern.test(data.ruleId))
        return;
    if (typeof data.requestId !== "string" ||
        !requestIdPattern.test(data.requestId))
        return;
    if (typeof data.reason !== "string" ||
        !reasons.has(data.reason))
        return;
    if (data.triggeredPromoId !== undefined &&
        (typeof data.triggeredPromoId !== "string" ||
            !idPattern.test(data.triggeredPromoId)))
        return;
    if (data.notes !== undefined &&
        (typeof data.notes !== "string" || data.notes.length > 1000))
        return;
    return {
        requestId: data.requestId,
        ruleId: data.ruleId,
        teamId: data.teamId,
        triggeredPromoId: data.triggeredPromoId,
        reason: data.reason,
        notes: data.notes?.trim() ?? "",
    };
}
// creates a handler for the report endpoint
function createReportHandler(deps) {
    let windowStart = 0;
    let requests = 0;
    return async (request) => {
        const error = (status, code) => ({
            status,
            body: { error: code },
        });
        if (request.method !== "POST")
            return error(405, "method_not_allowed");
        if (request.contentType.split(";")[0].trim().toLowerCase() !==
            "application/json")
            return error(415, "invalid_content_type");
        if (request.size > 8192)
            return error(413, "payload_too_large");
        const report = parseReport(request.body);
        if (!report)
            return error(400, "invalid_report");
        const now = Date.now();
        if (now - windowStart >= 60000) {
            windowStart = now;
            requests = 0;
        }
        if (++requests > 60)
            return error(429, "rate_limited");
        try {
            if (report.teamId) {
                const team = await deps.read("teams", report.teamId);
                if (!team)
                    return error(404, "promo_not_found");
                await deps.send(report, undefined, team, undefined);
                return { status: 200, body: { sent: true } };
            }
            if (!report.ruleId)
                return error(400, "invalid_report");
            const rule = (await deps.read("promoRules", report.ruleId));
            if (!rule ||
                typeof rule.teamId !== "string" ||
                !idPattern.test(rule.teamId))
                return error(404, "promo_not_found");
            const team = (await deps.read("teams", rule.teamId));
            if (!team)
                return error(404, "promo_not_found");
            const trigger = report.triggeredPromoId
                ? (await deps.read("triggeredPromos", report.triggeredPromoId))
                : undefined;
            if (report.triggeredPromoId &&
                (!trigger ||
                    trigger.ruleId !== report.ruleId ||
                    trigger.teamId !== rule.teamId)) {
                return error(404, "promo_not_found");
            }
            await deps.send(report, rule, team, trigger);
            return { status: 200, body: { sent: true } };
        }
        catch (cause) {
            const limited = cause instanceof email_1.EmailRateLimitError;
            firebase_functions_1.logger.warn("Promo email request failed", {
                category: limited ? "rate_limited" : "send_failed",
            });
            return error(limited ? 429 : 503, limited ? "rate_limited" : "send_failed");
        }
    };
}
const handleReport = createReportHandler({
    read: async (collection, id) => (await firestore_1.db.collection(collection).doc(id).get()).data(),
    send: (report, rule, team, trigger) => (0, email_1.sendReportEmail)(report, rule, team, trigger, {
        apiKey: apiKey.value(),
        from: sender.value(),
        to: recipient.value(),
    }),
});
exports.submitPromoReport = (0, https_1.onRequest)({
    secrets: [apiKey],
    cors: true,
    invoker: "public",
    timeoutSeconds: 20,
    maxInstances: 2,
    concurrency: 10,
}, async (request, response) => {
    response.set("Cache-Control", "no-store");
    const result = await handleReport({
        method: request.method,
        contentType: request.get("content-type") ?? "",
        size: request.rawBody.length,
        body: request.body,
    });
    if (result.status === 405)
        response.set("Allow", "POST, OPTIONS");
    if (result.status === 429)
        response.set("Retry-After", "60");
    response.status(result.status).json(result.body);
});
