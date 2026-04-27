const express = require('express');
const { auth } = require('../middleware/auth');
const {
  getDashboard,
  deposit,
  initiateMpesaDeposit,
  requestWithdrawal,
  getBalanceHistory,
  submitApplication,
  getApplicationStatus,
  getProfile,        // ← add this
  updateProfile      // ← add this
} = require('../controllers/investorController');
const router = express.Router();

router.get('/dashboard', auth, getDashboard);
router.post('/deposit', auth, deposit);
router.post('/mpesa/deposit', auth, initiateMpesaDeposit);
router.post('/withdraw', auth, requestWithdrawal);
router.get('/history', auth, getBalanceHistory);
router.post('/application', auth, submitApplication);
router.get('/application/status', auth, getApplicationStatus);
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);

module.exports = router;