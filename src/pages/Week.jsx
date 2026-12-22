import { Async, DAYS, Exercises, RunPlan } from "../components";
import { useFetch } from "../hooks";

export default function Week({ week }) {
  const plan = useFetch(`/plan/week/${week}`);
  const today = (new Date().getDay() + 6) % 7; // Monday = 0

  return (
    <Async state={plan}>
      {(data) =>
        data.days.map((d) => (
          <section key={d.day_of_week} className={`card ${d.day_of_week === today ? "today" : ""}`}>
            <h2>{DAYS[d.day_of_week]}</h2>
            <p className="muted">{d.focus}</p>
            <p><b>AM:</b> {d.morning}</p>
            {d.run && <RunPlan run={d.run} />}
            {d.saturday_option && <p>{d.saturday_option.description}</p>}
            <p><b>PM:</b> {d.evening}</p>
            {d.exercises.length > 0 && <Exercises list={d.exercises} />}
          </section>
        ))
      }
    </Async>
  );
}
