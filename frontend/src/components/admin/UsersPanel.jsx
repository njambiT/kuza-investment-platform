import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function UsersPanel() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [editBalance, setEditBalance] = useState('');
  const [editRole, setEditRole] = useState('');
  const [userDetails, setUserDetails] = useState(null);

  const fetchUsers = async () => {
    const res = await api.get('/admin/users');
    setUsers(res.data);
  };

  const fetchUserDetails = async (userId) => {
    try {
      const res = await api.get(`/admin/users/${userId}/details`);
      setUserDetails(res.data);
      setViewingUser(userId);
    } catch (err) {
      toast.error('Failed to fetch user details');
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleUpdateUser = async (userId) => {
    await api.put(`/admin/users/${userId}`, { balance: parseFloat(editBalance), role: editRole });
    toast.success('User updated');
    fetchUsers();
    setSelectedUser(null);
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Delete this user and all their transactions?')) {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted');
      fetchUsers();
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">User Management</h2>
      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Role</th>
              <th className="p-3 text-left">Balance</th>
              <th className="p-3 text-left">Deposits</th>
              <th className="p-3 text-left">Withdrawals</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b">
                <td className="p-3">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">
                  {selectedUser === u._id ? (
                    <select value={editRole} onChange={(e) => setEditRole(e.target.value)} className="border p-1 rounded">
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : (
                    u.role
                  )}
                </td>
                <td className="p-3">
                  {selectedUser === u._id ? (
                    <input type="number" value={editBalance} onChange={(e) => setEditBalance(e.target.value)} className="border p-1 rounded w-24" />
                  ) : (
                    `KES ${u.balance.toFixed(2)}`
                  )}
                </td>
                <td className="p-3">KES {u.totalDeposits.toFixed(2)}</td>
                <td className="p-3">KES {u.totalWithdrawals.toFixed(2)}</td>
                <td className="p-3">
                  {selectedUser === u._id ? (
                    <>
                      <button onClick={() => handleUpdateUser(u._id)} className="bg-blue-500 text-white px-2 py-1 rounded mr-1">Save</button>
                      <button onClick={() => setSelectedUser(null)} className="bg-gray-400 text-white px-2 py-1 rounded">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => fetchUserDetails(u._id)} className="bg-green-500 text-white px-2 py-1 rounded mr-1">View</button>
                      <button onClick={() => { setSelectedUser(u._id); setEditBalance(u.balance.toString()); setEditRole(u.role); }} className="bg-yellow-500 text-white px-2 py-1 rounded mr-1">Edit</button>
                      <button onClick={() => handleDeleteUser(u._id)} className="bg-red-500 text-white px-2 py-1 rounded">Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* User Details Modal */}
      {viewingUser && userDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">User Details: {userDetails.user?.name}</h2>
              <button onClick={() => { setViewingUser(null); setUserDetails(null); }} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            
            <div className="space-y-4">
              {/* Personal Information */}
              <div className="border-b pb-3">
                <h3 className="font-semibold text-blue-600 text-lg">Personal Information</h3>
                <p><strong>Full Name:</strong> {userDetails.user?.name}</p>
                <p><strong>Email:</strong> {userDetails.user?.email}</p>
                <p><strong>Phone:</strong> {userDetails.application?.phoneNumber || 'Not provided'}</p>
                <p><strong>Gender:</strong> {userDetails.application?.gender || 'Not provided'}</p>
                <p><strong>ID Number:</strong> {userDetails.application?.idNumber || 'Not provided'}</p>
                <p><strong>Date of Birth:</strong> {userDetails.application?.dateOfBirth ? new Date(userDetails.application.dateOfBirth).toLocaleDateString() : 'Not provided'}</p>
              </div>

              {/* Address */}
              <div className="border-b pb-3">
                <h3 className="font-semibold text-blue-600 text-lg">Address</h3>
                <p><strong>Street:</strong> {userDetails.application?.address?.street || 'Not provided'}</p>
                <p><strong>City:</strong> {userDetails.application?.address?.city || 'Not provided'}</p>
                <p><strong>Postal Code:</strong> {userDetails.application?.address?.postalCode || 'Not provided'}</p>
                <p><strong>Country:</strong> {userDetails.application?.address?.country || 'Not provided'}</p>
              </div>

              {/* Banking Information */}
              <div className="border-b pb-3">
                <h3 className="font-semibold text-blue-600 text-lg">Banking Information</h3>
                <p><strong>Bank Name:</strong> {userDetails.application?.banking?.bankName || 'Not provided'}</p>
                <p><strong>Account Number:</strong> {userDetails.application?.banking?.accountNumber || 'Not provided'}</p>
                <p><strong>Account Name:</strong> {userDetails.application?.banking?.accountName || 'Not provided'}</p>
              </div>

              {/* Selected Investment Plan */}
              {userDetails.application?.selectedPlan && (
                <div className="border-b pb-3">
                  <h3 className="font-semibold text-blue-600 text-lg">Selected Investment Plan</h3>
                  <p><strong>Plan Name:</strong> {userDetails.application.selectedPlan.planName}</p>
                  <p><strong>Investment Amount:</strong> KES {userDetails.application.selectedPlan.amount?.toLocaleString()}</p>
                  <p><strong>Interest Rate:</strong> {userDetails.application.selectedPlan.interestRate * 100}%</p>
                  <p><strong>Duration:</strong> {userDetails.application.selectedPlan.durationDays} days</p>
                </div>
              )}

              {/* Application Status */}
              <div className="border-b pb-3">
                <h3 className="font-semibold text-blue-600 text-lg">Application Status</h3>
                <p><strong>KYC Status:</strong> 
                  <span className={`ml-2 px-2 py-1 rounded text-xs ${
                    userDetails.application?.status === 'approved' ? 'bg-green-100 text-green-700' :
                    userDetails.application?.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {userDetails.application?.status || 'Not submitted'}
                  </span>
                </p>
                {userDetails.application?.adminRemarks && (
                  <p><strong>Admin Remarks:</strong> {userDetails.application.adminRemarks}</p>
                )}
              </div>

              {/* Account Stats */}
              <div>
                <h3 className="font-semibold text-blue-600 text-lg">Account Statistics</h3>
                <p><strong>Balance:</strong> KES {userDetails.user?.balance?.toFixed(2)}</p>
                <p><strong>Total Deposits:</strong> KES {userDetails.user?.totalDeposits?.toFixed(2)}</p>
                <p><strong>Total Withdrawals:</strong> KES {userDetails.user?.totalWithdrawals?.toFixed(2)}</p>
                <p><strong>Member Since:</strong> {new Date(userDetails.user?.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}