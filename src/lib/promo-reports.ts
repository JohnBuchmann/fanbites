import type { PromoReportRequest, PromoReportResponse } from "@/lib/types";

export const promoReportReasons = [
  { value: "missing_promo", label: "Missing promo" },
  { value: "incorrect_details", label: "Incorrect details" },
  { value: "unavailable", label: "Expired or unavailable" },
  { value: "not_honored", label: "Not honored" },
  { value: "broken_link", label: "Broken claim link" },
  { value: "other", label: "Other" },
] as const;

export async function sendPromoReport(report: PromoReportRequest): Promise<void> {
  const endpoint = process.env.EXPO_PUBLIC_REPORT_PROMO_URL;
  if (!endpoint) throw new Error("Reporting isn't configured yet. Please try again later.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(report),
      signal: controller.signal,
    });
    if (response.status === 429) throw new Error("Too many reports right now. Please try again later.");
    if (response.status === 404) throw new Error("This promo has changed or is no longer available. Please reopen its details.");
    if (response.status === 400 || response.status === 413) throw new Error("Please check your reason and notes, then try again.");
    if (!response.ok) throw new Error("Your report couldn't be sent. Your notes are still here so you can retry.");
    const data = await response.json() as Partial<PromoReportResponse>;
    if (data?.sent !== true) throw new Error("Couldn't confirm your report was sent. Please try again.");
  } catch (error) {
    if (controller.signal.aborted) throw new Error("Sending timed out. Please retry without changing the form to avoid a duplicate.");
    if (error instanceof SyntaxError) throw new Error("Couldn't confirm your report was sent. Please try again.");
    if (error instanceof TypeError) throw new Error("Couldn't connect. Check your internet connection and try again.");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
