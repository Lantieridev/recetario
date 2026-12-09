import express from 'express';
import { 
    crearUsuario, 
    obtenerUsuario, 
    agregarFavorito, 
    obtenerRecomendaciones,
    loginUsuario,
    toggleFavorito,
    seguirUsuario,
    dejarDeSeguirUsuario,
    obtenerComunidad,
    registrarTerminada,
    obtenerExplicacionRecomendacion,
    obtenerUsuarioStatus,
    obtenerDespensa,
    agregarADespensa,
    eliminarDeDespensa,
    obtenerPlanificacion,
    agregarPlanificacion,
    eliminarPlanificacion,
    obtenerListaCompras
} from '../controllers/usuariosController.js';

const router = express.Router();

router.post('/login', loginUsuario);
router.post('/', crearUsuario);
router.get('/:nombre/status', obtenerUsuarioStatus);
router.get('/:nombre/comunidad', obtenerComunidad);
router.get('/:nombre/recomendaciones', obtenerRecomendaciones);
router.get('/:nombre/recomendaciones/:recetaId/explicacion', obtenerExplicacionRecomendacion);
router.get('/:nombre', obtenerUsuario);
router.post('/:nombre/favoritos/toggle', toggleFavorito);
router.post('/:nombre/favoritos', agregarFavorito);
router.post('/:nombre/seguir', seguirUsuario);
router.post('/:nombre/dejardeseguir', dejarDeSeguirUsuario);
router.post('/:nombre/terminar', registrarTerminada);
router.post('/:nombre/historial', registrarTerminada);
router.get('/:nombre/despensa', obtenerDespensa);
router.post('/:nombre/despensa', agregarADespensa);
router.delete('/:nombre/despensa/:ingrediente', eliminarDeDespensa);
router.get('/:nombre/planificacion', obtenerPlanificacion);
router.post('/:nombre/planificacion', agregarPlanificacion);
router.delete('/:nombre/planificacion', eliminarPlanificacion);
router.get('/:nombre/lista-compras', obtenerListaCompras);

export default router;
