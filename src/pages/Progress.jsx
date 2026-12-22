import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Async } from "../components";
import { useFetch } from "../hooks";

const signed = (n) => (n > 0 ? `+${n}` : `${n}`);

function Trend({ title, data, unit }) {
  const weeks = data.weeks;
  if (weeks.length === 0) {
    return (
      <section className="card">
        <h2>{title}</h2>
        <p className="muted">No data yet. Add entries in the Log tab.</p>
      </section>
    );
  }

  const last = weeks[weeks.length - 1];
  return (
    <section className="card">
      <h2>{title}</h2>
      <p>
        <span className="big">{last.average} {unit}</span>{" "}
        <span className="muted">
          latest weekly average
          {data.total_change !== null && ` · ${signed(data.total_change)} ${unit} since start`}
        </span>
      </p>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={weeks}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="week_start" tick={{ fontSize: 12 }} />
          <YAxis domain={["auto", "auto"]} width={40} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Line type="monotone" dataKey="average" name={`Average (${unit})`} stroke="var(--accent)" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
      <p className="muted">
        {weeks.length > 0 && last.readings < 3 && "Only " + last.readings + " reading(s) this week, so the average is noisy. "}
      </p>
    </section>
  );
}

export default function Progress() {
  const summary = useFetch("/progress/summary");

  return (
    <Async state={summary}>
      {(s) => (
        <>
          <Trend title="Weight" data={s.weight_kg} unit="kg" />
          <Trend title="Waist" data={s.waist_cm} unit="cm" />

          <section className="card">
            <h2>Strength</h2>
            {s.strength.length === 0 ? (
              <p className="muted">No workout sets logged yet.</p>
            ) : (
              <table>
                <thead>
                  <tr><th>Exercise</th><th className="right">First</th><th className="right">Latest</th><th className="right">Change</th></tr>
                </thead>
                <tbody>
                  {s.strength.map((x) => (
                    <tr key={x.exercise}>
                      <td>{x.exercise}</td>
                      <td className="right">{x.first.top_weight_kg} kg</td>
                      <td className="right">{x.latest.top_weight_kg} kg</td>
                      <td className="right">{signed(x.change_kg)} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </Async>
  );
}
