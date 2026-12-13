import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import RegisterDeviation from "./pages/RegisterDeviation";
import DeviationOverview from "./pages/DeviationOverview";
import DeviationDetails from "./pages/DeviationDetails";
import type { Deviation, PageType, StatusType } from "./types/Deviation";
import { loadItems, saveItems } from "./utils/Storage";
import "./App.css";

type Props = {
  onExit: () => void;
};

export default function AvvikSmart({ onExit }: Props) {
  const [items, setItems] = useState<Deviation[]>(loadItems);
  const [page, setPage] = useState<PageType>("dashboard");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");

  function navigate(nextPage: PageType) {
    setPage(nextPage);
    setNotice("");
  }

  function save(nextItems: Deviation[]) {
    const success = saveItems(nextItems);
    setItems(nextItems);

    if (!success) {
      setNotice("Lagringen mislyktes. Prøv et mindre bilde.");
    }
  }

  function registerDeviation(deviation: Deviation) {
    save([deviation, ...items]);
    setNotice("Avviket er registrert!");
    setPage("overview");
  }

  function openDetail(id: number) {
    setSelectedId(id);
    setNotice("");
    setPage("detail");
  }

  function changeStatus(id: number, status: StatusType) {
    save(items.map((item) => (item.id === id ? { ...item, status } : item)));
  }

  function updateDeviation(updatedDeviation: Deviation) {
    save(
      items.map((item) =>
        item.id === updatedDeviation.id ? updatedDeviation : item,
      ),
    );
    setNotice("Avviket er oppdatert!");
  }

  function deleteDeviation(id: number) {
    const confirmed = window.confirm(
      "Er du sikker på at du vil slette dette avviket?",
    );

    if (!confirmed) return;

    save(items.filter((item) => item.id !== id));
    setSelectedId(null);
    setPage("overview");
    setNotice("Avviket er slettet.");
  }

  function addComment(id: number, text: string) {
    const newComment = {
      id: Date.now(),
      text,
      date: new Date().toLocaleString("nb-NO"),
    };

    save(
      items.map((item) =>
        item.id === id
          ? { ...item, comments: [...item.comments, newComment] }
          : item,
      ),
    );

    setNotice("Kommentaren er lagt til.");
  }

  const selected = items.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="app-shell">
      <Sidebar page={page} navigate={navigate} onExit={onExit} />

      <main className="main-area">
        <Header page={page} />

        <div className="page-content">
          {notice && (
            <div className="notice" role="status">
              {notice}
              <button onClick={() => setNotice("")}>×</button>
            </div>
          )}

          {page === "dashboard" && (
            <Dashboard
              items={items}
              navigate={navigate}
              openDetail={openDetail}
            />
          )}

          {page === "register" && (
            <RegisterDeviation
              onRegister={registerDeviation}
              navigateBack={() => navigate("dashboard")}
              setNotice={setNotice}
            />
          )}

          {page === "overview" && (
            <DeviationOverview
              items={items}
              navigate={navigate}
              openDetail={openDetail}
              changeStatus={changeStatus}
            />
          )}

          {page === "detail" && (
            <DeviationDetails
              deviation={selected}
              navigateBack={() => navigate("overview")}
              changeStatus={changeStatus}
              updateDeviation={updateDeviation}
              deleteDeviation={deleteDeviation}
              addComment={addComment}
            />
          )}
        </div>

        <footer className="app-footer">
          AvvikSmart · Prototype / demoversjon
        </footer>
      </main>
    </div>
  );
}
