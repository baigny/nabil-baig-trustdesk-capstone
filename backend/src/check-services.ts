import "dotenv/config";
import { checkServices } from "./readiness.js";
await checkServices();
console.log("PostgreSQL and Redis are ready");
