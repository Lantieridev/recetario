import test from 'node:test';
import assert from 'node:assert/strict';

process.env.NEO4J_URI ??= 'bolt://localhost:7687';
process.env.NEO4J_USER ??= 'neo4j';
process.env.NEO4J_PASSWORD ??= 'test';

const { default: usuariosRoutes } = await import('../routes/usuariosRoutes.js');

const findRoute = (router, method, path) => {
  const layer = router.stack.find(
    (l) => l.route && l.route.path === path && l.route.methods[method]
  );
  return layer?.route;
};

test('GET /api/usuarios/:nombre/despensa route is registered', () => {
  assert.ok(findRoute(usuariosRoutes, 'get', '/:nombre/despensa'));
});

test('POST /api/usuarios/:nombre/despensa route is registered', () => {
  assert.ok(findRoute(usuariosRoutes, 'post', '/:nombre/despensa'));
});

test('DELETE /api/usuarios/:nombre/despensa/:ingrediente route is registered', () => {
  assert.ok(findRoute(usuariosRoutes, 'delete', '/:nombre/despensa/:ingrediente'));
});
