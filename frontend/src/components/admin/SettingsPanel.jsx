import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function SettingsPanel() {
  const [settings, setSettings] = useState({ interestRate: 0.05 });
  const [newRate, setNewRate] = useState('');

  useEffect(() => {
    const fetch = async () => {
      const res = await api.get('/admin/settings');
      setSettings(res.data);
      setNewRate(res.data.interestRate.toString());
    };
    fetch();
  }, []);

  const updateSettings = async () => {
    await api.put('/admin/settings', { interestRate: parseFloat(newRate) });
    toast.success('Interest rate updated');
    setSettings({ interestRate: parseFloat(newRate) });
  };

  const applyGlobalInterest = async () => {
    await api.post('/admin/apply-interest');
    toast.success('Interest applied to all users');
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">System Settings</h2>
      <div className="bg-white rounded shadow p-6 max-w-md">
        <label className="block text-sm font-medium mb-1">Global Interest Rate (decimal)</label>
        <input type="number" step="0.01" value={newRate} onChange={e => setNewRate(e.target.value)} className="border p-2 rounded w-full mb-4" />
        <button onClick={updateSettings} className="bg-blue-600 text-white px-4 py-2 rounded w-full mb-2">Save Settings</button>
        <button onClick={applyGlobalInterest} className="bg-green-600 text-white px-4 py-2 rounded w-full">Apply Interest to All Users</button>
        <p className="mt-4 text-sm text-gray-500">Current rate: {(settings.interestRate * 100).toFixed(1)}%</p>
      </div>
    </div>
  );
}
