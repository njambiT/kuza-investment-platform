import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function ApplicationsPanel() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [remarks, setRemarks] = useState({});

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/applications/pending');
      console.log('Applications response:', res.data);
      setApplications(res.data);
    } catch (err) {
      console.error('Fetch applications error:', err);
      toast.error(err.response?.data?.message || 'Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleApprove = async (id) => {
    try {
      await api.put(`/admin/applications/${id}/approve`);
      toast.success('Application approved');
      fetchApplications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Approval failed');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.put(`/admin/applications/${id}/reject`, { remarks: remarks[id] || '' });
      toast.success('Application rejected');
      fetchApplications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rejection failed');
    }
  };

  if (loading) {
    return (
      <div className="text-center p-10">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2">Loading applications...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Pending Applications</h2>
      {applications.length === 0 ? (
        <div className="bg-white rounded shadow p-8 text-center">
          <p className="text-gray-500">No pending applications</p>
        </div>
      ) : (
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Full Name</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Phone</th>
                <th className="p-3 text-left">ID Number</th>
                <th className="p-3 text-left">Selected Plan</th>
                <th className="p-3 text-left">Amount</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app._id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{app.fullName || 'N/A'}</td>
                  <td className="p-3">{app.email || 'N/A'}</td>
                  <td className="p-3">{app.phoneNumber || 'N/A'}</td>
                  <td className="p-3">{app.idNumber || 'N/A'}</td>
                  <td className="p-3">{app.selectedPlan?.planName || 'Not selected'}</td>
                  <td className="p-3">KES {app.selectedPlan?.amount?.toLocaleString() || 0}</td>
                  <td className="p-3">
                    <button
                      onClick={() => handleApprove(app._id)}
                      className="bg-green-500 text-white px-3 py-1 rounded mr-2 hover:bg-green-600"
                    >
                      Approve
                    </button>
                    <input
                      type="text"
                      placeholder="Remarks"
                      className="border p-1 mr-2 w-28 rounded"
                      value={remarks[app._id] || ''}
                      onChange={(e) => setRemarks({ ...remarks, [app._id]: e.target.value })}
                    />
                    <button
                      onClick={() => handleReject(app._id)}
                      className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}