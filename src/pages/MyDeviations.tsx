import { useState } from "react";
import { StatusDot } from "../components/Badges";
import PlanView from "../components/PlanView";
import Screen from "../components/Screen";
import { USER, formatTime, projectNumber } from "../data";
import { card, field, panel, primaryButton, select, title } from "../styles";
import type { Deviation, Status } from "../types";

type Props = {
  deviations: Deviation[];
  initialOpenId?: string;
  onUpdate: (deviation: Deviation) => void;
  onBack: () => void;
};

function MyDeviations({ deviations, initialOpenId, onUpdate, onBack }: Props) {
  const [openId, setOpenId] = useState(initialOpenId);
  const open = deviations.find((d) => d.id === openId);

  return (
    <Screen onBack={open ? () => setOpenId(undefined) : onBack} width="wide">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_1fr] lg:items-start">
        <section className={`grid gap-5 ${open ? "max-lg:hidden" : ""}`}>
          <List
            deviations={deviations}
            openId={openId}
            onOpen={setOpenId}
            onNew={onBack}
          />
        </section>

        <section
          className={`lg:sticky lg:top-4 ${open ? "" : "max-lg:hidden"}`}
        >
          {open ? (
            <Details deviation={open} onUpdate={onUpdate} />
          ) : (
            <p className={`${panel} p-8 text-center`}>
              Velg en registrering for å se detaljer, status og spørsmål.
            </p>
          )}
        </section>
      </div>
    </Screen>
  );
}

function List({
  deviations,
  openId,
  onOpen,
  onNew,
}: {
  deviations: Deviation[];
  openId?: string;
  onOpen: (id: string) => void;
  onNew: () => void;
}) {
  return (
    <>
      <div className="text-center lg:text-left">
        <h1 className={title}>Mine Registreringer</h1>
        <p className="mt-2 text-left">{deviations.length} registreringer</p>
      </div>

      <ul className="grid gap-4">
        {deviations.map((d) => (
          <li key={d.id}>
            <button
              onClick={() => onOpen(d.id)}
              aria-current={d.id === openId}
              className={`${card} grid w-full gap-1 border-2 p-4 text-left transition hover:bg-panel ${
                d.id === openId ? "border-primary" : "border-sage"
              }`}
            >
              <span className="text-xl font-semibold">
                {d.id} · Registrert →
              </span>
              <span>
                {d.category} · Alvorlighetsgrad: {d.severity.toUpperCase()}
              </span>
              <StatusDot value={d.status} />
              <span className="mt-2 text-lg">{d.title}</span>
              <span className="text-sm">
                {d.createdAt.split(" · ")[0]} ·{" "}
                {d.source === "Tegning" ? "Tegning" : "Avvik"} ·{" "}
                {projectNumber(d.project)}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <button onClick={onNew} className={`${primaryButton} mx-auto`}>
        Ny registrering
      </button>
    </>
  );
}

function Details({
  deviation: d,
  onUpdate,
}: {
  deviation: Deviation;
  onUpdate: (deviation: Deviation) => void;
}) {
  const [comment, setComment] = useState("");

  function addComment() {
    if (!comment.trim()) return;

    onUpdate({
      ...d,
      comments: [
        ...d.comments,
        { author: USER, text: comment.trim(), time: formatTime(new Date()) },
      ],
    });
    setComment("");
  }

  return (
    <div className={`${card} grid gap-5 p-5`}>
      <h1 className={`${title} text-center`}>{d.id}</h1>
      <p>Status: {d.status}</p>

      <div className={`${panel} grid gap-1`}>
        <p className="text-lg font-bold">
          Prosjektnr. {projectNumber(d.project)}
        </p>
        <p>
          <strong>Sendt inn:</strong> {d.createdAt}
        </p>
        <p>
          <strong>Alvorlighetsgrad:</strong> {d.severity.toUpperCase()}
        </p>
        <p>
          <strong>Mottatt av:</strong>{" "}
          {d.source === "Tegning" ? "Prosjektleder" : "HMS-ansvarlig"}
        </p>
        <StatusDot value={d.status} />
      </div>

      <div>
        <p className="text-sm">Avvikstype</p>
        <p className="text-2xl font-semibold">{d.category}</p>
        {d.location && (
          <p className="mt-1 text-sm font-semibold">{d.location}</p>
        )}
      </div>

      <div>
        <p className="text-sm">Beskrivelse</p>
        <p className="text-lg">{d.description}</p>
      </div>

      {d.image &&
        (d.pin ? (
          <PlanView
            src={d.image}
            pins={[
              {
                id: d.id,
                label: "!",
                ...d.pin,
                critical: d.severity === "Kritisk",
              },
            ]}
          />
        ) : (
          <figure className={`${panel} grid gap-2 text-center`}>
            <img
              src={d.image}
              alt={d.title}
              className="max-h-72 w-full rounded-xl object-cover"
            />
            <figcaption className="text-sm">Vedlegg 1 av 1</figcaption>
          </figure>
        ))}

      <label className="grid gap-1.5 text-sm font-bold">
        Status (prosjektleder)
        <select
          value={d.status}
          onChange={(e) => onUpdate({ ...d, status: e.target.value as Status })}
          className={select}
        >
          <option>Mottatt</option>
          <option>Under behandling</option>
          <option>Lukket</option>
        </select>
      </label>

      <div className="grid gap-2">
        <p className="font-bold">Spørsmål og svar</p>
        {d.comments.length === 0 && (
          <p className="text-sm">Ingen kommentarer ennå.</p>
        )}
        {d.comments.map((c, i) => (
          <div key={i} className="rounded-xl bg-panel p-3 text-sm">
            <p className="font-semibold">
              {c.author} <span className="font-normal">· {c.time}</span>
            </p>
            <p>{c.text}</p>
          </div>
        ))}

        <div className="flex gap-2">
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addComment()}
            placeholder="Skriv en kommentar …"
            aria-label="Kommentar"
            className={`${field} h-12 flex-1`}
          />
          <button
            onClick={addComment}
            className="rounded-xl bg-primary px-4 font-semibold text-white hover:bg-primary-dark"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default MyDeviations;
