import { describe, expect, it } from "vitest";
import { chooseSpeechMode } from "./speechMode";

describe("chooseSpeechMode", () => {
  it("bruker OpenAI når AI er på og nettleseren kan ta opp lyd", () => {
    expect(
      chooseSpeechMode({
        aiAvailable: true,
        hasMediaRecorder: true,
        hasSpeechRecognition: true,
      }),
    ).toBe("openai");
  });

  it("bruker nettleseren når opptak ikke støttes", () => {
    expect(
      chooseSpeechMode({
        aiAvailable: true,
        hasMediaRecorder: false,
        hasSpeechRecognition: true,
      }),
    ).toBe("browser");
  });

  it("bruker nettleseren når AI er av", () => {
    expect(
      chooseSpeechMode({
        aiAvailable: false,
        hasMediaRecorder: true,
        hasSpeechRecognition: true,
      }),
    ).toBe("browser");
  });

  it("faller tilbake til manuell tekst", () => {
    expect(
      chooseSpeechMode({
        aiAvailable: false,
        hasMediaRecorder: true,
        hasSpeechRecognition: false,
      }),
    ).toBe("manual");
  });
});
