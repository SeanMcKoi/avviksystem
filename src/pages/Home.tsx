import { PROJECTS } from "../data";
import { card, secondaryButton, select, title } from "../styles";
import Screen from "../components/Screen";
import type { Page } from "../types";

type Props = {
  project: string;
  onProjectChange: (project: string) => void;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
};

function Home({ project, onProjectChange, onNavigate, onLogout }: Props) {
  return (
    <Screen backLabel="Logg ut" onBack={onLogout}>
      <div className="grid gap-5 md:grid-cols-2 md:gap-6">
        <h1 className={`${title} text-center md:col-span-2 md:text-4xl`}>
          Hva vil du registrere?
        </h1>

        <div
          className={`${card} grid gap-3 p-4 md:col-span-2 md:grid-cols-[1fr_20rem] md:items-center md:px-6`}
        >
          <div>
            <p className="text-xs font-semibold tracking-wide">DITT PROSJEKT</p>
            <p className="mt-2 text-lg font-bold">{project}</p>
          </div>
          <label className="sr-only" htmlFor="project">
            Bytt prosjekt
          </label>
          <select
            id="project"
            value={project}
            onChange={(e) => onProjectChange(e.target.value)}
            className={select}
          >
            {PROJECTS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>

        <Choice
          heading="Prosjektering og administrasjon"
          text="Meld fra om feil eller risiko, som tegninger, innkjøp, plan eller budsjett."
          onClick={() => onNavigate("plan")}
        />
        <Choice
          heading="Avvik Byggeplass"
          text="Meld fra om noe du ser på plassen, som farlige forhold, feil utførelse eller skader."
          onClick={() => onNavigate("site")}
        />

        <button
          onClick={() => onNavigate("list")}
          className={`${secondaryButton} mt-4 w-full text-base md:col-span-2 md:w-auto md:justify-self-center md:px-10`}
        >
          Se tidligere registrerte saker
        </button>

        <button
          onClick={() => onNavigate("avviksmart")}
          className={`${secondaryButton} w-full text-base md:col-span-2 md:w-auto md:justify-self-center md:px-10`}
        >
          Administrer avvik i AvvikSmart
        </button>
      </div>
    </Screen>
  );
}

function Choice({
  heading,
  text,
  onClick,
}: {
  heading: string;
  text: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`${card} grid content-start gap-3 border-2 border-sage p-5 text-left transition hover:bg-panel md:p-8`}
    >
      <span className="flex items-start justify-between gap-3">
        <span className="text-xl font-semibold text-heading md:text-2xl">
          {heading}
        </span>
        <span className="text-xl font-bold">→</span>
      </span>
      <span className="text-sm md:text-base">{text}</span>
    </button>
  );
}

export default Home;
