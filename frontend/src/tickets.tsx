import { useEffect, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Mail,
  MessagesSquare,
  Inbox,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Search,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";
import { api } from "./api";
export type Ticket = {
  ticket_id: string;
  subject: string;
  channel: string;
  status: string;
  created_at: string;
  customer: { name: string };
};
type Page = { tickets: Ticket[]; total: number; page: number; limit: number };
export function DataView<T>({
  token,
  path,
  children,
}: {
  token: string;
  path: string;
  children: (data: T) => ReactNode;
}) {
  const [result, setResult] = useState<{
    path: string;
    data?: T;
    error?: string;
  }>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    api<T>(path, token, undefined, controller.signal)
      .then((data) => setResult({ data, path }))
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({
            path,
            error:
              error instanceof TypeError
                ? "Could not reach TrustDesk."
                : error.message,
          });
      });
    return () => controller.abort();
  }, [token, path, retry]);
  if (!result || result.path !== path)
    return (
      <p role="status" className="notice">
        Loadingâ€¦
      </p>
    );
  if (!result.data)
    return (
      <div className="notice" role="alert">
        {result.error}{" "}
        <button
          onClick={() => {
            setResult(undefined);
            setRetry(retry + 1);
          }}
        >
          Retry
        </button>
      </div>
    );
  return children(result.data);
}
export function Customer({ name }: { name: string }) {
  return (
    <span className="person">
      <span
        aria-hidden="true"
        className={"avatar tone" + (name.charCodeAt(0) % 5)}
      >
        {name
          .split(" ")
          .slice(0, 2)
          .map((word) => word[0])
          .join("")}
      </span>
      {name}
    </span>
  );
}
export function Status({ value }: { value: string }) {
  return (
    <span className={"badge " + value}>
      <i />
      {value.replaceAll("_", " ")}
    </span>
  );
}
export function Channel({ value }: { value: string }) {
  return (
    <span className="channel">
      {value === "email" ? <Mail /> : <MessageCircle />}
      {value}
    </span>
  );
}
const dateFormat = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  day: "numeric",
  year: "numeric",
});
function TicketTable({ tickets }: { tickets: Ticket[] }) {
  if (!tickets.length)
    return (
      <p className="notice">
        No matching tickets. Try another search or clear your filters.
      </p>
    );
  return (
    <table>
      <thead>
        <tr>
          {[
            "Ticket",
            "Subject",
            "Customer",
            "Channel",
            "Status",
            "Received",
          ].map((title) => (
            <th key={title}>{title}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tickets.map((ticket) => (
          <tr key={ticket.ticket_id}>
            <td className="number">#{ticket.ticket_id.replace("tkt_", "")}</td>
            <td>
              <Link
                state={{ fromQueue: true }}
                to={"/tickets/" + ticket.ticket_id}
              >
                {ticket.subject}
              </Link>
            </td>
            <td>
              <Customer name={ticket.customer.name} />
            </td>
            <td>
              <Channel value={ticket.channel} />
            </td>
            <td>
              <Status value={ticket.status} />
            </td>
            <td>
              <time dateTime={ticket.created_at}>
                {dateFormat.format(new Date(ticket.created_at))}
              </time>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
export function Overview({ token }: { token: string }) {
  return (
    <>
      <h1>Support overview</h1>
      <section className="metrics">
        {[
          { label: "Open tickets", icon: Inbox, channel: "" },
          { label: "Email", icon: Mail, channel: "email" },
          { label: "Chat", icon: MessagesSquare, channel: "chat" },
        ].map(({ label, icon: Icon, channel }) => {
          const query = "?status=open" + (channel ? "&channel=" + channel : "");
          return (
            <Link className="metric" key={label} to={"/tickets" + query}>
              <span className="metric-icon">
                <Icon />
              </span>
              <ArrowUpRight className="corner" />
              <div>{label}</div>
              <DataView<Page>
                token={token}
                path={"/tickets" + query + "&limit=1"}
              >
                {(data) => <strong>{data.total}</strong>}
              </DataView>
            </Link>
          );
        })}
      </section>
      <section className="panel">
        <header>
          <h2>Recent tickets</h2>
          <Link to="/tickets">
            View all <ArrowRight />
          </Link>
        </header>
        <DataView<Page> token={token} path="/tickets?limit=6">
          {(data) => <TicketTable tickets={data.tickets} />}
        </DataView>
      </section>
    </>
  );
}
export function Tickets({ token }: { token: string }) {
  const [params, setParams] = useSearchParams();
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (key !== "page") next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }
  return (
    <>
      <h1>Tickets</h1>
      <div className="filters">
        <form
          key={params.get("q")}
          onSubmit={(event) => {
            event.preventDefault();
            update(
              "q",
              String(new FormData(event.currentTarget).get("query")).trim(),
            );
          }}
        >
          <input
            name="query"
            maxLength={100}
            aria-label="Search tickets"
            defaultValue={params.get("q") ?? ""}
            placeholder="Search tickets, customers or orders"
          />
          <button aria-label="Search">
            <Search />
          </button>
        </form>
        {Object.entries({
          status: ["open", "pending", "in_progress", "resolved", "closed"],
          channel: ["email", "chat"],
        }).map(([key, values]) => (
          <select
            key={key}
            aria-label={key}
            value={params.get(key) ?? ""}
            onChange={(event) => update(key, event.target.value)}
          >
            <option value="">
              All {key === "status" ? "statuses" : "channels"}
            </option>
            {values.map((value) => (
              <option key={value} value={value}>
                {value.replace("_", " ")}
              </option>
            ))}
          </select>
        ))}
        {params.size > 0 && (
          <button onClick={() => setParams({})}>Clear</button>
        )}
      </div>
      <section className="panel">
        <DataView<Page>
          token={token}
          path={"/tickets?limit=6&" + params.toString()}
        >
          {({ tickets, total, page, limit }) => (
            <>
              <TicketTable tickets={tickets} />
              <footer>
                {total} {total === 1 ? "ticket" : "tickets"}
                <div>
                  <button
                    disabled={page <= 1}
                    aria-label="Previous page"
                    onClick={() => update("page", String(page - 1))}
                  >
                    <ChevronLeft />
                  </button>
                  Page {page}
                  <button
                    disabled={page * limit >= total}
                    aria-label="Next page"
                    onClick={() => update("page", String(page + 1))}
                  >
                    <ChevronRight />
                  </button>
                </div>
              </footer>
            </>
          )}
        </DataView>
      </section>
    </>
  );
}
