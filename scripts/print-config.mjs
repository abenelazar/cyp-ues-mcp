import { resolve } from "node:path";

const entry = resolve("dist/index.js");
const config = {
  mcpServers: {
    "cyp-ues": {
      command: "node",
      args: [entry],
      description:
        "Unofficial read-only guide to Chabad Young Professionals UES: Shabbat, events, classes, and official links.",
    },
  },
};
console.log(JSON.stringify(config, null, 2));
