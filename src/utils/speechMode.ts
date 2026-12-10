export type SpeechMode = "openai" | "browser" | "manual";

type SpeechSupport = {
  aiAvailable: boolean;
  hasMediaRecorder: boolean;
  hasSpeechRecognition: boolean;
};

// OpenAI gir best norsk tekst. Nettleserens talegjenkjenning er reserven.
export function chooseSpeechMode({
  aiAvailable,
  hasMediaRecorder,
  hasSpeechRecognition,
}: SpeechSupport): SpeechMode {
  if (aiAvailable && hasMediaRecorder) return "openai";
  if (hasSpeechRecognition) return "browser";
  return "manual";
}
