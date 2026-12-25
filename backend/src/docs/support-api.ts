const security = [{ bearerAuth: [] }];
const unauthorized = { description: "Missing, expired or invalid credentials" };
const invalid = { description: "Invalid request parameters" };
const ticketExample = {
  ticket_id: "tkt_9001",
  subject: "Received damaged earbuds",
  channel: "email",
  status: "open",
  customer_id: "cus_1001",
  order_id: "ord_5001",
};
function response(description: string, data: unknown) {
  return {
    description,
    content: { "application/json": { example: { data } } },
  };
}
export const supportPaths = {
  "/api/auth/login": {
    post: {
      summary: "Sign in as an agent",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["email", "password"],
              properties: {
                email: {
                  type: "string",
                  format: "email",
                  example: "agent@example.com",
                },
                password: {
                  type: "string",
                  format: "password",
                  writeOnly: true,
                },
              },
            },
          },
        },
      },
      responses: {
        200: response("Paste accessToken into Authorize", {
          accessToken: "<token>",
          expiresIn: 1800,
          agent: { id: "<id>", email: "agent@example.com" },
        }),
        400: invalid,
        401: unauthorized,
        429: { description: "Too many login attempts" },
        503: { description: "Authentication not configured" },
      },
    },
  },
  "/api/auth/me": {
    get: {
      security,
      summary: "Get the active agent",
      responses: {
        200: response("Agent identity", {
          id: "<id>",
          email: "agent@example.com",
        }),
        401: unauthorized,
      },
    },
  },
  "/api/tickets": {
    get: {
      security,
      summary: "List tickets, newest first",
      parameters: [
        {
          name: "page",
          in: "query",
          schema: { type: "integer", minimum: 1, maximum: 100000, default: 1 },
        },
        {
          name: "limit",
          in: "query",
          schema: { type: "integer", minimum: 1, maximum: 100, default: 20 },
        },
        {
          name: "q",
          in: "query",
          description: "Match subject, ticket or order ID, or customer name",
          schema: { type: "string", maxLength: 100 },
        },
        {
          name: "channel",
          in: "query",
          schema: { type: "string", enum: ["email", "chat"] },
        },
        {
          name: "status",
          in: "query",
          schema: {
            type: "string",
            enum: ["open", "pending", "in_progress", "resolved", "closed"],
          },
        },
      ],
      responses: {
        200: response("Filtered page", {
          tickets: [ticketExample],
          page: 1,
          limit: 20,
          total: 1,
        }),
        400: invalid,
        401: unauthorized,
      },
    },
  },
  "/api/tickets/{ticketId}": {
    get: {
      security,
      summary: "Open a ticket with customer and order details",
      parameters: [
        {
          name: "ticketId",
          in: "path",
          required: true,
          schema: { type: "string", example: "tkt_9001" },
        },
      ],
      responses: {
        200: response("Ticket detail", {
          ...ticketExample,
          body: "My earbuds arrived damaged.",
          customer: { name: "Aisha Rao" },
          order: { order_id: "ord_5001" },
        }),
        400: invalid,
        401: unauthorized,
        404: { description: "Unknown ticket" },
      },
    },
  },
};
