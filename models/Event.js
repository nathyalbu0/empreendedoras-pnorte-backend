const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  titulo: {
    type: String,
    required: [true, 'Título é obrigatório']
  },
  descricao: {
    type: String,
    required: [true, 'Descrição é obrigatória']
  },
  data: {
    type: Date,
    required: [true, 'Data é obrigatória']
  },
  hora: String,
  local: {
    type: String,
    required: [true, 'Local é obrigatório']
  },
  tipo: {
    type: String,
    enum: ['feira', 'capacitacao', 'reuniao', 'evento'],
    default: 'evento'
  },
  status: {
    type: String,
    enum: ['confirmado', 'pendente', 'cancelado'],
    default: 'confirmado'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  participantes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  maxParticipantes: Number,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Event', EventSchema);