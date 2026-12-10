import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchAiStatus, suggestDeviation } from "./api";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchAiStatus", () => {
  it("gir true når serveren har AI", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ ai: true })));
    await expect(fetchAiStatus()).resolves.toBe(true);
  });

  it("gir false når serveren ikke svarer", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed")));
    await expect(fetchAiStatus()).resolves.toBe(false);
  });
});

describe("suggestDeviation", () => {
  it("gir norsk melding når serveren ikke svarer", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed")));
    await expect(suggestDeviation({ text: "Lekkasje" })).rejects.toThrow(
      "Fikk ikke kontakt med serveren.",
    );
  });

  it("sender videre feilmeldingen fra serveren", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(jsonResponse({ error: "OPENAI_API_KEY mangler." }, 503)),
    );
    await expect(suggestDeviation({ text: "Lekkasje" })).rejects.toThrow(
      "OPENAI_API_KEY mangler.",
    );
  });

  it("returnerer forslaget fra serveren", async () => {
    const suggestion = {
      title: "Lekkasje",
      description: "Vann fra taket",
      category: "Bygg og vedlikehold",
      severity: "Høy",
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(suggestion)));
    await expect(suggestDeviation({ text: "Lekkasje" })).resolves.toEqual(
      suggestion,
    );
  });
});
