import { readFileSync, readdirSync } from "node:fs";
import { orderItem } from "../modules/orders/item.js";
import { z } from "zod";
const root = new URL("../../../data/", import.meta.url);
function read(path: string) {
  return readFileSync(new URL(path, root), "utf8");
}
const text = z.string().min(1);
const date = z.iso.date().transform((value) => new Date(value));
function rows<T extends z.ZodRawShape>(file: string, shape: T) {
  return z
    .array(z.object(shape))
    .min(1)
    .parse(JSON.parse(read(file)));
}
function document(path: string) {
  const content = read(path);
  const [title, , id, audience, version] = content.split(/\r?\n/);
  function field(line: string | undefined, prefix: string) {
    if (!line?.startsWith(prefix))
      throw new Error("Invalid metadata in " + path);
    return text.parse(line.slice(prefix.length).trim());
  }
  return {
    doc_id: field(id, "Doc ID:"),
    title: field(title, "# "),
    audience: field(audience, "Audience:"),
    version: field(version, "Version:"),
    content,
    source_path: "data/" + path,
  };
}
export function loadFixtures() {
  const customers = rows("customers.json", {
    customer_id: text,
    name: text,
    email: z.email(),
    tier: text,
    country: text,
    created_at: date,
    verified: z.boolean(),
    tags: text.array(),
  });
  const orders = rows("orders.json", {
    order_id: text,
    customer_id: text,
    status: text,
    placed_at: date,
    delivered_at: date.nullable(),
    eligible_return_until: date.nullable(),
    total: z.number().nonnegative(),
    currency: text,
    payment_status: text,
    tracking_number: text.nullable(),
    items: orderItem.array().min(1),
  });
  // Zod strips expected_* labels before the data reaches the application.
  const tickets = rows("tickets.json", {
    ticket_id: text,
    customer_id: text,
    order_id: text.nullable(),
    channel: text,
    subject: text,
    body: text,
    created_at: z.iso
      .datetime({ offset: true })
      .transform((value) => new Date(value)),
    status: text,
  });
  const tools = rows("tool_actions.json", {
    tool_name: text,
    description: text,
    risk_level: text,
    requires_human_approval: z.boolean(),
    allowed_categories: text.array(),
    required_fields: text.array(),
    max_amount_inr: z.int().optional(),
  });
  const documents = readdirSync(new URL("knowledge_base/", root))
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => document("knowledge_base/" + name));
  if (!documents.length) throw new Error("Missing knowledge documents");
  return { customers, orders, tickets, tools, documents };
}
