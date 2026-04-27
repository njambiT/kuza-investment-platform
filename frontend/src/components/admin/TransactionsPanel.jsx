import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function TransactionsPanel() {
  const [transactions, setTransactions] = useState([]);
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    const fetchAll = async () => {
      const res = await api.get('/admin/reports/transactions?startDate=&endDate=&type=all');
      setTransactions(res.data);
    };
    fetchAll();
  }, []);

  const filtered = filterType === 'all' ? transactions : transactions.filter(t => t.type === filterType);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">All Transactions</h2>
      <div className="mb-4 flex gap-2">
        <button onClick={() => setFilterType('all')} className={`px-3 py-1 rounded KES ${filterType === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>All</button>
        <button onClick={() => setFilterType('deposit')} className={`px-3 py-1 rounded KES ${filterType === 'deposit' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>Deposits</button>
        <button onClick={() => setFilterType('withdrawal')} className={`px-3 py-1 rounded KES ${filterType === 'withdrawal' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>Withdrawals</button>
        <button onClick={() => setFilterType('interest')} className={`px-3 py-1 rounded KES ${filterType === 'interest' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>Interest</button>
      </div>
      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr><th className="p-3">Date</th><th>User</th><th>Type</th><th>Amount</th><th>Status</th></tr>
          </thead>
          <tbody>
            {filtered.map(tx => (
              <tr key={tx._id} className="border-b">
                <td className="p-3">{new Date(tx.createdAt).toLocaleString()}</td>
                <td className="p-3">{tx.userId?.name || 'Unknown'}</td>
                <td className="p-3 capitalize">{tx.type}</td>
                <td className="p-3">KES ${tx.amount.toFixed(2)}</td>
                <td className="p-3 capitalize">{tx.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
