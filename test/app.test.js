import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

process.env.NEO4J_URI ??= 'bolt://localhost:7687';
process.env.NEO4J_USER ??= 'neo4j';
process.env.NEO4J_PASSWORD ??= 'test';

const { default: app } = await import('../app.js');

test('Express app is defined and has router', () => {
  assert.equal(typeof app, 'function');
  assert.ok(app.router || app._router);
});

test('FrontEnd entry files exist', () => {
  assert.equal(existsSync(new URL('../FrontEnd/index.html', import.meta.url)), true);
  assert.equal(existsSync(new URL('../FrontEnd/src', import.meta.url)), true);
});
