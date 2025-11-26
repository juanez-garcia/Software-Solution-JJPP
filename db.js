// db.js
const mysql = require('mysql2/promise');

// 🔹 Configuración de la conexión
const config = {
  host: 'localhost',       // Servidor local
  user: 'root',            // Usuario (ajústalo si tienes otro)
  password: '1234',            // Contraseña (coloca la tuya si tiene)
  database: 'sistematutorias'
};

// 🔹 Función para conectar
async function connectToDB() {
  try {
    console.log('⏳ Intentando conectar a MySQL...');
    const pool = await mysql.createPool(config);
    console.log('✅ Conectado a MySQL correctamente');
    return pool;
  } catch (err) {
    console.error('❌ Error de conexión a MySQL:', err.message);
    throw err;
  }
}

module.exports = { connectToDB };
