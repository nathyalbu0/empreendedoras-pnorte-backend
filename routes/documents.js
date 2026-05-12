const express = require('express');
const router = express.Router();
const Document = require('../models/Document');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/documents
// @desc    Buscar documentos (filtrado por permissão)
router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    // Se não for admin, filtra por visibilidade
    if (req.user.role !== 'admin') {
      query = {
        $or: [
          { visivelPara: 'todas' },
          { visivelPara: 'empreendedoras' }
        ]
      };
    }

    const documents = await Document.find(query)
      .sort({ createdAt: -1 })
      .populate('createdBy', 'nome');

    res.json({
      success: true,
      count: documents.length,
      documents
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao buscar documentos' });
  }
});

// @route   GET /api/documents/admin
// @desc    Buscar TODOS os documentos (admin)
router.get('/admin', protect, authorize('admin'), async (req, res) => {
  try {
    const documents = await Document.find()
      .sort({ createdAt: -1 })
      .populate('createdBy', 'nome');

    res.json({
      success: true,
      count: documents.length,
      documents
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao buscar documentos' });
  }
});

// @route   POST /api/documents
// @desc    Criar documento (admin)
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { nome, descricao, tipo, tamanho, url, categoria, visivelPara } = req.body;

    const document = await Document.create({
      nome,
      descricao,
      tipo,
      tamanho,
      url,
      categoria,
      visivelPara,
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      document
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao criar documento' });
  }
});

// @route   PUT /api/documents/:id
// @desc    Atualizar documento (admin)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const document = await Document.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!document) {
      return res.status(404).json({ success: false, message: 'Documento não encontrado' });
    }

    res.json({
      success: true,
      document
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao atualizar documento' });
  }
});

// @route   DELETE /api/documents/:id
// @desc    Deletar documento (admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const document = await Document.findByIdAndDelete(req.params.id);

    if (!document) {
      return res.status(404).json({ success: false, message: 'Documento não encontrado' });
    }

    res.json({
      success: true,
      message: 'Documento deletado com sucesso'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao deletar documento' });
  }
});

// @route   POST /api/documents/:id/download
// @desc    Incrementar contador de downloads
router.post('/:id/download', protect, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    
    if (!document) {
      return res.status(404).json({ success: false, message: 'Documento não encontrado' });
    }

    document.downloads += 1;
    await document.save();

    res.json({
      success: true,
      downloads: document.downloads
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erro ao registrar download' });
  }
});

module.exports = router;