"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.promoScraper = void 0;
exports.runPromoScraper = runPromoScraper;
const firebase_functions_1 = require("firebase-functions");
const params_1 = require("firebase-functions/params");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const firestore_1 = require("../firestore");
const GEMINI_API_KEY = (0, params_1.defineSecret)("GEMINI_API_KEY");
const SYSTEM = `You maintain a database of professional sports fast-food promotions — deals where a team's in-game performance triggers a free or discounted food reward at a restaurant chain (e.g., opponent misses consecutive free throws -> free Chick-fil-A nuggets).

Research the CURRENT season's promotion for the given NBA team using web search. Respond with ONLY a JSON object (no markdown) matching this schema:
{
  "restaurant": string,
  "reward": string,          // e.g. "Free 8-ct Chicken Nuggets"
  "triggerDescription": string, // human-readable trigger, e.g. "Opponent misses 2 consecutive FTs in 2nd half"
  "triggerType": "win" | "score_threshold" | "opponent_score_under" | "consecutive_missed_ft" | "three_pointers" | "scoring_run" | "quarter_made_ft" | "team_dunks" | "team_touchdowns" | "team_passing_td" | "team_sacks" | "team_interceptions" | "team_made_fg" | "opponent_missed_fg" | "long_field_goal" | "third_quarter_score" | "first_drive_score" | "fourth_down_stop" | "red_zone_stop" | "other",
  "triggerValue": number | null,  // numeric threshold if applicable
  "venue": "home" | "away" | "any",   // most promos are home games only
  "claimDeadline": string,   // e.g. "Claim in the Chick-fil-A app by 10:30 AM the next day"
  "finePrint": string | null,
  "confidence": "high" | "medium" | "low",
  "sources": string[]        // URLs you based this on
}
If the team has no active fast-food promo this season, respond with {"hasPromo": false, "sources": []}.`;
async function runPromoScraper() {
    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY.value() });
    const [teams, rules] = await Promise.all([(0, firestore_1.getTeams)(), (0, firestore_1.getActiveRules)()]);
    const rulesByTeam = new Map(rules.map((r) => [r.teamId, r]));
    for (const team of teams) {
        try {
            const res = await ai.models.generateContent({
                model: "gemini-3.8-flash",
                contents: `Research the current-season fast-food promotion for the ${team.city} ${team.name} (${team.league.toUpperCase()}).`,
                config: {
                    systemInstruction: SYSTEM,
                    tools: [{ googleSearch: {} }],
                    responseMimeType: "application/json",
                },
            });
            const text = res.text ?? "";
            const parsed = JSON.parse(text);
            const existing = rulesByTeam.get(team.id);
            const suggestion = toSuggestion(team, parsed, existing);
            if (suggestion) {
                await firestore_1.db
                    .collection("promoSuggestions")
                    .doc(suggestion.id)
                    .set(suggestion);
                firebase_functions_1.logger.info("Promo suggestion recorded", {
                    teamId: team.id,
                    changeType: suggestion.changeType,
                });
            }
        }
        catch (err) {
            firebase_functions_1.logger.error("Promo scrape failed for team", { teamId: team.id, err });
        }
    }
}
function toSuggestion(team, parsed, existing) {
    const sources = Array.isArray(parsed.sources)
        ? parsed.sources
        : [];
    const now = new Date().toISOString();
    if (parsed.hasPromo === false) {
        if (!existing)
            return null;
        return {
            id: `${team.id}_${now.slice(0, 10)}`,
            teamId: team.id,
            suggestedRule: { ...existing, id: undefined },
            changeType: "removed",
            sources,
            status: "pending",
            createdAt: now,
        };
    }
    const candidate = {
        teamId: team.id,
        restaurant: String(parsed.restaurant ?? ""),
        reward: String(parsed.reward ?? ""),
        triggerDescription: String(parsed.triggerDescription ?? ""),
        triggerType: (parsed.triggerType === "other"
            ? "win"
            : (parsed.triggerType ?? "win")),
        triggerValue: typeof parsed.triggerValue === "number" ? parsed.triggerValue : undefined,
        venue: (["home", "away", "any"].includes(String(parsed.venue))
            ? parsed.venue
            : "home"),
        claim: { nextDay: true, skipSunday: true },
        claimDeadline: String(parsed.claimDeadline ?? "Valid the day after the game"),
        finePrint: typeof parsed.finePrint === "string" ? parsed.finePrint : undefined,
        redemptionNote: undefined,
        seasonTypes: ["regular"],
    };
    const changed = !existing ||
        existing.restaurant !== candidate.restaurant ||
        existing.reward !== candidate.reward ||
        existing.triggerType !== candidate.triggerType ||
        existing.triggerValue !== candidate.triggerValue;
    if (!changed)
        return null;
    return {
        id: `${team.id}_${now.slice(0, 10)}`,
        teamId: team.id,
        suggestedRule: candidate,
        changeType: existing ? "changed" : "new",
        sources,
        status: "pending",
        createdAt: now,
    };
}
// Weekly, Monday 9 AM ET — keeps the promo DB fresh without per-user AI costs.
exports.promoScraper = (0, scheduler_1.onSchedule)({
    schedule: "0 9 * * MON",
    timeZone: "America/New_York",
    secrets: [GEMINI_API_KEY],
    timeoutSeconds: 540,
}, runPromoScraper);
