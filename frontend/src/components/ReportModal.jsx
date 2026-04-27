import { useState, useEffect } from 'react';
import api from '../services/api';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import toast from 'react-hot-toast';

export default function ReportModal({ isOpen, onClose, reportType }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedUserId, setSelectedUserId] = useState('all');
  const [users, setUsers] = useState([]);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  // Fetch users for dropdown
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get('/admin/users');
        setUsers(res.data.filter(u => u.role === 'user'));
      } catch (err) {
        console.error('Failed to fetch users', err);
      }
    };
    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen]);

  const fetchReport = async () => {
    if (!startDate || !endDate) {
      toast.error('Please select both start and end dates');
      return;
    }
    setLoading(true);
    try {
      let url = '';
      const userIdParam = selectedUserId !== 'all' ? `&userId=${selectedUserId}` : '';
      
      if (reportType === 'transactions') {
        url = `/admin/reports/transactions?startDate=${startDate}&endDate=${endDate}&type=all${userIdParam}`;
      } else if (reportType === 'investments') {
        url = `/admin/reports/investments?startDate=${startDate}&endDate=${endDate}&status=${filterStatus}${userIdParam}`;
      } else if (reportType === 'withdrawals') {
        url = `/admin/reports/transactions?startDate=${startDate}&endDate=${endDate}&type=withdrawal${userIdParam}`;
      }
      const res = await api.get(url);
      setData(res.data);
      setGenerated(true);
      toast.success(`${res.data.length} records found`);
    } catch (err) {
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, reportType);
    XLSX.writeFile(wb, `${reportType}_report_${startDate}_to_${endDate}.xlsx`);
  };

  const exportToPDF = () => {
    const element = document.getElementById('report-table');
    if (!element) return;
    html2canvas(element).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      pdf.save(`${reportType}_report_${startDate}_to_${endDate}.pdf`);
    });
  };

  if (!isOpen) return null;

  // Get selected user name for display
  const getSelectedUserName = () => {
    if (selectedUserId === 'all') return 'All Investors';
    const user = users.find(u => u._id === selectedUserId);
    return user ? user.name : 'All Investors';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold capitalize">{reportType} Report</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Start Date</label>
            <input 
              type="date" 
              value={startDate} 
              onChange={(e) => setStartDate(e.target.value)} 
              className="border p-2 rounded w-full" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">End Date</label>
            <input 
              type="date" 
              value={endDate} 
              onChange={(e) => setEndDate(e.target.value)} 
              className="border p-2 rounded w-full" 
            />
          </div>
          
          {/* Investor Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Select Investor</label>
            <select 
              value={selectedUserId} 
              onChange={(e) => setSelectedUserId(e.target.value)} 
              className="border p-2 rounded w-full"
            >
              <option value="all">📊 All Investors</option>
              {users.map(user => (
                <option key={user._id} value={user._id}>
                  👤 {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>

          {reportType === 'investments' && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Status</label>
              <select 
                value={filterStatus} 
                onChange={(e) => setFilterStatus(e.target.value)} 
                className="border p-2 rounded w-full"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="matured">Matured</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex gap-2 mb-4">
          <button 
            onClick={fetchReport} 
            disabled={loading} 
            className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
        </div>

        {generated && (
          <>
            <div className="flex justify-between items-center mb-4">
              <p className="text-sm text-gray-600">
                Showing: <strong>{getSelectedUserName()}</strong> | Period: {startDate} to {endDate}
              </p>
              <div className="flex gap-2">
                <button onClick={exportToExcel} className="bg-green-600 text-white px-3 py-1 rounded">📊 Export Excel</button>
                <button onClick={exportToPDF} className="bg-red-600 text-white px-3 py-1 rounded">📄 Export PDF</button>
              </div>
            </div>
            <div id="report-table" className="overflow-x-auto">
              <table className="min-w-full border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 border">Date</th>
                    <th className="p-2 border">Investor Name</th>
                    <th className="p-2 border">Type</th>
                    <th className="p-2 border">Amount (KES)</th>
                    <th className="p-2 border">Status</th>
                    {reportType === 'investments' && <th className="p-2 border">Plan</th>}
                    {reportType === 'investments' && <th className="p-2 border">Interest Earned</th>}
                  </tr>
                </thead>
                <tbody>
                  {data.map((item) => (
                    <tr key={item._id}>
                      <td className="p-2 border">{new Date(item.createdAt).toLocaleDateString()}</td>
                      <td className="p-2 border">{item.userId?.name || 'Unknown'}</td>
                      <td className="p-2 border">{item.type || (item.planId ? 'Investment' : 'N/A')}</td>
                      <td className="p-2 border">KES {(item.amount || 0).toLocaleString()}</td>
                      <td className="p-2 border">{item.status || 'completed'}</td>
                      {reportType === 'investments' && <td className="p-2 border">{item.planId?.name || 'N/A'}</td>}
                      {reportType === 'investments' && <td className="p-2 border">KES {(item.interestEarned || 0).toLocaleString()}</td>}
                    </tr>
                  ))}
                  {data.length === 0 && (
                    <tr>
                      <td colSpan={reportType === 'investments' ? 8 : 6} className="text-center p-4">
                        No data found for the selected criteria
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}