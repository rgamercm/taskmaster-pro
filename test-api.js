require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fetch = require('cross-fetch');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const API_URL = `http://localhost:${process.env.PORT || 3000}`;

const supabase = createClient(supabaseUrl, supabaseKey, {
    global: { fetch }
});

async function testAPI() {
    // 1. Primero hacemos login para obtener el token
    console.log('🔐 Paso 1: Haciendo login...');
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
        email: 'usuariodeprueba@gmail.com',
        password: '1234567890',
    });

    if (loginError) {
        console.error('❌ Error en login:', loginError.message);
        return;
    }

    const token = loginData.session.access_token;
    console.log('✅ Login exitoso! Usuario:', loginData.user.id);

    // 2. Crear una tarea (POST /api/tareas)
    console.log('\n📝 Paso 2: Creando una tarea...');
    const crearRes = await fetch(`${API_URL}/api/tareas`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ titulo: 'Mi primera tarea' }),
    });
    const tareaCreada = await crearRes.json();
    console.log('Respuesta:', JSON.stringify(tareaCreada, null, 2));

    // 3. Obtener todas las tareas (GET /api/tareas)
    console.log('\n📋 Paso 3: Obteniendo todas las tareas...');
    const listarRes = await fetch(`${API_URL}/api/tareas`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
    const tareas = await listarRes.json();
    console.log('Tareas:', JSON.stringify(tareas, null, 2));
    // 4. Actualizar la tarea recién creada (PUT /api/tareas/:id)
    if (tareaCreada && tareaCreada.id) {
        console.log(`\n✏️ Paso 4: Actualizando la tarea con ID ${tareaCreada.id}...`);
        const actualizarRes = await fetch(`${API_URL}/api/tareas/${tareaCreada.id}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ titulo: 'Mi primera tarea (Completada)', completada: true }),
        });
        const tareaActualizada = await actualizarRes.json();
        console.log('Respuesta de actualización:', JSON.stringify(tareaActualizada, null, 2));

        // 5. Eliminar la tarea recién actualizada (DELETE /api/tareas/:id)
        console.log(`\n🗑️ Paso 5: Eliminando la tarea con ID ${tareaCreada.id}...`);
        const eliminarRes = await fetch(`${API_URL}/api/tareas/${tareaCreada.id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
        const tareaEliminada = await eliminarRes.json();
        console.log('Respuesta de eliminación:', JSON.stringify(tareaEliminada, null, 2));

        // 6. Verificar que se eliminó listando de nuevo
        console.log('\n📋 Paso 6: Verificando tareas restantes...');
        const listarFinalRes = await fetch(`${API_URL}/api/tareas`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
        const tareasFinal = await listarFinalRes.json();
        console.log('Tareas finales:', JSON.stringify(tareasFinal, null, 2));
    }
}

testAPI();
