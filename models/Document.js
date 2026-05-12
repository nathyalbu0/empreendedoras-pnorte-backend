const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: [true, 'Nome do documento é obrigatório']
  },
  descricao: String,
  tipo: {
    type: String,
    enum: ['PDF', 'XLSX', 'DOCX', 'PNG', 'JPG', 'TXT'],
    required: true
  },
  tamanho: String,
  url: {
    type: String,
    required: true
  },
  categoria: {
    type: String,
    enum: ['manual', 'regulamento', 'formulario', 'material', 'edital', 'outro'],
    default: 'outro'
  },
  visivelPara: {
    type: String,
    enum: ['todas', 'empreendedoras', 'admin'],
    default: 'todas'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  downloads: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Document', DocumentSchema);