export async function resolveLocalTeams(
  location: string,
  signal: AbortSignal,
): Promise<string[]> {
  const endpoint = process.env.EXPO_PUBLIC_RESOLVE_LOCAL_TEAMS_URL;
  if (!endpoint)
    throw new Error("AI lookup isn't configured yet. Search by team name instead.");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ location }),
    signal,
  });
  if (response.status === 429)
    throw new Error("Too many lookups. Please try again shortly.");
  if (!response.ok)
    throw new Error(
      "Couldn't look up this location. Try again or search by team name.",
    );
  const data: unknown = await response.json();
  if (
    !data ||
    typeof data !== "object" ||
    !("teamIds" in data) ||
    !Array.isArray(data.teamIds) ||
    data.teamIds.some((id: unknown) => typeof id !== "string")
  ) {
    throw new Error("Couldn't confirm local teams. Search by team name instead.");
  }
  return [...new Set(data.teamIds as string[])];
}
