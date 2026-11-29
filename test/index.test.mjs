import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { test } from "node:test";
import { parseArgs, publishState } from "../index.mjs";

function mockMqtt() {
  const client = new EventEmitter();
  const calls = { connect: null, publish: null, end: [] };
  client.publish = (...args) => { calls.publish = args; args.at(-1)(); };
  client.end = (...args) => calls.end.push(args);
  return { calls, client, connect: (...args) => { calls.connect = args; return client; } };
}

test("parses options and treats valueless options as true", () => {
  assert.deepEqual(parseArgs(["--agent", "Codex", "--verbose", "--state", "running"]), {
    agent: "Codex", verbose: "true", state: "running",
  });
});

test("publishes normalized identity and retained state", () => {
  const mqtt = mockMqtt();
  const result = publishState({
    args: { host: "Desk.local", agent: "Codex", project: "MyApp", state: "running", summary: "Working" },
    env: { MQTT_BROKER_URL: "mqtt://broker:1883", MQTT_USERNAME: "user", MQTT_PASSWORD: "secret" },
    mqttClient: mqtt,
  });
  assert.equal(result.client, mqtt.client);
  assert.deepEqual(mqtt.calls.connect, ["mqtt://broker:1883", { username: "user", password: "secret", connectTimeout: 1500 }]);
  mqtt.client.emit("connect");
  assert.equal(mqtt.calls.publish[0], "agents/desk/myapp/codex/state");
  const payload = JSON.parse(mqtt.calls.publish[1]);
  assert.deepEqual({ ...payload, updated_at: undefined }, {
    host: "desk", agent: "codex", project: "myapp", state: "running", summary: "Working", updated_at: undefined,
  });
  assert.ok(Number.isFinite(Date.parse(payload.updated_at)));
  assert.deepEqual(mqtt.calls.publish[2], { retain: true, qos: 1 });
  assert.deepEqual(mqtt.calls.end, [[]]);
});

test("clears state with an empty retained payload", () => {
  const mqtt = mockMqtt();
  publishState({ args: { state: "cleared" }, env: {}, mqttClient: mqtt });
  mqtt.client.emit("connect");
  assert.equal(mqtt.calls.publish[1], "");
});

test("returns usage when state is missing", () => {
  const mqtt = mockMqtt();
  assert.match(publishState({ args: {}, env: {}, mqttClient: mqtt }).error, /Usage:/);
  assert.equal(mqtt.calls.connect, null);
});
