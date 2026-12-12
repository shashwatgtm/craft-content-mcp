import test from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { ListResourceTemplatesRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { createServer } from '../dist/server.js';
import { composeResources } from '../dist/resource-handlers.js';
import { rpc } from './helpers/field-evals.mjs';

async function templates(server) {
  const client = new Client({ name: 'resource-discovery', version: '1' });
  const [a, b] = InMemoryTransport.createLinkedPair();
  try {
    await Promise.all([server.connect(a), client.connect(b)]);
    return await client.listResourceTemplates();
  } finally {
    await client.close();
    await server.close();
  }
}

test('compiled and hosted discovery return an empty template list', async () => {
  const expected = { resourceTemplates: [] };
  assert.deepEqual(await rpc('resources/templates/list'), expected);
  assert.deepEqual(await templates(createServer()), expected);
});

test('the discovery fallback preserves a registered template provider', async () => {
  const server = new Server({ name: 'provider', version: '1' }, { capabilities: { resources: {} } });
  const resourceTemplates = [{ name: 'example', uriTemplate: 'ui://example/{id}' }];
  server.setRequestHandler(ListResourceTemplatesRequestSchema, async () => ({ resourceTemplates }));
  composeResources(server, async () => ({ resources: [] }), async () => ({ contents: [] }));
  assert.deepEqual(await templates(server), { resourceTemplates });
});
