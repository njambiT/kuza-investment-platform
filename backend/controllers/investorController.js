const User = require('../models/UserModel');
const Transaction = require('../models/Transaction');
const Application = require('../models/Application');
const axios = require('axios');

// ---------------------- Helper: Get M-Pesa Access Token ----------------------
const getMpesaToken = async () => {
  const auth = Buffer.from(`${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`).toString('base64');
  const response = await axios.get(
    'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
    {
      headers: { Authorization: `Basic ${auth}` }
    }
  );
  return response.data.access_token;
};

// ---------------------- Dashboard ----------------------
exports.getDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    const transactions = await Transaction.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const totalInterestEarned = user.balance - (user.totalDeposits - user.totalWithdrawals);
    res.json({
      user,
      totalInterestEarned: totalInterestEarned > 0 ? totalInterestEarned : 0,
      transactions
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ message: err.message });
  }
};

// ---------------------- Legacy deposit ----------------------
exports.deposit = async (req, res) => {
  try {
    const { amount } = req.body;
    if (amount <= 0) return res.status(400).json({ message: 'Amount must be positive' });
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.balance += amount;
    user.totalDeposits += amount;
    await user.save();
    await Transaction.create({ userId: req.user.id, type: 'deposit', amount, status: 'completed', description: 'Deposit funds' });
    res.json({ message: 'Deposit successful', balance: user.balance });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---------------------- M-Pesa Deposit (Real API Integration) ----------------------
exports.initiateMpesaDeposit = async (req, res) => {
  try {
    const { amount, phoneNumber } = req.body;
    
    // Validate amount
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }
    
    // Format phone number to 2547XXXXXXXX
    let formattedPhone = phoneNumber.replace(/\D/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '254' + formattedPhone.substring(1);
    }
    if (!formattedPhone.startsWith('254')) {
      formattedPhone = '254' + formattedPhone;
    }
    
    if (formattedPhone.length < 12) {
      return res.status(400).json({ message: 'Valid phone number required (e.g., 254712345678)' });
    }
    
    // Get user
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Get M-Pesa access token
    const token = await getMpesaToken();
    
    // Generate timestamp and password
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
    const password = Buffer.from(
      `${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`
    ).toString('base64');
    
    // Prepare callback URL
    const callbackURL = `${process.env.CALLBACK_BASE_URL}/api/mpesa/callback`;
    
    // Prepare STK Push request
    const stkRequest = {
      BusinessShortCode: process.env.MPESA_SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: Math.round(amount),
      PartyA: formattedPhone,
      PartyB: process.env.MPESA_SHORTCODE,
      PhoneNumber: formattedPhone,
      CallBackURL: callbackURL,
      AccountReference: `KuzaDeposit`,
      TransactionDesc: 'Investment Deposit'
    };
    
    console.log('Sending STK Push to M-Pesa...');
    
    // Send STK Push
    const response = await axios.post(
      'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
      stkRequest,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log('M-Pesa Response:', response.data);
    
    // Create pending transaction in database
    const transaction = await Transaction.create({
      userId: req.user.id,
      type: 'mpesa_deposit',
      amount: Math.round(amount),
      status: 'pending',
      phoneNumber: formattedPhone,
      checkoutRequestID: response.data.CheckoutRequestID,
      description: 'M-Pesa deposit initiated - awaiting payment'
    });
    
    res.status(200).json({
      success: true,
      message: 'STK Push sent. Please check your phone to complete payment.',
      transactionId: transaction._id,
      checkoutRequestID: response.data.CheckoutRequestID
    });
    
  } catch (error) {
    console.error('M-Pesa Error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to initiate payment. Please try again.'
    });
  }
};

// ---------------------- Withdrawal request ----------------------
exports.requestWithdrawal = async (req, res) => {
  try {
    const { amount, phoneNumber } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (amount <= 0) return res.status(400).json({ message: 'Amount must be positive' });
    if (amount > user.balance) return res.status(400).json({ message: 'Insufficient balance' });
    if (!phoneNumber || phoneNumber.length < 10) return res.status(400).json({ message: 'Valid phone number required' });
    
    const transaction = await Transaction.create({
      userId: req.user.id,
      type: 'withdrawal',
      amount,
      status: 'pending',
      phoneNumber,
      description: `Withdrawal request to ${phoneNumber}`
    });
    res.json({ message: 'Withdrawal request submitted. Pending admin approval.', transaction });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---------------------- Balance history ----------------------
exports.getBalanceHistory = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user.id, status: 'completed' }).sort({ createdAt: 1 });
    let balance = 0;
    const history = [];
    for (const tx of transactions) {
      if (tx.type === 'deposit' || tx.type === 'mpesa_deposit') balance += tx.amount;
      else if (tx.type === 'withdrawal') balance -= tx.amount;
      else if (tx.type === 'interest') balance += tx.amount;
      history.push({ date: tx.createdAt, balance });
    }
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---------------------- Application (KYC) ----------------------
exports.submitApplication = async (req, res) => {
  try {
    const userId = req.user.id;
    const existing = await Application.findOne({ userId });
    if (existing && existing.status !== 'rejected') {
      return res.status(400).json({ message: 'You already have a pending or approved application' });
    }
    const { fullName, phoneNumber, gender, idNumber, email, dateOfBirth, idType, address, banking } = req.body;
    const application = await Application.create({
      userId,
      fullName,
      phoneNumber,
      gender,
      idNumber,
      email,
      dateOfBirth,
      idType,
      selectedPlan: req.body.selectedPlan,
      address,
      banking,
      status: 'pending'
    });
    res.status(201).json({ message: 'Application submitted successfully', application });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.getApplicationStatus = async (req, res) => {
  try {
    const app = await Application.findOne({ userId: req.user.id });
    if (!app) return res.json({ status: 'not_submitted' });
    res.json({ status: app.status, application: app });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---------------------- User Profile ----------------------
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      address: user.address || ''
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email, phone, address },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};