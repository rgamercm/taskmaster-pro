import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// Inicializar Supabase en el Frontend
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// La URL de nuestro Backend (Express)
const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [tareas, setTareas] = useState([]);
  const [nuevaTarea, setNuevaTarea] = useState('');

  // Efecto para mantener la sesión activa
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchTareas(session.access_token);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchTareas(session.access_token);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Función para Iniciar Sesión en Supabase
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError('Credenciales incorrectas o usuario inexistente.');
    setLoading(false);
  };

  // Función para Cerrar Sesión
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setTareas([]);
  };

  // Función para obtener las tareas de NUESTRO backend
  const fetchTareas = async (token) => {
    try {
      const res = await fetch(`${API_URL}/api/tareas`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setTareas(data);
    } catch (err) {
      console.error('Error obteniendo tareas:', err);
    }
  };

  // Función para agregar una tarea
  const agregarTarea = async (e) => {
    e.preventDefault();
    if (!nuevaTarea.trim()) return;

    try {
      const res = await fetch(`${API_URL}/api/tareas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ titulo: nuevaTarea })
      });
      const data = await res.json();
      setTareas([...tareas, data]); // Añadimos la nueva tarea a la lista visual
      setNuevaTarea(''); // Limpiamos el input
    } catch (err) {
      console.error(err);
    }
  };

  // Función para marcar completada/pendiente
  const toggleCompletada = async (tarea) => {
    try {
      const res = await fetch(`${API_URL}/api/tareas/${tarea.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ titulo: tarea.titulo, completada: !tarea.completada })
      });
      const data = await res.json();
      // Actualizamos solo la tarea modificada en la interfaz
      setTareas(tareas.map(t => (t.id === data.id ? data : t)));
    } catch (err) {
      console.error(err);
    }
  };

  // Función para eliminar tarea
  const eliminarTarea = async (id) => {
    try {
      await fetch(`${API_URL}/api/tareas/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${session.access_token}` }
      });
      // Quitamos la tarea de la interfaz
      setTareas(tareas.filter(t => t.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // PANTALLA DE LOGIN (Si no hay sesión)
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-950 via-purple-900 to-black p-4 text-white font-sans">
        <div className="w-full max-w-md bg-white/10 backdrop-blur-xl p-8 rounded-3xl shadow-[0_0_40px_rgba(139,92,246,0.3)] border border-white/20">
          <h1 className="text-4xl font-extrabold text-center mb-2 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-400">
            TaskMaster Pro
          </h1>
          <p className="text-center text-gray-300 mb-8 font-light">Inicia sesión para gestionar tus tareas</p>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Correo Electrónico</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-black/40 border border-gray-600/50 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder:text-gray-500"
                placeholder="ejemplo@correo.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-black/40 border border-gray-600/50 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder:text-gray-500"
                placeholder="••••••••"
                required
              />
            </div>

            {error && <p className="text-red-400 text-sm text-center bg-red-400/10 py-2 rounded-lg border border-red-500/20">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg shadow-purple-900/50 transform hover:-translate-y-1 transition-all duration-200"
            >
              {loading ? 'Validando...' : 'Ingresar al sistema'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // PANTALLA PRINCIPAL (Si hay sesión)
  return (
    <div className="min-h-screen bg-[#0f172a] text-white p-4 md:p-8 font-sans">
      <div className="max-w-3xl mx-auto">
        <header className="flex justify-between items-center mb-10 bg-slate-800/80 p-5 md:p-6 rounded-2xl backdrop-blur-md border border-slate-700 shadow-xl shadow-black/20">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-400">
              TaskMaster Pro
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
              <p className="text-slate-400 text-sm">{session.user.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition-colors text-sm font-semibold border border-slate-600 flex items-center gap-2"
          >
            <span>Cerrar Sesión</span>
          </button>
        </header>

        <main>
          {/* Formulario Agregar Tarea */}
          <form onSubmit={agregarTarea} className="mb-10 flex gap-3">
            <input
              type="text"
              value={nuevaTarea}
              onChange={(e) => setNuevaTarea(e.target.value)}
              placeholder="¿Qué necesitas hacer hoy?"
              className="flex-1 px-5 py-4 rounded-xl bg-slate-800/80 border border-slate-700 text-white shadow-inner focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-lg placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={!nuevaTarea.trim()}
              className="px-8 py-4 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg shadow-purple-900/40 transform hover:scale-105 disabled:hover:scale-100 transition-all duration-200"
            >
              Añadir
            </button>
          </form>

          {/* Lista de Tareas */}
          <div className="space-y-3">
            {tareas.length === 0 ? (
              <div className="text-center py-20 bg-slate-800/30 rounded-2xl border border-slate-700/50 border-dashed">
                <p className="text-slate-400 text-lg">No tienes tareas pendientes. ¡Día libre! 🎉</p>
              </div>
            ) : (
              tareas.map((tarea) => (
                <div
                  key={tarea.id}
                  className={`group flex items-center justify-between p-5 rounded-xl transition-all duration-300 border ${tarea.completada
                      ? 'bg-slate-800/40 border-slate-700/30'
                      : 'bg-slate-800 border-slate-700 hover:border-purple-500/50 hover:shadow-[0_0_15px_rgba(139,92,246,0.15)]'
                    }`}
                >
                  <div className="flex items-center gap-4 cursor-pointer flex-1" onClick={() => toggleCompletada(tarea)}>
                    {/* Checkbox personalizado */}
                    <div className={`w-6 h-6 flex-shrink-0 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${tarea.completada ? 'bg-green-500 border-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'border-slate-500 group-hover:border-purple-400'
                      }`}>
                      {tarea.completada && (
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    {/* Título de la tarea */}
                    <span className={`text-lg transition-all duration-300 ${tarea.completada ? 'text-slate-500 line-through' : 'text-slate-100'}`}>
                      {tarea.titulo}
                    </span>
                  </div>

                  {/* Botón Eliminar */}
                  <button
                    onClick={() => eliminarTarea(tarea.id)}
                    className="text-slate-500 hover:text-red-400 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-200 p-2 ml-4 rounded-lg hover:bg-red-400/10"
                    title="Eliminar tarea"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
