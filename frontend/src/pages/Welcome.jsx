import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import bgImage from '/images/kuzaphoto.jpeg';

export default function Welcome() {
  const { user } = useAuth();

  if (user) {
    window.location.href = user.role === 'admin' ? '/admin' : '/investor';
    return null;
  }

  return (
    <div 
      className="min-h-screen bg-cover bg-center bg-no-repeat relative"
      style={{
        backgroundImage: `url(${bgImage})`,
      }}
    >
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Navigation */}
        <nav className="px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xl">K</span>
            </div>
            <span className="text-white text-2xl font-bold drop-shadow-lg">Kuza</span>
          </div>
          <div className="space-x-4">
            <Link to="/login" className="text-white hover:text-blue-300 transition px-4 py-2 drop-shadow-lg">
              Login
            </Link>
            <Link to="/register" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition shadow-lg">
              Get Started
            </Link>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center max-w-3xl mx-auto">
            <div className="flex justify-center mb-6">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center shadow-2xl">
                <span className="text-white font-bold text-5xl">K</span>
              </div>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 drop-shadow-lg">
              Grow Your Wealth with <span className="text-blue-400">Kuza</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-white mb-8 drop-shadow-lg">
              Start your journey to financial freedom today.
            </p>
            
            <div className="bg-black bg-opacity-40 backdrop-blur-md rounded-xl p-6 mb-10 shadow-xl">
              <p className="text-white text-lg leading-relaxed font-medium">
                Whether you're a beginner or experienced investor, we make investing simple, transparent, and accessible 
                to everyone. 
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <div className="bg-black bg-opacity-40 backdrop-blur-md rounded-lg p-4 shadow-lg">
                <div className="text-4xl mb-2">💰</div>
                <h3 className="text-white font-semibold">Easy Deposits</h3>
                <p className="text-white text-sm">Deposit via M-Pesa instantly</p>
              </div>
              <div className="bg-black bg-opacity-40 backdrop-blur-md rounded-lg p-4 shadow-lg">
                <div className="text-4xl mb-2">📈</div>
                <h3 className="text-white font-semibold">High Returns</h3>
                <p className="text-white text-sm">Competitive interest rates</p>
              </div>
              <div className="bg-black bg-opacity-40 backdrop-blur-md rounded-lg p-4 shadow-lg">
                <div className="text-4xl mb-2">🔒</div>
                <h3 className="text-white font-semibold">Secure & Safe</h3>
                <p className="text-white text-sm">Your funds are protected</p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-blue-700 transition transform hover:scale-105 shadow-lg"
              >
                Start Investing Now
              </Link>
             <Link
           to="/login"
           className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-blue-700 transition shadow-lg"
       >
  Login to Account
</Link>
            </div>
            
            <div className="mt-8 text-white text-sm drop-shadow-lg">
              <p>✓ Trusted by  investors in Kenya</p>
            </div>
          </div>
        </div>
        
        <footer className="relative z-10 py-6 text-center text-white text-sm drop-shadow-lg">
          <p>&copy; 2026 Kuza Investment Platform. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}