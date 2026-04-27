const User = require('../models/UserModel');
const Transaction = require('../models/Transaction');
const Setting = require('../models/Setting');
const Plan = require('../models/Plan');
const Investment = require('../models/InvestmentModel');
const Application = require('../models/Application');

// ---------------------- User Management ----------------------
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    console.error('getAllUsers error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    const transactions = await Transaction.find({ userId: req.params.id });
    res.json({ user, transactions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUserFullDetails = async (req, res) => {
  try {
    console.log('getUserFullDetails called for ID:', req.params.id);
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    const application = await Application.findOne({ userId: req.params.id });
    res.json({
      user,
      application: application || null
    });
  } catch (err) {
    console.error('getUserFullDetails error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { balance, role } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { balance, role }, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Transaction.deleteMany({ userId: req.params.id });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---------------------- Withdrawals ----------------------
exports.getPendingWithdrawals = async (req, res) => {
  try {
    const withdrawals = await Transaction.find({ type: 'withdrawal', status: 'pending' })
      .populate('userId', 'name email');
    res.json(withdrawals);
  } catch (err) {
    console.error('getPendingWithdrawals error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.approveWithdrawal = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    if (transaction.status !== 'pending') return res.status(400).json({ message: 'Already processed' });

    const user = await User.findById(transaction.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.balance < transaction.amount) return res.status(400).json({ message: 'Insufficient balance' });

    user.balance -= transaction.amount;
    user.totalWithdrawals += transaction.amount;
    await user.save();

    transaction.status = 'completed';
    await transaction.save();

    res.json({ message: 'Withdrawal approved', transaction });
  } catch (err) {
    console.error('approveWithdrawal error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.rejectWithdrawal = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    transaction.status = 'rejected';
    await transaction.save();
    res.json({ message: 'Withdrawal rejected' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---------------------- System Settings ----------------------
exports.getSettings = async (req, res) => {
  try {
    let interestRate = await Setting.findOne({ key: 'interestRate' });
    if (!interestRate) interestRate = await Setting.create({ key: 'interestRate', value: 0.05 });
    res.json({ interestRate: interestRate.value });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { interestRate } = req.body;
    await Setting.findOneAndUpdate({ key: 'interestRate' }, { value: interestRate }, { upsert: true });
    res.json({ message: 'Settings updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.applyInterestToAll = async (req, res) => {
  try {
    const interestRateSetting = await Setting.findOne({ key: 'interestRate' });
    const rate = interestRateSetting ? interestRateSetting.value : 0.05;
    const users = await User.find({ role: 'user' });
    for (const user of users) {
      const interest = user.balance * rate;
      if (interest > 0) {
        user.balance += interest;
        await user.save();
        await Transaction.create({ userId: user._id, type: 'interest', amount: interest, description: `Global interest applied (${rate * 100}%)` });
      }
    }
    res.json({ message: `Interest applied to all users at ${rate * 100}%` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---------------------- Investment Plans ----------------------
exports.getAllPlans = async (req, res) => {
  try {
    const plans = await Plan.find();
    res.json(plans);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createPlan = async (req, res) => {
  try {
    const { name, description, minAmount, interestRate, durationDays } = req.body;
    const plan = await Plan.create({ name, description, minAmount, interestRate, durationDays });
    res.status(201).json(plan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updatePlan = async (req, res) => {
  try {
    const plan = await Plan.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    res.json(plan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deletePlan = async (req, res) => {
  try {
    const plan = await Plan.findByIdAndDelete(req.params.id);
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    res.json({ message: 'Plan deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---------------------- Investments ----------------------
exports.getAllInvestments = async (req, res) => {
  try {
    const investments = await Investment.find()
      .populate('userId', 'name email')
      .populate('planId', 'name');
    res.json(investments);
  } catch (err) {
    console.error('getAllInvestments error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.assignInvestment = async (req, res) => {
  try {
    const { userId, planId, amount } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (amount > user.balance) return res.status(400).json({ message: 'Insufficient balance' });

    const plan = await Plan.findById(planId);
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    if (amount < plan.minAmount) return res.status(400).json({ message: `Minimum amount is ${plan.minAmount}` });

    user.balance -= amount;
    await user.save();

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + plan.durationDays);

    const investment = await Investment.create({
      userId,
      planId,
      amount,
      interestRate: plan.interestRate,
      endDate,
      status: 'active'
    });

    res.status(201).json(investment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.matureInvestment = async (req, res) => {
  try {
    const investment = await Investment.findById(req.params.id).populate('userId');
    if (!investment) return res.status(404).json({ message: 'Investment not found' });
    if (investment.status !== 'active') return res.status(400).json({ message: 'Investment already matured' });

    const totalReturn = investment.amount + (investment.interestEarned || 0);
    const user = await User.findById(investment.userId._id);
    user.balance += totalReturn;
    await user.save();

    investment.status = 'matured';
    await investment.save();

    res.json({ message: 'Investment matured and credited to user', totalReturn });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.applyInterestToAllInvestments = async (req, res) => {
  try {
    const activeInvestments = await Investment.find({ status: 'active' });
    const today = new Date();
    let updatedCount = 0;

    for (const inv of activeInvestments) {
      const lastApplied = inv.lastInterestApplied || inv.startDate;
      const daysSince = Math.floor((today - lastApplied) / (1000 * 60 * 60 * 24));
      if (daysSince >= 1) {
        const dailyInterest = inv.amount * (inv.interestRate / 365);
        const interestToAdd = dailyInterest * daysSince;
        inv.interestEarned = (inv.interestEarned || 0) + interestToAdd;
        inv.lastInterestApplied = today;
        await inv.save();
        updatedCount++;
      }
    }

    res.json({ message: `Interest applied to ${updatedCount} active investments` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---------------------- Reports ----------------------
exports.getTransactionReport = async (req, res) => {
  try {
    const { startDate, endDate, type, userId } = req.query;
    let filter = {};
    
    if (startDate && endDate) {
      filter.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }
    
    // Transaction type filter
    if (type && type !== 'all') {
      filter.type = type;
    }
    
  
    if (userId && userId !== 'all') {
      filter.userId = userId;
    }
    
    const transactions = await Transaction.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    res.json(transactions);
  } catch (err) {
    console.error('getTransactionReport error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.getInvestmentReport = async (req, res) => {
  try {
    const { startDate, endDate, status, userId } = req.query;
    let filter = {};
    
  
    if (startDate && endDate) {
      filter.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }
    
  
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    if (userId && userId !== 'all') {
      filter.userId = userId;
    }
    
    const investments = await Investment.find(filter)
      .populate('userId', 'name email')
      .populate('planId', 'name')
      .sort({ createdAt: -1 });
    res.json(investments);
  } catch (err) {
    console.error('getInvestmentReport error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.getInvestmentReport = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    let filter = {};
    if (startDate && endDate) {
      filter.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }
    if (status && status !== 'all') {
      filter.status = status;
    }
    const investments = await Investment.find(filter)
      .populate('userId', 'name email')
      .populate('planId', 'name')
      .sort({ createdAt: -1 });
    res.json(investments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getTotalInvested = async (req, res) => {
  try {
    const result = await Investment.aggregate([
      { $group: { _id: null, totalInvested: { $sum: "$amount" } } }
    ]);
    const totalInvested = result.length > 0 ? result[0].totalInvested : 0;
    res.json({ totalInvested });
  } catch (err) {
    console.error('getTotalInvested error:', err);
    res.status(500).json({ message: err.message });
  }
};

// ---------------------- Applications (KYC) ----------------------
exports.getPendingApplications = async (req, res) => {
  try {
    const applications = await Application.find({ status: 'pending' }).populate('userId', 'name email');
    res.json(applications);
  } catch (err) {
    console.error('getPendingApplications error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.approveApplication = async (req, res) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    app.status = 'approved';
    await app.save();
    res.json({ message: 'Application approved' });
  } catch (err) {
    console.error('approveApplication error:', err);
    res.status(500).json({ message: err.message });
  }
};

exports.rejectApplication = async (req, res) => {
  try {
    const { remarks } = req.body;
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    app.status = 'rejected';
    if (remarks) app.adminRemarks = remarks;
    await app.save();
    res.json({ message: 'Application rejected' });
  } catch (err) {
    console.error('rejectApplication error:', err);
    res.status(500).json({ message: err.message });
  }
};