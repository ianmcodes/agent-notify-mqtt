import assert from "node:assert/strict";
import { test } from "node:test";
import { parseArgs } from "../src/parseArgs.mjs";

test("parses options and treats valueless options as true", () => {
  assert.deepEqual(parseArgs(["--agent", "Codex", "--verbose", "--state", "running"]), {
    agent: "Codex", verbose: "true", state: "running",
  });
});