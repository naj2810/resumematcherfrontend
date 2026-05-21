import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Sparkles, FileText, Briefcase, Download, PlayCircle, Loader2, AlertCircle } from 'lucide-react';

const MatchResults = () => {
    const [resumes, setResumes] = useState<any[]>([]);
    const [jobs, setJobs] = useState<any[]>([]);
    const [selectedResume, setSelectedResume] = useState('');
    const [selectedJob, setSelectedJob] = useState('');
    
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<any>(null);
    const [interviewActive, setInterviewActive] = useState(false);
    const [interviewQuestions, setInterviewQuestions] = useState<any>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [resumesRes, jobsRes] = await Promise.all([
                    api.get('/resumes'),
                    api.get('/jobs')
                ]);
                setResumes(resumesRes.data);
                setJobs(jobsRes.data);
            } catch (error) {
                console.error("Failed to load match data", error);
            }
        };
        loadData();
    }, []);

    const runMatch = async () => {
        if (!selectedResume || !selectedJob) return;
        setLoading(true);
        try {
            const res = await api.post('/ai/match', { resumeId: selectedResume, jobId: selectedJob });
            setResults(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const runInterviewPrep = async () => {
        if (!selectedResume || !selectedJob) return;
        setInterviewActive(true);
        try {
            const res = await api.post('/ai/interview', { resumeId: selectedResume, jobId: selectedJob });
            setInterviewQuestions(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setInterviewActive(false);
        }
    };

    const downloadImproved = async () => {
        try {
            const resText = await api.post('/ai/improve', { resumeId: selectedResume, jobId: selectedJob });
            const response = await api.post('/ai/download', { improvedText: resText.data.improvedText }, { responseType: 'blob' });
            
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'improved_resume.pdf');
            document.body.appendChild(link);
            link.click();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to download improved resume. Note: This requires premium.');
        }
    };

    return (
        <div className="relative z-10 animate-fade-in text-slate-100 pb-10 max-w-5xl mx-auto">
            <header className="mb-10">
                <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight mb-2 flex items-center gap-3">
                    <Sparkles className="w-8 h-8 text-purple-400" /> AI Match Analysis
                </h1>
                <p className="text-slate-400">Select a candidate profile and a target job to generate actionable intelligence.</p>
            </header>

            <div className="glass-panel rounded-2xl p-8 mb-8 shadow-[0_0_30px_rgba(0,0,0,0.3)]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    {/* Resume Selector */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-3">
                            <FileText className="w-4 h-4 text-purple-400" /> Select Resume
                        </label>
                        {resumes.length === 0 ? (
                            <div className="p-4 bg-slate-900/50 border border-slate-700/50 rounded-xl text-center">
                                <AlertCircle className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
                                <p className="text-sm text-slate-400 mb-3">You haven't uploaded any resumes yet.</p>
                                <Link to="/upload" className="text-sm font-bold text-purple-400 hover:text-purple-300 transition-colors">
                                    + Upload Resume Now
                                </Link>
                            </div>
                        ) : (
                            <select 
                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all appearance-none"
                                value={selectedResume}
                                onChange={e => setSelectedResume(e.target.value)}
                            >
                                <option value="">-- Choose Resume --</option>
                                {resumes.map(r => <option key={r._id} value={r._id}>{r.filename}</option>)}
                            </select>
                        )}
                    </div>

                    {/* Job Selector */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-3">
                            <Briefcase className="w-4 h-4 text-emerald-400" /> Select Target Job
                        </label>
                        {jobs.length === 0 ? (
                            <div className="p-4 bg-slate-900/50 border border-slate-700/50 rounded-xl text-center">
                                <AlertCircle className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
                                <p className="text-sm text-slate-400 mb-3">You haven't added any target jobs.</p>
                                <Link to="/jobs" className="text-sm font-bold text-emerald-400 hover:text-emerald-300 transition-colors">
                                    + Add Target Job Now
                                </Link>
                            </div>
                        ) : (
                            <select 
                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all appearance-none"
                                value={selectedJob}
                                onChange={e => setSelectedJob(e.target.value)}
                            >
                                <option value="">-- Choose Target Job --</option>
                                {jobs.map(j => <option key={j._id} value={j._id}>{j.title}</option>)}
                            </select>
                        )}
                    </div>
                </div>

                <div className="border-t border-slate-800 pt-6">
                    <button 
                        onClick={runMatch}
                        disabled={!selectedResume || !selectedJob || loading}
                        className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-xl hover:from-purple-500 hover:to-indigo-500 transition-all shadow-[0_0_15px_rgba(139,92,246,0.3)] disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                        {loading ? 'Claude is Analyzing...' : 'Generate Match Report'}
                    </button>
                    {(!selectedResume || !selectedJob) && (resumes.length > 0 && jobs.length > 0) && (
                        <p className="text-center text-xs text-slate-500 mt-3">Please select both a resume and a job to begin.</p>
                    )}
                </div>
            </div>

            {/* Results Display */}
            {results && (
                <div className="glass-panel p-8 rounded-2xl animate-slide-up shadow-[0_0_30px_rgba(0,0,0,0.3)]">
                    <div className="flex flex-col md:flex-row items-center justify-between mb-8 pb-6 border-b border-slate-800">
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            <Sparkles className="text-purple-400 w-6 h-6" /> Match Score
                        </h2>
                        <div className="relative">
                            <div className={`absolute inset-0 blur-2xl opacity-50 rounded-full ${results.score > 75 ? 'bg-emerald-500' : results.score > 50 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                            <span className={`relative z-10 text-6xl font-black ${results.score > 75 ? 'text-emerald-400' : results.score > 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                                {results.score}%
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                        <div>
                            <h3 className="text-lg font-semibold mb-4 text-red-400 flex items-center gap-2">
                                <AlertCircle className="w-5 h-5" /> Missing Skills
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {results.missingSkills?.length === 0 ? (
                                    <span className="text-slate-400 italic">No missing critical skills found!</span>
                                ) : (
                                    results.missingSkills?.map((skill: string, i: number) => (
                                        <span key={i} className="px-3 py-1 bg-red-500/10 text-red-300 rounded-lg text-sm border border-red-500/20">{skill}</span>
                                    ))
                                )}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-semibold mb-4 text-blue-400 flex items-center gap-2">
                                <Sparkles className="w-5 h-5" /> Improvement Suggestions
                            </h3>
                            <ul className="space-y-3">
                                {results.suggestions?.map((sug: string, i: number) => (
                                    <li key={i} className="flex gap-3 text-slate-300 bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 shrink-0"></div>
                                        <span className="text-sm">{sug}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row gap-4">
                        <button 
                            onClick={runInterviewPrep}
                            disabled={interviewActive}
                            className="flex-1 py-3 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-xl hover:bg-blue-600/30 transition flex items-center justify-center gap-2 font-bold disabled:opacity-50"
                        >
                            {interviewActive ? <Loader2 className="w-5 h-5 animate-spin" /> : <PlayCircle className="w-5 h-5" />}
                            {interviewActive ? 'Generating...' : 'Prep Mock Interview'}
                        </button>
                        <button 
                            onClick={downloadImproved}
                            className="flex-1 py-3 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-xl hover:bg-emerald-600/30 transition flex items-center justify-center gap-2 font-bold"
                        >
                            <Download className="w-5 h-5" /> Auto-Improve & Download (Premium)
                        </button>
                    </div>
                </div>
            )}

            {/* Generated Interview Questions */}
            {interviewQuestions && (
                <div className="glass-panel p-8 rounded-2xl animate-fade-in mt-8 shadow-[0_0_30px_rgba(0,0,0,0.3)] border border-blue-500/20">
                    <h2 className="text-2xl font-bold mb-8 flex items-center gap-2 text-white">
                        <PlayCircle className="text-blue-400 w-6 h-6" /> AI Generated Interview Plan
                    </h2>
                    
                    <div className="space-y-8">
                        <div className="bg-slate-800/40 p-6 rounded-xl border border-slate-700">
                            <h3 className="font-bold text-lg text-emerald-400 mb-4 flex items-center gap-2">
                                <span>1.</span> Technical Focus
                            </h3>
                            <ul className="space-y-3">
                                {interviewQuestions.technical?.map((q: string, i: number) => (
                                    <li key={i} className="text-slate-200 text-sm pl-4 border-l-2 border-emerald-500/50">{q}</li>
                                ))}
                            </ul>
                        </div>
                        
                        <div className="bg-slate-800/40 p-6 rounded-xl border border-slate-700">
                            <h3 className="font-bold text-lg text-purple-400 mb-4 flex items-center gap-2">
                                <span>2.</span> HR / Behavioral Focus
                            </h3>
                            <ul className="space-y-3">
                                {interviewQuestions.hr?.map((q: string, i: number) => (
                                    <li key={i} className="text-slate-200 text-sm pl-4 border-l-2 border-purple-500/50">{q}</li>
                                ))}
                            </ul>
                        </div>
                        
                        <div className="bg-slate-800/40 p-6 rounded-xl border border-slate-700">
                            <h3 className="font-bold text-lg text-blue-400 mb-4 flex items-center gap-2">
                                <span>3.</span> Scenario-based Scrutiny
                            </h3>
                            <ul className="space-y-3">
                                {interviewQuestions.scenario?.map((q: string, i: number) => (
                                    <li key={i} className="text-slate-200 text-sm pl-4 border-l-2 border-blue-500/50">{q}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MatchResults;
