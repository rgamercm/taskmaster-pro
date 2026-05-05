const { createClient } = require('@supabase/supabase-js');
const fetch = require('cross-fetch');
const supabase = require('../config/supabase'); // El cliente normal

const verificarToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                error: 'No se proporcionó un token válido. Usa el formato "Bearer <token>"' 
            });
        }

        const token = authHeader.split(' ')[1];

        // Verificamos el token
        const { data: { user }, error } = await supabase.auth.getUser(token);

        if (error || !user) {
            return res.status(401).json({ 
                error: 'Token inválido o expirado', 
                detalle: error?.message 
            });
        }

        // Adjuntamos el usuario
        req.user = user;
        
        // Creamos un cliente de Supabase específico para esta petición con el token del usuario
        // Esto es necesario para que las políticas de seguridad (RLS) lo reconozcan
        req.supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
            global: {
                fetch: fetch,
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        
        next();
    } catch (error) {
        console.error("Error en el middleware de autenticación:", error);
        return res.status(500).json({ error: 'Error interno del servidor en autenticación' });
    }
};

module.exports = {
    verificarToken
};
