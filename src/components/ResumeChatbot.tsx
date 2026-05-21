import { useMachine } from '@xstate/react';
import { chatMachine } from '../machines/chatMachine';
import { X, Send, Bot, User, Sparkles } from 'lucide-react';
import { useEffect, useRef } from 'react';

// A beautifully animated 3D floating overlay for chatting with a parsed resume
export default function ResumeChatbot({ resumeId, resumeName, onClose }: { resumeId: string; resumeName: string; onClose: () => void }) {
    const [state, send] = useMachine(chatMachine);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (resumeId) {
            send({ type: 'OPEN_CHAT', resumeId });
        }
        return () => {
            send({ type: 'CLOSE_CHAT' });
        };
    }, [resumeId, send]);

    useEffect(() => {
        // Scroll to bottom when messages update
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [state.context.messages]);

    const isFetching = state.matches('fetching');
    const isError = state.matches('error');

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden">
            {/* Animated Background Mesh */}
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose}></div>
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/30 rounded-full mix-blend-screen filter blur-[100px] animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/30 rounded-full mix-blend-screen filter blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>
            </div>

            {/* 3D Glassmorphic Container */}
            <div 
                className="relative z-10 w-full max-w-2xl h-[80vh] flex flex-col rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(139,92,246,0.2)] overflow-hidden transition-all duration-500 animate-slide-up"
                style={{
                    background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%)',
                    boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.1), 0 20px 40px -10px rgba(0, 0, 0, 0.5), 0 0 100px rgba(139, 92, 246, 0.1) inset'
                }}
            >
                {/* Header */}
                <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/5 backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.3)]">
                            <Bot className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-white font-bold flex items-center gap-2">
                                NJ Resume Lab Copilot
                                <span className="flex items-center justify-center bg-purple-500/20 text-purple-300 text-[10px] px-2 py-0.5 rounded-full border border-purple-500/30">
                                    <Sparkles className="w-3 h-3 mr-1" /> AI Active
                                </span>
                            </h2>
                            <p className="text-xs text-slate-400">Discussing: <span className="text-slate-300">{resumeName}</span></p>
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Chat Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                    {state.context.messages.map((msg, idx) => (
                        <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-fade-in`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                            </div>
                            <div className={`max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed ${
                                msg.role === 'user' 
                                ? 'bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.2)] text-white rounded-tr-sm' 
                                : 'bg-white/5 border border-white/10 text-slate-200 rounded-tl-sm'
                            }`}>
                                {msg.content}
                            </div>
                        </div>
                    ))}
                    
                    {isFetching && (
                        <div className="flex gap-4 animate-fade-in">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-purple-500/20 text-purple-400">
                                <Bot className="w-4 h-4" />
                            </div>
                            <div className="max-w-[80%] rounded-2xl p-4 bg-white/5 border border-white/10 text-slate-200 rounded-tl-sm flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"></div>
                                <div className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                <div className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                            </div>
                        </div>
                    )}
                    
                    {isError && (
                        <div className="mx-auto w-full max-w-sm rounded-xl p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                            {state.context.error}
                            <button onClick={() => send({ type: 'RETRY' })} className="block mx-auto mt-2 text-xs uppercase font-bold tracking-wide hover:text-red-300">Retry</button>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-5 border-t border-white/5 bg-white/5 backdrop-blur-md">
                    <form 
                        onSubmit={(e) => {
                            e.preventDefault();
                            if(state.context.currentInput.trim()) send({ type: 'SEND_MESSAGE' });
                        }}
                        className="relative flex items-center"
                    >
                        <input 
                            type="text" 
                            disabled={isFetching}
                            value={state.context.currentInput}
                            onChange={(e) => send({ type: 'CHANGE_INPUT', value: e.target.value })}
                            placeholder="Ask about this candidate..." 
                            className="w-full bg-black/40 border border-white/10 rounded-xl py-4 pl-4 pr-14 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all disabled:opacity-50"
                        />
                        <button 
                            type="submit"
                            disabled={isFetching || !state.context.currentInput.trim()}
                            className="absolute right-2 p-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_10px_rgba(139,92,246,0.3)] hover:shadow-[0_0_15px_rgba(139,92,246,0.5)]"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                </div>
            </div>
            
            <style>{`
                @keyframes slide-up {
                    from { opacity: 0; transform: translateY(40px) scale(0.95) perspective(1000px) rotateX(10deg); }
                    to { opacity: 1; transform: translateY(0) scale(1) perspective(1000px) rotateX(0); }
                }
                .animate-slide-up {
                    animation: slide-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.4s ease-out forwards;
                }
            `}</style>
        </div>
    );
}
