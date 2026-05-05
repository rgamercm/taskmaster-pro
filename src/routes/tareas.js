const express = require('express');
const router = express.Router();
const tareasController = require('../controllers/tareas.controller');
const { verificarToken } = require('../middlewares/auth');

// Ruta para obtener todas las tareas (GET /)
router.get('/', verificarToken, tareasController.obtenerTodas);

// Ruta para crear una nueva tarea (POST /)
router.post('/', verificarToken, tareasController.crearTarea);

// Ruta para actualizar una tarea (PUT /:id)
router.put('/:id', verificarToken, tareasController.actualizarTarea);

// Ruta para eliminar una tarea (DELETE /:id)
router.delete('/:id', verificarToken, tareasController.eliminarTarea);

module.exports = router;
