// FILE: frontend/src/components/DocumentUpload.jsx
import React, { useEffect } from 'react';
import { useState, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileText, X, Brain, Shield, UserCheck, Send, Loader, CheckCircle, AlertCircle, Scan } from 'lucide-react';
import { ocrService } from '../utils/ocrService';

// --- ANIMATION VARIANTS ---
const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

// --- REUSABLE SUB-COMPONENTS ---

const FileDropzone = memo(({ selectedFile, onFileChange, onFileRemove, error }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = (e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
  const handleDragOver = (e) => { e.preventDefault(); e.stopPropagation(); };
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileChange({ target: { files: e.dataTransfer.files } });
      e.dataTransfer.clearData();
    }
  };

  return (
    <div className="relative group">
      <div className={`absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 ${error ? 'from-red-500 to-red-600 opacity-60' : ''}`}></div>
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`relative p-8 rounded-xl transition-all duration-300 bg-gray-900 border-2 border-dashed
                ${error ? 'border-red-500/50 bg-red-900/10' : isDragging ? 'border-blue-400 bg-blue-900/20' : 'border-gray-700 hover:border-blue-500/40'}
            `}
      >
        <input
          type="file"
          id="file-upload"
          accept=".pdf,.png,.jpg,.jpeg"
          onChange={onFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-50"
        />

        <AnimatePresence mode="wait">
          {selectedFile ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center justify-center py-4 relative z-40 pointer-events-none" // Ensure inputs are clickable
            >
              <div className="relative mb-4">
                <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 rounded-full"></div>
                <FileText className="h-16 w-16 text-blue-400 relative z-10" />
                <div className="absolute -top-1 -right-1 bg-green-500 rounded-full p-1 border-2 border-gray-900">
                  <CheckCircle className="h-3 w-3 text-white" />
                </div>
              </div>
              <p className="font-bold text-white text-lg truncate max-w-xs">{selectedFile.name}</p>
              <p className="text-sm text-gray-400 mb-4 bg-gray-800 px-3 py-1 rounded-full border border-gray-700 mt-2">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  // Stop propagation is tricky with the overlay input, so we rely on z-index or layout 
                  // Actually, simply removing the file via props is safest.
                  // But since the input covers everything, we need to hide the input when file is selected or make this button sit ON TOP of the input.
                  // FIXED: Added z-index management. Input should be hidden when file selected? 
                  // Better UX: Keep input for "click to replace", but have a clear "X" button outside?
                  // For this implementation, I'll assume clicking the area replaces, and I'll add a distinct remove button that uses pointer-events-auto
                }}
                // We actually need the remove button to be clickable. 
                // The file input covers the div. Let's make the remove button higher z-index than the input.
                className="pointer-events-auto px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg flex items-center gap-2 transition-colors z-[60] relative"
                onMouseDown={(e) => { e.stopPropagation(); onFileRemove(); }} // Use onMouseDown to trigger before input click
              >
                <X className="h-4 w-4" /> Remove & Replace
              </button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-8 text-center"
            >
              <div className="p-4 bg-gray-800 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300 ring-1 ring-white/10">
                <UploadCloud className={`h-10 w-10 transition-colors ${isDragging ? 'text-blue-400' : 'text-gray-400 group-hover:text-blue-300'}`} />
              </div>
              <p className="text-xl font-bold text-white mb-2">Drag & Drop or Click to Upload</p>
              <p className="text-sm text-gray-400 max-w-sm mx-auto">
                Supports high-resolution images (PNG, JPG) and PDF documents up to 5MB.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
});

const FeatureCard = memo(({ icon: Icon, title, description, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    className="glass-card p-4 rounded-xl flex items-start gap-4"
  >
    <div className="p-2.5 bg-blue-500/10 rounded-lg mt-0.5"><Icon className="h-5 w-5 text-blue-400" /></div>
    <div>
      <h4 className="font-bold text-white text-sm">{title}</h4>
      <p className="text-xs text-gray-400 mt-1 leading-relaxed">{description}</p>
    </div>
  </motion.div>
));

const ProgressBar = ({ step, steps }) => {
  const progress = Math.min((step / (steps.length - 1)) * 100, 100);

  return (
    <div className="w-full mt-2">
      <div className="flex justify-between text-xs text-white mb-2 font-medium">
        <span>Processing Status</span>
        <span>{Math.round(progress)}%</span>
      </div>
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 relative"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        >
          <div className="absolute top-0 left-0 w-full h-full bg-white/20 animate-[shimmer_1.5s_infinite]"></div>
        </motion.div>
      </div>
      <p className="text-center text-xs text-blue-300 mt-2 font-mono animate-pulse">{steps[step]}</p>
    </div>
  );
};

// --- MAIN COMPONENT ---

const DocumentUpload = ({ onUploadSuccess, addNotification }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [documentType, setDocumentType] = useState('aadhaar');
  const [userEnteredName, setUserEnteredName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState(0);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size cannot exceed 5MB.');
        return;
      }
      setSelectedFile(file);
      setError('');
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!selectedFile) { setError('Please select a file to upload.'); return; }
    if (!userEnteredName.trim()) { setError('Please enter your full name for verification.'); return; }

    setUploading(true);
    setError('');

    try {
      setUploadStep(1); // Uploading
      // Simulate progress for better UX
      setTimeout(() => setUploadStep(2), 700); // AI Processing
      setTimeout(() => setUploadStep(3), 1500); // Finalizing

      const result = await ocrService.extractDocument({
        file: selectedFile,
        documentType,
        userEnteredName: userEnteredName.trim(),
      });

      setUploadStep(4); // Done
      if (result.success && result.extraction_result) {
        onUploadSuccess(result.extraction_result);
      } else {
        throw new Error(result.error || 'Document processing failed.');
      }
    } catch (err) {
      setError(err.message);
      addNotification(`Upload failed: ${err.message}`, 'error');
      setUploading(false);
      setUploadStep(0);
    }
  }, [selectedFile, documentType, userEnteredName, onUploadSuccess, addNotification]);

  const uploadSteps = ["Ready", "Securely Uploading...", "AI Analyzing Document...", "Verifying Identity...", "Complete!"];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-6xl mx-auto">
      {/* Left Column: Input Form (7 cols) */}
      <motion.div
        className="lg:col-span-7 glass-panel p-8 rounded-2xl relative overflow-hidden"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="absolute top-0 right-0 p-20 bg-blue-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-500/20 rounded-lg">
            <Scan className="h-6 w-6 text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">AI Verification</h2>
            <p className="text-sm text-gray-400">Upload a document to verify identity and detect fraud.</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 ml-1">Document Type</label>
              <select value={documentType} onChange={e => setDocumentType(e.target.value)} className="w-full bg-gray-950/50 border border-gray-700/50 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500/50 focus:border-transparent outline-none transition-all">
                <option value="aadhaar">Aadhaar Card</option>
                <option value="pan">PAN Card</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 ml-1">Full Legal Name</label>
              <input type="text" value={userEnteredName} onChange={e => setUserEnteredName(e.target.value)} placeholder="As shown on ID" className="w-full bg-gray-950/50 border border-gray-700/50 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500/50 focus:border-transparent outline-none transition-all placeholder-gray-600" />
            </div>
          </div>

          <div className="py-2">
            <FileDropzone selectedFile={selectedFile} onFileChange={handleFileChange} onFileRemove={() => setSelectedFile(null)} error={!!error} />
          </div>

          <AnimatePresence>
            {error && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex items-center gap-2 text-red-400 bg-red-500/10 p-3 rounded-lg text-sm border border-red-500/20">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {uploading ? (
            <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
              <Loader className="animate-spin h-8 w-8 text-blue-400 mx-auto mb-3" />
              <ProgressBar step={uploadStep} steps={uploadSteps} />
            </div>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={uploading}
              className="group w-full py-4 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-lg shadow-lg shadow-blue-900/20 transition-all transform hover:scale-[1.02] flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed border border-white/10"
            >
              <Send className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              Initate Verification
            </button>
          )}
        </div>
      </motion.div>

      {/* Right Column: Info & Features (5 cols) */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="lg:col-span-5 space-y-4"
      >
        <div className="glass-panel p-6 rounded-xl border-l-4 border-l-blue-500">
          <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2"><Brain className="h-5 w-5 text-blue-400" /> AI-Powered Analysis</h3>
          <p className="text-sm text-gray-400 leading-relaxed">
            Our system uses advanced computer vision to extract data and cross-reference it with the provided name to ensure authenticity.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">Security Features</p>
          <FeatureCard icon={UserCheck} title="Identity Graphing" description="Checks for interconnected entities to detect fraud rings." delay={0.3} />
          <FeatureCard icon={Shield} title="Forgery Detection" description="Analyzes pixel-level patterns for digital manipulation." delay={0.4} />
          <FeatureCard icon={CheckCircle} title="Real-time Validation" description="Instant feedback on document clarity and validity." delay={0.5} />
        </div>

        <div className="glass-card p-4 rounded-xl bg-gradient-to-br from-gray-900 to-black border-dashed border-gray-700 opacity-60 hover:opacity-100 transition-opacity text-center mt-4">
          <p className="text-xs text-gray-500">All uploads are encrypted via AES-256 and processed in a secure environment.</p>
        </div>
      </motion.div>
    </div>
  );
};

export default DocumentUpload;
