import { useEffect, useState } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { FileText, Briefcase, Sparkles, Activity, FileCheck, Brain, Plus } from 'lucide-react';

const Dashboard = () => {
    const [stats, setStats] = useState({ resumes: 0, jobs: 0 });
    const [activities, setActivities] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        
        const fetchStats = async (retries = 3) => {
            try {
                const [resumesRes, jobsRes] = await Promise.all([
                    api.get('/resumes'),
                    api.get('/jobs')
                ]);
                
                if (isMounted) {
                    setStats({
                        resumes: resumesRes.data?.length || 0,
                        jobs: jobsRes.data?.length || 0
                    });

                    // Generate Dynamic Recent Activity
                    const activitiesList: any[] = [];
                    resumesRes.data.forEach((r: any) => {
                        activitiesList.push({
                            id: `r_${r._id}`,
                            timestamp: new Date(r.createdAt || Date.now()).getTime(),
                            message: `Parsed new resume "${r.filename}"`,
                            time: new Date(r.createdAt || Date.now()).toLocaleDateString(),
                            icon: FileCheck,
                            color: 'text-blue-400',
                            bg: 'bg-blue-400/10'
                        });
                    });
                    jobsRes.data.forEach((j: any) => {
                        activitiesList.push({
                            id: `j_${j._id}`,
                            timestamp: new Date(j.createdAt || Date.now()).getTime(),
                            message: `Added target job "${j.title}"`,
                            time: new Date(j.createdAt || Date.now()).toLocaleDateString(),
                            icon: Briefcase,
                            color: 'text-emerald-400',
                            bg: 'bg-emerald-400/10'
                        });
                    });
                    
                    activitiesList.sort((a, b) => b.timestamp - a.timestamp);
                    setActivities(activitiesList.slice(0, 3)); // Top 3

                    setLoading(false);
                }
            } catch (err: any) {
                console.error("Failed to fetch dashboard stats", err);
                if (err?.response?.status === 401 && retries > 0) {
                    // It might be that the user isn't synced locally yet. Retry in a second.
                    setTimeout(() => isMounted && fetchStats(retries - 1), 1000);
                } else if (isMounted) {
                    setLoading(false);
                }
            }
        };
        fetchStats();
        
        return () => { isMounted = false; };
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-12 h-12 border-4 border-slate-700 border-t-purple-500 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="relative z-10 animate-fade-in text-slate-100 pb-10">
            {/* Header Section */}
            <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight mb-2">
                        System Overview
                    </h1>
                    <p className="text-slate-400">Welcome back. Here is the latest intelligence from your NJ Resume Lab engine.</p>
                </div>
                <div className="flex gap-3">
                    <span className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-semibold shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                        Engine Online
                    </span>
                </div>
            </header>
            
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                {/* Resumes Stat Card */}
                <div className="group relative glass-panel rounded-2xl p-6 overflow-hidden transition-all duration-300 hover:premium-glow hover:-translate-y-1">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all"></div>
                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <p className="text-slate-400 font-medium mb-1">Total Resumes</p>
                            <h2 className="text-5xl font-bold text-white tracking-tight">{stats.resumes}</h2>
                        </div>
                        <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                            <FileText className="text-blue-400 w-6 h-6" />
                        </div>
                    </div>
                    <div className="relative z-10 mt-6 flex items-center gap-2 text-sm">
                        <span className="text-emerald-400 font-bold bg-emerald-400/10 px-2 py-0.5 rounded flex items-center">+3</span>
                        <span className="text-slate-500">since last check</span>
                    </div>
                </div>

                {/* Jobs Stat Card */}
                <div className="group relative glass-panel rounded-2xl p-6 overflow-hidden transition-all duration-300 hover:premium-glow hover:-translate-y-1">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/20 transition-all"></div>
                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <p className="text-slate-400 font-medium mb-1">Target Jobs</p>
                            <h2 className="text-5xl font-bold text-white tracking-tight">{stats.jobs}</h2>
                        </div>
                        <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20">
                            <Briefcase className="text-purple-400 w-6 h-6" />
                        </div>
                    </div>
                    <div className="relative z-10 mt-6 flex items-center gap-2 text-sm">
                        <span className="text-emerald-400 font-bold bg-emerald-400/10 px-2 py-0.5 rounded flex items-center">+5</span>
                        <span className="text-slate-500">since last check</span>
                    </div>
                </div>

                {/* AI Processing Power Card (Mock) */}
                <div className="glass-panel rounded-2xl p-6 overflow-hidden relative">
                    <div className="absolute inset-0 bg-slate-800/20 z-0"></div>
                    <div className="relative z-10">
                        <p className="text-slate-400 font-medium mb-3 flex items-center gap-2">
                            <Brain className="w-4 h-4 text-pink-400" /> AI Processing Load
                        </p>
                        <div className="flex gap-1 items-end h-16 w-full mb-2">
                            {[40, 20, 60, 30, 80, 50, 90, 70, 45, 100].map((h, i) => (
                                <div key={i} className="flex-1 bg-purple-500/30 rounded-t-sm transition-all duration-500 hover:bg-purple-400" style={{ height: `${h}%` }}></div>
                            ))}
                        </div>
                        <div className="flex justify-between text-xs text-slate-500 font-mono">
                            <span>0.8s avg precision</span>
                            <span className="text-purple-400">Optimized</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions & Recent Activity grid */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                
                {/* Actions Panel */}
                <div className="lg:col-span-3 space-y-4">
                    <h3 className="text-xl font-semibold mb-4 text-white flex items-center gap-2">
                        <Activity className="w-5 h-5 text-purple-400" /> Command Center
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <Link to="/upload" className="group glass-panel p-6 rounded-2xl hover:bg-slate-800/80 transition-all hover:border-blue-500/50 block">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="p-3 bg-blue-500/20 rounded-xl group-hover:scale-110 transition-transform">
                                    <Plus className="w-6 h-6 text-blue-400" />
                                </div>
                                <h4 className="text-lg font-bold text-white">Upload Resume</h4>
                            </div>
                            <p className="text-slate-400 text-sm">Upload a new PDF to parse and add to your library.</p>
                        </Link>
                        
                        <Link to="/jobs" className="group glass-panel p-6 rounded-2xl hover:bg-slate-800/80 transition-all hover:border-emerald-500/50 block">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="p-3 bg-emerald-500/20 rounded-xl group-hover:scale-110 transition-transform">
                                    <Plus className="w-6 h-6 text-emerald-400" />
                                </div>
                                <h4 className="text-lg font-bold text-white">Add Target Job</h4>
                            </div>
                            <p className="text-slate-400 text-sm">Input job descriptions to match your resumes against.</p>
                        </Link>
                    </div>

                    <Link to="/match" className="group relative overflow-hidden glass-panel p-6 rounded-2xl block border border-purple-500/30 hover:border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.15)] mt-4">
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-indigo-600/10 group-hover:opacity-100 opacity-50 transition-opacity"></div>
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <h4 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                                    <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
                                    Launch AI Match Engine
                                </h4>
                                <p className="text-slate-300">Run the Claude intelligence suite to analyze compatibility and get tailored recommendations.</p>
                            </div>
                            <div className="hidden sm:flex items-center justify-center w-12 h-12 rounded-full bg-purple-500/20 border-2 border-purple-400/50 group-hover:scale-125 transition-transform">
                                <span className="text-xl">🚀</span>
                            </div>
                        </div>
                    </Link>
                </div>

                {/* Activity Logs */}
                <div className="lg:col-span-2">
                    <div className="glass-panel p-6 rounded-2xl h-full">
                         <h3 className="text-xl font-semibold mb-6 flex items-center gap-2 text-white">
                            <FileText className="w-5 h-5 text-slate-400" /> Recent Operations
                        </h3>
                        <div className="space-y-6">
                            {activities.map((activity, index) => (
                                <div key={activity.id} className="flex gap-4 relative">
                                    {index !== activities.length - 1 && (
                                        <div className="absolute top-10 left-5 w-[1px] h-full bg-slate-700/50 -translate-x-1/2"></div>
                                    )}
                                    <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center border border-slate-700/50 shadow-sm ${activity.bg}`}>
                                        <activity.icon className={`w-5 h-5 ${activity.color}`} />
                                    </div>
                                    <div className="pt-2">
                                        <p className="text-slate-200 text-sm font-medium">{activity.message}</p>
                                        <p className="text-slate-500 text-xs mt-1 font-mono">{activity.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-6 py-2 text-sm text-slate-400 hover:text-white border border-slate-700/50 rounded-lg hover:bg-slate-800/50 transition-colors">
                            View All Logs
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
