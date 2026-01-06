// FILE: frontend/src/components/DashboardOverview.jsx
import React, { useMemo, memo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, CheckCircle, AlertTriangle, Star, Upload, FileText, Eye, TrendingUp, TrendingDown, Activity, Brain, Clock } from 'lucide-react';

// --- ANIMATION VARIANTS ---
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
    },
  },
};

// --- REUSABLE SUB-COMPONENTS ---

const Sparkline = ({ color }) => {
  // Generate improved random data for a smoother curve
  const points = useMemo(() => {
    const data = Array.from({ length: 12 }, () => Math.floor(Math.random() * 40) + 10);
    return data.map((y, i) => `${i * 10},${50 - y}`).join(' ');
  }, []);

  return (
    <svg className="w-full h-12 opacity-80" viewBox="0 0 110 50" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`gradient-${color}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.4" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d={`M0,50 ${points} L110,50 Z`}
        fill={`url(#gradient-${color})`}
        className={`text-${color}-500`}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
      />
      <motion.polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        points={points}
        className={`text-${color}-400`}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
      />
    </svg>
  );
};

const StatCard = memo(({ title, value, icon: Icon, color, trend }) => (
  <motion.div
    variants={itemVariants}
    whileHover={{ y: -5, transition: { duration: 0.2 } }}
    className="glass-card rounded-2xl p-0 relative overflow-hidden group"
  >
    <div className="p-6 relative z-10">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl bg-gray-900/50 ring-1 ring-white/10 group-hover:bg-${color}-500/20 transition-colors duration-300`}>
          <Icon className={`h-6 w-6 text-${color}-400`} />
        </div>
        {trend && (
          <div className={`flex items-center text-xs font-semibold px-2 py-1 rounded-full ${trend > 0 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
            {trend > 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      <div>
        <h3 className="text-3xl font-bold text-white tracking-tight mb-1 group-hover:text-blue-200 transition-colors">{value}</h3>
        <p className="text-sm text-gray-400 font-medium">{title}</p>
      </div>
    </div>

    <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none">
      <Sparkline color={color} />
    </div>
  </motion.div>
));

const RecentRecordItem = memo(({ record, StatusBadgeComponent, onViewRecord }) => (
  <motion.div
    variants={itemVariants}
    className="group flex items-center justify-between p-4 bg-gray-900/30 border border-white/5 rounded-xl hover:bg-gray-800/50 hover:border-blue-500/20 transition-all duration-300"
  >
    <div className="flex items-center gap-4">
      <div className={`
                p-3 rounded-lg flex items-center justify-center transition-colors
                ${record.document_type === 'aadhaar' ? 'bg-orange-500/10 text-orange-400' : 'bg-blue-500/10 text-blue-400'}
            `}>
        <FileText className="h-5 w-5" />
      </div>
      <div>
        <p className="font-semibold text-gray-200 group-hover:text-white transition-colors truncate max-w-[180px] sm:max-w-xs" title={record.filename}>
          {record.filename || 'Untitled Document'}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-gray-500 font-mono bg-gray-900 px-1.5 py-0.5 rounded">
            {record.document_type?.toUpperCase() || 'DOC'}
          </span>
          <span className="text-xs text-gray-500">{new Date(record.created_at).toLocaleString()}</span>
        </div>
      </div>
    </div>

    <div className="flex items-center gap-4">
      <div className="hidden sm:block opacity-80 hover:opacity-100 transition-opacity">
        <StatusBadgeComponent status={record.status} />
      </div>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onViewRecord(record)}
        className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
        title="View Details"
      >
        <Eye className="h-5 w-5" />
      </motion.button>
    </div>
  </motion.div>
));

// --- MAIN COMPONENT ---

const DashboardOverview = ({ user, stats, records, setCurrentView, StatusBadgeComponent, onViewRecord }) => {
  const recentRecords = useMemo(() => records.slice(0, 5), [records]);

  const statCards = useMemo(() => [
    { title: "Total Records", value: stats.total_records || 0, icon: BarChart3, color: "blue", trend: 12 },
    { title: "Verified", value: stats.verified_count || 0, icon: CheckCircle, color: "green", trend: 8.5 },
    { title: "Rejected", value: stats.rejected_count || 0, icon: AlertTriangle, color: "red", trend: -2.3 },
    { title: "Pending", value: stats.pending_count || 0, icon: Clock, color: "yellow", trend: 5.4 }
  ], [stats]);

  return (
    <div className="space-y-8 pb-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex justify-between items-end"
      >
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">{user?.name || 'User'}</span>
          </h1>
          <p className="text-gray-400 mt-2 flex items-center gap-2">
            <Activity className="h-4 w-4 text-green-400" />
            System Status: <span className="text-green-400 font-medium">Operational</span>
          </p>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="hidden md:block"
        >
          {/* Optional weather/time widget could go here */}
        </motion.div>
      </motion.div>

      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {statCards.map(card => <StatCard key={card.title} {...card} />)}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-2 glass-panel rounded-2xl p-6 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-32 bg-blue-500/5 rounded-full blur-3xl -z-10"></div>

          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-400" />
              Recent Activity
            </h2>
            <button onClick={() => setCurrentView('records')} className="text-sm text-gray-400 hover:text-white transition-colors">
              View All
            </button>
          </div>

          <motion.div
            className="space-y-3"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {recentRecords.length > 0 ? (
              recentRecords.map(record => (
                <RecentRecordItem key={record._id} record={record} StatusBadgeComponent={StatusBadgeComponent} onViewRecord={onViewRecord} />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-gray-500 border border-dashed border-gray-700 rounded-xl">
                <div className="p-4 bg-gray-800 rounded-full mb-3">
                  <FileText className="h-8 w-8 text-gray-600" />
                </div>
                <p className="font-semibold text-gray-400">No records found</p>
                <p className="text-sm">New uploads will appear here in real-time.</p>
              </div>
            )}
          </motion.div>
        </motion.div>

        {/* Quick Action / Promo Card */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="relative bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-2xl p-8 flex flex-col items-center justify-center text-center overflow-hidden border border-white/10 group"
        >
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 group-hover:opacity-10 transition-opacity"></div>
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/50 to-transparent"></div>

          <div className="relative z-10">
            <motion.div
              className="bg-white/20 backdrop-blur-md p-4 rounded-2xl mb-6 w-20 h-20 mx-auto flex items-center justify-center shadow-inner ring-1 ring-white/30"
              whileHover={{ rotate: 180, scale: 1.1 }}
              transition={{ duration: 0.6, type: "spring" }}
            >
              <Upload className="h-10 w-10 text-white" />
            </motion.div>

            <h3 className="text-2xl font-bold text-white mb-2">New Analysis</h3>
            <p className="text-blue-100 text-sm mb-8 leading-relaxed max-w-[200px] mx-auto">
              Securely process documents with our advanced AI fraud detection engine.
            </p>

            <motion.button
              onClick={() => setCurrentView('upload')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full bg-white text-blue-700 font-bold py-3.5 px-6 rounded-xl shadow-lg hover:shadow-xl hover:bg-gray-50 transition-all focus:ring-4 focus:ring-white/30 active:scale-95"
            >
              Start Verification
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default memo(DashboardOverview);