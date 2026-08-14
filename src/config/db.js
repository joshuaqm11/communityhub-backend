const mongoose = require('mongoose');

/**
 * Establece la conexión con MongoDB usando la URI definida en las
 * variables de entorno (MONGODB_URI). Si la conexión falla, detiene
 * el proceso ya que la API no puede operar sin base de datos.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`[db] MongoDB conectado: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`[db] Error al conectar a MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
