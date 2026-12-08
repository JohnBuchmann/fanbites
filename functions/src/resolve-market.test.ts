import { afterEach, describe, expect, it, vi } from "vitest";

import { logger } from "firebase-functions";
import { createMarketHandler } from "./resolve-market";

vi.mock("./firestore", () => ({ getTeams: vi.fn() }));

const teams = [
  {
    id: "nfl-phi",
    name: "Eagles",
    city: "Philadelphia",
    league: "nfl" as const,
  },
  {
    id: "nhl-phi",
    name: "Flyers",
    city: "Philadelphia",
    league: "nhl" as const,
  },
  {
    id: "nba-phi",
    name: "76ers",
    city: "Philadelphia",
    league: "nba" as const,
  },
  { id: "nfl-nyg", name: "Giants", city: "New York", league: "nfl" as const },
];
const teamIds = ["nfl-phi", "nhl-phi", "nba-phi"];
const request = (location: unknown = "Gilbertsville, PA") => ({
  method: "POST",
  contentType: "application/json",
  size: 40,
  body: { location },
});
const setup = (text = JSON.stringify({ teamIds })) => {
  const generate = vi.fn().mockResolvedValue(text);
  return {
    generate,
    handle: createMarketHandler({ teams: async () => teams, generate }),
  };
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("app local team transport", () => {
  it("reads team IDs and forwards the cancellation signal", async () => {
    vi.stubEnv(
      "EXPO_PUBLIC_RESOLVE_LOCAL_TEAMS_URL",
      "https://example.com/lookup",
    );
    const fetch = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ teamIds })));
    vi.stubGlobal("fetch", fetch);
    const { resolveLocalTeams } =
      await import("../../src/lib/resolve-local-teams");
    const controller = new AbortController();
    expect(
      await resolveLocalTeams("Gilbertsville, PA", controller.signal),
    ).toEqual(teamIds);
    expect(fetch.mock.calls[0][1].signal).toBe(controller.signal);
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
      location: "Gilbertsville, PA",
    });
  });

  it.each([
    '{"market":"Philadelphia"}',
    '{"teamIds":[42]}',
    '{"teamIds":null}',
  ])("rejects malformed or old endpoint responses %s", async (body) => {
    vi.stubEnv(
      "EXPO_PUBLIC_RESOLVE_LOCAL_TEAMS_URL",
      "https://example.com/lookup",
    );
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(body)));
    const { resolveLocalTeams } =
      await import("../../src/lib/resolve-local-teams");
    await expect(
      resolveLocalTeams("Gilbertsville, PA", new AbortController().signal),
    ).rejects.toThrow("Couldn't confirm local teams");
  });
});

describe("local team lookup", () => {
  it("logs only sanitized provider diagnostics", async () => {
    const warn = vi.spyOn(logger, "warn").mockImplementation(() => {});
    const { handle, generate } = setup();
    generate.mockRejectedValue(
      Object.assign(new Error("private API key and location"), { status: 429 }),
    );
    expect((await handle(request())).status).toBe(503);
    expect(warn).toHaveBeenCalledWith("Local team lookup failed", {
      stage: "provider",
      category: "provider_error",
      elapsedMs: expect.any(Number),
      upstreamStatus: 429,
    });
    expect(JSON.stringify(warn.mock.calls)).not.toContain("private");
    expect(JSON.stringify(warn.mock.calls)).not.toContain("Gilbertsville");
  });

  it.each([
    ["", "provider", "empty_response"],
    ["not json", "parse", "invalid_json"],
    ["{}", "validation", "invalid_response_shape"],
    ['{"teamIds":["unknown"]}', "validation", "invalid_team_ids"],
  ])("identifies response failure %s", async (text, stage, category) => {
    const warn = vi.spyOn(logger, "warn").mockImplementation(() => {});
    expect((await setup(text).handle(request())).status).toBe(503);
    expect(warn).toHaveBeenCalledWith(
      "Local team lookup failed",
      expect.objectContaining({ stage, category }),
    );
  });
  it("returns teams across leagues and caches normalized locations", async () => {
    const { handle, generate } = setup();
    expect(await handle(request())).toEqual({ status: 200, body: { teamIds } });
    await handle(request("  GILBERTSVILLE, PA  "));
    expect(generate).toHaveBeenCalledTimes(1);
    expect(generate).toHaveBeenCalledWith(
      "Gilbertsville, PA",
      [...teams].sort((a, b) => a.id.localeCompare(b.id)),
    );
  });

  it("returns no teams for uncertain locations", async () => {
    expect(
      await setup('{"teamIds":[]}').handle(request("Springfield")),
    ).toEqual({ status: 200, body: { teamIds: [] } });
  });

  it("deduplicates team IDs", async () => {
    expect(
      await setup('{"teamIds":["nfl-phi","nfl-phi"]}').handle(request()),
    ).toEqual({ status: 200, body: { teamIds: ["nfl-phi"] } });
  });

  it.each([
    '{"teamIds":["Invented"]}',
    "{}",
    "not json",
    '{"teamIds":42}',
    '{"teamIds":null}',
    '{"teamIds":[42]}',
    '{"market":"Philadelphia"}',
  ])("rejects invalid model output %s", async (text) => {
    expect((await setup(text).handle(request())).status).toBe(503);
  });

  it.each(["ab", "", 42, null, "a".repeat(121), "<script>"])(
    "rejects invalid location %s before calling AI",
    async (location) => {
      const { handle, generate } = setup();
      expect((await handle(request(location))).status).toBe(400);
      expect(generate).not.toHaveBeenCalled();
    },
  );

  it("validates HTTP method, size, and content type", async () => {
    const { handle } = setup();
    expect((await handle({ ...request(), method: "GET" })).status).toBe(405);
    expect((await handle({ ...request(), size: 1025 })).status).toBe(413);
    expect(
      (await handle({ ...request(), contentType: "text/plain" })).status,
    ).toBe(415);
  });

  it("handles provider errors without exposing details", async () => {
    const { handle, generate } = setup();
    generate.mockRejectedValue(new Error("private provider details"));
    expect(await handle(request())).toEqual({
      status: 503,
      body: { error: "lookup_failed" },
    });
  });

  it("invalidates the cache when catalog data changes", async () => {
    const generate = vi.fn().mockResolvedValue('{"teamIds":["nfl-phi"]}');
    const catalog = vi.fn().mockResolvedValue(teams);
    const handle = createMarketHandler({ teams: catalog, generate });
    await handle(request());
    catalog.mockResolvedValue(teams.filter((team) => team.id !== "nfl-phi"));
    expect((await handle(request())).status).toBe(503);
    expect(generate).toHaveBeenCalledTimes(2);
  });

  it("limits requests per process", async () => {
    const { handle } = setup();
    for (let i = 0; i < 20; i++) await handle(request());
    expect((await handle(request())).status).toBe(429);
  });
});
