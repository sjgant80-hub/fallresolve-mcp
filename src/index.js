#!/usr/bin/env node
// fallresolve-mcp · MCP stdio server wrapping fallresolve-sdk · MIT · AI-Native Solutions
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const server = new Server({ name: 'fallresolve-mcp', version: '1.0.0' }, { capabilities: { tools: {} } });

const TOOLS = [
  {
    name: 'fallresolve_bloom7',
    description: 'bloom7 · from fallresolve-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { bloom7 } = await import('@ai-native-solutions/fallresolve-sdk');
      return typeof bloom7 === 'function' ? await bloom7(args) : { error: 'bloom7 not callable' };
    }
  },
  {
    name: 'fallresolve_fingerprint',
    description: 'fingerprint · from fallresolve-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { fingerprint } = await import('@ai-native-solutions/fallresolve-sdk');
      return typeof fingerprint === 'function' ? await fingerprint(args) : { error: 'fingerprint not callable' };
    }
  },
  {
    name: 'fallresolve_db',
    description: 'db · from fallresolve-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { db } = await import('@ai-native-solutions/fallresolve-sdk');
      return typeof db === 'function' ? await db(args) : { error: 'db not callable' };
    }
  },
  {
    name: 'fallresolve_tx',
    description: 'tx · from fallresolve-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { tx } = await import('@ai-native-solutions/fallresolve-sdk');
      return typeof tx === 'function' ? await tx(args) : { error: 'tx not callable' };
    }
  },
  {
    name: 'fallresolve_idb_get',
    description: 'idbGet · from fallresolve-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { idbGet } = await import('@ai-native-solutions/fallresolve-sdk');
      return typeof idbGet === 'function' ? await idbGet(args) : { error: 'idbGet not callable' };
    }
  },
  {
    name: 'fallresolve_idb_put',
    description: 'idbPut · from fallresolve-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { idbPut } = await import('@ai-native-solutions/fallresolve-sdk');
      return typeof idbPut === 'function' ? await idbPut(args) : { error: 'idbPut not callable' };
    }
  }
];

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: TOOLS.map(({ handler, ...rest }) => rest)
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const t = TOOLS.find(x => x.name === req.params.name);
  if (!t) throw new Error('unknown tool: ' + req.params.name);
  const result = await t.handler(req.params.arguments || {});
  return { content: [{ type: 'text', text: JSON.stringify(result) }] };
});

await server.connect(new StdioServerTransport());
console.error('fallresolve-mcp v1.0.0 · stdio ready');
