const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log('⏳ Tentando conectar ao banco...');
    await mongoose.connect(process.env.MONGODB_URI, {
      family: 4,
      serverSelectionTimeoutMS: 10000, // Aumentamos para 10 segundos
    });
    console.log('✅ MongoDB conectado com sucesso!');
  } catch (error) {
    console.error('❌ Erro detalhado:', error.message);
    // Não vamos dar process.exit(1) para você não ter que ficar reiniciando o terminal
  }
};

module.exports = connectDB;