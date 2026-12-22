export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function Async({ state, children }) {
  if (state.error) return <p className="error">Could not load: {state.error}</p>;
  if (state.loading && !state.data) return <p className="muted">Loading…</p>;
  return children(state.data);
}

export function fmtSeconds(s) {
  if (s < 60) return `${s} sec`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m} min ${r} sec` : `${m} min`;
}

export function RunPlan({ run }) {
  return (
    <p>
      5 min brisk walk, then <b>{run.repeats} ×</b> ({fmtSeconds(run.jog_seconds)} easy jog +{" "}
      {fmtSeconds(run.walk_seconds)} walk), then 5 min easy walk.
    </p>
  );
}

export function Exercises({ list }) {
  return (
    <table>
      <tbody>
        {list.map((e) => (
          <tr key={e.id}>
            <td>{e.name}</td>
            <td className="right">
              {e.sets} × {e.target}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
