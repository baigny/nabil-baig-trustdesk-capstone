import { useState } from "react";
import { api } from "./api";

type Decision = {
  category: string;
  priority: string;
  sentiment: string;
  intent: string;
  should_escalate: boolean;
  reason_summary: string;
};
type Trace = { run_id: string; created_at: string };
export type Run = Trace &
  ({ status: "failed" } | ({ status: "completed" } & Decision));

function Result({ run }: { run: Run }) {
  if (run.status === "failed")
    return <p>Triage failed. Review the ticket manually.</p>;
  return (
    <>
      <p>
        <strong>
          {run.should_escalate
            ? "Human review required"
            : "Next step: retrieve policy"}
        </strong>
        <br />
        {run.reason_summary}
      </p>
      <dl>
        <dt>Intent</dt>
        <dd>{run.intent}</dd>
        <dt>Category</dt>
        <dd>{run.category.replaceAll("_", " ")}</dd>
        <dt>Priority</dt>
        <dd>{run.priority}</dd>
        <dt>Sentiment</dt>
        <dd>{run.sentiment}</dd>
      </dl>
    </>
  );
}

export function Triage({
  ticketId,
  token,
  initialRuns = [],
}: {
  ticketId: string;
  token: string;
  initialRuns: Run[];
}) {
  const [runs, setRuns] = useState(initialRuns);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  async function runTriage() {
    setPending(true);
    setError(false);
    try {
      const result = await api<Trace & Decision>(
        "/tickets/" + encodeURIComponent(ticketId) + "/triage",
        token,
        {},
      );
      setRuns((previous) =>
        [{ ...result, status: "completed" as const }, ...previous].slice(0, 10),
      );
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }
  return (
    <section className="panel block triage" aria-label="Ticket triage">
      <div className="triage-heading">
        <div>
          <h2>Ticket triage</h2>
          <small>Offline rules</small>
        </div>
        <button className="primary" disabled={pending} onClick={runTriage}>
          {pending ? "Checking ticket..." : "Run triage"}
        </button>
      </div>
      {error && (
        <p role="alert">
          Could not confirm the run. Refresh to check the latest result.
        </p>
      )}
      <div aria-live="polite">{runs[0] && <Result run={runs[0]} />}</div>
      {runs.length > 0 && (
        <details>
          <summary>Recent runs ({runs.length})</summary>
          {runs.map((run, index) => (
            <div className="run" key={run.run_id}>
              <time dateTime={run.created_at}>
                {new Date(run.created_at).toLocaleString("en-IN")}
              </time>
              <small>
                {run.status} · {run.run_id}
              </small>
              {index > 0 && <Result run={run} />}
            </div>
          ))}
        </details>
      )}
    </section>
  );
}
