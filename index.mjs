#!/usr/bin/env node
import path from "node:path";
import fs from "node:fs";
import { parseArgs } from "./src/parseArgs.mjs";
import { publishState } from "./src/publishState.mjs";

const envFile = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const result = publishState({ args: parseArgs(process.argv.slice(2)) });
if (result.error) {
  console.error(result.error);
  process.exit(1);
}
