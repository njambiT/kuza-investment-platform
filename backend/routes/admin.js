const express = require('express');
const { auth, adminOnly } = require('../middleware/auth');
const { 
  getAllUsers, getUserDetails, updateUser, deleteUser,
  getPendingWithdrawals, approveWithdrawal, rejectWithdrawal,
  getSettings, updateSettings, applyInterestToAll,
  getTotalInvested,
  getAllPlans, createPlan, updatePlan, deletePlan,
  getAllInvestments, assignInvestment, matureInvestment, applyInterestToAllInvestments,
  getPendingApplications, approveApplication, rejectApplication,
  getUserFullDetails
} = require('../controllers/adminController');
const router = express.Router();

router.use(auth, adminOnly);

// User Management 
router.get('/users', getAllUsers);
router.get('/users/:id/details', getUserFullDetails);  
router.get('/users/:id', getUserDetails);              
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Withdrawals
router.get('/withdrawals/pending', getPendingWithdrawals);
router.put('/withdrawals/:id/approve', approveWithdrawal);
router.put('/withdrawals/:id/reject', rejectWithdrawal);

// Settings
router.get('/settings', getSettings);
router.put('/settings', updateSettings);
router.post('/apply-interest', applyInterestToAll);

// Investment Plans
router.get('/plans', getAllPlans);
router.post('/plans', createPlan);
router.put('/plans/:id', updatePlan);
router.delete('/plans/:id', deletePlan);

// User Investments
router.get('/investments', getAllInvestments);
router.post('/investments/assign', assignInvestment);
router.put('/investments/:id/mature', matureInvestment);
router.post('/investments/apply-interest', applyInterestToAllInvestments);
router.get('/investments/total', getTotalInvested);

// Applications (KYC)
router.get('/applications/pending', getPendingApplications);
router.put('/applications/:id/approve', approveApplication);
router.put('/applications/:id/reject', rejectApplication);

module.exports = router;