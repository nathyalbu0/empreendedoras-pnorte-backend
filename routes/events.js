const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/events
// @desc    Buscar todos os eventos
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const events = await Event.find()
      .sort({ data: 1 })
      .populate('createdBy', 'nome');
    
    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao buscar eventos' });
  }
});

// @route   POST /api/events
// @desc    Criar novo evento (admin)
// @access  Private/Admin
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const event = await Event.create({
      ...req.body,
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      event
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao criar evento' });
  }
});

// @route   PUT /api/events/:id
// @desc    Atualizar evento (admin)
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({ success: false, message: 'Evento não encontrado' });
    }

    res.json({
      success: true,
      event
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao atualizar evento' });
  }
});

// @route   DELETE /api/events/:id
// @desc    Deletar evento (admin)
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Evento não encontrado' });
    }

    res.json({
      success: true,
      message: 'Evento deletado com sucesso'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao deletar evento' });
  }
});

// @route   POST /api/events/:id/participar
// @desc    Confirmar presença em evento
// @access  Private
router.post('/:id/participar', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Evento não encontrado' });
    }

    // Verificar se já participa
    if (event.participantes.includes(req.user.id)) {
      return res.status(400).json({ success: false, message: 'Você já está participando' });
    }

    // Verificar limite de participantes
    if (event.maxParticipantes && event.participantes.length >= event.maxParticipantes) {
      return res.status(400).json({ success: false, message: 'Evento lotado' });
    }

    event.participantes.push(req.user.id);
    await event.save();

    res.json({
      success: true,
      message: 'Presença confirmada!'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao confirmar presença' });
  }
});

module.exports = router;