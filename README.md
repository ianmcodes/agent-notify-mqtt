# agent-notify-mqtt

A small command-line utility for publishing coding-agent status to an MQTT broker. Messages are published with `retain: true` and QoS 1 so the latest state remains available to subscribers.

## Requirements

- Node.js 20.6 or newer (for built-in `.env` loading)
- An MQTT broker

## Install

Install the package globally to use the `agent-notify-mqtt` command:

```sh
npm install --global @dapuck/agent-notify-mqtt
```

Or install it in a project and run it with `npx`:

```sh
npm install @dapuck/agent-notify-mqtt
npx agent-notify-mqtt --agent codex --state running --summary "Working"
```

## Usage

```sh
agent-notify-mqtt --agent <name> --state <state> [options]
```

Example:

```sh
agent-notify-mqtt --agent codex --state running --summary "Implementing MQTT updates"
agent-notify-mqtt --agent claude --state needs_input --summary "Please review the plan"
agent-notify-mqtt --agent codex --state done --summary "Finished"
agent-notify-mqtt --agent codex --state cleared
```

Supported options:

| Option | Description | Default |
| --- | --- | --- |
| `--agent` | Agent name. The value is lowercased. | `unknown` |
| `--state` | Status to publish. Required. | — |
| `--summary` | Short status description. | Empty string |
| `--host` | Host identity. The value is lowercased and a trailing `.local` is removed. | `AGENT_HOST`, or the machine hostname |
| `--project` | Project identity. The value is lowercased. | Current directory name |

The utility accepts these state values: `needs_input`, `done`, `running`, and `cleared`.

## MQTT topic and payload

State is published to:

```text
agents/<host>/<project>/<agent>/state
```

For states other than `cleared`, the retained message payload is a JSON object like:

```json
{
  "host": "devbox",
  "agent": "codex",
  "project": "my-project",
  "state": "running",
  "summary": "Working",
  "updated_at": "2026-01-01T12:00:00.000Z"
}
```

Publishing `cleared` sends an empty retained payload to the same topic, clearing its retained state.

## Configuration

The broker defaults to `mqtt://homeassistant.local:1883`. Configure a different broker or credentials with environment variables:

| Variable | Description |
| --- | --- |
| `MQTT_BROKER_URL` | MQTT connection URL, such as `mqtt://broker.example:1883`. |
| `MQTT_USERNAME` | Optional broker username. |
| `MQTT_PASSWORD` | Optional broker password. |
| `AGENT_HOST` | Optional host identity override; `--host` takes precedence. |

When run from a directory containing a `.env` file, the CLI loads it before connecting. For example:

```dotenv
MQTT_BROKER_URL=mqtt://mqtt.example:1883
MQTT_USERNAME=agent-notify
MQTT_PASSWORD=replace-with-your-password
AGENT_HOST=devbox
```

Keep broker credentials out of source control and avoid putting secrets in summaries.

## Development

```sh
npm install
node index.mjs --agent codex --state running --summary "Working"
```

Run the project tests with:

```sh
npm test
```
