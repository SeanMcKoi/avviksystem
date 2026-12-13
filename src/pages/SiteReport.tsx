import { useState } from "react";
import { AiSourceBadge } from "../components/Badges";
import Confirmation from "../components/Confirmation";
import ProjectInfo from "../components/ProjectInfo";
import Screen from "../components/Screen";
import SpeechInput from "../components/SpeechInput";
import WhoSees from "../components/WhoSees";
import {
  CATEGORIES,
  DEMO_PHOTO,
  DEMO_SPEECH_SITE,
  SEVERITIES,
  formatTime,
} from "../data";
import { suggestFromReport, type AiSource } from "../ai";
import {
  field,
  fieldLabel,
  primaryButton,
  secondaryButton,
  select,
  title as titleClass,
} from "../styles";
import type { Deviation, NewDeviation, Severity } from "../types";

type Props = {
  project: string;
  onSubmit: (items: NewDeviation[]) => Deviation[];
  onOpen: (id: string) => void;
  onBack: () => void;
};

function SiteReport({
  project: initialProject,
  onSubmit,
  onOpen,
  onBack,
}: Props) {
  const [project, setProject] = useState(initialProject);
  const [time, setTime] = useState(formatTime(new Date()));
  const [category, setCategory] = useState("");
  const [severity, setSeverity] = useState<Severity | "">("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiSource, setAiSource] = useState<AiSource | null>(null);
  const [sent, setSent] = useState<Deviation[] | null>(null);

  async function fillWithAi() {
    setAnalyzing(true);
    const result = await suggestFromReport(text, photo);
    const { suggestion } = result;

    setTitle(suggestion.title);
    setCategory(suggestion.category);
    setSeverity(suggestion.severity);
    if (!text.trim()) setText(suggestion.description);
    setAiSource(result.source);
    setAnalyzing(false);
  }

  const canSend = Boolean(title.trim() && category && severity && text.trim());

  function submit() {
    if (!canSend || !severity) return;

    const created = onSubmit([
      {
        title: title.trim(),
        description: text.trim(),
        category,
        severity,
        source: "Byggeplass",
        project,
        createdAt: time,
        image: photo ?? undefined,
      },
    ]);
    setSent(created);
  }

  function reset() {
    setTime(formatTime(new Date()));
    setCategory("");
    setSeverity("");
    setTitle("");
    setText("");
    setPhoto(null);
    setAiSource(null);
    setSent(null);
  }

  if (sent) {
    return (
      <Screen onBack={onBack} width="narrow">
        <Confirmation
          deviations={sent}
          onOpen={onOpen}
          onNew={reset}
          onHome={onBack}
        />
      </Screen>
    );
  }

  return (
    <Screen onBack={onBack}>
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start lg:gap-x-10">
        <h1 className={`${titleClass} text-center lg:col-span-2`}>
          Registrer Avvik
        </h1>

        <div className="grid gap-5 max-lg:contents">
          <div className="max-lg:order-1">
            <ProjectInfo
              project={project}
              time={time}
              onChange={(p, t) => {
                setProject(p);
                setTime(t);
              }}
            />
          </div>

          <div className="max-lg:order-4">
            <SpeechInput
              value={text}
              onChange={setText}
              demoText={DEMO_SPEECH_SITE}
              label="Beskriv hendelsen"
              placeholder="F.eks. «Det mangler rekkverk på stillaset …»"
            />
          </div>

          <div className="grid gap-2 max-lg:order-5">
            <p className="text-base font-bold">Bilde</p>

            {photo ? (
              <>
                <img
                  src={photo}
                  alt="Bilde av avviket"
                  className="max-h-80 w-full rounded-xl object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPhoto(null)}
                  className="justify-self-start text-sm font-semibold underline"
                >
                  Fjern bilde
                </button>
              </>
            ) : (
              <>
                <label className={`${primaryButton} cursor-pointer`}>
                  + Ta bilde
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setPhoto(URL.createObjectURL(file));
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setPhoto(DEMO_PHOTO)}
                  className="justify-self-start text-sm font-semibold underline"
                >
                  Bruk demo-bilde
                </button>
              </>
            )}
          </div>

          <div className="grid gap-2 max-lg:order-6">
            <button
              type="button"
              onClick={fillWithAi}
              disabled={analyzing || (!text.trim() && !photo)}
              className={`${secondaryButton} w-full text-base`}
            >
              {analyzing
                ? "AI leser beskrivelsen og bildet …"
                : "✦ Fyll ut med AI"}
            </button>
            {aiSource && (
              <p className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-mauve bg-white p-3 text-sm font-semibold">
                ✦ Foreslått av AI – sjekk og endre om noe er feil
                <AiSourceBadge source={aiSource} />
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-5 max-lg:contents lg:sticky lg:top-4">
          <label className={`${fieldLabel} max-lg:order-2`}>
            Avvikstype *
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={select}
            >
              <option value="">Velg avvikstype</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>

          <label className={`${fieldLabel} max-lg:order-3`}>
            Alvorlighetsgrad *
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as Severity)}
              className={select}
            >
              <option value="">Velg alvorlighetsgrad</option>
              {SEVERITIES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>

          <label className={`${fieldLabel} max-lg:order-7`}>
            Tittel *
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Kort og tydelig, f.eks. «Mangler rekkverk»"
              className={`${field} h-12`}
            />
          </label>

          <div className="max-lg:order-8">
            <WhoSees />
          </div>

          <button
            type="button"
            onClick={submit}
            disabled={!canSend}
            className={`${primaryButton} w-full text-2xl max-lg:order-9`}
          >
            Send Inn
          </button>
        </div>
      </div>
    </Screen>
  );
}

export default SiteReport;
