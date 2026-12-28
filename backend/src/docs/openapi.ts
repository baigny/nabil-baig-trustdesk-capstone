import { supportPaths } from "./support-api.js";
export const openapi = {
  openapi: "3.0.3",
  info: { title: "TrustDesk API", version: "0.1.0" },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
  },
  paths: {
    ...supportPaths,
    "/ready": {
      get: {
        summary: "Check PostgreSQL and Redis",
        responses: {
          200: {
            description: "Both services are available",
            content: {
              "application/json": { example: { data: { status: "ready" } } },
            },
          },
          503: {
            description: "Missing configuration or unavailable service",
            content: {
              "application/json": {
                example: {
                  error: {
                    code: "NOT_READY",
                    message: "Required services unavailable",
                  },
                },
              },
            },
          },
        },
      },
    },
    "/health": {
      get: {
        summary: "Check server liveness",
        responses: {
          200: {
            description: "The API is running",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["status"],
                  properties: { status: { type: "string", enum: ["ok"] } },
                },
              },
            },
          },
        },
      },
    },
  },
};
