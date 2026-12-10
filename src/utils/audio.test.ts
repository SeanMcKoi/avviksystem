import { describe, expect, it } from "vitest";
import { parseAudioDataUrl } from "./audio";

describe("parseAudioDataUrl", () => {
  it("leser MIME-type uten codecs og lager filnavn", () => {
    expect(parseAudioDataUrl("data:audio/webm;codecs=opus;base64,AAAA")).toEqual(
      { mimeType: "audio/webm", base64: "AAAA", fileName: "opptak.webm" },
    );
  });

  it("gir mp4-filnavn for Safari-opptak", () => {
    expect(parseAudioDataUrl("data:audio/mp4;base64,AAAA")?.fileName).toBe(
      "opptak.mp4",
    );
  });

  it("avviser andre filtyper og ugyldig tekst", () => {
    expect(parseAudioDataUrl("data:image/png;base64,AAAA")).toBeNull();
    expect(parseAudioDataUrl("tull")).toBeNull();
  });
});
