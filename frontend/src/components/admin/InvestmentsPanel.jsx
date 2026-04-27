import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function InvestmentsPanel() {
  const [plans, setPlans] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [users, setUsers] = useState([]);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [newPlan, setNewPlan] = useState({
    name: '',
    description: '',
    minAmount: '',
    interestRate: '',
    durationDays: ''
  });
  const [assignData, setAssignData] = useState({
    userId: '',
    planId: '',
    amount: ''
  });

  const fetchPlans = async () => {
    const res = await api.get('/admin/plans');
    setPlans(res.data);
  };
  const fetchInvestments = async () => {
    const res = await api.get('/admin/investments');
    setInvestments(res.data);
  };
  const fetchUsers = async () => {
    const res = await api.get('/admin/users');
    setUsers(res.data);
  };

  useEffect(() => {
    fetchPlans();
    fetchInvestments();
    fetchUsers();
  }, []);

  const createPlan = async () => {
    try {
      await api.post('/admin/plans', {
        ...newPlan,
        minAmount: parseFloat(newPlan.minAmount),
        interestRate: parseFloat(newPlan.interestRate),
        durationDays: parseInt(newPlan.durationDays)
      });
      toast.success('Plan created');
      fetchPlans();
      setShowPlanModal(false);
      setNewPlan({ name: '', description: '', minAmount: '', interestRate: '', durationDays: '' });
    } catch (err) {
      toast.error('Failed to create plan');
    }
  };

  const deletePlan = async (planId) => {
    if (window.confirm('Delete this plan?')) {
      try {
        await api.delete(`/admin/plans/KES ${planId}`);
        toast.success('Plan deleted');
        fetchPlans();
      } catch (err) {
        toast.error('Failed to delete plan');
      }
    }
  };

  const assignInvestment = async () => {
    try {
      await api.post('/admin/investments/assign', {
        userId: assignData.userId,
        planId: assignData.planId,
        amount: parseFloat(assignData.amount)
      });
      toast.success('Investment assigned');
      fetchInvestments();
      fetchUsers();
      setShowAssignModal(false);
      setAssignData({ userId: '', planId: '', amount: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign');
    }
  };

  const handleMature = async (invId) => {
    if (window.confirm('Mature this investment?')) {
      try {
        await api.put(`/admin/investments/KES ${invId}/mature`);
        toast.success('Investment matured');
        fetchInvestments();
        fetchUsers();
      } catch (err) {
        toast.error('Failed to mature');
      }
    }
  };

  const handleApplyInvestmentInterest = async () => {
    try {
      await api.post('/admin/investments/apply-interest');
      toast.success('Interest applied');
      fetchInvestments();
    } catch (err) {
      toast.error('Failed to apply interest');
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Investment Management</h2>

      {/* Plans Section */}
      <div className="bg-white rounded shadow p-4 mb-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">Investment Plans</h3>
          <button onClick={() => setShowPlanModal(true)} className="bg-green-600 text-white px-3 py-1 rounded">+ Create Plan</button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-100">
              <tr><th className="p-2">Name</th><th>Min Amount</th><th>Interest Rate</th><th>Duration (days)</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {plans.map(p => (
                <tr key={p._id} className="border-b">
                  <td className="p-2">{p.name}</td>
                  <td className="p-2">KES ${p.minAmount}</td>
                  <td className="p-2">{(p.interestRate * 100).toFixed(1)}%</td>
                  <td className="p-2">{p.durationDays}</td>
                  <td className="p-2"><button onClick={() => deletePlan(p._id)} className="bg-red-500 text-white px-2 py-1 rounded">Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Investments Section */}
      <div className="bg-white rounded shadow p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">User Investments</h3>
          <div>
            <button onClick={handleApplyInvestmentInterest} className="bg-indigo-600 text-white px-3 py-1 rounded mr-2">Apply Interest</button>
            <button onClick={() => setShowAssignModal(true)} className="bg-blue-600 text-white px-3 py-1 rounded">Assign Investment</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-100">
              <tr><th>User</th><th>Plan</th><th>Amount</th><th>Interest Rate</th><th>Interest Earned</th><th>End Date</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {investments.map(inv => (
                <tr key={inv._id} className="border-b">
                  <td className="p-2">{inv.userId?.name}</td>
                  <td className="p-2">{inv.planId?.name}</td>
                  <td className="p-2">KES ${inv.amount.toFixed(2)}</td>
                  <td className="p-2">{(inv.interestRate * 100).toFixed(1)}%</td>
                  <td className="p-2">KES ${(inv.interestEarned || 0).toFixed(2)}</td>
                  <td className="p-2">{new Date(inv.endDate).toLocaleDateString()}</td>
                  <td className="p-2 capitalize">{inv.status}</td>
                  <td className="p-2">{inv.status === 'active' && <button onClick={() => handleMature(inv._id)} className="bg-purple-600 text-white px-2 py-1 rounded">Mature</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create Plan */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded p-6 w-96">
            <h3 className="text-lg font-bold mb-4">Create Investment Plan</h3>
            <input type="text" placeholder="Plan Name" className="w-full border p-2 mb-2 rounded" value={newPlan.name} onChange={e => setNewPlan({...newPlan, name: e.target.value})} />
            <input type="text" placeholder="Description (optional)" className="w-full border p-2 mb-2 rounded" value={newPlan.description} onChange={e => setNewPlan({...newPlan, description: e.target.value})} />
            <input type="number" placeholder="Minimum Amount" className="w-full border p-2 mb-2 rounded" value={newPlan.minAmount} onChange={e => setNewPlan({...newPlan, minAmount: e.target.value})} />
            <input type="number" step="0.01" placeholder="Interest Rate (e.g., 0.08)" className="w-full border p-2 mb-2 rounded" value={newPlan.interestRate} onChange={e => setNewPlan({...newPlan, interestRate: e.target.value})} />
            <input type="number" placeholder="Duration (days)" className="w-full border p-2 mb-4 rounded" value={newPlan.durationDays} onChange={e => setNewPlan({...newPlan, durationDays: e.target.value})} />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowPlanModal(false)} className="bg-gray-300 px-4 py-2 rounded">Cancel</button>
              <button onClick={createPlan} className="bg-blue-600 text-white px-4 py-2 rounded">Create</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Assign Investment */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded p-6 w-96">
            <h3 className="text-lg font-bold mb-4">Assign Investment</h3>
            <select className="w-full border p-2 mb-2 rounded" value={assignData.userId} onChange={e => setAssignData({...assignData, userId: e.target.value})}>
              <option value="">Select User</option>
              {users.map(u => <option key={u._id} value={u._id}>{u.name} (Balance: KES ${u.balance})</option>)}
            </select>
            <select className="w-full border p-2 mb-2 rounded" value={assignData.planId} onChange={e => setAssignData({...assignData, planId: e.target.value})}>
              <option value="">Select Plan</option>
              {plans.map(p => <option key={p._id} value={p._id}>{p.name} - {p.interestRate*100}% for {p.durationDays} days</option>)}
            </select>
            <input type="number" placeholder="Amount to Invest" className="w-full border p-2 mb-4 rounded" value={assignData.amount} onChange={e => setAssignData({...assignData, amount: e.target.value})} />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowAssignModal(false)} className="bg-gray-300 px-4 py-2 rounded">Cancel</button>
              <button onClick={assignInvestment} className="bg-blue-600 text-white px-4 py-2 rounded">Assign</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
