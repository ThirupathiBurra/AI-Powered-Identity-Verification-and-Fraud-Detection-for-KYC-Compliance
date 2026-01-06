// FILE: frontend/src/components/AdminFraudReview.jsx
import React, { useState, useCallback, useEffect, useRef, memo } from 'react';
import { FileText, User, Database, Brain, ShieldCheck, CheckCircle, XCircle, Flag, X, Loader, Shield, Lock } from 'lucide-react';
import AINameMatchingDisplay from './AINameMatchingDisplay';
import DocumentManipulationDisplay from './DocumentManipulationDisplay';
import FraudScoreProgressBar from './FraudScoreProgressBar';

// --- ACCESSIBILITY HOOK ---

const useFocusTrap = (ref, active) => {
  useEffect(() => {
    if (!active || !ref.current) return;

    const focusableElements = ref.current.querySelectorAll(
      'a[href], button:not([disabled]), textarea, input, select'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleKeyDown = (e) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) { // Shift + Tab
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else { // Tab
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    };

    firstElement?.focus();
    ref.current.addEventListener('keydown', handleKeyDown);

    return () => ref.current?.removeEventListener('keydown', handleKeyDown);
  }, [ref, active]);
};

// --- SUB-COMPONENTS ---

const ModalHeader = memo(({ recordId, onClose }) => (
  <header className="bg-gray-900/50 backdrop-blur-md py-5 px-8 flex items-center justify-between border-b border-white/5 sticky top-0 z-20">
    <div className="flex items-center gap-4">
      <div className="p-2 bg-blue-500/10 rounded-lg">
        <Shield className="h-6 w-6 text-blue-400" />
      </div>
      <div>
        <h3 id="review-modal-title" className="text-xl font-bold text-white tracking-tight">Review Document</h3>
        <p className="text-sm text-gray-400 mt-0.5 font-mono">ID: {recordId}</p>
      </div>
    </div>
    <button
      onClick={onClose}
      aria-label="Close modal"
      className="text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
    >
      <X className="h-6 w-6" />
    </button>
  </header>
));

const InfoBlock = memo(({ icon: Icon, title, data }) => (
  <div className="glass-panel p-5 rounded-xl border border-white/5">
    <h4 className="font-semibold text-white mb-4 flex items-center gap-2 text-sm uppercase tracking-wider opacity-80">
      <Icon className="h-4 w-4 text-blue-400" />
      {title}
    </h4>
    <div className="space-y-3 text-sm">
      {Object.entries(data).map(([key, value]) => (
        <div key={key} className="flex flex-col">
          <span className="text-gray-500 text-xs uppercase tracking-wide mb-1">{key.replace('_', ' ')}</span>
          <span className="text-gray-200 font-medium break-words bg-gray-900/40 p-2 rounded-lg border border-white/5">{value || 'N/A'}</span>
        </div>
      ))}
    </div>
  </div>
));

const ExtractedFields = memo(({ fields }) => (
  <div className="glass-panel p-6 rounded-xl border border-white/5">
    <h4 className="font-semibold text-white mb-4 flex items-center gap-2 text-sm uppercase tracking-wider opacity-80">
      <Database className="h-4 w-4 text-purple-400" />
      Extracted Information
    </h4>
    {!fields || Object.keys(fields).length === 0 ? (
      <p className="text-gray-400 text-sm italic">No extracted data available.</p>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(fields).map(([key, value]) => (
          <div key={key} className="bg-gray-800/40 rounded-lg p-3 border border-white/5 hover:border-white/10 transition-colors">
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
              {key.replace(/_/g, ' ')}
            </div>
            <div className="text-sm text-white font-medium truncate" title={value}>
              {value || <span className="text-gray-600">-</span>}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
));

const DecisionButton = memo(({ onClick, isProcessing, color, icon: Icon, title, subtitle }) => (
  <button
    onClick={onClick}
    disabled={isProcessing}
    className={`
        relative overflow-hidden group p-4 rounded-xl border transition-all duration-300
        ${color === 'green' ? 'bg-green-500/10 border-green-500/20 hover:bg-green-500/20 text-green-300' : ''}
        ${color === 'red' ? 'bg-red-500/10 border-red-500/20 hover:bg-red-500/20 text-red-300' : ''}
        ${color === 'yellow' ? 'bg-yellow-500/10 border-yellow-500/20 hover:bg-yellow-500/20 text-yellow-300' : ''}
    `}
  >
    <div className="flex items-center gap-3 relative z-10">
      <div className={`p-2 rounded-full ${color === 'green' ? 'bg-green-500/20' : color === 'red' ? 'bg-red-500/20' : 'bg-yellow-500/20'}`}>
        {isProcessing ? <Loader className="animate-spin h-5 w-5" /> : <Icon className="h-5 w-5" />}
      </div>
      <div className="text-left">
        <div className="font-bold text-sm tracking-wide">{title}</div>
        <div className="text-xs opacity-70">{subtitle}</div>
      </div>
    </div>
  </button>
));

// --- MAIN COMPONENT ---

const AdminFraudReview = ({ selectedRecord, onClose, onReviewDecision, user }) => {
  const [reviewNotes, setReviewNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const modalRef = useRef(null);

  useFocusTrap(modalRef, !!selectedRecord);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    // Reset state when a new record is selected
    if (selectedRecord) {
      setReviewNotes('');
      setIsProcessing(false);
    }
  }, [selectedRecord]);


  const handleDecision = useCallback(async (decision) => {
    setIsProcessing(true);
    try {
      await onReviewDecision(selectedRecord._id, decision, reviewNotes);
    } catch (error) {
      console.error("Failed to process decision:", error);
    } finally {
      setIsProcessing(false);
      // Do not close on decision, parent component should handle this
    }
  }, [onReviewDecision, selectedRecord, reviewNotes]);

  if (!selectedRecord) {
    return null;
  }

  const documentInfo = {
    file_name: selectedRecord.filename,
    document_type: selectedRecord.document_type,
    submitted: new Date(selectedRecord.created_at).toLocaleString(),
    confidence: `${selectedRecord.confidence_score?.toFixed(1) ?? 'N/A'}%`,
  };

  const submitterInfo = {
    name: selectedRecord.submitter?.name,
    email: selectedRecord.submitter?.email,
    user_id: selectedRecord.user_id,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="glass-panel w-full max-w-6xl h-[90vh] flex flex-col animate-scale-in relative overflow-hidden"
      >
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 p-64 bg-blue-600/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 p-64 bg-purple-600/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

        <ModalHeader recordId={selectedRecord._id} onClose={onClose} />

        <div className="flex-1 p-8 overflow-y-auto space-y-6 relative z-10 custom-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-1 space-y-6">
              <InfoBlock icon={FileText} title="Document Details" data={documentInfo} />
              <InfoBlock icon={User} title="Submitter Details" data={submitterInfo} />

              {/* Security Badge */}
              <div className="glass-panel p-4 rounded-xl flex items-center gap-3 bg-gradient-to-br from-gray-900 to-black border border-white/10">
                <Lock className="h-5 w-5 text-gray-400" />
                <p className="text-xs text-gray-500">
                  This review session is logged securely.
                  <br />Session ID: {Math.random().toString(36).substring(7).toUpperCase()}
                </p>
              </div>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-2 space-y-6">
              <ExtractedFields fields={selectedRecord.extracted_fields} />

              {selectedRecord.fraud_analysis && (
                <div className="glass-panel p-6 rounded-xl border border-white/5 space-y-6">
                  <h4 className="font-semibold text-white flex items-center gap-2 text-sm uppercase tracking-wider opacity-80">
                    <Brain className="h-4 w-4 text-pink-400" />
                    AI Fraud Analysis
                  </h4>

                  {selectedRecord.fraud_analysis.analysis_details?.name_matching_result && (
                    <AINameMatchingDisplay
                      nameMatchingResult={selectedRecord.fraud_analysis.analysis_details.name_matching_result}
                      extractedFields={selectedRecord.extracted_fields}
                      userEnteredName={selectedRecord.user_entered_name}
                    />
                  )}
                  {selectedRecord.manipulation_result && (
                    <DocumentManipulationDisplay manipulationResult={selectedRecord.manipulation_result} />
                  )}
                  <div className="pt-2">
                    <FraudScoreProgressBar
                      fraudScore={selectedRecord.fraud_score}
                      riskCategory={selectedRecord.risk_category}
                      riskFactors={selectedRecord.risk_factors}
                      animated={true}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>


          {/* Admin Review Section (Full Width) */}
          {user?.role === 'admin' && (
            <div className="glass-panel p-6 rounded-xl border-l-4 border-l-blue-500 mt-6 shadow-2xl">
              <h4 className="font-bold text-white mb-4 flex items-center gap-2 text-lg">
                <ShieldCheck className="h-6 w-6 text-blue-400" />
                Admin Decision
              </h4>
              <div className="space-y-4">
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  className="w-full p-4 bg-gray-950/60 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all text-sm min-h-[100px]"
                  placeholder="Enter your investigation notes..."
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <DecisionButton onClick={() => handleDecision('approve')} isProcessing={isProcessing} color="green" icon={CheckCircle} title="Approve Document" subtitle="Verify as authentic" />
                  <DecisionButton onClick={() => handleDecision('reject')} isProcessing={isProcessing} color="red" icon={XCircle} title="Reject Document" subtitle="Mark as fraudulent" />
                  <DecisionButton onClick={() => handleDecision('flag')} isProcessing={isProcessing} color="yellow" icon={Flag} title="Flag for Review" subtitle="Escalate to supervisor" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminFraudReview;
