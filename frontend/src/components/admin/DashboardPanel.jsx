import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function DashboardPanel() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalInvested: 0,
    pendingWithdrawals: 0,
    activeInvestments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersRes, investedRes, withdrawalsRes, investmentsRes] = await Promise.all([
          api.get('/admin/users'),
          api.get('/admin/investments/total'),
          api.get('/admin/withdrawals/pending'),
          api.get('/admin/investments'),
        ]);
        setStats({
          totalUsers: usersRes.data.length,
          totalInvested: investedRes.data.totalInvested || 0,
          pendingWithdrawals: withdrawalsRes.data.length,
          activeInvestments: investmentsRes.data.filter(i => i.status === 'active').length,
        });
      } catch (err) {
        console.error('Dashboard stats error:', err);
        toast.error('Failed to load dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="text-center p-10">Loading dashboard...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded shadow">
          <p className="text-gray-500">Total Users</p>
          <p className="text-3xl font-bold">{stats.totalUsers}</p>
        </div>
        <div className="bg-white p-6 rounded shadow">
          <p className="text-gray-500">Total Invested</p>
          <p className="text-3xl font-bold">KES {stats.totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
        <div className="bg-white p-6 rounded shadow">
          <p className="text-gray-500">Pending Withdrawals</p>
          <p className="text-3xl font-bold">{stats.pendingWithdrawals}</p>
        </div>
        <div className="bg-white p-6 rounded shadow">
          <p className="text-gray-500">Active Investments</p>
          <p className="text-3xl font-bold">{stats.activeInvestments}</p>
        </div>
      </div>
    </div>
  );
}