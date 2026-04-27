import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ApplicationForm({ onSuccess, darkMode }) {
  const [step, setStep] = useState(1);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    secondName: '',
    lastName: '',
    phoneNumber: '',
    gender: '',
    idNumber: '',
    email: '',
    dateOfBirth: '',
    idType: 'National ID Card',
    selectedPlan: '',
    selectedPlanName: '',
    selectedPlanAmount: '',
    selectedPlanRate: '',
    selectedPlanDuration: '',
    address: { street: '', city: '', postalCode: '', country: 'Kenya' },
    banking: { bankName: '', accountNumber: '', accountName: '' }
  });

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
      color: 'from-amber-600 to-amber-700',
      borderColor: 'border-amber-600'
    },
    {
      _id: '2',
      name: 'SILVER',
      description: 'Great for steady growth with balanced returns',
      minAmount: 100000,
      interestRate: 0.12,
      durationDays: 180,
      icon: '🥈',
      color: 'from-gray-400 to-gray-500',
      borderColor: 'border-gray-400'
    },
    {
      _id: '3',
      name: 'GOLD',
      description: 'Premium plan for serious investors seeking higher returns',
      minAmount: 500000,
      interestRate: 0.15,
      durationDays: 365,
      icon: '🥇',
      color: 'from-yellow-500 to-yellow-600',
      borderColor: 'border-yellow-500'
    },
    {
      _id: '4',
      name: 'PLATINUM',
      description: 'Elite wealth management for maximum growth',
      minAmount: 1000000,
      interestRate: 0.20,
      durationDays: 365,
      icon: '💎',
      color: 'from-indigo-500 to-purple-600',
      borderColor: 'border-purple-500'
    }
  ];

  // Validate ID number (must be 8 digits)
  const validateIdNumber = (id) => {
    const idRegex = /^\d{8}$/;
    if (!idRegex.test(id)) {
      toast.error('ID Number must be exactly 8 digits');
      return false;
    }
    return true;
  };

  // Validate date of birth (must be before 2004)
  const validateDateOfBirth = (dob) => {
    const birthYear = new Date(dob).getFullYear();
    if (birthYear > 2004) {
      toast.error('Date of birth must be in year 2004 or earlier');
      return false;
    }
    if (new Date(dob) > new Date()) {
      toast.error('Date of birth cannot be in the future');
      return false;
    }
    return true;
  };

  // Fetch investment plans
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await api.get('/admin/plans');
        if (res.data && res.data.length > 0) {
          setPlans(res.data);
        } else {
          setPlans(defaultPlans);
        }
      } catch (err) {
        console.error('Failed to fetch plans', err);
        setPlans(defaultPlans);
      }
    };
    fetchPlans();
  }, []);

  const handleChange = (e, section = null) => {
    const { name, value } = e.target;
    if (section) {
      setFormData(prev => ({
        ...prev,
        [section]: { ...prev[section], [name]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const selectPlan = (plan) => {
    setFormData(prev => ({
      ...prev,
      selectedPlan: plan._id,
      selectedPlanName: plan.name,
      selectedPlanAmount: plan.minAmount,
      selectedPlanRate: plan.interestRate,
      selectedPlanDuration: plan.durationDays
    }));
  };

  const nextStep = () => {
    // Validate current step before proceeding
    if (step === 1) {
      if (!formData.firstName || !formData.secondName || !formData.lastName) {
        toast.error('Please fill in all name fields');
        return;
      }
      if (!formData.phoneNumber || formData.phoneNumber.length < 10) {
        toast.error('Please enter a valid phone number');
        return;
      }
      if (!formData.gender) {
        toast.error('Please select gender');
        return;
      }
      if (!formData.idNumber || !validateIdNumber(formData.idNumber)) {
        return;
      }
      if (!formData.email) {
        toast.error('Please enter email address');
        return;
      }
      if (!formData.dateOfBirth || !validateDateOfBirth(formData.dateOfBirth)) {
        return;
      }
    }
    setStep(step + 1);
  };

  const prevStep = () => setStep(step - 1);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const fullName = `${formData.firstName} ${formData.secondName} ${formData.lastName}`.trim();
      
      const applicationData = {
        fullName: fullName,
        firstName: formData.firstName,
        secondName: formData.secondName,
        lastName: formData.lastName,
        phoneNumber: formData.phoneNumber,
        gender: formData.gender,
        idNumber: formData.idNumber,
        email: formData.email,
        dateOfBirth: formData.dateOfBirth,
        idType: formData.idType,
        selectedPlan: {
          planId: formData.selectedPlan,
          planName: formData.selectedPlanName,
          amount: formData.selectedPlanAmount,
          interestRate: formData.selectedPlanRate,
          durationDays: formData.selectedPlanDuration
        },
        address: formData.address,
        banking: formData.banking
      };
      await api.post('/investor/application', applicationData);
      toast.success('Application submitted! Awaiting admin approval.');
      onSuccess();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  const getPlanColor = (name) => {
    switch(name) {
      case 'PLATINUM': return 'from-indigo-500 to-purple-600 border-purple-500';
      case 'GOLD': return 'from-yellow-500 to-yellow-600 border-yellow-500';
      case 'SILVER': return 'from-gray-400 to-gray-500 border-gray-400';
      default: return 'from-amber-600 to-amber-700 border-amber-600';
    }
  };

  const getPlanIcon = (name) => {
    switch(name) {
      case 'PLATINUM': return '💎';
      case 'GOLD': return '🥇';
      case 'SILVER': return '🥈';
      default: return '🥉';
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-100'} py-10 px-4`}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center shadow-2xl">
              <span className="text-white font-bold text-3xl">K</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-blue-600">Complete Your Application</h1>
          <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} mt-2`}>
            Step {step} of 4 - {step === 1 ? 'Personal Details' : step === 2 ? 'Address & Banking' : step === 3 ? 'Select Investment Plan' : 'Review & Submit'}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {['Personal', 'Address & Banking', 'Investment Plan', 'Review'].map((s, i) => (
              <div key={s} className={`text-xs ${step >= i + 1 ? 'text-blue-600' : 'text-gray-400'}`}>{s}</div>
            ))}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${(step / 4) * 100}%` }}></div>
          </div>
        </div>

        {/* Step 1: Personal Information */}
        {step === 1 && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6`}>
            <h2 className="text-xl font-bold mb-4">Personal Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input 
                name="firstName" 
                placeholder="First Name" 
                className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} 
                value={formData.firstName} 
                onChange={handleChange} 
                required 
              />
              <input 
                name="secondName" 
                placeholder="Second Name" 
                className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} 
                value={formData.secondName} 
                onChange={handleChange} 
                required 
              />
              <input 
                name="lastName" 
                placeholder="Last Name" 
                className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} 
                value={formData.lastName} 
                onChange={handleChange} 
                required 
              />
              <input 
                name="phoneNumber" 
                placeholder="Phone Number (2547XXXXXXXX)" 
                className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} 
                value={formData.phoneNumber} 
                onChange={handleChange} 
                required 
              />
              <select 
                name="gender" 
                className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} 
                value={formData.gender} 
                onChange={handleChange} 
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <input 
                name="idNumber" 
                placeholder="ID Number (8 digits)" 
                className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} 
                value={formData.idNumber} 
                onChange={handleChange} 
                maxLength="8"
                required 
              />
              <input 
                name="email" 
                type="email" 
                placeholder="Email Address" 
                className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} 
                value={formData.email} 
                onChange={handleChange} 
                required 
              />
              <input 
                name="dateOfBirth" 
                type="date" 
                className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} 
                value={formData.dateOfBirth} 
                onChange={handleChange} 
                required 
              />
            </div>
            <button onClick={nextStep} className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition">Next →</button>
          </div>
        )}

        {/* Step 2: Address & Banking */}
        {step === 2 && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6`}>
            <h2 className="text-xl font-bold mb-4">Address Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <input name="street" placeholder="Street Address" className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} value={formData.address.street} onChange={(e) => handleChange(e, 'address')} />
              <input name="city" placeholder="City" className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} value={formData.address.city} onChange={(e) => handleChange(e, 'address')} />
              <input name="postalCode" placeholder="Postal Code" className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} value={formData.address.postalCode} onChange={(e) => handleChange(e, 'address')} />
              <input name="country" placeholder="Country" className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} value={formData.address.country} onChange={(e) => handleChange(e, 'address')} />
            </div>

            <h2 className="text-xl font-bold mb-4 mt-6">Banking Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input name="bankName" placeholder="Bank Name" className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} value={formData.banking.bankName} onChange={(e) => handleChange(e, 'banking')} />
              <input name="accountNumber" placeholder="Account Number" className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} value={formData.banking.accountNumber} onChange={(e) => handleChange(e, 'banking')} />
              <input name="accountName" placeholder="Account Name" className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} value={formData.banking.accountName} onChange={(e) => handleChange(e, 'banking')} />
            </div>

            <div className="flex gap-4 mt-6">
              <button onClick={prevStep} className="w-1/2 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition">← Back</button>
              <button onClick={nextStep} className="w-1/2 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition">Next →</button>
            </div>
          </div>
        )}

        {/* Step 3: Select Investment Plan */}
        {step === 3 && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6`}>
            <h2 className="text-xl font-bold mb-4">Select Your Investment Plan</h2>
            <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} mb-6`}>
              Choose a plan that best suits your investment goals. Your application will be reviewed after selection.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plans.map((plan) => {
                const profit = plan.minAmount * plan.interestRate;
                const total = plan.minAmount + profit;
                const isSelected = formData.selectedPlan === plan._id;
                const planColor = getPlanColor(plan.name);
                
                return (
                  <div
                    key={plan._id}
                    onClick={() => selectPlan(plan)}
                    className={`cursor-pointer rounded-xl border-2 p-4 transition-all hover:scale-105 ${
                      isSelected 
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <div className={`bg-gradient-to-r ${planColor.split(' ')[0]} ${planColor.split(' ')[1]} rounded-lg p-3 text-white text-center mb-3`}>
                      <div className="text-3xl">{getPlanIcon(plan.name)}</div>
                      <div className="font-bold text-lg">{plan.name}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">KES {plan.minAmount.toLocaleString()}</div>
                      <div className="text-sm text-gray-500">Minimum Investment</div>
                      <div className="mt-2 text-green-600 font-semibold">{plan.interestRate * 100}% Return</div>
                      <div className="text-sm text-gray-500">{plan.durationDays} days maturity</div>
                      <div className="mt-2 text-sm">
                        <div>Profit: KES {profit.toLocaleString()}</div>
                        <div className="font-semibold">Total: KES {total.toLocaleString()}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {formData.selectedPlan && (
              <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p className="text-green-700 dark:text-green-300 text-center">
                  ✅ You selected: <strong>{formData.selectedPlanName}</strong> plan (KES {formData.selectedPlanAmount.toLocaleString()})
                </p>
              </div>
            )}

            <div className="flex gap-4 mt-6">
              <button onClick={prevStep} className="w-1/2 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition">← Back</button>
              <button onClick={nextStep} disabled={!formData.selectedPlan} className="w-1/2 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed">
                Next →
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Review & Submit */}
        {step === 4 && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6`}>
            <h2 className="text-xl font-bold mb-4">Review Your Application</h2>
            
            <div className="space-y-4">
              <div className="border-b pb-3">
                <h3 className="font-semibold text-blue-600">Personal Details</h3>
                <p><strong>Name:</strong> {formData.firstName} {formData.secondName} {formData.lastName}</p>
                <p><strong>Phone:</strong> {formData.phoneNumber}</p>
                <p><strong>Email:</strong> {formData.email}</p>
                <p><strong>ID Number:</strong> {formData.idNumber}</p>
                <p><strong>Date of Birth:</strong> {formData.dateOfBirth}</p>
              </div>

              <div className="border-b pb-3">
                <h3 className="font-semibold text-blue-600">Address</h3>
                <p>{formData.address.street}, {formData.address.city}, {formData.address.postalCode}, {formData.address.country}</p>
              </div>

              <div className="border-b pb-3">
                <h3 className="font-semibold text-blue-600">Banking Details</h3>
                <p><strong>Bank:</strong> {formData.banking.bankName}</p>
                <p><strong>Account Number:</strong> {formData.banking.accountNumber}</p>
                <p><strong>Account Name:</strong> {formData.banking.accountName}</p>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-600">Selected Investment Plan</h3>
                <p className="text-2xl font-bold">{formData.selectedPlanName}</p>
                <p>Investment Amount: <strong>KES {formData.selectedPlanAmount?.toLocaleString()}</strong></p>
                <p>Interest Rate: <strong>{formData.selectedPlanRate * 100}%</strong></p>
                <p>Duration: <strong>{formData.selectedPlanDuration} days</strong></p>
                <p className="mt-2 text-green-600 font-semibold">
                  Expected Return: KES {(formData.selectedPlanAmount + (formData.selectedPlanAmount * formData.selectedPlanRate)).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <button onClick={prevStep} className="w-1/2 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition">← Back</button>
              <button onClick={handleSubmit} disabled={loading} className="w-1/2 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50">
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}