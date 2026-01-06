// FILE: frontend/src/components/LandingPage.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, Brain, Zap, Globe, Lock, Cpu, CheckCircle, Activity, ChevronRight } from 'lucide-react';

// --- ANIMATION COMPONENTS ---

const FadeIn = ({ children, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay }}
    >
        {children}
    </motion.div>
);

const FeatureCard = ({ icon: Icon, title, description, delay }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay }}
        whileHover={{ y: -10 }}
        className="glass-card p-8 rounded-2xl border border-white/5 bg-gradient-to-br from-gray-900/80 to-gray-900/40 relative overflow-hidden group"
    >
        <div className="absolute top-0 right-0 p-24 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-500/10 transition-colors duration-500"></div>
        <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
            <Icon className="h-6 w-6 text-blue-400 group-hover:text-blue-300" />
        </div>
        <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
        <p className="text-gray-400 leading-relaxed">{description}</p>
    </motion.div>
);

const StatTicker = () => (
    <div className="flex gap-8 overflow-hidden py-4 border-y border-white/5 bg-black/20 backdrop-blur-sm">
        <motion.div
            className="flex gap-12 whitespace-nowrap"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
        >
            {[...Array(2)].map((_, i) => (
                <div key={i} className="flex gap-12 text-sm font-mono text-gray-400">
                    <span className="flex items-center gap-2"><Activity className="h-4 w-4 text-green-400" /> SYSTEM STATUS: OPERATIONAL</span>
                    <span className="flex items-center gap-2"><Globe className="h-4 w-4 text-blue-400" /> GLOBAL NODES: 24/24 ACTIVE</span>
                    <span className="flex items-center gap-2"><Shield className="h-4 w-4 text-purple-400" /> THREATS BLOCKED (24H): 1,249</span>
                    <span className="flex items-center gap-2"><Cpu className="h-4 w-4 text-orange-400" /> AI LATENCY: 45ms</span>
                    <span className="flex items-center gap-2"><Lock className="h-4 w-4 text-red-400" /> ENCRYPTION: AES-256</span>
                </div>
            ))}
        </motion.div>
    </div>
);

// --- MAIN LANDING PAGE ---

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#050511] text-white selection:bg-blue-500/30 overflow-x-hidden font-sans">

            {/* BACKGROUND EFFECTS */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px]"></div>
                <div className="absolute top-[20%] right-[20%] w-[20%] h-[20%] bg-cyan-500/5 rounded-full blur-[100px]"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03]"></div>
            </div>

            {/* NAV BAR */}
            <nav className="relative z-50 px-6 py-6 max-w-7xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-0.5 rounded-lg">
                        <div className="bg-[#050511] p-1.5 rounded-[6px]">
                            <Brain className="h-6 w-6 text-white" />
                        </div>
                    </div>
                    <span className="text-xl font-bold tracking-tight">FIN<span className="text-blue-500">GUARD</span></span>
                </div>
                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
                    <a href="#features" className="hover:text-white transition-colors">Capabilities</a>
                    <a href="#security" className="hover:text-white transition-colors">Security Core</a>
                    <a href="#blog" className="hover:text-white transition-colors">Intelligence</a>
                    <a href="#pricing" className="hover:text-white transition-colors">Enterprise</a>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/login')} className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Log In</button>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="bg-white text-black px-5 py-2.5 rounded-full text-sm font-bold hover:bg-gray-100 transition-transform hover:scale-105 active:scale-95 shadow-lg shadow-white/10"
                    >
                        Launch App
                    </button>
                </div>
            </nav>

            {/* HERO SECTION */}
            <header className="relative z-10 pt-20 pb-32 px-6 text-center max-w-5xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, type: "spring" }}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold mb-8"
                >
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                    </span>
                    FINMIND 2.0 IS LIVE
                </motion.div>

                <FadeIn>
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-tight">
                        Identity Verification <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 animate-gradient-x">
                            Reimagined for AI Era
                        </span>
                    </h1>
                </FadeIn>

                <FadeIn delay={0.2}>
                    <p className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                        Detect deepfakes, verify documents, and prevent fraud in real-time with our military-grade computer vision pipeline.
                    </p>
                </FadeIn>

                <FadeIn delay={0.4}>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold text-lg shadow-xl shadow-blue-500/20 transition-all hover:translate-y-[-2px] flex items-center justify-center gap-2"
                        >
                            Start Verification <ArrowRight className="h-5 w-5" />
                        </button>
                        <button className="w-full sm:w-auto px-8 py-4 bg-gray-900 border border-gray-700 hover:border-gray-500 text-gray-300 hover:text-white rounded-full font-bold text-lg transition-all">
                            View API Docs
                        </button>
                    </div>
                </FadeIn>

                {/* VISUAL MOCKUP */}
                <FadeIn delay={0.6}>
                    <div className="mt-20 relative">
                        <div className="absolute inset-0 bg-blue-500/20 blur-[100px] rounded-full z-0 pointer-events-none"></div>
                        <img
                            src="https://framerusercontent.com/images/kSj9s9rZ8T4kG3iUqNqQ.png"
                            alt="Dashboard Preview"
                            className="relative z-10 rounded-xl border border-white/10 shadow-2xl mx-auto opacity-90 hover:opacity-100 transition-opacity w-[90%] max-w-4xl"
                        />
                    </div>
                </FadeIn>
            </header>

            {/* TICKER */}
            <StatTicker />

            {/* FEATURES SECTION */}
            <section id="features" className="py-24 px-6 relative z-10">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold mb-4">Core Capabilities</h2>
                        <p className="text-gray-400 max-w-xl mx-auto">Defense-grade security meets enterprise scalability.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={Zap}
                            title="Instant OCR Analysis"
                            description="Extract data from Aadhaar, PAN, and Passports with 99.8% accuracy in under 2 seconds."
                            delay={0.1}
                        />
                        <FeatureCard
                            icon={Shield}
                            title="Deepfake Detection"
                            description="Proprietary AI models analyze pixel-level artifacts to flag manipulated documents."
                            delay={0.2}
                        />
                        <FeatureCard
                            icon={Globe}
                            title="Global Compliance"
                            description="Built-in AML/KYC checks compliant with international regulations."
                            delay={0.3}
                        />
                    </div>
                </div>
            </section>

            {/* BLOG / UPDATES SECTION */}
            <section id="blog" className="py-24 px-6 bg-white/5 relative z-10 border-t border-white/5">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-12">
                        <div>
                            <h2 className="text-3xl font-bold mb-2">Intelligence Brief</h2>
                            <p className="text-gray-400">Latest updates from our security research labs.</p>
                        </div>
                        <button className="text-blue-400 flex items-center gap-1 hover:gap-2 transition-all text-sm font-bold uppercase tracking-wider">
                            View All <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[
                            { title: "The Rise of AI-Generated ID Fraud", tag: "THREAT REPORT", date: "Oct 12, 2025" },
                            { title: "FinGuard v2.4 Release Notes", tag: "PRODUCT UPDATE", date: "Nov 05, 2025" },
                            { title: "Securing the Future of Fintech", tag: "INDUSTRY", date: "Dec 18, 2025" }
                        ].map((article, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -5 }}
                                className="group cursor-pointer"
                            >
                                <div className="h-48 bg-gray-800 rounded-2xl mb-4 overflow-hidden relative">
                                    <div className={`absolute inset-0 bg-gradient-to-br ${i === 0 ? 'from-red-500/20' : i === 1 ? 'from-blue-500/20' : 'from-green-500/20'} to-transparent group-hover:opacity-100 opacity-50 transition-opacity`}></div>
                                </div>
                                <div className="flex items-center gap-3 text-xs font-bold mb-2">
                                    <span className="text-blue-400">{article.tag}</span>
                                    <span className="text-gray-600">•</span>
                                    <span className="text-gray-500">{article.date}</span>
                                </div>
                                <h3 className="text-xl font-bold group-hover:text-blue-300 transition-colors">{article.title}</h3>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="py-12 border-t border-white/10 bg-[#02020a] text-center">
                <div className="flex items-center justify-center gap-2 mb-4 opacity-50 grayscale hover:grayscale-0 transition-all">
                    <Brain className="h-6 w-6" />
                    <span className="font-bold text-lg">FIN<span className="text-blue-500">GUARD</span></span>
                </div>
                <p className="text-gray-600 text-sm">© 2026 FinGuard Security Systems. All rights reserved.</p>
            </footer>

        </div>
    );
};

export default LandingPage;
