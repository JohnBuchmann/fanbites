"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailRateLimitError = void 0;
exports.sendReportEmail = sendReportEmail;
const node_crypto_1 = require("node:crypto");
class EmailRateLimitError extends Error {
}
exports.EmailRateLimitError = EmailRateLimitError;
const reasonLabels = {
    missing_promo: "Missing promo",
    incorrect_details: "Incorrect details",
    unavailable: "Expired or unavailable",
    not_honored: "Not honored",
    broken_link: "Broken claim link",
    other: "Other",
};
async function sendReportEmail(report, rule, team, trigger, config) {
    if (!config.apiKey ||
        !config.from ||
        !config.to ||
        /[\r\n]/.test(config.from + config.to)) {
        throw new Error("Email configuration unavailable");
    }
    const payload = JSON.stringify({
        from: config.from,
        to: [config.to],
        subject: "FanBites: problem reported",
        text: [
            `Reason: ${reasonLabels[report.reason]}`,
            `Team: ${team.city} ${team.name}`,
            ...(rule ? [
                `Restaurant: ${rule.restaurant}`,
                `Reward: ${rule.reward}`,
                `Rule: ${report.ruleId}`,
                `Trigger: ${rule.triggerDescription}`,
                `Claim instructions: ${rule.claimDeadline}`,
            ] : [`Team ID: ${report.teamId}`, 'No promo listed in the app.']),
            ...(trigger
                ? [
                    `Occurrence: ${report.triggeredPromoId}`,
                    `Game: ${trigger.gameInfo}`,
                    `Claim by: ${trigger.claimBy}`,
                ]
                : []),
            "",
            "Notes:",
            report.notes || "(none)",
        ].join("\n"),
    });
    const digest = (0, node_crypto_1.createHash)("sha256")
        .update(report.requestId)
        .update("\0")
        .update(payload)
        .digest("hex");
    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${config.apiKey}`,
            "Content-Type": "application/json",
            "Idempotency-Key": `promo-report/${digest}`,
        },
        body: payload,
        signal: AbortSignal.timeout(8000),
    });
    if (response.status === 429)
        throw new EmailRateLimitError("Email limit reached");
    if (!response.ok)
        throw new Error("Email provider rejected request");
    const data = (await response.json());
    if (typeof data.id !== "string" || !data.id)
        throw new Error("Invalid email provider response");
}
