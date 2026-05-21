import { useState, useEffect } from 'react';
import api from '../services/api';
import { Briefcase, Link as LinkIcon, Save, Loader2, Calendar } from 'lucide-react';

const JobEntry = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [link, setLink] = useState('');
    const [jobs, setJobs] = useState<any[]>([]);
    const [saving, setSaving] = useState(false);

    const loadJobs = async () => {
        try {
            const res = await api.get('/jobs');
            setJobs(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        loadJobs();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.post('/jobs/add', { title, description, link });
            setTitle('');
            setDescription('');
            setLink('');
            loadJobs();
        } catch (error) {
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="relative z-10 animate-fade-in text-slate-100 pb-10 max-w-5xl mx-auto">
            <header className="mb-10">
                <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight mb-2 flex items-center gap-3">
                    <Briefcase className="w-8 h-8 text-emerald-400" /> Target Jobs
                </h1>
                <p className="text-slate-400">Add descriptions of jobs you're applying for so the AI can match your resume against them.</p>
            </header>

            <div className="glass-panel rounded-2xl p-8 mb-10 shadow-[0_0_30px_rgba(0,0,0,0.3)] relative overflow-hidden">
                <div className="absolute -top-32 -right-32 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
                
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-emerald-400" /> Add New Job Target
                </h2>
                <form onSubmit={handleSubmit} className="flex flex-col space-y-6 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-slate-300 mb-2">Job Title</label>
                            <input 
                                type="text" 
                                placeholder="e.g. Senior Frontend Engineer" 
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-300 mb-2">Job Link (Optional)</label>
                            <div className="relative">
                                <input 
                                    type="url" 
                                    placeholder="https://company.com/careers..." 
                                    value={link}
                                    onChange={e => setLink(e.target.value)}
                                    className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all pl-10"
                                />
                                <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            </div>
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-2">Full Job Description</label>
                        <textarea 
                            placeholder="Paste the requirements, responsibilities, and qualifications here..." 
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all h-48 resize-y"
                            required
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        disabled={saving}
                        className="py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold rounded-xl hover:from-emerald-500 hover:to-teal-500 transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                        {saving ? 'Saving Job Target...' : 'Save Job Target'}
                    </button>
                </form>
            </div>

            <h2 className="text-2xl font-bold mb-6 text-slate-200 border-b border-slate-800 pb-4">Saved Job Targets</h2>
            
            {jobs.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-slate-700 rounded-2xl bg-slate-800/20">
                    <Briefcase className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-400">No jobs saved yet. Add your first target above!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {jobs.map(j => (
                        <div key={j._id} className="glass-panel p-6 rounded-2xl border border-slate-700/50 hover:border-emerald-500/50 transition-colors group">
                            <h3 className="font-bold text-xl text-white mb-2 group-hover:text-emerald-400 transition-colors">{j.title}</h3>
                            <div className="flex items-center gap-4 text-xs font-medium text-slate-400 mb-4">
                                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(j.createdAt).toLocaleDateString()}</span>
                                {j.link && (
                                    <a href={j.link} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300">
                                        <LinkIcon className="w-3 h-3" /> View Posting
                                    </a>
                                )}
                            </div>
                            <p className="text-slate-500 text-sm line-clamp-3">
                                {j.description}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default JobEntry;
