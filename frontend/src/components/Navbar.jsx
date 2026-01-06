import React, { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Upload, FileText, BarChart3, Shield, LogOut, Brain, User as UserIcon, Wallet, Menu, X } from 'lucide-react';

const navigationItems = [
    { id: 'overview', name: 'Dashboard', icon: Home },
    { id: 'upload', name: 'AI Verification', icon: Upload },
    { id: 'records', name: 'My Portfolio', icon: Wallet },
    { id: 'analytics', name: 'Risk Analytics', icon: BarChart3, adminOnly: true },
    { id: 'admin', name: 'Admin Console', icon: Shield, adminOnly: true },
    { id: 'compliance', name: 'Compliance Hub', icon: FileText, adminOnly: true },
];

const NavbarItem = memo(({ item, isActive, onClick }) => (
    <motion.button
        onClick={onClick}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`relative flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 group
            ${isActive
                ? 'bg-blue-600/20 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.3)] border border-blue-500/30'
                : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
            }
        `}
    >
        <item.icon className={`h-4 w-4 transition-colors duration-300 ${isActive ? 'text-blue-400' : 'text-gray-400 group-hover:text-white'}`} />
        <span className="text-sm font-medium whitespace-nowrap">{item.name}</span>

        {isActive && (
            <motion.div
                layoutId="activeNav"
                className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-transparent opacity-50 rounded-lg"
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
        )}
    </motion.button>
));

const UserMenu = memo(({ user, handleLogout }) => (
    <div className="flex items-center gap-4 border-l border-white/10 pl-6 ml-2">
        <div className="flex items-center gap-3">
            <div className="relative rounded-full bg-gradient-to-br from-blue-500 to-purple-600 w-8 h-8 flex items-center justify-center text-white font-bold shadow-lg">
                {user?.name ? user.name.charAt(0).toUpperCase() : <UserIcon className="w-4 h-4" />}
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-gray-900 animate-pulse-slow"></div>
            </div>
            <div className="hidden md:block">
                <p className="text-sm font-semibold text-white leading-tight">{user?.name || 'Authorized User'}</p>
                <p className="text-[10px] text-gray-400 font-mono">{user?.role === 'admin' ? 'Administrator' : 'Verified User'}</p>
            </div>
        </div>

        <motion.button
            onClick={handleLogout}
            whileHover={{ scale: 1.1, color: "#EF4444" }}
            whileTap={{ scale: 0.9 }}
            className="text-gray-400 hover:text-red-400 p-2 rounded-full hover:bg-red-500/10 transition-colors"
            title="Logout"
        >
            <LogOut className="h-4 w-4" />
        </motion.button>
    </div>
));

const Navbar = ({ user, currentView, onNavigate, onLogout, isMobileOpen, onMobileToggle }) => {
    return (
        <nav className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 bg-[#0a0f1c]/80 backdrop-blur-md">
            <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* Logo Section */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-0.5 rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.4)]">
                            <div className="bg-gray-900 p-1.5 rounded-[10px]">
                                <Brain className="h-6 w-6 text-white" />
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-lg font-bold text-white tracking-wide">FIN<span className="text-blue-400">GUARD</span></h1>
                            <span className="text-[10px] text-gray-500 font-mono tracking-widest uppercase hidden sm:block">AI Security Core</span>
                        </div>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center justify-center flex-1 px-8 items-center gap-1 overflow-x-auto scrollbar-hide">
                        {navigationItems.map(item => {
                            if (item.adminOnly && user?.role !== 'admin') return null;
                            return (
                                <NavbarItem
                                    key={item.id}
                                    item={item}
                                    isActive={currentView === item.id}
                                    onClick={() => onNavigate(item.id)}
                                />
                            );
                        })}
                    </div>

                    {/* Right Side: User & Mobile Toggle */}
                    <div className="flex items-center">
                        <div className="hidden lg:block">
                            <UserMenu user={user} handleLogout={onLogout} />
                        </div>

                        <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={onMobileToggle}
                            className="lg:hidden p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5"
                        >
                            {isMobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </motion.button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Dropdown */}
            <AnimatePresence>
                {isMobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="lg:hidden border-t border-white/5 bg-[#0a0f1c]"
                    >
                        <div className="px-4 pt-2 pb-4 space-y-1">
                            {navigationItems.map(item => {
                                if (item.adminOnly && user?.role !== 'admin') return null;
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => { onNavigate(item.id); onMobileToggle(); }}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
                                            ${currentView === item.id
                                                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20'
                                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                                            }`}
                                    >
                                        <item.icon className="h-5 w-5" />
                                        {item.name}
                                    </button>
                                );
                            })}
                            <div className="border-t border-white/10 mt-4 pt-4">
                                <div className="flex items-center gap-3 px-4 mb-3">
                                    <div className="rounded-full bg-gradient-to-br from-blue-500 to-purple-600 w-8 h-8 flex items-center justify-center text-white font-bold text-xs">
                                        {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-white">{user?.name || 'Authorized User'}</p>
                                        <p className="text-xs text-gray-400">{user?.role === 'admin' ? 'Administrator' : 'Verified User'}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={onLogout}
                                    className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors text-sm font-medium"
                                >
                                    <LogOut className="h-5 w-5" />
                                    Disconnect Session
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
