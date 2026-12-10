import { describe, expect, it } from "vitest";
import { cleanSuggestion } from "./suggestion";

const fallback = {
  title: "Mulig avvik",
  description: "",
  category: "Annet",
  severity: "Middels",
};

describe("cleanSuggestion", () => {
  it("beholder gyldige verdier og fjerner mellomrom", () => {
    expect(
      cleanSuggestion({
        title: " Lekkasje ",
        description: "Vann",
        category: "HMS",
        severity: "Høy",
      }),
    ).toEqual({
      title: "Lekkasje",
      description: "Vann",
      category: "HMS",
      severity: "Høy",
    });
  });

  it("bytter ukjent kategori og alvorlighetsgrad med standardverdier", () => {
    expect(cleanSuggestion({ category: "Tull", severity: "Kritisk" })).toEqual(
      fallback,
    );
  });

  it("tåler svar som ikke er et objekt", () => {
    expect(cleanSuggestion(null)).toEqual(fallback);
  });
});
