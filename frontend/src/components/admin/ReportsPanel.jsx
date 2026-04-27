import { useState } from 'react';
import ReportModal from '../ReportModal';

export default function ReportsPanel() {
  const [reportModal, setReportModal] = useState(null);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Generate Reports</h2>
      <div className="flex flex-wrap gap-4">
        <button onClick={() => setReportModal('transactions')} className="bg-purple-600 text-white px-4 py-2 rounded">📄 Transaction Report</button>
        <button onClick={() => setReportModal('investments')} className="bg-purple-600 text-white px-4 py-2 rounded">📈 Investment Report</button>
        <button onClick={() => setReportModal('withdrawals')} className="bg-purple-600 text-white px-4 py-2 rounded">💸 Withdrawal Report</button>
      </div>

      {reportModal && (
        <ReportModal
          isOpen={!!reportModal}
          onClose={() => setReportModal(null)}
          reportType={reportModal}
        />
      )}
    </div>
  );
}
