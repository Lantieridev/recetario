import express from 'express';
import { 
    crearReceta, 
    agregarIngrediente, 
    listarRecetas, 
    buscarRecetas,
    obtenerReceta,
    obtenerCategorias,
    obtenerIngredientes,
    obtenerRecetasSimilares,
    obtenerRecetaDelDia,
    obtenerTendencias,
    obtenerGrafoReceta,
    enlazarAlergeno,
    obtenerEstadisticasPublicas,
    obtenerFeedSeguidos,
    obtenerSugerenciasImagenes,
    actualizarReceta,
    eliminarReceta,
    calificarReceta,
    obtenerCalificaciones,
    crearSustitucion,
    obtenerSustituciones
} from '../controllers/recetasController.js';

const router = express.Router();

router.get('/categorias', obtenerCategorias);
router.get('/ingredientes', obtenerIngredientes);
router.get('/buscar', buscarRecetas);
router.get('/tendencias', obtenerTendencias);
router.get('/del-dia', obtenerRecetaDelDia);
router.get('/estadisticas-publicas', obtenerEstadisticasPublicas);
router.get('/feed/seguidos', obtenerFeedSeguidos);
router.get('/sugerencias-imagenes', obtenerSugerenciasImagenes);
router.post('/', crearReceta);
router.get('/', listarRecetas);
router.post('/ingredientes/:ingrediente/alergenos', enlazarAlergeno);
router.post('/ingredientes/:ingrediente/sustituciones', crearSustitucion);
router.get('/ingredientes/:ingrediente/sustituciones', obtenerSustituciones);
router.post('/:id/ingredientes', agregarIngrediente);
router.get('/:id/similares', obtenerRecetasSimilares);
router.get('/:id/grafo', obtenerGrafoReceta);
router.post('/:id/calificaciones', calificarReceta);
router.get('/:id/calificaciones', obtenerCalificaciones);
router.get('/:id', obtenerReceta);
router.put('/:id', actualizarReceta);
router.delete('/:id', eliminarReceta);

export default router;
