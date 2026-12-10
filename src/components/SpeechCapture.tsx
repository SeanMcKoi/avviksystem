import { useRef } from "react";
import { useSpeechToText } from "../hooks/useSpeechToText";
import type { SpeechMode } from "../utils/speechMode";

type Props = {
  transcript: string;
  onTranscriptChange: (text: string) => void;
  setNotice: (message: string) => void;
};

const MODE_LABELS: Record<SpeechMode, string> = {
  openai: "Transkribering med OpenAI",
  browser: "Nettleserens talegjenkjenning",
  manual: "Tale er ikke tilgjengelig – skriv inn teksten",
};

function joinText(before: string, added: string) {
  return [before.trim(), added.trim()].filter(Boolean).join(" ");
}

export default function SpeechCapture({
  transcript,
  onTranscriptChange,
  setNotice,
}: Props) {
  // Teksten fra før opptaket startet, så nytt opptak legges til i stedet for å erstatte.
  const textBeforeRef = useRef("");

  const { mode, recording, transcribing, start, stop } = useSpeechToText({
    onText: (text) => onTranscriptChange(joinText(textBeforeRef.current, text)),
    onError: setNotice,
  });

  function toggleRecording() {
    if (recording) {
      stop();
      return;
    }

    textBeforeRef.current = transcript;
    setNotice("");
    start();
  }

  const canRecord = mode === "openai" || mode === "browser";

  return (
    <div className="speech-capture">
      <div className="speech-controls">
        {canRecord && (
          <button
            type="button"
            className={recording ? "button record recording" : "button record"}
            disabled={transcribing}
            onClick={toggleRecording}>
            <span className="record-dot" aria-hidden="true" />
            {recording ? "Stopp opptak" : "Start opptak"}
          </button>
        )}

        <span className="speech-status" role="status">
          {recording && "Tar opp…"}
          {transcribing && "Transkriberer…"}
        </span>

        <span className="speech-mode">
          {mode ? MODE_LABELS[mode] : "Sjekker tale…"}
        </span>
      </div>

      <label className="field full">
        <span>Det du sa</span>
        <textarea
          rows={3}
          value={transcript}
          readOnly={recording && mode === "browser"}
          onChange={(event) => onTranscriptChange(event.target.value)}
          placeholder="F.eks. «Det lekker vann fra taket i lagerhallen, ved port tre.»"
        />
      </label>
    </div>
  );
}
