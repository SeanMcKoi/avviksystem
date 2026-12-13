import { useEffect, useRef, useState } from "react";
import { field, fieldLabel } from "../styles";

type Props = {
  value: string;
  onChange: (text: string) => void;
  demoText: string;
  label: string;
  placeholder: string;
};

function SpeechInput({ value, onChange, demoText, label, placeholder }: Props) {
  const [recording, setRecording] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => clearInterval(timer.current), []);

  function start() {
    const words = demoText.split(" ");
    const before = value ? value + " " : "";
    let count = 0;

    setRecording(true);

    timer.current = setInterval(() => {
      count++;
      onChange(before + words.slice(0, count).join(" "));

      if (count === words.length) stop();
    }, 170);
  }

  function stop() {
    clearInterval(timer.current);
    setRecording(false);
  }

  return (
    <div className="grid gap-3">
      <p className="text-base font-bold">Stemmeopptak</p>

      {recording ? (
        <button
          type="button"
          onClick={stop}
          className="grid size-[90px] place-items-center justify-self-center rounded-full bg-red-700 text-sm font-semibold text-white shadow-card"
        >
          <span className="grid justify-items-center gap-1.5">
            <span className="size-3 animate-pulse rounded-full bg-white" />
            Stopp opptak
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={start}
          className="grid size-[90px] place-items-center justify-self-center rounded-full bg-primary-dark text-sm font-semibold text-white shadow-card hover:bg-primary"
        >
          <span className="grid justify-items-center gap-1">
            <MicIcon />+ Ta opptak
          </span>
        </button>
      )}

      <p className="text-center text-sm">
        {recording
          ? "Lytter … teksten dukker opp under mens du snakker."
          : "Snakk eller skriv. Opptaket blir gjort om til tekst som du kan rette."}
      </p>

      <label className={fieldLabel}>
        {label}
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          readOnly={recording}
          rows={4}
          placeholder={placeholder}
          className={`${field} py-2 ${recording ? "border-red-700" : ""}`}
        />
      </label>
    </div>
  );
}

function MicIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <rect x="9" y="3" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}

export default SpeechInput;
