import test from 'node:test';
import assert from 'node:assert/strict';

process.env.NEO4J_URI ??= 'bolt://localhost:7687';
process.env.NEO4J_USER ??= 'neo4j';
process.env.NEO4J_PASSWORD ??= 'test';

const { default: recetasRoutes } = await import('../routes/recetasRoutes.js');

const findRoute = (router, method, path) => {
  const layer = router.stack.find(
    (l) => l.route && l.route.path === path && l.route.methods[method]
  );
  return layer?.route;
};

test('POST /api/recetas/ingredientes/:ingrediente/sustituciones route is registered', () => {
  assert.ok(findRoute(recetasRoutes, 'post', '/ingredientes/:ingrediente/sustituciones'));
});

test('GET /api/recetas/ingredientes/:ingrediente/sustituciones route is registered', () => {
  assert.ok(findRoute(recetasRoutes, 'get', '/ingredientes/:ingrediente/sustituciones'));
});
