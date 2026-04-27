import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardPanel from '../components/admin/DashboardPanel';
import UsersPanel from '../components/admin/UsersPanel';
import InvestmentsPanel from '../components/admin/InvestmentsPanel';
import TransactionsPanel from '../components/admin/TransactionsPanel';
import WithdrawalsPanel from '../components/admin/WithdrawalsPanel';
import ApplicationsPanel from '../components/admin/ApplicationsPanel';   // ← added
import ReportsPanel from '../components/admin/ReportsPanel';
import SettingsPanel from '../components/admin/SettingsPanel';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'users', label: 'Users', icon: '👥' },
    { id: 'investments', label: 'Investments', icon: '📈' },
    { id: 'transactions', label: 'Transactions', icon: '💰' },
    { id: 'withdrawals', label: 'Withdrawals', icon: '💸' },
    { id: 'applications', label: 'Applications', icon: '📋' },   // ← added
    { id: 'reports', label: 'Reports', icon: '📄' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  const renderPanel = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardPanel />;
      case 'users': return <UsersPanel />;
      case 'investments': return <InvestmentsPanel />;
      case 'transactions': return <TransactionsPanel />;
      case 'withdrawals': return <WithdrawalsPanel />;
      case 'applications': return <ApplicationsPanel />;   // ← added
      case 'reports': return <ReportsPanel />;
      case 'settings': return <SettingsPanel />;
      default: return <DashboardPanel />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg flex flex-col">
        <div className="p-4 border-b">
          <h1 className="text-xl font-bold text-blue-700">Kuza Admin</h1>
          <p className="text-sm text-gray-500">{user?.name}</p>
        </div>
        <nav className="flex-1 p-4">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full text-left px-4 py-2 mb-1 rounded flex items-center gap-2 transition ${
                activeTab === item.id
                  ? 'bg-blue-600 text-white'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t">
          <button
            onClick={logout}
            className="w-full text-left px-4 py-2 rounded flex items-center gap-2 text-red-600 hover:bg-red-50 transition"
          >
            <span>🚪</span> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {renderPanel()}
      </div>
    </div>
  );
}