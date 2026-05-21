import { useState, useEffect } from 'react';
import { useMachine } from '@xstate/react';
import api from '../services/api';
import { uploadMachine } from '../machines/uploadMachine';
import ResumeChatbot from '../components/ResumeChatbot';
import { UploadCloud, FileText, CheckCircle, AlertCircle, MessageSquare } from 'lucide-react';

const UploadResume = () => {
    const [state, send] = useMachine(uploadMachine);
    const [resumes, setResumes] = useState<any[]>([]);
    const [activeChat, setActiveChat] = useState<{ id: string; name: string } | null>(null);

    const loadResumes = async () => {
        try {
            const res = await api.get('/resumes');
            setResumes(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        loadResumes();
    }, []);

    // Watch for success state to reload resumes
    useEffect(() => {
        if (state.matches('success')) {
            loadResumes();
            const timer = setTimeout(() => send({ type: 'RESET' }), 3000);
            return () => clearTimeout(timer);
        }
    }, [state.value, send]);

    const isUploading = state.matches('uploading');
    const isSuccess = state.matches('success');
    const isError = state.matches('error');

    return (
        <div className="relative z-10 animate-fade-in text-slate-100 pb-10 max-w-5xl mx-auto">
            <header className="mb-10">
                <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight mb-2">
                    Resume Intelligence
                </h1>
                <p className="text-slate-400">Upload candidate PDFs and engage with our AI copilot to analyze profiles instantly.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Upload Section */}
                <div className="glass-panel p-8 rounded-2xl lg:col-span-1 shadow-[0_0_30px_rgba(0,0,0,0.3)]">
                    <h2 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
                        <UploadCloud className="w-5 h-5 text-blue-400" /> Ingestion Engine
                    </h2>
                    
                    <div className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${isUploading ? 'border-purple-500 bg-purple-500/10' : isSuccess ? 'border-emerald-500 bg-emerald-500/10' : isError ? 'border-red-500 bg-red-500/10' : 'border-slate-600 hover:border-blue-400 hover:bg-blue-500/5'}`}>
                        <input
                            type="file"
                            accept="application/pdf"
                            onChange={(e) => {
                                if (e.target.files?.[0]) send({ type: 'SELECT_FILE', file: e.target.files[0] });
                            }}
                            disabled={isUploading || isSuccess}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                        />
                        
                        <div className="flex flex-col items-center justify-center pointer-events-none">
                            {isUploading ? (
                                <div className="w-12 h-12 border-4 border-slate-700 border-t-purple-500 rounded-full animate-spin mb-4"></div>
                            ) : isSuccess ? (
                                <CheckCircle className="w-12 h-12 text-emerald-400 mb-4 animate-bounce" />
                            ) : isError ? (
                                <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                            ) : (
                                <UploadCloud className={`w-12 h-12 mb-4 ${state.context.file ? 'text-blue-400' : 'text-slate-500'}`} />
                            )}
                            
                            <h3 className="text-lg font-bold text-white mb-1">
                                {isUploading ? 'Extracting Data...' : isSuccess ? 'Resume Parsed' : state.context.file ? state.context.file.name : 'Select PDF File'}
                            </h3>
                            <p className="text-sm text-slate-400">
                                {isUploading ? 'Claude is analyzing the document' : isSuccess ? 'Ready for AI processing' : isError ? state.context.errorMessage : 'Drag & drop or click to browse'}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => send({ type: 'UPLOAD' })}
                        disabled={!state.context.file || isUploading || isSuccess}
                        className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl hover:from-blue-500 hover:to-indigo-500 transition-all opacity-90 hover:opacity-100 disabled:opacity-50 shadow-[0_0_15px_rgba(59,130,246,0.4)]"
                    >
                        {isUploading ? 'Processing...' : 'Upload & Analyze ->'}
                    </button>
                    {isError && (
                        <button onClick={() => send({ type: 'RESET' })} className="block mx-auto mt-4 text-sm text-slate-400 hover:text-white transition-colors">
                            Reset Form
                        </button>
                    )}
                </div>

                {/* Resumes Library */}
                <div className="glass-panel p-8 rounded-2xl lg:col-span-2 shadow-[0_0_30px_rgba(0,0,0,0.3)]">
                    <h2 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
                        <FileText className="w-5 h-5 text-purple-400" /> Vault Profiles
                    </h2>
                    
                    {resumes.length === 0 ? (
                        <div className="h-48 flex flex-col items-center justify-center border border-dashed border-slate-700 rounded-xl text-slate-500">
                            <FileText className="w-8 h-8 mb-2 opacity-50" />
                            <p>No resumes processed yet.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {resumes.map(r => (
                                <div key={r._id} className="group relative bg-slate-800/50 border border-slate-700 hover:border-purple-500/50 p-5 rounded-xl transition-all duration-300 hover:bg-slate-800/80 hover:-translate-y-1 overflow-hidden">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-slate-700 group-hover:bg-purple-500 transition-colors"></div>
                                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all"></div>
                                    
                                    <div className="relative z-10">
                                        <div className="flex items-start justify-between mb-2">
                                            <h3 className="font-bold text-white truncate pr-4" title={r.filename}>{r.filename}</h3>
                                            <div className="p-2 border border-slate-700 bg-slate-900/50 rounded-lg text-slate-400">
                                                <FileText className="w-4 h-4" />
                                            </div>
                                        </div>
                                        <p className="text-xs text-slate-400 font-mono mb-4">Ingested: {new Date(r.createdAt).toLocaleDateString()}</p>
                                        
                                        <button 
                                            onClick={() => setActiveChat({ id: r._id, name: r.filename })}
                                            className="w-full py-2 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 hover:text-purple-300 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2 border border-purple-500/20"
                                        >
                                            <MessageSquare className="w-4 h-4" /> Consult AI
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Chatbot Overlay */}
            {activeChat && (
                <ResumeChatbot 
                    resumeId={activeChat.id} 
                    resumeName={activeChat.name} 
                    onClose={() => setActiveChat(null)} 
                />
            )}
            
        </div>
    );
};

export default UploadResume;
