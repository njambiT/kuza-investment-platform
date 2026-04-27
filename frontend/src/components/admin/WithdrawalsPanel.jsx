import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function WithdrawalsPanel() {
  const [withdrawals, setWithdrawals] = useState([]);
  const fetchPending = async () => {
    const res = await api.get('/admin/withdrawals/pending');
    setWithdrawals(res.data);
  };
  useEffect(() => { fetchPending(); }, []);

  const approve = async (id) => {
    await api.put(`/admin/withdrawals/${id}/approve`);
    toast.success('Withdrawal approved');
    fetchPending();
  };
  const reject = async (id) => {
    await api.put(`/admin/withdrawals/${id}/reject`);
    toast.success('Withdrawal rejected');
    fetchPending();
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Pending Withdrawals</h2>
      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">User</th>
              <th className="p-3 text-left">Amount</th>
              <th className="p-3 text-left">Phone Number</th>
              <th className="p-3 text-left">Date</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {withdrawals.map(w => (
              <tr key={w._id} className="border-b">
                <td className="p-3">{w.userId?.name} ({w.userId?.email})</td>
                <td className="p-3">KES {w.amount.toFixed(2)}</td>
                <td className="p-3">{w.phoneNumber || '-'}</td>
                <td className="p-3">{new Date(w.createdAt).toLocaleString()}</td>
                <td className="p-3">
                  <button onClick={() => approve(w._id)} className="bg-green-500 text-white px-2 py-1 rounded mr-2">Approve</button>
                  <button onClick={() => reject(w._id)} className="bg-red-500 text-white px-2 py-1 rounded">Reject</button>
                </td>
              </tr>
            ))}
            {withdrawals.length === 0 && (
              <tr><td colSpan="5" className="p-4 text-center">No pending withdrawals</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}