import { it, expect } from "vitest";
import { publicError } from "../src/shared/http.js";
it("hides unexpected error details", () => {
  expect(publicError(new Error("private")).message).toBe(
    "Internal server error",
  );
});
