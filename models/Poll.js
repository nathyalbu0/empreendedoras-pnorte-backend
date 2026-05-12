const mongoose = require('mongoose');

const PollSchema = new mongoose.Schema({
  pergunta: {
    type: String,
    required: [true, 'Pergunta é obrigatória']
  },
  opcoes: [{
    texto: String,
    votos: {
      type: Number,
      default: 0
    }
  }],
  ativa: {
    type: Boolean,
    default: true
  },
  multiplaEscolha: {
    type: Boolean,
    default: false
  },
  dataInicio: {
    type: Date,
    default: Date.now
  },
  dataFim: Date,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  votantes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Poll', PollSchema);