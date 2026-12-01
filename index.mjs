#!/usr/bin/env node
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import mqtt from "mqtt";

export function parseArgs(argv) {
  return Object.fromEntries(
    argv.reduce((acc, cur, idx, arr) => {
      if (cur.startsWith("--")) {
        const val = arr[idx + 1] && !arr[idx + 1].startsWith("--") ? arr[idx + 1] : "true";
        acc.push([cur.slice(2), val]);
      }
      return acc;
    }, [])
  );
}

export function publishState({ args, env = process.env, cwd = process.cwd(), mqttClient = mqtt, hostname = os.hostname() }) {
  const host = (args.host || env.AGENT_HOST || hostname).replace(/\.local$/, "").toLowerCase();
  const agent = (args.agent || "unknown").toLowerCase();
  const project = (args.project || path.basename(cwd)).toLowerCase();
  const state = args.state;
  const summary = args.summary || "";

  if (!state) return { error: "Usage: agent-notify-mqtt --agent <claude|codex|antigravity> --state <needs_input|done|running|cleared> [--summary text]" };

  const topic = `agents/${host}/${project}/${agent}/state`;
  const payload = state === "cleared" ? "" : JSON.stringify({ host, agent, project, state, summary, updated_at: new Date().toISOString() });
  const client = mqttClient.connect(env.MQTT_BROKER_URL || "mqtt://homeassistant.local:1883", {
    username: env.MQTT_USERNAME,
    password: env.MQTT_PASSWORD,
    connectTimeout: 1500,
  });

  const exitTimer = setTimeout(() => {
    client.end(true);
  }, 2000);
  client.on("connect", () => {
    console.log("MQTT client connected");
    console.log(`Publishing to topic: ${topic} with payload: ${payload}`);
    client.publish(topic, payload, { retain: true, qos: 1 }, () => {
      console.log("Publish callback executed");
      clearTimeout(exitTimer);
      client.end();
    });
  });
  client.on("error", () => {
    console.error("MQTT client encountered an error");
    clearTimeout(exitTimer);
    client.end(true);
  });
  return { client };
}

if (process.argv[1] && import.meta.url === new URL(`file://${path.resolve(process.argv[1]).replaceAll("\\", "/")}`).href) {
  const envFile = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

  const result = publishState({ args: parseArgs(process.argv.slice(2)) });
  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }
}
