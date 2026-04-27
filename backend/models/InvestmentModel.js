const mongoose = require('mongoose');

const investmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'UserModel', required: true },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
  amount: { type: Number, required: true },
  interestRate: { type: Number, required: true },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['active', 'matured', 'cancelled'], default: 'active' },
  interestEarned: { type: Number, default: 0 },
  lastInterestApplied: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('InvestmentModel', investmentSchema);