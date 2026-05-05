const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(helmet());          // Seguridad en cabeceras HTTP
app.use(cors());            // Permite peticiones de otros orígenes (tu frontend)
app.use(express.json());    // Para entender JSON en las peticiones

// Ruta de prueba (veremos que el servidor funciona)
app.get('/', (req, res) => {
    res.json({ mensaje: 'API funcionando 🚀' });
});

// Importar y usar rutas
const tareasRoutes = require('./routes/tareas');
app.use('/api/tareas', tareasRoutes);

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});