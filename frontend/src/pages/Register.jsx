import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import bgImage from '/images/kuzaphoto.jpeg';

export default function Register() {
  const [firstName, setFirstName] = useState('');
  const [secondName, setSecondName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    
    // Validate passwords match
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    // Validate password length
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    // Validate ID number
    if (!validateIdNumber(idNumber)) {
      return;
    }
    
    // Validate date of birth
    if (!validateDateOfBirth(dateOfBirth)) {
      return;
    }
    
    const fullName = `${firstName} ${secondName} ${lastName}`.trim();
    
    setLoading(true);
    try {
      const user = await register(fullName, email, password, 'user');
      navigate('/investor');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen bg-cover bg-center bg-no-repeat flex items-center justify-center"
      style={{
        backgroundImage: `url(${bgImage})`,
      }}
    >
      <div className="bg-white rounded-lg shadow-md w-96 p-8">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center shadow-2xl">
              <span className="text-white font-bold text-3xl">K</span>
            </div>
          </div>
          <h1 className="text-3xl font-extrabold text-blue-700">Kuza</h1>
          <p className="text-gray-500 text-sm">Investor Growth Platform</p>
          <h2 className="text-xl font-bold mt-2 text-gray-800">Create Investor Account</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="First Name"
            className="w-full p-2 border rounded mb-3 bg-white"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Second Name"
            className="w-full p-2 border rounded mb-3 bg-white"
            value={secondName}
            onChange={(e) => setSecondName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Last Name"
            className="w-full p-2 border rounded mb-3 bg-white"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email Address"
            className="w-full p-2 border rounded mb-3 bg-white"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="tel"
            placeholder="ID Number (8 digits)"
            className="w-full p-2 border rounded mb-3 bg-white"
            value={idNumber}
            onChange={(e) => setIdNumber(e.target.value)}
            maxLength="8"
            required
          />
          <input
            type="date"
            placeholder="Date of Birth"
            className="w-full p-2 border rounded mb-3 bg-white"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            className="w-full p-2 border rounded mb-3 bg-white"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
          <input
            type="password"
            placeholder="Confirm Password"
            className="w-full p-2 border rounded mb-4 bg-white"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-2 rounded font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Creating Account...' : 'Register as Investor'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 font-medium hover:text-blue-700">Login</Link>
        </p>
      </div>
    </div>
  );
}