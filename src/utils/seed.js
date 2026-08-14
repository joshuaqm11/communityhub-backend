require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Category = require('../models/Category');
const User = require('../models/User');

/**
 * Script de seed: crea los datos iniciales mínimos para poder probar
 * el sistema (categorías) y, opcionalmente, un usuario administrador.
 * Es idempotente: correrlo varias veces no duplica datos.
 *
 * Uso: npm run seed
 */
const DEFAULT_CATEGORIES = [
  { name: 'Tecnología', description: 'Charlas, talleres y meetups de tecnología' },
  { name: 'Educación', description: 'Cursos, capacitaciones y formación' },
  { name: 'Deporte', description: 'Actividades deportivas y recreativas' },
  { name: 'Arte y Cultura', description: 'Exposiciones, conciertos y actividades culturales' },
  { name: 'Salud y Bienestar', description: 'Actividades de salud física y mental' },
  { name: 'Comunidad', description: 'Encuentros y actividades comunitarias' },
];

const seedCategories = async () => {
  for (const cat of DEFAULT_CATEGORIES) {
    await Category.findOneAndUpdate({ name: cat.name }, cat, { upsert: true, new: true });
  }
  console.log(`[seed] ${DEFAULT_CATEGORIES.length} categorías verificadas/creadas`);
};

/**
 * Crea un usuario admin SOLO si SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD
 * están definidos en el .env local. Nunca se hardcodean credenciales.
 */
const seedAdmin = async () => {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!email || !password) {
    console.log('[seed] SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD no definidos, se omite la creación del admin');
    return;
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    console.log(`[seed] Ya existe un usuario con el correo ${email}, no se crea de nuevo`);
    return;
  }

  await User.create({
    firstName: 'Admin',
    lastName: 'CommunityHub',
    email,
    password,
    role: 'admin',
  });
  console.log(`[seed] Usuario administrador creado: ${email}`);
};

const run = async () => {
  await connectDB();
  await seedCategories();
  await seedAdmin();
  await mongoose.connection.close();
  console.log('[seed] Proceso de seed finalizado');
  process.exit(0);
};

run().catch((error) => {
  console.error('[seed] Error durante el seed:', error);
  process.exit(1);
});
