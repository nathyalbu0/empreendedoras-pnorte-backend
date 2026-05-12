const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { 
  register, 
  login, 
  getMe, 
  updateProfile 
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Validações para registro
const registerValidation = [
  body('nome').notEmpty().withMessage('Nome é obrigatório'),
  body('email').isEmail().withMessage('E-mail inválido'),
  body('password').isLength({ min: 6 }).withMessage('Senha deve ter pelo menos 6 caracteres'),
  body('telefone').notEmpty().withMessage('Telefone é obrigatório')
];

// Rotas públicas
router.post('/register', registerValidation, register);
router.post('/login', login);

// Rotas protegidas
router.get('/me', protect, getMe);
router.put('/update', protect, updateProfile);

module.exports = router;