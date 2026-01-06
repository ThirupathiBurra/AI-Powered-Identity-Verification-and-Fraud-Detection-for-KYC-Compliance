// FILE: frontend/src/components/AnalyticsDashboard.jsx
import React, { lazy, Suspense, useMemo, memo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, PieChart, CheckSquare, Layers, AlertTriangle, Calendar, Activity } from 'lucide-react';

// Lazy load chart components for better initial performance
const DocumentTypesChart = lazy(() => import('./Charts/DocumentTypesChart'));
const FraudTrendsChart = lazy(() => import('./Charts/FraudTrendsChart'));
const RiskCategoriesChart = lazy(() => import('./Charts/RiskCategoriesChart'));
const DocumentStatusChart = lazy(() => import('./Charts/DocumentStatusChart'));

// --- REUSABLE SUB-COMPONENTS ---

const KpiCard = memo(({ title, value, icon: Icon, color }) => (
    <motion.div
        className="glass-card p-6 rounded-xl relative overflow-hidden group"
        whileHover={{ y: -5 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
        <div className={`absolute top-0 right-0 p-16 bg-${color}-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-${color}-500/20 transition-colors duration-500`}></div>

        <div className="relative z-10 flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-400 group-hover:text-gray-300 transition-colors">{title}</p>
                <p className="text-3xl font-bold text-white mt-1 group-hover:scale-105 origin-left transition-transform duration-300">{value}</p>
            </div>
            <div className={`p-3 rounded-xl bg-${color}-500/10 ring-1 ring-${color}-500/20 group-hover:ring-${color}-500/40 transition-all`}>
                <Icon className={`h-6 w-6 text-${color}-400`} />
            </div>
        </div>
    </motion.div>
));

const ChartCard = memo(({ title, children }) => (
    <div className="glass-panel p-6 rounded-xl h-full min-h-[420px] flex flex-col">
        <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Activity className="h-4 w-4 text-gray-500" />
                {title}
            </h3>
            <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
                <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
                <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
            </div>
        </div>
        <div className="flex-1 w-full bg-gray-900/30 rounded-lg p-2 border border-white/5">
            {children}
        </div>
    </div>
));

const SkeletonLoader = () => (
    <div className="glass-panel p-6 rounded-xl h-full min-h-[400px] animate-pulse">
        <div className="h-6 bg-gray-800 rounded w-1/3 mb-6"></div>
        <div className="h-[calc(100%-56px)] bg-gray-800/50 rounded-lg"></div>
    </div>
);

// --- MAIN COMPONENT ---

const AnalyticsDashboard = ({ stats = {}, fraudTrends = [], fraudPatterns = [] }) => {
    const kpiData = useMemo(() => [
        { title: 'Total Records', value: stats.total_records || 0, icon: Layers, color: 'blue' },
        { title: 'Verified', value: stats.verified_count || 0, icon: CheckSquare, color: 'green' },
        { title: 'Rejected', value: stats.rejected_count || 0, icon: AlertTriangle, color: 'red' },
        { title: 'Avg. Confidence', value: `${(stats.average_confidence_score || 0).toFixed(1)}%`, icon: PieChart, color: 'purple' },
    ], [stats]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8 pb-8"
        >
            <header className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 border-b border-white/5 pb-6">
                <div>
                    <h2 className="text-3xl font-bold text-white flex items-center tracking-tight">
                        <div className="p-2 bg-purple-500/10 rounded-lg mr-3 border border-purple-500/20">
                            <BarChart3 className="h-7 w-7 text-purple-400" />
                        </div>
                        Fraud & Risk Analytics
                    </h2>
                    <p className="text-gray-400 mt-2 ml-1">Comprehensive overview of document integrity and processing volume.</p>
                </div>
                <div className="flex items-center gap-2 p-1 bg-gray-900/50 rounded-lg border border-white/10">
                    <div className="px-3 py-1.5 bg-gray-800 rounded-md text-sm text-white shadow-sm border border-gray-700">Analytics View</div>
                    <div className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-300 cursor-pointer transition-colors">Risk View</div>
                </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {kpiData.map(kpi => <KpiCard key={kpi.title} {...kpi} />)}
            </div>

            <Suspense fallback={<SkeletonLoader />}>
                <ChartCard title="Fraud & Confidence Trends Over Time">
                    <FraudTrendsChart data={fraudTrends} />
                </ChartCard>
            </Suspense>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Suspense fallback={<SkeletonLoader />}>
                    <ChartCard title="Risk Breakdown">
                        <RiskCategoriesChart data={stats} />
                    </ChartCard>
                </Suspense>
                <Suspense fallback={<SkeletonLoader />}>
                    <ChartCard title="Status Distribution">
                        <DocumentStatusChart data={stats} />
                    </ChartCard>
                </Suspense>
                <Suspense fallback={<SkeletonLoader />}>
                    <ChartCard title="Document Types">
                        <DocumentTypesChart data={stats} />
                    </ChartCard>
                </Suspense>
            </div>

            {fraudPatterns.length > 0 && (
                <div className="glass-panel p-6 rounded-xl border-l-4 border-l-red-500">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-red-400" />
                        Detected Fraud Patterns
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {fraudPatterns.map((pattern, index) => (
                            <div key={index} className="p-4 bg-red-900/10 rounded-xl border border-red-500/20 hover:bg-red-900/20 transition-colors group">
                                <div className="flex items-start gap-3">
                                    <div className="p-1.5 bg-red-500/20 rounded-md mt-0.5 group-hover:scale-110 transition-transform">
                                        <AlertTriangle className="h-4 w-4 text-red-300" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-white text-sm">{pattern.name}</p>
                                        <p className="text-xs text-gray-400 mt-1 leading-relaxed">{pattern.description}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </motion.div>
    );
};

export default AnalyticsDashboard;
