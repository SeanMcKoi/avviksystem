import type { PageType } from "../types/Deviation";

type Props = {
  page: PageType;
  navigate: (page: PageType) => void;
  onExit: () => void;
};

export default function Sidebar({ page, navigate, onExit }: Props) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">A</div>
        <div>
          <strong>AvvikSmart</strong>
          <span>Avvikssystem</span>
        </div>
      </div>

      <nav className="navigation">
        <button
          className={page === "dashboard" ? "nav-link active" : "nav-link"}
          onClick={() => navigate("dashboard")}>
          ▦ <span>Dashboard</span>
        </button>

        <button
          className={page === "register" ? "nav-link active" : "nav-link"}
          onClick={() => navigate("register")}>
          ＋ <span>Registrer avvik</span>
        </button>

        <button
          className={
            page === "overview" || page === "detail"
              ? "nav-link active"
              : "nav-link"
          }
          onClick={() => navigate("overview")}>
          ☷ <span>Avviksoversikt</span>
        </button>

        <button className="nav-link" onClick={onExit}>
          ‹ <span>Tilbake til Turnip</span>
        </button>
      </nav>

      <div className="sidebar-user">
        <div className="avatar">AD</div>
        <div>
          <strong>Demo bruker</strong>
          <span>Administrator</span>
        </div>
      </div>
    </aside>
  );
}
