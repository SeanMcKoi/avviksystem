import { useState } from "react";
import { PROJECTS, projectNumber } from "../data";
import { card, field, fieldLabel, primaryButton, select } from "../styles";

type Props = {
  project: string;
  time: string;
  onChange: (project: string, time: string) => void;
};

function ProjectInfo({ project, time, onChange }: Props) {
  const [editing, setEditing] = useState(false);
  const [edited, setEdited] = useState(false);

  if (editing) {
    return (
      <div className={`${card} grid gap-3 border-2 border-primary p-4`}>
        <label className={fieldLabel}>
          Prosjekt
          <select
            value={project}
            onChange={(e) => onChange(e.target.value, time)}
            className={select}
          >
            {PROJECTS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>

        <label className={fieldLabel}>
          Dato og tid
          <input
            value={time}
            onChange={(e) => onChange(project, e.target.value)}
            className={`${field} h-12`}
          />
        </label>

        <button
          type="button"
          onClick={() => {
            setEditing(false);
            setEdited(true);
          }}
          className={primaryButton}
        >
          Lagre
        </button>
      </div>
    );
  }

  return (
    <div className={`${card} grid gap-1 bg-panel p-4`}>
      <p className="font-bold">Prosjektnr. {projectNumber(project)}</p>
      <p className="text-sm">{time}</p>
      <p className="text-sm">
        {edited ? "Endret av deg. " : "Fylt ut automatisk fra brukeren din. "}
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="font-semibold underline"
        >
          Endre
        </button>
      </p>
    </div>
  );
}

export default ProjectInfo;
