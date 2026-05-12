const express = require('express');
const router = express.Router();
const Poll = require('../models/Poll');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/polls
// @desc    Buscar todas as enquetes ativas
router.get('/', protect, async (req, res) => {
  try {
    const polls = await Poll.find({ ativa: true }).sort({ createdAt: -1 });
    res.json({ success: true, polls });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar enquetes' });
  }
});

// @route   GET /api/polls/admin
// @desc    Buscar TODAS as enquetes (admin)
router.get('/admin', protect, authorize('admin'), async (req, res) => {
  try {
    const polls = await Poll.find().sort({ createdAt: -1 });
    res.json({ success: true, polls });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao buscar enquetes' });
  }
});

// @route   POST /api/polls
// @desc    Criar nova enquete (admin)
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { pergunta, opcoes, multiplaEscolha, dataFim } = req.body;
    
    const poll = await Poll.create({
      pergunta,
      opcoes: opcoes.map(texto => ({ texto, votos: 0 })),
      multiplaEscolha,
      dataFim,
      createdBy: req.user.id
    });

    res.status(201).json({ success: true, poll });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao criar enquete' });
  }
});

// @route   POST /api/polls/:id/votar
// @desc    Votar em uma enquete
router.post('/:id/votar', protect, async (req, res) => {
  try {
    const { opcoesIndices } = req.body;
    const poll = await Poll.findById(req.params.id);

    if (!poll) return res.status(404).json({ success: false, message: 'Enquete não encontrada' });
    if (!poll.ativa) return res.status(400).json({ success: false, message: 'Enquete encerrada' });
    if (poll.votantes.includes(req.user.id)) {
      return res.status(400).json({ success: false, message: 'Você já votou' });
    }

    opcoesIndices.forEach(index => {
      poll.opcoes[index].votos += 1;
    });

    poll.votantes.push(req.user.id);
    await poll.save();

    res.json({ success: true, message: 'Voto computado!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao votar' });
  }
});

// @route   PUT /api/polls/:id
// @desc    Atualizar enquete (admin)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const poll = await Poll.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, poll });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao atualizar' });
  }
});

// @route   DELETE /api/polls/:id
// @desc    Deletar enquete (admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await Poll.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Enquete deletada' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erro ao deletar' });
  }
});

module.exports = router;