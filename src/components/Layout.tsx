import type { ReactNode } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, Briefcase, LogOut } from 'lucide-react';
import AnimatedBackground from './AnimatedBackground';
import { useState, useEffect } from 'react';
import api from '../services/api';

const Layout = ({ children }: { children: ReactNode }) => {
    const { user, logout } = useAuth0();
    const location = useLocation();
    const navigate = useNavigate();
    
    const [localUser, setLocalUser] = useState<{ name?: string, profilePicture?: string }>({});

    useEffect(() => {
        const fetchMe = async () => {
            try {
                const res = await api.get('/auth/me');
                if (res.data) setLocalUser(res.data);
            } catch (err) {
                console.error('Failed to get local user details', err);
            }
        };
        fetchMe();
        
        const onProfileUpdate = () => fetchMe();
        window.addEventListener('profileUpdated', onProfileUpdate);
        return () => window.removeEventListener('profileUpdated', onProfileUpdate);
    }, []);

    const navItems = [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/upload', label: 'Resumes', icon: FileText },
        { path: '/jobs', label: 'Target Jobs', icon: Briefcase },
    ];

    return (
        <div className="flex h-screen bg-[#0f172a] text-slate-200 font-sans selection:bg-purple-500/30">
            {/* Premium Dark Sidebar */}
            <aside className="w-72 bg-gradient-to-b from-[#1e293b] to-[#0f172a] border-r border-slate-800/50 flex flex-col shadow-2xl relative overflow-hidden">
                {/* Decorative background glow */}
                <div className="absolute top-0 left-0 w-full h-32 bg-purple-600/10 blur-[50px] -z-10 rounded-full mix-blend-screen pointer-events-none"></div>

                {/* Dynamic Logo Section */}
                <div className="p-8 flex items-center space-x-3">
                    <div className="relative flex items-center justify-center w-12 h-12 rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.4)] transform hover:scale-105 transition-transform duration-300 overflow-hidden border border-white/10">
                        <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent pointer-events-none"></div>
                    </div>
                    <span className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight leading-none">
                        NJ Resume <br/><span className="text-purple-400 text-lg">Lab</span>
                    </span>
                </div>

                {/* User Profile Micro-component */}
                <div className="px-6 pb-6 mb-2 border-b border-slate-800/60">
                    <div 
                        onClick={() => navigate('/profile')}
                        className="flex items-center space-x-4 p-3 rounded-2xl bg-slate-800/40 border border-slate-700/50 backdrop-blur-md hover:bg-slate-800/60 cursor-pointer transition-colors"
                    >
                        <div className="relative shrink-0">
                            <img
                                src={localUser.profilePicture ? `http://localhost:5000${localUser.profilePicture}` : (user?.picture || `https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=8b5cf6&color=fff`)}
                                alt="Profile"
                                className="w-10 h-10 rounded-full border-2 border-purple-500/30 object-cover shadow-sm"
                            />
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#1e293b] rounded-full"></div>
                        </div>
                        <div className="flex flex-col flex-1 min-w-0">
                            <span className="text-sm font-bold text-white truncate hover:underline">{localUser.name || user?.name || user?.email?.split('@')[0]}</span>
                            <span className="text-xs font-medium text-purple-400 truncate tracking-wide uppercase">Premium</span>
                        </div>
                    </div>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`group relative flex items-center space-x-4 px-4 py-3.5 rounded-xl transition-all duration-300 overflow-hidden ${isActive
                                        ? 'text-white font-semibold'
                                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                                    }`}
                            >
                                {isActive && (
                                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-transparent -z-10 rounded-xl" />
                                )}
                                {isActive && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-purple-500 rounded-r-full shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
                                )}
                                <item.icon size={20} className={`transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-purple-400' : ''}`} />
                                <span className="tracking-wide relative z-10">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Logout Button */}
                <div className="p-4 mt-auto border-t border-slate-800/60">
                    <button
                        onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
                        className="group relative flex items-center justify-center space-x-3 w-full p-3.5 text-slate-300 rounded-xl hover:text-white transition-all overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"></div>
                        <LogOut size={18} className="group-hover:text-red-400 transition-colors" />
                        <span className="font-medium group-hover:text-red-400 transition-colors">Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto relative rounded-tl-3xl shadow-[-10px_0_30px_rgba(0,0,0,0.5)] z-10 border-l border-t border-slate-700/50 bg-slate-900/60 backdrop-blur-md">
                <AnimatedBackground />
                <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none z-0"></div>
                <div className="p-10 relative z-10 max-w-7xl mx-auto min-h-[calc(100%-80px)]">
                    {children}
                </div>
                {/* Global Footer */}
                <footer className="relative z-10 text-center py-6 text-slate-500 text-sm border-t border-slate-800/50 bg-slate-900/40">
                    <p>© {new Date().getFullYear()} NJ Resume Lab. All rights reserved.</p>
                    <p className="mt-1 font-medium bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-400">Developed by Narendra Jagadhane</p>
                </footer>
            </main>
        </div>
    );
};

export default Layout;
