import { useState } from "react";
import Log from "./pages/Log";
import Progress from "./pages/Progress";
import Today from "./pages/Today";
import Week from "./pages/Week";

const TABS = { Today, Week, Log, Progress };

export default function App() {
  const [tab, setTab] = useState("Today");
  const [week, setWeek] = useState(() => Number(localStorage.getItem("week")) || 1);

  function changeWeek(value) {
    setWeek(value);
    localStorage.setItem("week", value);
  }

  const Page = TABS[tab];

  return (
    <div className="app">
      <header>
        <h1>Personal Training</h1>
        <label className="week-picker">
          Week
          <select value={week} onChange={(e) => changeWeek(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
        </label>
      </header>

      <nav>
        {Object.keys(TABS).map((name) => (
          <button key={name} className={name === tab ? "active" : ""} onClick={() => setTab(name)}>
            {name}
          </button>
        ))}
      </nav>

      <main>
        <Page week={week} />
      </main>
    </div>
  );
}
