import { projectNumber } from "../data";
import type { Deviation } from "../types";
import { card, primaryButton } from "../styles";

type Props = {
  deviations: Deviation[];
  onOpen: (id: string) => void;
  onNew: () => void;
  onHome: () => void;
};

function Confirmation({ deviations, onOpen, onNew, onHome }: Props) {
  return (
    <div className="grid gap-6 pt-2">
      <div className="grid justify-items-center gap-4 text-center">
        <img src="/logo-icon-color.svg" alt="" className="h-24" />
        <h1 className="text-3xl font-bold text-heading">
          Takk for din registrering!
        </h1>
      </div>

      <ul className="grid gap-4">
        {deviations.map((d) => (
          <li key={d.id}>
            <button
              onClick={() => onOpen(d.id)}
              className="grid w-full gap-2 text-left"
            >
              <span className="text-sm font-semibold">Saksnummer</span>
              <span className="text-3xl font-extrabold tracking-wide text-primary">
                {d.id}
              </span>

              <span
                className={`${card} grid gap-1 p-4 transition hover:bg-panel`}
              >
                <span className="font-bold">
                  {d.source === "Tegning" ? "Tegning" : "Avvik"} ·{" "}
                  {projectNumber(d.project)}
                </span>
                <span className="font-semibold">{d.title}</span>
                <span className="text-sm">{d.createdAt}</span>
                <span className="text-sm">
                  Beskrivelse{d.image ? " og 1 bilde" : ""} er lagt ved.
                </span>
                <span className="text-sm">
                  Ditt avvik er sendt til:{" "}
                  <strong>
                    {d.source === "Tegning" ? "Prosjektleder" : "HMS-ansvarlig"}
                  </strong>
                </span>
                <span className="mt-2 font-semibold text-primary">
                  Se detaljer →
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="grid gap-3">
        <button onClick={onNew} className={`${primaryButton} w-full`}>
          Ny Registrering
        </button>
        <button
          onClick={onHome}
          aria-label="Til startsiden"
          className={`${primaryButton} w-full`}
        >
          <HomeIcon />
        </button>
      </div>
    </div>
  );
}

function HomeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <path d="M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10" />
    </svg>
  );
}

export default Confirmation;
