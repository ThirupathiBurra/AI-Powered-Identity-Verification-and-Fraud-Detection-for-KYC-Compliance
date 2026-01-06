
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, AlertTriangle, Sliders, CheckCircle } from 'lucide-react';
import { adminService } from '../utils/adminService';

const AdminSettings = ({ addNotification }) => {
    const [config, setConfig] = useState({ high_risk_threshold: 70, medium_risk_threshold: 40 });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadConfig();
    }, []);

    const loadConfig = async () => {
        try {
            const data = await adminService.getSystemConfig();
            setConfig(data);
        } catch (err) {
            addNotification('Failed to load system configuration.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            if (config.high_risk_threshold <= config.medium_risk_threshold) {
                throw new Error("High risk threshold must be greater than medium risk.");
            }
            await adminService.updateSystemConfig(config);
            addNotification('System configuration updated successfully.', 'success');
        } catch (err) {
            addNotification(err.message || 'Failed to update settings.', 'error');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-400">Loading settings...</div>;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-6">

            <div className="bg-gray-800/50 backdrop-blur-xl rounded-xl border border-gray-700/50 p-6">
                <div className="flex items-center gap-3 mb-6 border-b border-gray-700/50 pb-4">
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                        <Sliders className="h-6 w-6 text-blue-400" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">AI Risk Scoring Thresholds</h2>
                        <p className="text-sm text-gray-400">Configure sensitivity of the fraud detection models.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* High Risk Setting */}
                    <div className="space-y-4">
                        <label className="block text-sm font-medium text-red-300">High Risk Threshold (0-100)</label>
                        <div className="relative">
                            <input
                                type="number"
                                value={config.high_risk_threshold}
                                onChange={(e) => setConfig({ ...config, high_risk_threshold: parseInt(e.target.value) })}
                                className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-red-500"
                            />
                            <div className="absolute right-3 top-3 text-gray-500">%</div>
                        </div>
                        <p className="text-xs text-gray-400 flex items-start gap-2">
                            <AlertTriangle className="h-3 w-3 mt-0.5 text-red-400" />
                            Scores above this value will be automatically flagged as <strong>High Risk</strong> and may require manual review.
                        </p>
                    </div>

                    {/* Medium Risk Setting */}
                    <div className="space-y-4">
                        <label className="block text-sm font-medium text-yellow-300">Medium Risk Threshold (0-100)</label>
                        <div className="relative">
                            <input
                                type="number"
                                value={config.medium_risk_threshold}
                                onChange={(e) => setConfig({ ...config, medium_risk_threshold: parseInt(e.target.value) })}
                                className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white focus:ring-2 focus:ring-yellow-500"
                            />
                            <div className="absolute right-3 top-3 text-gray-500">%</div>
                        </div>
                        <p className="text-xs text-gray-400">
                            Scores between Medium and High will be flagged as <strong>Medium Risk</strong>.
                        </p>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-700/50 flex justify-end">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {saving ? (
                            <span className="animate-pulse">Saving...</span>
                        ) : (
                            <>
                                <Save className="h-4 w-4" /> Save Changes
                            </>
                        )}
                    </button>
                </div>
            </div>

            <div className="bg-blue-900/10 border border-blue-500/20 rounded-xl p-4 flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-blue-400 mt-0.5" />
                <div>
                    <h4 className="text-sm font-bold text-blue-300">Configuration Impact</h4>
                    <p className="text-xs text-gray-400 mt-1">
                        Changes apply immediately to all <strong>future document uploads</strong>. Existing records are not re-scored automatically.
                    </p>
                </div>
            </div>

        </motion.div>
    );
};

export default AdminSettings;
