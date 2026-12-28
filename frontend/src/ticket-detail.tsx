import {
  ArrowLeft,
  Package,
  Headphones,
  Tablet,
  Watch,
  Camera,
  FileText,
} from "lucide-react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { DataView, Status, Channel, Customer, type Ticket } from "./tickets";
import { Triage, type Run } from "./triage";
type Detail = Ticket & {
  triage_runs: Run[];
  body: string;
  customer: {
    country: string;
    tier: string;
    verified: boolean;
    customer_id: string;
  };
  order: null | {
    order_id: string;
    items: { sku: string; name: string; quantity: number; category: string }[];
    status: string;
    currency: string;
    total: string;
    payment_status: string;
    placed_at: string;
    delivered_at: string | null;
    tracking_number: string | null;
  };
};
function date(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
}
function Order({ order }: { order: Detail["order"] }) {
  if (!order)
    return (
      <section className="panel block">
        <h2>Order</h2>No linked order
      </section>
    );
  return (
    <section className="panel block">
      <h2>Order #{order.order_id.replace("ord_", "")}</h2>
      {order.items.map((item) => {
        const Icon =
          (
            {
              audio: Headphones,
              watch: Watch,
              wearable: Watch,
              tablet: Tablet,
              camera: Camera,
              software: FileText,
            } as Record<string, typeof Package>
          )[item.category] ?? Package;
        return (
          <div className="product" key={item.sku}>
            <span>
              <Icon />
            </span>
            <div>
              {item.name}
              <small>
                {item.sku} · Qty {item.quantity}
              </small>
            </div>
          </div>
        );
      })}
      <dl>
        <dt>Placed</dt>
        <dd>{date(order.placed_at)}</dd>
        <dt>Delivery</dt>
        <dd>
          {order.delivered_at
            ? date(order.delivered_at)
            : order.status.replaceAll("_", " ")}
        </dd>
        <dt>Payment</dt>
        <dd>{order.payment_status}</dd>
        <dt>Order total</dt>
        <dd>
          {Number(order.total).toLocaleString("en-IN", {
            style: "currency",
            currency: order.currency,
          })}
        </dd>
        {order.tracking_number && (
          <>
            <dt>Tracking</dt>
            <dd>{order.tracking_number}</dd>
          </>
        )}
      </dl>
    </section>
  );
}
export function TicketDetail({ token }: { token: string }) {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <>
      <button
        className="back"
        onClick={() =>
          location.state?.fromQueue ? navigate(-1) : navigate("/tickets")
        }
      >
        <ArrowLeft />
        Back to tickets
      </button>
      <DataView<Detail>
        path={"/tickets/" + encodeURIComponent(ticketId ?? "")}
        token={token}
      >
        {(ticket) => (
          <>
            <div className="detail-title">
              <h1>
                <span>#{ticket.ticket_id.replace("tkt_", "")}</span>{" "}
                {ticket.subject}
              </h1>
              <Status value={ticket.status} />
            </div>
            <div className="detail">
              <div className="context">
                <section className="panel block">
                  <div className="sender">
                    <Customer name={ticket.customer.name} />
                    <Channel value={ticket.channel} />
                  </div>
                  <time>
                    {new Date(ticket.created_at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </time>
                  <p>{ticket.body}</p>
                </section>
                <Triage
                  key={ticket.ticket_id}
                  ticketId={ticket.ticket_id}
                  token={token}
                  initialRuns={ticket.triage_runs}
                />
              </div>
              <div className="context">
                <Order order={ticket.order} />
                <section className="panel block">
                  <h2>Customer</h2>
                  <Customer name={ticket.customer.name} />
                  <dl>
                    <dt>Tier</dt>
                    <dd>{ticket.customer.tier}</dd>
                    <dt>Country</dt>
                    <dd>{ticket.customer.country}</dd>
                    <dt>Identity</dt>
                    <dd>
                      {ticket.customer.verified ? "Verified" : "Unverified"}
                    </dd>
                  </dl>
                </section>
              </div>
            </div>
          </>
        )}
      </DataView>
    </>
  );
}
