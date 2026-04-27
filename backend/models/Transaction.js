const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'UserModel', required: true },
  type: { 
    type: String, 
    enum: ['deposit', 'mpesa_deposit', 'withdrawal', 'interest'], 
    required: true 
  },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'completed', 'rejected'], default: 'completed' },
  description: String,
  phoneNumber: { type: String },   
  checkoutRequestID: { type: String, default: null },
mpesaReceipt: { type: String, default: null },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Transaction', transactionSchema);
