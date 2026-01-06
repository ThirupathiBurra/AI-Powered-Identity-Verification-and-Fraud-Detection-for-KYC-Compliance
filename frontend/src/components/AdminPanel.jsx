// FILE: frontend/src/components/AdminPanel.jsx
import React, { useState, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Eye, CheckCircle, XCircle, Loader, Inbox, AlertTriangle } from 'lucide-react';
import { adminService } from '../utils/adminService';

// Reusable component for a table row representing a pending record
const RecordRow = memo(({ record, onViewRecord, onAction }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleActionClick = async (action) => {
    setIsProcessing(true);
    await onAction(record._id, action);
  };

  const riskColor = record.risk_category === 'high' ? 'text-red-400 bg-red-500/10 border-red-500/20'
    : record.risk_category === 'medium' ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20'
      : 'text-green-400 bg-green-500/10 border-green-500/20';

  return (
    <motion.tr
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -50, transition: { duration: 0.2 } }}
      className="border-b border-white/5 hover:bg-white/5 transition-colors group"
    >
      <td className="p-4 align-middle">
        <div className="font-medium text-white group-hover:text-blue-300 transition-colors">{record.filename}</div>
        <div className="text-xs text-gray-400 uppercase tracking-wider mt-0.5">{record.document_type}</div>
      </td>
      <td className="p-4 align-middle text-sm text-gray-400 font-mono">{new Date(record.created_at).toLocaleDateString()}</td>
      <td className="p-4 align-middle">
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${riskColor} flex items-center gap-1.5 w-fit`}>
          {record.risk_category === 'high' && <AlertTriangle className="h-3 w-3" />}
          {record.risk_category?.toUpperCase() || 'UNKNOWN'}
          <span className="opacity-70">| {record.fraud_score?.toFixed(0) || 0}%</span>
        </span>
      </td>
      <td className="p-4 align-middle text-right">
        <div className="flex justify-end items-center gap-2">
          {isProcessing ? (
            <Loader className="h-5 w-5 animate-spin text-blue-400" />
          ) : (
            <>
              <button
                onClick={() => onViewRecord(record)}
                className="p-2 text-gray-400 hover:text-white hover:bg-blue-500/20 rounded-lg transition-all"
                title="View Full Details"
              >
                <Eye className="h-5 w-5" />
              </button>
              <div className="w-px h-5 bg-gray-700 mx-1"></div>
              <button
                onClick={() => handleActionClick('approve')}
                className="p-2 text-green-400 hover:text-green-300 hover:bg-green-500/20 rounded-lg transition-all"
                title="Quick Approve"
              >
                <CheckCircle className="h-5 w-5" />
              </button>
              <button
                onClick={() => handleActionClick('reject')}
                className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded-lg transition-all"
                title="Quick Reject"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </td>
    </motion.tr>
  );
});


const AdminPanel = ({ adminQueue = [], loading, onRefreshQueue, onViewRecord, addNotification }) => {

  const handleAction = async (recordId, action) => {
    try {
      await adminService.updateRecordStatus(recordId, action, 'Quick decision from panel.');
      addNotification(`Record successfully ${action === 'approve' ? 'approved' : 'rejected'}.`, 'success');
      onRefreshQueue();
    } catch (err) {
      addNotification(`Failed to ${action} record: ${err.message}`, 'error');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-panel rounded-2xl p-0 relative overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gray-900/40">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center tracking-tight">
            <div className="p-2 bg-blue-500/10 rounded-lg mr-3 shadow-inner ring-1 ring-blue-500/20">
              <Shield className="h-6 w-6 text-blue-400" />
            </div>
            Review Queue
            <span className="ml-3 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-sm font-medium border border-blue-500/20">
              {adminQueue.length} Pending
            </span>
          </h2>
          <p className="text-gray-400 mt-2 text-sm ml-14">
            High-priority documents requiring manual verification and decision.
          </p>
        </div>

        <button
          onClick={onRefreshQueue}
          className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm font-medium transition-colors border border-gray-700"
        >
          Refresh Queue
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-gray-900/60 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <tr>
              <th className="p-4 pl-6">Document</th>
              <th className="p-4">Submitted</th>
              <th className="p-4">AI Risk Assessment</th>
              <th className="p-4 text-right pr-6">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr><td colSpan="4" className="text-center p-20"><Loader className="h-10 w-10 animate-spin text-blue-400 mx-auto" /></td></tr>
            ) : adminQueue.length > 0 ? (
              <AnimatePresence>
                {adminQueue.map((record) => (
                  <RecordRow key={record._id} record={record} onViewRecord={onViewRecord} onAction={handleAction} />
                ))}
              </AnimatePresence>
            ) : (
              <tr>
                <td colSpan="4" className="text-center p-24 text-gray-500">
                  <div className="bg-gray-800/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/5">
                    <Inbox className="h-10 w-10 text-gray-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">All Caught Up!</h3>
                  <p className="text-sm text-gray-500 mt-1 max-w-xs mx-auto">
                    There are no pending documents in the review queue right now.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default AdminPanel;