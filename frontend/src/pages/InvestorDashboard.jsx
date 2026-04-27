import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import ApplicationForm from '../components/ApplicationForm';

export default function InvestorDashboard() {
  const { user, logout } = useAuth();
  const [appStatus, setAppStatus] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved === 'true';
  });
  const [data, setData] = useState({ user: null, totalInterestEarned: 0, transactions: [] });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositPhone, setDepositPhone] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawPhone, setWithdrawPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [withdrawPaymentMethod, setWithdrawPaymentMethod] = useState('mpesa');
  const [bankDetails, setBankDetails] = useState({ accountName: '', accountNumber: '', bankName: '' });
  const [withdrawBankDetails, setWithdrawBankDetails] = useState({ accountName: '', accountNumber: '', bankName: '' });
  const [showLimitWarning, setShowLimitWarning] = useState(false);
  const [pendingAmount, setPendingAmount] = useState(null);
  const [pendingCallback, setPendingCallback] = useState(null);
  const [plans, setPlans] = useState([]);
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    dob: '',
    gender: '',
    idNumber: '',
    street: '',
    city: '',
    postalCode: '',
    country: '',
    bankName: '',
    accountNumber: '',
    accountName: ''
  });

  // Menu items for sidebar
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'plans', label: 'Investment Plans', icon: '📈' },
    { id: 'profile', label: 'Profile', icon: '👤' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  // Default investment plans with updated amounts
  const defaultPlans = [
    {
      _id: '1',
      name: 'BRONZE',
      description: 'Perfect for beginners starting their investment journey',
      minAmount: 50000,
      interestRate: 0.08,
      durationDays: 90,
      icon: '🥉',
      color: 'from-amber-600 to-amber-700'
    },
    {
      _id: '2',
      name: 'SILVER',
      description: 'Great for steady growth with balanced returns',
      minAmount: 100000,
      interestRate: 0.12,
      durationDays: 180,
      icon: '🥈',
      color: 'from-gray-400 to-gray-500'
    },
    {
      _id: '3',
      name: 'GOLD',
      description: 'Premium plan for serious investors seeking higher returns',
      minAmount: 500000,
      interestRate: 0.15,
      durationDays: 365,
      icon: '🥇',
      color: 'from-yellow-500 to-yellow-600'
    },
    {
      _id: '4',
      name: 'PLATINUM',
      description: 'Elite wealth management for maximum growth',
      minAmount: 1000000,
      interestRate: 0.20,
      durationDays: 365,
      icon: '💎',
      color: 'from-indigo-500 to-purple-600'
    }
  ];

  // Apply dark mode class to body
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  // Check application status
  useEffect(() => {
    const checkApplicationStatus = async () => {
      try {
        const res = await api.get('/investor/application/status');
        setAppStatus(res.data.status);
      } catch (err) {
        console.error('Failed to fetch application status', err);
        setAppStatus('not_submitted');
      }
    };
    checkApplicationStatus();
  }, []);

  // Fetch dashboard data
  const fetchDashboard = async () => {
    try {
      const res = await api.get('/investor/dashboard');
      setData(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Dashboard error:', err);
      toast.error('Failed to load dashboard');
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get('/investor/history');
      setHistory(res.data);
    } catch (err) {
      console.error('History error:', err);
    }
  };

  const fetchPlans = async () => {
    try {
      const res = await api.get('/admin/plans');
      if (res.data && res.data.length > 0) {
        setPlans(res.data);
      } else {
        setPlans(defaultPlans);
      }
    } catch (err) {
      console.error('Plans error:', err);
      setPlans(defaultPlans);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await api.get('/investor/profile');
      setProfileData({
        name: res.data.name || '',
        email: res.data.email || '',
        phone: res.data.phone || '',
        address: res.data.address || '',
        dob: res.data.dob || '',
        gender: res.data.gender || '',
        idNumber: res.data.idNumber || '',
        street: res.data.street || '',
        city: res.data.city || '',
        postalCode: res.data.postalCode || '',
        country: res.data.country || '',
        bankName: res.data.bankName || '',
        accountNumber: res.data.accountNumber || '',
        accountName: res.data.accountName || ''
      });
    } catch (err) {
      console.error('Profile error:', err);
    }
  };

  useEffect(() => {
    if (appStatus === 'approved') {
      fetchDashboard();
      fetchHistory();
      fetchPlans();
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [appStatus]);

  const formatPhoneNumber = (num) => {
    let cleaned = num.replace(/\D/g, '');
    if (cleaned.startsWith('0')) cleaned = '254' + cleaned.substring(1);
    if (!cleaned.startsWith('254')) cleaned = '254' + cleaned;
    return cleaned;
  };

  const checkMpesaLimit = (amount, method, callback) => {
    if (method === 'mpesa' && amount > 491000) {
      setPendingAmount(amount);
      setPendingCallback(() => callback);
      setShowLimitWarning(true);
      return false;
    }
    return true;
  };

  const handleMpesaDeposit = async () => {
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    
    if (paymentMethod === 'mpesa') {
      const formattedPhone = formatPhoneNumber(depositPhone);
      if (!formattedPhone || formattedPhone.length < 12) {
        toast.error('Valid phone number required (e.g., 254712345678)');
        return;
      }
    } else if (paymentMethod === 'bank') {
      if (!bankDetails.bankName || !bankDetails.accountNumber || !bankDetails.accountName) {
        toast.error('Please fill in all bank details');
        return;
      }
    }
    
    try {
      const depositData = {
        amount: parseFloat(depositAmount),
        paymentMethod: paymentMethod,
        ...(paymentMethod === 'mpesa' ? { phoneNumber: formatPhoneNumber(depositPhone) } : { bankDetails: bankDetails })
      };
      await api.post('/investor/mpesa/deposit', depositData);
      toast.success(`${paymentMethod === 'mpesa' ? 'M-Pesa' : 'Bank'} deposit initiated. Funds will appear shortly.`);
      setShowDepositModal(false);
      setDepositAmount('');
      setDepositPhone('');
      setBankDetails({ accountName: '', accountNumber: '', bankName: '' });
      setTimeout(() => {
        fetchDashboard();
        fetchHistory();
      }, 6000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Deposit failed');
    }
  };

  const handleWithdrawRequest = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    
    if (withdrawPaymentMethod === 'mpesa') {
      const formattedPhone = formatPhoneNumber(withdrawPhone);
      if (!formattedPhone || formattedPhone.length < 12) {
        toast.error('Valid phone number required for withdrawal');
        return;
      }
    } else if (withdrawPaymentMethod === 'bank') {
      if (!withdrawBankDetails.bankName || !withdrawBankDetails.accountNumber || !withdrawBankDetails.accountName) {
        toast.error('Please fill in all bank details');
        return;
      }
    }
    
    if (withdrawPaymentMethod === 'mpesa' && parseFloat(withdrawAmount) > 491000) {
      setPendingAmount(parseFloat(withdrawAmount));
      setPendingCallback(() => handleWithdrawRequest);
      setShowLimitWarning(true);
      return;
    }
    
    try {
      const withdrawData = {
        amount: parseFloat(withdrawAmount),
        paymentMethod: withdrawPaymentMethod,
        ...(withdrawPaymentMethod === 'mpesa' ? { phoneNumber: formatPhoneNumber(withdrawPhone) } : { bankDetails: withdrawBankDetails })
      };
      await api.post('/investor/withdraw', withdrawData);
      toast.success('Withdrawal request submitted. Pending admin approval.');
      setShowWithdrawModal(false);
      setWithdrawAmount('');
      setWithdrawPhone('');
      setWithdrawBankDetails({ accountName: '', accountNumber: '', bankName: '' });
      fetchDashboard();
      fetchHistory();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Withdrawal request failed');
    }
  };

  const updateProfile = async () => {
    try {
      await api.put('/investor/profile', profileData);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error('Failed to update profile');
    }
  };

  // Loading state
  if (appStatus === null || loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className={`mt-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading...</p>
        </div>
      </div>
    );
  }

  // Application not submitted or rejected – show form
  if (appStatus === 'not_submitted' || appStatus === 'rejected') {
    return <ApplicationForm onSuccess={() => window.location.reload()} darkMode={darkMode} />;
  }

  // Application pending – show waiting message
  if (appStatus === 'pending') {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
        <div className={`bg-white dark:bg-gray-800 p-8 rounded shadow text-center max-w-md ${darkMode ? 'text-white' : ''}`}>
          <h2 className="text-2xl font-bold mb-4">Application Pending</h2>
          <p className="text-gray-600 dark:text-gray-300">
            Your KYC application is under review by the admin. You will be notified once approved.
          </p>
          <button onClick={logout} className="mt-6 bg-blue-600 text-white px-4 py-2 rounded">
            Logout
          </button>
        </div>
      </div>
    );
  }

  // Approved – show full dashboard
  const userData = data.user;
  if (!userData) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
        <div className="text-center">
          <p className="text-red-600">Failed to load user data. Please try logging in again.</p>
          <button onClick={logout} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded">Go to Login</button>
        </div>
      </div>
    );
  }

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-4 rounded shadow`}>
                <p className="text-gray-500">Balance</p>
                <p className="text-2xl font-bold">KES {userData.balance.toLocaleString()}</p>
              </div>
              <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-4 rounded shadow`}>
                <p className="text-gray-500">Total Deposits</p>
                <p className="text-2xl font-bold">KES {userData.totalDeposits.toLocaleString()}</p>
              </div>
              <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-4 rounded shadow`}>
                <p className="text-gray-500">Total Withdrawals</p>
                <p className="text-2xl font-bold">KES {userData.totalWithdrawals.toLocaleString()}</p>
              </div>
              <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-4 rounded shadow`}>
                <p className="text-gray-500">Interest Earned</p>
                <p className="text-2xl font-bold">KES {data.totalInterestEarned.toLocaleString()}</p>
              </div>
            </div>

            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-4 rounded shadow mb-8`}>
              <h2 className="text-lg font-semibold mb-2">Balance Over Time</h2>
              {history.length === 0 ? (
                <p className="text-gray-500">No transaction history yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={history}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tickFormatter={(d) => new Date(d).toLocaleDateString()} />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="balance" stroke="#3b82f6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <button onClick={() => setShowDepositModal(true)} className="bg-green-600 text-white px-4 py-2 rounded w-full hover:bg-green-700 transition">
                Deposit Funds
              </button>
              <button onClick={() => setShowWithdrawModal(true)} className="bg-yellow-600 text-white px-4 py-2 rounded w-full hover:bg-yellow-700 transition">
                Request Withdrawal
              </button>
            </div>

            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-4 rounded shadow`}>
              <h2 className="text-lg font-semibold mb-2">Transaction History</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="p-2 text-left">Date</th>
                      <th className="p-2 text-left">Type</th>
                      <th className="p-2 text-left">Amount</th>
                      <th className="p-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.transactions.map(tx => (
                      <tr key={tx._id} className="border-b">
                        <td className="p-2">{new Date(tx.createdAt).toLocaleString()}</td>
                        <td className="p-2 capitalize">{tx.type.replace('mpesa_', '')}</td>
                        <td className="p-2">KES {tx.amount.toLocaleString()}</td>
                        <td className="p-2 capitalize">{tx.status}</td>
                      </tr>
                    ))}
                    {data.transactions.length === 0 && (
                      <tr><td colSpan="4" className="text-center p-4 text-gray-500">No transactions</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      
      case 'plans':
        return (
          <div>
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold mb-3">Choose Your Investment Plan</h2>
              <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                Select from our tiered investment options designed to suit every budget and goal
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {plans.map((plan) => {
                const profit = plan.minAmount * plan.interestRate;
                const totalReturn = plan.minAmount + profit;
                
                return (
                  <div 
                    key={plan._id} 
                    className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl border-t-4 ${
                      plan.name === 'PLATINUM' ? 'border-purple-500' :
                      plan.name === 'GOLD' ? 'border-yellow-500' :
                      plan.name === 'SILVER' ? 'border-gray-400' : 'border-amber-600'
                    }`}
                  >
                    <div className={`bg-gradient-to-r ${plan.color || 'from-blue-600 to-blue-700'} p-6 text-white text-center`}>
                      <div className="text-5xl mb-2">{plan.icon || '📊'}</div>
                      <h3 className="text-2xl font-bold">{plan.name}</h3>
                      <p className="text-sm opacity-90 mt-1">{plan.description}</p>
                    </div>
                    
                    <div className="p-6 text-center border-b dark:border-gray-700">
                      <div className="text-3xl font-bold">KES {plan.minAmount.toLocaleString()}</div>
                      <div className="text-sm text-gray-500 mt-1">Minimum Investment</div>
                      <div className="mt-3">
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                          plan.name === 'PLATINUM' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' :
                          plan.name === 'GOLD' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' :
                          plan.name === 'SILVER' ? 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300' :
                          'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300'
                        }`}>
                          {plan.interestRate * 100}% Return in {plan.durationDays} days
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-6 space-y-3">
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                        <span>KES {profit.toLocaleString()} profit</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Total: KES {totalReturn.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{plan.durationDays} days maturity</span>
                      </div>
                    </div>
                    
                    <div className="p-6 pt-0">
                      <button
                        onClick={() => {
                          setDepositAmount(plan.minAmount);
                          setShowDepositModal(true);
                        }}
                        className={`w-full bg-gradient-to-r ${plan.color || 'from-blue-600 to-blue-700'} text-white py-3 rounded-xl font-semibold transition-all hover:shadow-lg`}
                      >
                        Invest Now
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={`mt-16 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl overflow-hidden`}>
              <div className="p-6 border-b dark:border-gray-700">
                <h3 className="text-xl font-bold text-center">Plan Comparison</h3>
                <p className={`text-center ${darkMode ? 'text-gray-300' : 'text-gray-600'} mt-1`}>
                  Compare all investment plans side by side
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <tr>
                      <th className="p-4 text-left">Plan</th>
                      <th className="p-4 text-left">Min Investment</th>
                      <th className="p-4 text-left">Interest Rate</th>
                      <th className="p-4 text-left">Duration</th>
                      <th className="p-4 text-left">Profit</th>
                      <th className="p-4 text-left">Total Return</th>
                      <th className="p-4 text-left">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {plans.map((plan) => {
                      const profit = plan.minAmount * plan.interestRate;
                      const total = plan.minAmount + profit;
                      return (
                        <tr key={plan._id} className="border-b dark:border-gray-700">
                          <td className="p-4 font-semibold">{plan.name}</td>
                          <td className="p-4">KES {plan.minAmount.toLocaleString()}</td>
                          <td className="p-4 text-green-600 font-semibold">{plan.interestRate * 100}%</td>
                          <td className="p-4">{plan.durationDays} days</td>
                          <td className="p-4 text-green-600">+ KES {profit.toLocaleString()}</td>
                          <td className="p-4 font-semibold">KES {total.toLocaleString()}</td>
                          <td className="p-4">
                            <button
                              onClick={() => {
                                setDepositAmount(plan.minAmount);
                                setShowDepositModal(true);
                              }}
                              className="bg-blue-600 text-white px-4 py-1 rounded-lg text-sm hover:bg-blue-700 transition"
                            >
                              Invest
                            </button>
                           </td>
                         </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={`mt-10 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6`}>
              <h3 className="text-xl font-bold text-center mb-6">Frequently Asked Questions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2">💡 How does the investment work?</h4>
                  <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    Choose a plan, deposit the minimum amount via M-Pesa or Bank Transfer, and your investment will grow at the stated interest rate.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">💰 When do I get my returns?</h4>
                  <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    Returns are calculated at the end of the duration period. Principal + profit is credited to your wallet automatically.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">🔄 Can I withdraw early?</h4>
                  <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    Early withdrawal is subject to a penalty fee. We recommend completing the full duration for maximum returns.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">🔒 Is my money safe?</h4>
                  <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    Yes! All investments are tracked securely, and withdrawals require admin approval for your protection.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'profile':
        return (
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl shadow-xl mb-8 p-6 text-white">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-4xl font-bold text-blue-600">
                    {profileData.name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{profileData.name || 'User Name'}</h2>
                  <p className="text-blue-200">{profileData.email || 'email@example.com'}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">Verified Account</span>
                    <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">Investor</span>
                  </div>
                </div>
              </div>
            </div>

            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl overflow-hidden`}>
              <div className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 px-6 py-4">
                <h3 className="text-lg font-semibold">Personal Information</h3>
                <p className="text-sm text-gray-500">Update your personal details</p>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Full Name</label>
                    <input type="text" className={`w-full px-4 py-2 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} value={profileData.name} onChange={(e) => setProfileData({...profileData, name: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <input type="email" className={`w-full px-4 py-2 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} value={profileData.email} onChange={(e) => setProfileData({...profileData, email: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Phone</label>
                    <input type="tel" className={`w-full px-4 py-2 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} value={profileData.phone} onChange={(e) => setProfileData({...profileData, phone: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Date of Birth</label>
                    <input type="date" className={`w-full px-4 py-2 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} value={profileData.dob} onChange={(e) => setProfileData({...profileData, dob: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Gender</label>
                    <select className={`w-full px-4 py-2 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} value={profileData.gender} onChange={(e) => setProfileData({...profileData, gender: e.target.value})}>
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">ID Number</label>
                    <input type="text" className={`w-full px-4 py-2 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} value={profileData.idNumber} onChange={(e) => setProfileData({...profileData, idNumber: e.target.value})} />
                  </div>
                </div>
                <div className="mt-6 flex gap-4">
                  <button onClick={updateProfile} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">Save Changes</button>
                  <button onClick={() => { fetchProfile(); toast.success('Changes discarded'); }} className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300">Cancel</button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md p-4 text-center`}>
                <div className="text-2xl mb-2">📅</div>
                <p className="text-gray-500 text-sm">Member Since</p>
                <p className="font-semibold">{new Date(userData.createdAt).toLocaleDateString()}</p>
              </div>
              <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md p-4 text-center`}>
                <div className="text-2xl mb-2">📊</div>
                <p className="text-gray-500 text-sm">Total Investments</p>
                <p className="font-semibold">{data.transactions?.filter(t => t.type === 'mpesa_deposit' || t.type === 'deposit').length || 0}</p>
              </div>
              <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md p-4 text-center`}>
                <div className="text-2xl mb-2">⭐</div>
                <p className="text-gray-500 text-sm">Account Status</p>
                <p className="font-semibold text-green-600">Active</p>
              </div>
            </div>
          </div>
        );
      
      case 'settings':
        return (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded shadow max-w-2xl mx-auto`}>
            <h2 className="text-2xl font-bold mb-6">Settings</h2>
            <div className="space-y-6">
              <div className="flex justify-between items-center py-4 border-b dark:border-gray-700">
                <div><h3 className="font-semibold">Dark Mode</h3><p className="text-sm text-gray-500">Switch between light and dark theme</p></div>
                <button onClick={toggleDarkMode} className={`px-4 py-2 rounded ${darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-gray-200 text-gray-700'}`}>{darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}</button>
              </div>
              <div className="flex justify-between items-center py-4 border-b dark:border-gray-700">
                <div><h3 className="font-semibold">Notifications</h3><p className="text-sm text-gray-500">Coming soon</p></div>
                <div className="text-gray-400">🚧 Coming soon</div>
              </div>
              <div className="flex justify-between items-center py-4">
                <div><h3 className="font-semibold">Two-Factor Authentication</h3><p className="text-sm text-gray-500">Coming soon</p></div>
                <div className="text-gray-400">🚧 Coming soon</div>
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className={`flex h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
      {/* SIDEBAR - LEFT SIDE */}
      <div className={`w-72 flex flex-col ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-xl`}>
        {/* Logo */}
        <div className="p-6 border-b dark:border-gray-700">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xl">K</span>
            </div>
            <h1 className="text-2xl font-bold text-blue-600">Kuza</h1>
          </div>
          <p className="text-xs text-gray-500 mt-2">Investor Portal</p>
        </div>

        {/* User Info */}
        <div className="p-5 border-b dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
              <span className="text-blue-600 dark:text-blue-300 font-bold text-lg">{userData.name?.charAt(0).toUpperCase() || 'U'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{userData.name}</p>
              <p className="text-xs text-gray-500">Investor</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
                activeTab === item.id
                  ? 'bg-blue-600 text-white shadow-md'
                  : darkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              <span className="text-2xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="p-4 border-t dark:border-gray-700 space-y-2">
          <button
            onClick={toggleDarkMode}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition ${
              darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-gray-100 text-gray-700'
            }`}
          >
            <span className="text-2xl">{darkMode ? '☀️' : '🌙'}</span>
            <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button
            onClick={logout}
            className="w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
          >
            <span className="text-2xl">🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* MAIN CONTENT - RIGHT SIDE */}
      <div className="flex-1 overflow-y-auto p-6">
        {renderContent()}
      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded p-6 w-96 max-w-full`}>
            <h3 className="text-lg font-bold mb-4">Deposit Funds</h3>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                onClick={() => setPaymentMethod('mpesa')}
                className={`py-2 rounded-lg font-semibold transition ${
                  paymentMethod === 'mpesa' 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                💳 M-Pesa
              </button>
              <button
                onClick={() => setPaymentMethod('bank')}
                className={`py-2 rounded-lg font-semibold transition ${
                  paymentMethod === 'bank' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                🏦 Bank Transfer
              </button>
            </div>

            <input
              type="number"
              placeholder="Amount (KES)"
              className={`w-full border p-2 mb-3 rounded ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
              value={depositAmount}
              onChange={e => setDepositAmount(e.target.value)}
            />

            {paymentMethod === 'mpesa' ? (
              <input
                type="tel"
                placeholder="M-Pesa Phone Number (2547XXXXXXXX)"
                className={`w-full border p-2 mb-4 rounded ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                value={depositPhone}
                onChange={e => setDepositPhone(e.target.value)}
              />
            ) : (
              <div className="space-y-3 mb-4">
                <input
                  type="text"
                  placeholder="Bank Name"
                  className={`w-full border p-2 rounded ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                  value={bankDetails.bankName}
                  onChange={e => setBankDetails({...bankDetails, bankName: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Account Name"
                  className={`w-full border p-2 rounded ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                  value={bankDetails.accountName}
                  onChange={e => setBankDetails({...bankDetails, accountName: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Account Number"
                  className={`w-full border p-2 rounded ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                  value={bankDetails.accountNumber}
                  onChange={e => setBankDetails({...bankDetails, accountNumber: e.target.value})}
                />
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button onClick={() => setShowDepositModal(false)} className="bg-gray-300 dark:bg-gray-600 px-4 py-2 rounded">Cancel</button>
              <button 
                onClick={() => {
                  const amount = parseFloat(depositAmount);
                  if (paymentMethod === 'mpesa' && amount > 491000) {
                    setPendingAmount(amount);
                    setShowLimitWarning(true);
                    setShowDepositModal(false);
                  } else {
                    handleMpesaDeposit();
                  }
                }} 
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                Proceed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Withdrawal Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded p-6 w-96 max-w-full`}>
            <h3 className="text-lg font-bold mb-4">Request Withdrawal</h3>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                onClick={() => setWithdrawPaymentMethod('mpesa')}
                className={`py-2 rounded-lg font-semibold transition ${
                  withdrawPaymentMethod === 'mpesa' 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                💳 M-Pesa
              </button>
              <button
                onClick={() => setWithdrawPaymentMethod('bank')}
                className={`py-2 rounded-lg font-semibold transition ${
                  withdrawPaymentMethod === 'bank' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                🏦 Bank Transfer
              </button>
            </div>

            <input
              type="number"
              placeholder="Amount (KES)"
              className={`w-full border p-2 mb-3 rounded ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
              value={withdrawAmount}
              onChange={e => setWithdrawAmount(e.target.value)}
            />

            {withdrawPaymentMethod === 'mpesa' ? (
              <input
                type="tel"
                placeholder="M-Pesa Phone Number to receive money"
                className={`w-full border p-2 mb-4 rounded ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                value={withdrawPhone}
                onChange={e => setWithdrawPhone(e.target.value)}
              />
            ) : (
              <div className="space-y-3 mb-4">
                <input
                  type="text"
                  placeholder="Bank Name"
                  className={`w-full border p-2 rounded ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                  value={withdrawBankDetails.bankName}
                  onChange={e => setWithdrawBankDetails({...withdrawBankDetails, bankName: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Account Name"
                  className={`w-full border p-2 rounded ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                  value={withdrawBankDetails.accountName}
                  onChange={e => setWithdrawBankDetails({...withdrawBankDetails, accountName: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Account Number"
                  className={`w-full border p-2 rounded ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                  value={withdrawBankDetails.accountNumber}
                  onChange={e => setWithdrawBankDetails({...withdrawBankDetails, accountNumber: e.target.value})}
                />
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button onClick={() => setShowWithdrawModal(false)} className="bg-gray-300 dark:bg-gray-600 px-4 py-2 rounded">Cancel</button>
              <button onClick={handleWithdrawRequest} className="bg-yellow-600 text-white px-4 py-2 rounded">Request</button>
            </div>
          </div>
        </div>
      )}

      {/* M-Pesa Limit Warning Modal */}
      {showLimitWarning && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded p-6 w-96`}>
            <div className="text-center mb-4">
              <div className="text-5xl mb-3">⚠️</div>
              <h3 className="text-xl font-bold text-red-600">Amount Exceeds M-Pesa Limit</h3>
              <p className={`mt-2 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                The amount KES {pendingAmount?.toLocaleString()} exceeds the daily M-Pesa transaction limit of KES 491,000.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  setShowLimitWarning(false);
                  if (showDepositModal === false && showWithdrawModal === false) {
                    setPaymentMethod('bank');
                    setShowDepositModal(true);
                  } else {
                    setWithdrawPaymentMethod('bank');
                  }
                  setPendingAmount(null);
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded font-semibold"
              >
                🏦 Use Bank Transfer Instead
              </button>
              <button
                onClick={() => {
                  setShowLimitWarning(false);
                  setDepositAmount('');
                  setWithdrawAmount('');
                  setPendingAmount(null);
                }}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded font-semibold"
              >
                Cancel Transaction
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}