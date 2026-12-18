#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createCypServer } from "./server.js";

const server = createCypServer();
await server.connect(new StdioServerTransport());
