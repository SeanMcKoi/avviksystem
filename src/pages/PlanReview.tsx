import { useState } from "react";
import { AiSourceBadge, SeverityBadge } from "../components/Badges";
import Confirmation from "../components/Confirmation";
import PlanView from "../components/PlanView";
import ProjectInfo from "../components/ProjectInfo";
import Screen from "../components/Screen";
import SpeechInput from "../components/SpeechInput";
import WhoSees from "../components/WhoSees";
import { DEMO_PLAN, DEMO_SPEECH_PLAN, formatTime } from "../data";
import { findPlanDeviations, type AiSource } from "../ai";
import { card, primaryButton, secondaryButton, title } from "../styles";
import type { Deviation, NewDeviation, PlanFinding } from "../types";

type Props = {
  project: string;
  onSubmit: (items: NewDeviation[]) => Deviation[];
  onOpen: (id: string) => void;
  onBack: () => void;
};

function PlanReview({
  project: initialProject,
  onSubmit,
  onOpen,
  onBack,
}: Props) {
  const [project, setProject] = useState(initialProject);
  const [time, setTime] = useState(formatTime(new Date()));
  const [plan, setPlan] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [findings, setFindings] = useState<PlanFinding[]>([]);
  const [aiSource, setAiSource] = useState<AiSource>("Simulert");
  const [selected, setSelected] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string>();
  const [sent, setSent] = useState<Deviation[] | null>(null);

  async function analyze() {
    if (!plan) return;

    setAnalyzing(true);
    setFindings([]);

    const result = await findPlanDeviations(plan, notes);
    setFindings(result.findings);
    setAiSource(result.source);
    setSelected(result.findings.map((f) => f.id));
    setAnalyzing(false);
  }

  function toggle(id: string) {
    setSelected((ids) =>
      ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id],
    );
  }

  function submit() {
    if (!plan) return;

    const items = findings
      .filter((f) => selected.includes(f.id))
      .map((f) => ({
        title: f.title,
        description: f.description,
        category: f.category,
        severity: f.severity,
        location: f.location,
        pin: f.pin,
        image: plan,
        source: "Tegning" as const,
        project,
        createdAt: time,
      }));

    setSent(onSubmit(items));
  }

  function reset() {
    setPlan(null);
    setNotes("");
    setFindings([]);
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
    <Screen onBack={onBack} width="wide">
      <div className="grid gap-6">
        <div>
          <h1 className={title}>Prosjektering og administrasjon</h1>
          <p className="mt-1">
            Last opp en plantegning og egne notater. AI finner mulige avvik før
            de oppstår på byggeplassen.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_400px]">
          <div className="grid gap-6 max-lg:contents">
            <div className={`${card} p-4 max-lg:order-1`}>
              {plan ? (
                <div className="grid gap-3">
                  <PlanView
                    src={plan}
                    activeId={activeId}
                    onSelect={setActiveId}
                    pins={findings.map((f, i) => ({
                      id: f.id,
                      label: String(i + 1),
                      x: f.pin.x,
                      y: f.pin.y,
                      critical: f.severity === "Kritisk",
                    }))}
                  />
                  <button
                    type="button"
                    onClick={reset}
                    className="justify-self-start text-sm font-semibold underline"
                  >
                    Bytt tegning
                  </button>
                </div>
              ) : (
                <div className="grid place-items-center gap-3 rounded-lg border-2 border-dashed border-sage px-6 py-20 text-center">
                  <p className="text-lg font-semibold">Last opp plantegning</p>
                  <p className="text-sm">
                    PNG eller JPG. I en ekte løsning også PDF og IFC.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <label className={`${primaryButton} cursor-pointer`}>
                      Velg fil
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setPlan(URL.createObjectURL(file));
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setPlan(DEMO_PLAN)}
                      className={secondaryButton}
                    >
                      Bruk demo-tegning
                    </button>
                  </div>
                </div>
              )}
            </div>

            {findings.length > 0 && (
              <div className="grid gap-3 max-lg:order-3">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">
                      AI fant {findings.length} mulige avvik
                    </p>
                    <AiSourceBadge source={aiSource} />
                  </div>
                  <p className="text-sm">
                    Velg hvilke du vil sende inn. Trykk for å se dem på
                    tegningen.
                  </p>
                </div>

                <ul className="grid gap-2 lg:grid-cols-2">
                  {findings.map((f, i) => (
                    <li
                      key={f.id}
                      onClick={() => setActiveId(f.id)}
                      className={`flex cursor-pointer gap-3 rounded-xl border-2 bg-white p-3 ${
                        f.id === activeId ? "border-primary" : "border-line"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(f.id)}
                        onChange={() => toggle(f.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-1 size-4 accent-primary"
                        aria-label={`Send inn ${f.title}`}
                      />
                      <span
                        className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white ${
                          f.severity === "Kritisk"
                            ? "bg-red-600"
                            : "bg-amber-500"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <div className="grid gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">{f.title}</p>
                          <SeverityBadge value={f.severity} />
                        </div>
                        <p className="text-xs font-semibold">
                          {f.location} · {f.category}
                        </p>
                        <p className="text-sm">{f.description}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="grid gap-5 max-lg:contents lg:sticky lg:top-4">
            <div className="grid gap-5 max-lg:order-2">
              <ProjectInfo
                project={project}
                time={time}
                onChange={(p, t) => {
                  setProject(p);
                  setTime(t);
                }}
              />

              <SpeechInput
                value={notes}
                onChange={setNotes}
                demoText={DEMO_SPEECH_PLAN}
                label="Dine notater (valgfritt)"
                placeholder="Hva skal AI se ekstra etter? F.eks. «sjekk rømningsveier»"
              />

              <button
                type="button"
                onClick={analyze}
                disabled={!plan || analyzing}
                className={`${secondaryButton} w-full text-base`}
              >
                {analyzing
                  ? "AI sjekker tegningen mot TEK17 …"
                  : "✦ Finn avvik med AI"}
              </button>
            </div>

            {findings.length > 0 && (
              <div className="grid gap-5 max-lg:order-4">
                <WhoSees />

                <button
                  type="button"
                  onClick={submit}
                  disabled={selected.length === 0}
                  className={`${primaryButton} w-full`}
                >
                  Send inn {selected.length} avvik
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Screen>
  );
}

export default PlanReview;
