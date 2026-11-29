# Repository Guidelines

## Project Structure & Module Organization

This repository is a small Node.js command-line utility. The executable entry point and MQTT publishing logic live in `index.mjs`; `package.json` and `package-lock.json` define the package and its `mqtt` dependency. There are no separate source, test, or asset directories currently. Keep focused additions at the repository root unless they warrant their own directory.

## Build, Test, and Development Commands

- `npm install` installs the locked dependencies.
- `node index.mjs --agent codex --state running --summary "Working"` runs the utility directly and publishes retained state to the configured broker.
- `npm test` is currently a placeholder that exits with an error; no test suite or build command is configured yet.

Configure the broker with `MQTT_BROKER_URL` (defaults to `mqtt://homeassistant.local:1883`) and optional `MQTT_USERNAME` / `MQTT_PASSWORD`. Host identity can be overridden with `AGENT_HOST` or `--host`.

## Coding Style & Naming Conventions

Use modern JavaScript ES modules (`.mjs`) and Node built-in modules where practical. Match the existing style: two-space indentation, double-quoted strings, semicolons, and `const` for bindings that are not reassigned. Use descriptive `camelCase` names for local variables and uppercase `CONSTANT_CASE` for module-level configuration constants. Keep command-line options and environment variable names consistent with the existing kebab-case and uppercase patterns.

## Testing Guidelines

No testing framework or tests are present. When adding behavior, add a repeatable test setup and document its command in `package.json`; name test files clearly (for example, `*.test.mjs`). Do not describe `npm test` as passing until its placeholder has been replaced.

## Commit & Pull Request Guidelines

Git history currently contains only the `Initial commit`, so no established commit convention can be inferred. Use short, imperative commit subjects (for example, `Handle MQTT publish failures`). Pull requests should explain the behavior change, provide reproduction or verification steps, and link any related issue. Include screenshots only when a change affects a visual interface.

## Security & Configuration Tips

Do not commit broker credentials. Supply `MQTT_USERNAME` and `MQTT_PASSWORD` through the environment, and avoid including secrets in command-line summaries or logs. Preserve the default retained MQTT topic structure unless a change explicitly updates its consumers.
