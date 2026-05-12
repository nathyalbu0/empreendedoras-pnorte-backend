const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/users
// @desc    Buscar todos os usuários (admin)
// @access  Private/Admin
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao buscar usuários' });
  }
});

// @route   GET /api/users/:id
// @desc    Buscar usuário por ID (admin)
// @access  Private/Admin
router.get('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'Usuário não encontrado' });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao buscar usuário' });
  }
});

// @route   PUT /api/users/:id
// @desc    Atualizar usuário (admin)
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { nome, email, telefone, cidade, segmento, role } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { nome, email, telefone, cidade, segmento, role },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'Usuário não encontrado' });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao atualizar usuário' });
  }
});

// @route   DELETE /api/users/:id
// @desc    Deletar usuário (admin)
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'Usuário não encontrado' });
    }

    res.json({
      success: true,
      message: 'Usuário deletado com sucesso'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao deletar usuário' });
  }
});

// @route   GET /api/users/stats/overview
// @desc    Estatísticas de usuários (admin)
// @access  Private/Admin
router.get('/stats/overview', protect, authorize('admin'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const totalEmpreendedoras = await User.countDocuments({ role: 'empreendedora' });
    
    // Usuários por segmento
    const segmentos = await User.aggregate([
      { $group: { _id: "$segmento", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Usuários por mês (últimos 6 meses)
    const seisMesesAtras = new Date();
    seisMesesAtras.setMonth(seisMesesAtras.getMonth() - 6);

    const usuariosPorMes = await User.aggregate([
      { 
        $match: { 
          createdAt: { $gte: seisMesesAtras } 
        } 
      },
      {
        $group: {
          _id: { 
            mes: { $month: "$createdAt" },
            ano: { $year: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.ano": 1, "_id.mes": 1 } }
    ]);

    res.json({
      success: true,
      stats: {
        total: totalUsers,
        admins: totalAdmins,
        empreendedoras: totalEmpreendedoras,
        segmentos,
        usuariosPorMes
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao buscar estatísticas' });
  }
});

module.exports = router;