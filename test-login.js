require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fetch = require('cross-fetch');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Faltan las variables SUPABASE_URL o SUPABASE_ANON_KEY en el .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
    global: {
        fetch: fetch
    }
});

// Obtenemos email y password desde los argumentos de la consola
const email = process.argv[2];
const password = process.argv[3];

if (!email || !password) {
  console.log('\n❌ Por favor proporciona un email y contraseña.');
  console.log('Uso: node test-login.js <email> <password>\n');
  process.exit(1);
}

const login = async () => {
  console.log(`Intentando iniciar sesión con ${email}...`);
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password,
  });

  if (error) {
    console.error('\n❌ Error al iniciar sesión:', error.message);
    return;
  }

  console.log('\n✅ --- LOGIN EXITOSO ---');
  console.log('👤 Usuario ID:', data.user.id);
  console.log('\n🔑 TOKEN JWT (Cópialo y úsalo en el header Authorization como "Bearer <token>"):');
  console.log('--------------------------------------------------');
  console.log(data.session.access_token);
  console.log('--------------------------------------------------\n');
};

login();
