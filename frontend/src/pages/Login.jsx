import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import bgImage from '/images/kuzaphoto.jpeg';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/investor');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Check your credentials.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const selectInvestorRole = () => {
    setSelectedRole('investor');
    setEmail('');
    setPassword('');
  };

  const selectAdminRole = () => {
    setSelectedRole('admin');
    setEmail('');
    setPassword('');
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
          <h2 className="text-xl font-bold mt-2 text-gray-800">Sign In</h2>
        </div>

        {/* Role Selection Buttons */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={selectInvestorRole}
            className={`bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition shadow-lg ${
              selectedRole === 'investor' ? 'ring-2 ring-red-500 ring-offset-2' : ''
            }`}
          >
            👤 Investor
          </button>
          <button
            type="button"
            onClick={selectAdminRole}
            className={`bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition shadow-lg ${
              selectedRole === 'admin' ? 'ring-2 ring-red-500 ring-offset-2' : ''
            }`}
          >
            🧑‍💼 Admin
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email Address"
            className="w-full p-2 border rounded mb-3 bg-white"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full p-2 border rounded mb-4 bg-white"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-2 rounded font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}