// Obtener todas las tareas
const obtenerTodas = async (req, res) => {
    try {
        const { data, error } = await req.supabase
            .from('tareas')
            .select('*')
            .eq('usuario_id', req.user.id);

        if (error) {
            return res.status(400).json({ error: error.message });
        }

        return res.status(200).json(data);
    } catch (error) {
        console.error("Error en obtenerTodas:", error);
        return res.status(500).json({ error: 'Error interno del servidor' });
    }
};

// Crear una nueva tarea
const crearTarea = async (req, res) => {
    try {
        const { titulo } = req.body;
        const usuario_id = req.user.id;

        if (!titulo) {
            return res.status(400).json({ error: 'El título es obligatorio' });
        }

        const { data, error } = await req.supabase
            .from('tareas')
            .insert([{ titulo, completada: false, usuario_id }])
            .select();

        if (error) {
            return res.status(400).json({ error: error.message });
        }

        return res.status(201).json(data[0]);
    } catch (error) {
        console.error("Error en crearTarea:", error);
        return res.status(500).json({ error: 'Error interno del servidor' });
    }
};

// Actualizar una tarea (ej: marcar como completada o cambiar título)
const actualizarTarea = async (req, res) => {
    try {
        const { id } = req.params;
        const { titulo, completada } = req.body;

        const { data, error } = await req.supabase
            .from('tareas')
            .update({ titulo, completada })
            .eq('id', id)
            .select();

        if (error) {
            return res.status(400).json({ error: error.message });
        }

        if (data.length === 0) {
            return res.status(404).json({ error: 'Tarea no encontrada o no tienes permisos' });
        }

        return res.status(200).json(data[0]);
    } catch (error) {
        console.error("Error en actualizarTarea:", error);
        return res.status(500).json({ error: 'Error interno del servidor' });
    }
};

// Eliminar una tarea
const eliminarTarea = async (req, res) => {
    try {
        const { id } = req.params;

        const { data, error } = await req.supabase
            .from('tareas')
            .delete()
            .eq('id', id)
            .select();

        if (error) {
            return res.status(400).json({ error: error.message });
        }

        if (data.length === 0) {
            return res.status(404).json({ error: 'Tarea no encontrada o no tienes permisos' });
        }

        return res.status(200).json({ mensaje: 'Tarea eliminada correctamente', tarea: data[0] });
    } catch (error) {
        console.error("Error en eliminarTarea:", error);
        return res.status(500).json({ error: 'Error interno del servidor' });
    }
};

module.exports = {
    obtenerTodas,
    crearTarea,
    actualizarTarea,
    eliminarTarea
};
