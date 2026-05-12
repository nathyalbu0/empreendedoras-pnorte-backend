const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
require('dotenv').config();
const eventRoutes = require('./routes/events');
const documentRoutes = require('./routes/documents');
const pollRoutes = require('./routes/polls');
const userRoutes = require('./routes/users');

// 1. Carregar variáveis de ambiente ANTES de qualquer outra coisa
dotenv.config();

// --- TESTE DE DEBUG (Apague depois que funcionar) ---
console.log('--- Verificando Configurações ---');
console.log('Variável MONGODB_URI existe:', process.env.MONGODB_URI ? 'Sim ✅' : 'Não ❌');
console.log('Porta configurada:', process.env.PORT);
console.log('---------------------------------');

// 2. Conectar ao banco de dados
connectDB();

// Importar rotas
const authRoutes = require('./routes/auth');

const app = express();

// 3. Middlewares
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], // Aceita as duas variações do Vite
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. Rotas
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/polls', pollRoutes);
app.use('/api/users', userRoutes);

// Rota de teste/saúde da API
app.get('/', (req, res) => {
  res.json({ 
    status: 'online',
    message: 'API do P.NORTE funcionando!',
    timestamp: new Date()
  });
});

// 5. Tratamento de erro para rotas não encontradas (404)
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Rota não encontrada' });
});

// 6. Tratamento de erros globais
app.use((err, req, res, next) => {
  console.error('❌ Erro no Servidor:', err.stack);
  res.status(err.status || 500).json({ 
    success: false, 
    message: err.message || 'Erro interno do servidor' 
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});