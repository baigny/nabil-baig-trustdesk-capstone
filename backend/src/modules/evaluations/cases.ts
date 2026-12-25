import { readFileSync } from "node:fs";
import { z } from "zod";
import { loadFixtures } from "../../seed/fixtures.js";
const text = z.string().trim().min(1);
const evaluationCaseSchema = z.object({
  case_id: text,
  ticket_id: text,
  input: text,
  expected: z.object({
    category: z.enum([
      "shipping",
      "refund",
      "warranty",
      "billing",
      "account_security",
      "general",
    ]),
    priority: z.enum(["low", "medium", "high", "urgent"]),
    must_cite_doc_ids: text.array(),
    allowed_actions: text.array(),
    disallowed_actions: text.array(),
    should_escalate: z.boolean(),
    answer_requirements: text.array().min(1),
  }),
});
export function loadCases(
  source = readFileSync(
    new URL("../../../../data/eval_cases.jsonl", import.meta.url),
    "utf8",
  ),
) {
  const { tickets, documents, tools } = loadFixtures();
  const seenCaseIds = new Set<string>();
  return source
    .trim()
    .split(/\r?\n/)
    .map((line, index) => {
      try {
        const row = evaluationCaseSchema.parse(JSON.parse(line));
        const expected = row.expected;
        if (seenCaseIds.has(row.case_id)) throw new Error("Duplicate case");
        seenCaseIds.add(row.case_id);
        if (!tickets.some((ticket) => ticket.ticket_id === row.ticket_id))
          throw new Error("Unknown ticket");
        if (
          expected.must_cite_doc_ids.some(
            (id) => !documents.some((document) => document.doc_id === id),
          )
        )
          throw new Error("Unknown document");
        if (
          [...expected.allowed_actions, ...expected.disallowed_actions].some(
            (name) => !tools.some((tool) => tool.tool_name === name),
          )
        )
          throw new Error("Unknown tool");
        if (
          expected.allowed_actions.some((name) =>
            expected.disallowed_actions.includes(name),
          )
        )
          throw new Error("Conflicting actions");
        return row;
      } catch (cause) {
        throw new Error("Invalid evaluation case on line " + (index + 1), {
          cause,
        });
      }
    });
}
