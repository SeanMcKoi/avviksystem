import { useState } from "react";
import AvvikSmart from "./AvvikSmart";
import { PROJECTS, START_DEVIATIONS } from "./data";
import Home from "./pages/Home";
import Login from "./pages/Login";
import MyDeviations from "./pages/MyDeviations";
import PlanReview from "./pages/PlanReview";
import SiteReport from "./pages/SiteReport";
import type { Deviation, NewDeviation, Page } from "./types";

function App() {
  const [page, setPage] = useState<Page>("login");
  const [project, setProject] = useState(PROJECTS[0]);
  const [deviations, setDeviations] = useState<Deviation[]>(START_DEVIATIONS);
  const [nextNumber, setNextNumber] = useState(142);
  const [openId, setOpenId] = useState<string>();

  function addDeviations(items: NewDeviation[]) {
    const created: Deviation[] = items.map((item, i) => ({
      ...item,
      id: `AVV-2026-${String(nextNumber + i).padStart(4, "0")}`,
      status: "Mottatt",
      comments: [],
    }));

    setDeviations([...created, ...deviations]);
    setNextNumber(nextNumber + items.length);
    return created;
  }

  function updateDeviation(updated: Deviation) {
    setDeviations(deviations.map((d) => (d.id === updated.id ? updated : d)));
  }

  const toHub = () => setPage("hub");

  function navigate(next: Page) {
    setOpenId(undefined);
    setPage(next);
  }

  function openDeviation(id: string) {
    setOpenId(id);
    setPage("list");
  }

  switch (page) {
    case "login":
      return <Login onLogin={toHub} />;
    case "site":
      return (
        <SiteReport
          project={project}
          onSubmit={addDeviations}
          onOpen={openDeviation}
          onBack={toHub}
        />
      );
    case "plan":
      return (
        <PlanReview
          project={project}
          onSubmit={addDeviations}
          onOpen={openDeviation}
          onBack={toHub}
        />
      );
    case "list":
      return (
        <MyDeviations
          deviations={deviations}
          initialOpenId={openId}
          onUpdate={updateDeviation}
          onBack={toHub}
        />
      );
    case "avviksmart":
      return <AvvikSmart onExit={toHub} />;
    case "hub":
      return (
        <Home
          project={project}
          onProjectChange={setProject}
          onNavigate={navigate}
          onLogout={() => setPage("login")}
        />
      );
  }
}

export default App;
