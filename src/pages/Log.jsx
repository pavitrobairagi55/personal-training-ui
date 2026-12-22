import { useState } from "react";
import { api } from "../api";
import { Async, fmtSeconds } from "../components";
import { useFetch } from "../hooks";

const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time

function Field({ f, value, onChange }) {
  if (f.type === "checkbox") {
    return (
      <label className="check">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
        {f.label}
      </label>
    );
  }
  if (f.type === "select") {
    return (
      <label>
        {f.label}
        <select value={value} onChange={(e) => onChange(e.target.value)} required>
          <option value="">Choose…</option>
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <label>
      {f.label}
      <input
        type={f.type}
        step={f.type === "number" ? "any" : undefined}
        value={value}
        required={!f.optional}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function LogCard({ title, path, fields, initial = {}, extra = {}, describe }) {
  const list = useFetch(`/logs/${path}?limit=5`);
  const [status, setStatus] = useState(null);
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      fields.map((f) => [
        f.name,
        initial[f.name] ?? (f.type === "date" ? today() : f.type === "checkbox" ? false : ""),
      ])
    )
  );
  const set = (name, v) => setValues((s) => ({ ...s, [name]: v }));

  async function submit(e) {
    e.preventDefault();
    setStatus(null);
    const body = { ...extra };
    for (const f of fields) {
      const v = values[f.name];
      if (f.type === "number" || f.type === "select") body[f.name] = Number(v);
      else if (f.type === "text") body[f.name] = v.trim() || null;
      else body[f.name] = v;
    }
    try {
      await api.post(`/logs/${path}`, body);
      setStatus({ ok: true, msg: "Saved" });
      list.reload();
    } catch (err) {
      setStatus({ ok: false, msg: err.message });
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this entry?")) return;
    await api.del(`/logs/${path}/${id}`);
    list.reload();
  }

  return (
    <section className="card">
      <h2>{title}</h2>
      <form onSubmit={submit}>
        <div className="grid">
          {fields.map((f) => (
            <Field key={f.name} f={f} value={values[f.name]} onChange={(v) => set(f.name, v)} />
          ))}
        </div>
        {values.pain && (
          <p className="error">
            Stop running for sharp or worsening pain. If it persists, get medical advice before progressing.
          </p>
        )}
        <button type="submit">Save</button>
        {status && <span className={status.ok ? "ok" : "error"}> {status.msg}</span>}
      </form>

      <Async state={list}>
        {(rows) =>
          rows.length > 0 && (
            <ul className="list">
              {rows.map((r) => (
                <li key={r.id}>
                  <span>{describe(r)}</span>
                  <button className="link" onClick={() => remove(r.id)}>Delete</button>
                </li>
              ))}
            </ul>
          )
        }
      </Async>
    </section>
  );
}

export default function Log({ week }) {
  const plan = useFetch(`/plan/week/${week}`);

  return (
    <Async state={plan}>
      {(data) => {
        const exercises = [...new Map(data.days.flatMap((d) => d.exercises).map((e) => [e.id, e])).values()];
        const names = Object.fromEntries(exercises.map((e) => [e.id, e.name]));
        const run = data.days.find((d) => d.run)?.run;

        return (
          <>
            <LogCard
              title="Weight"
              path="weight"
              fields={[
                { name: "logged_on", label: "Date", type: "date" },
                { name: "weight_kg", label: "Weight (kg)", type: "number" },
              ]}
              describe={(r) => `${r.logged_on} · ${r.weight_kg} kg`}
            />
            <LogCard
              title="Waist"
              path="waist"
              fields={[
                { name: "logged_on", label: "Date", type: "date" },
                { name: "waist_cm", label: "Waist (cm)", type: "number" },
              ]}
              describe={(r) => `${r.logged_on} · ${r.waist_cm} cm`}
            />
            <LogCard
              key={`run-${week}`}
              title={`Run · week ${week}`}
              path="runs"
              extra={{ week }}
              initial={{
                jog_seconds: run?.jog_seconds,
                walk_seconds: run?.walk_seconds,
                repeats_planned: run?.repeats,
              }}
              fields={[
                { name: "logged_on", label: "Date", type: "date" },
                { name: "jog_seconds", label: "Jog (sec)", type: "number" },
                { name: "walk_seconds", label: "Walk (sec)", type: "number" },
                { name: "repeats_planned", label: "Intervals planned", type: "number" },
                { name: "repeats_completed", label: "Intervals completed", type: "number" },
                { name: "effort", label: "Effort (1–10)", type: "number" },
                { name: "notes", label: "Notes", type: "text", optional: true },
                { name: "pain", label: "Felt pain", type: "checkbox" },
              ]}
              describe={(r) =>
                `${r.logged_on} · ${r.repeats_completed}/${r.repeats_planned} × ${fmtSeconds(r.jog_seconds)} jog · effort ${r.effort}${r.pain ? " · pain" : ""}`
              }
            />
            <LogCard
              title="Workout set"
              path="workouts"
              fields={[
                { name: "logged_on", label: "Date", type: "date" },
                {
                  name: "exercise_id",
                  label: "Exercise",
                  type: "select",
                  options: exercises.map((e) => ({ value: e.id, label: e.name })),
                },
                { name: "set_number", label: "Set #", type: "number" },
                { name: "weight_kg", label: "Weight (kg)", type: "number" },
                { name: "reps", label: "Reps", type: "number" },
              ]}
              describe={(r) =>
                `${r.logged_on} · ${names[r.exercise_id] ?? `Exercise ${r.exercise_id}`} · set ${r.set_number}: ${r.weight_kg} kg × ${r.reps}`
              }
            />
          </>
        );
      }}
    </Async>
  );
}
