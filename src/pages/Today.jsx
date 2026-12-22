import { Async, DAYS, Exercises, RunPlan } from "../components";
import { useFetch } from "../hooks";

export default function Today({ week }) {
  const plan = useFetch(`/plan/today?week=${week}`);
  const food = useFetch("/plan/nutrition");

  return (
    <>
      <Async state={plan}>
        {(d) =>
          d.detail ? (
            <p className="muted">Plan is empty. Run <code>python -m app.seed</code> in the backend.</p>
          ) : (
            <section className="card">
              <h2>
                {DAYS[d.day_of_week]} · Week {d.week}
              </h2>
              <p className="muted">{d.focus}</p>

              <h3>Morning</h3>
              <p>{d.morning}</p>
              {d.run && <RunPlan run={d.run} />}
              {d.saturday_option && <p>{d.saturday_option.description}</p>}

              <h3>Evening</h3>
              <p>{d.evening}</p>
              {d.exercises.length > 0 && <Exercises list={d.exercises} />}
            </section>
          )
        }
      </Async>

      <Async state={food}>
        {(n) =>
          n && (
            <section className="card">
              <h2>Daily nutrition target</h2>
              <table>
                <tbody>
                  <tr><td>Calories</td><td className="right">{n.calories_min}–{n.calories_max} kcal</td></tr>
                  <tr><td>Protein</td><td className="right">{n.protein_g_min}–{n.protein_g_max} g</td></tr>
                  <tr><td>Fat</td><td className="right">{n.fat_g_min}–{n.fat_g_max} g</td></tr>
                  <tr><td>Fibre</td><td className="right">{n.fibre_g_min}–{n.fibre_g_max} g</td></tr>
                </tbody>
              </table>
            </section>
          )
        }
      </Async>
    </>
  );
}
