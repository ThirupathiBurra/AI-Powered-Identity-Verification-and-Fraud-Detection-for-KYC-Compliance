// FILE: frontend/src/components/Sidebar.jsx
import React, { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Upload, FileText, BarChart3, Shield, LogOut, Brain, ChevronLeft, ChevronRight, User as UserIcon, X, Wallet } from 'lucide-react';

const navigationItems = [
    { id: 'overview', name: 'Dashboard', icon: Home },
    { id: 'upload', name: 'AI Verification', icon: Upload }, // Renamed for premium feel
    { id: 'records', name: 'My Portfolio', icon: Wallet }, // Renamed for FinTech feel
    { id: 'analytics', name: 'Risk Analytics', icon: BarChart3, adminOnly: true },
    { id: 'admin', name: 'Admin Console', icon: Shield, adminOnly: true },
    { id: 'compliance', name: 'Compliance Hub', icon: FileText, adminOnly: true },
];

const SidebarItem = memo(({ item, isActive, isCollapsed, onClick }) => (
    <motion.button
        onClick={onClick}
        whileHover={{ scale: 1.02, x: 5 }}
        whileTap={{ scale: 0.98 }}
        className={`relative w-full flex items-center mb-2 px-3 py-3 rounded-xl transition-all duration-300 group overflow-hidden
            ${isActive
                ? 'bg-blue-600/20 text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.3)] border border-blue-500/30'
                : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10'
            }
            ${isCollapsed ? 'justify-center' : ''}
        `}
    >
        {isActive && (
            <motion.div
                layoutId="activeTab"
                className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-transparent opacity-50"
                initial={false}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
        )}

        <item.icon className={`h-5 w-5 z-10 transition-colors duration-300 ${isActive ? 'text-blue-400 drop-shadow-[0_0_8px_rgba(96,165,250,0.5)]' : 'text-gray-500 group-hover:text-white'}`} />

        <AnimatePresence>
            {!isCollapsed && (
                <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="ml-3 font-medium whitespace-nowrap z-10 tracking-wide"
                >
                    {item.name}
                </motion.span>
            )}
        </AnimatePresence>

        {isCollapsed && (
            <div className="absolute left-14 bg-gray-900 text-white text-xs px-2 py-1 rounded border border-gray-700 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap shadow-xl">
                {item.name}
            </div>
        )}
    </motion.button>
));

const UserSection = memo(({ user, handleLogout, isCollapsed }) => (
    <div className={`mt-auto border-t border-white/10 ${isCollapsed ? 'p-2' : 'p-4'}`}>
        <div className={`flex items-center gap-3 mb-4 ${isCollapsed ? 'justify-center' : ''} glass-card p-2 rounded-lg`}>
            <div className={`relative rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg ${isCollapsed ? 'w-8 h-8 text-xs' : 'w-10 h-10'}`}>
                {user?.name ? user.name.charAt(0).toUpperCase() : <UserIcon className="w-5 h-5" />}
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-gray-900 shadow-sm animate-pulse-slow"></div>
            </div>
            {!isCollapsed && (
                <div className="overflow-hidden">
                    <p className="text-sm font-semibold text-white truncate leading-tight">{user?.name || 'Authorized User'}</p>
                    <p className="text-[10px] text-gray-400 truncate font-mono mt-0.5">{user?.email}</p>
                </div>
            )}
        </div>

        <motion.button
            onClick={handleLogout}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            className={`w-full flex items-center justify-center gap-2 text-sm font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-lg transition-all duration-300 ${isCollapsed ? 'p-2' : 'py-2.5'}`}
        >
            <LogOut className="h-4 w-4" />
            {!isCollapsed && <span>Disconnect</span>}
        </motion.button>
    </div>
));

const Sidebar = ({ user, currentView, onNavigate, onLogout, isCollapsed, onCollapse, isMobileOpen, onMobileClose }) => {
    return (
        <>
            {/* Mobile Overlay */}
            <AnimatePresence>
                {isMobileOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onMobileClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden"
                    />
                )}
            </AnimatePresence>

            <motion.aside
                className={`fixed inset-y-0 left-0 z-50 glass-panel border-r-0 border-r-white/5 flex flex-col transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] 
            ${isCollapsed ? 'w-20' : 'w-72'} 
            ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
            >
                {/* Header */}
                <div className="h-20 flex items-center justify-between px-6 border-b border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-0.5 rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.4)]">
                            <div className="bg-gray-900 p-1.5 rounded-[10px]">
                                <Brain className="h-6 w-6 text-white" />
                            </div>
                        </div>
                        {!isCollapsed && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex flex-col"
                            >
                                <h1 className="text-lg font-bold text-white tracking-wide">FIN<span className="text-blue-400">GUARD</span></h1>
                                <span className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">AI Security Core</span>
                            </motion.div>
                        )}
                    </div>
                    <button onClick={onMobileClose} className="lg:hidden text-gray-400 hover:text-white"><X className="h-5 w-5" /></button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 py-8 space-y-1 overflow-y-auto scrollbar-hide">
                    {navigationItems.map(item => {
                        if (item.adminOnly && user?.role !== 'admin') return null;
                        return (
                            <SidebarItem
                                key={item.id}
                                item={item}
                                isActive={currentView === item.id}
                                isCollapsed={isCollapsed}
                                onClick={() => onNavigate(item.id)}
                            />
                        );
                    })}
                </nav>

                {/* Footer & User Profile */}
                <UserSection user={user} handleLogout={onLogout} isCollapsed={isCollapsed} />

                {/* Collapse Toggle */}
                <div className="absolute -right-3 top-24 hidden lg:flex">
                    <button
                        onClick={() => onCollapse(!isCollapsed)}
                        className="bg-gray-800 border border-gray-700 text-gray-400 hover:text-white p-1 rounded-full shadow-lg hover:scale-110 transition-all duration-200"
                    >
                        {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
                    </button>
                </div>
            </motion.aside>
        </>
    );
};

export default Sidebar;

