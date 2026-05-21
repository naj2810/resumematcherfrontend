import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import Dashboard from './pages/Dashboard';
import UploadResume from './pages/UploadResume';
import JobEntry from './pages/JobEntry';
import MatchResults from './pages/MatchResults';
import ProfileSettings from './pages/ProfileSettings';
import Layout from './components/Layout';
import AnimatedBackground from './components/AnimatedBackground';
import { useEffect, useRef } from 'react';
import api, { setupAxiosInterceptors } from './services/api';

function App() {
  const { isAuthenticated, isLoading, loginWithRedirect, getAccessTokenSilently, user } = useAuth0();
  const interceptorSetup = useRef(false);

  useEffect(() => {
    if (isAuthenticated && !interceptorSetup.current) {
      setupAxiosInterceptors(() => getAccessTokenSilently());
      interceptorSetup.current = true;

      // Sync user with backend, passing email and name
      api.post('/auth/sync', {
        email: user?.email,
        name: user?.name,
      }).catch(err => console.error('Failed to sync user', err));
    }
  }, [isAuthenticated, getAccessTokenSilently, user]);

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Loading Application...</div>;
  }

  return (
    <BrowserRouter>
      {isAuthenticated ? (
        <Layout>
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/upload" element={<UploadResume />} />
            <Route path="/jobs" element={<JobEntry />} />
            <Route path="/match" element={<MatchResults />} />
            <Route path="/profile" element={<ProfileSettings />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Layout>
      ) : (
        <div className="relative flex flex-col h-screen items-center justify-center bg-slate-900 text-slate-200 overflow-hidden">
          <AnimatedBackground />
          <div className="relative z-10 glass-panel p-12 rounded-3xl max-w-lg w-full text-center hover:premium-glow transition-all duration-500 hover:-translate-y-2 border border-purple-500/30">
            <div className="mx-auto relative flex items-center justify-center w-24 h-24 mb-6 rounded-2xl shadow-[0_0_30px_rgba(168,85,247,0.5)] transform hover:scale-105 transition-transform duration-300 overflow-hidden border border-white/10">
                <img src="/logo.png" alt="NJ Resume Lab Logo" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent pointer-events-none"></div>
            </div>
            <h1 className="text-4xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight">NJ Resume <span className="text-purple-400">Lab</span></h1>
            <p className="text-lg mb-8 text-slate-400">A next-generation talent acquisition pipeline developed by Narendra Jagadhane.</p>
            
            {/* Feature Highlights section per user request */}
            <div className="grid grid-cols-2 gap-4 mb-8 text-left">
              <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50">
                <h3 className="text-purple-400 font-bold mb-1 text-sm flex items-center gap-2">🧠 AI Parsing</h3>
                <p className="text-xs text-slate-400">Extracts intelligent data from uploaded PDF resumes.</p>
              </div>
              <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50">
                <h3 className="text-emerald-400 font-bold mb-1 text-sm flex items-center gap-2">🎯 Target Match</h3>
                <p className="text-xs text-slate-400">Scores candidates directly against distinct job targets.</p>
              </div>
              <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50">
                <h3 className="text-blue-400 font-bold mb-1 text-sm flex items-center gap-2">🤖 Copilot Chat</h3>
                <p className="text-xs text-slate-400">Conversational AI to query applicant experiences.</p>
              </div>
              <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50">
                <h3 className="text-pink-400 font-bold mb-1 text-sm flex items-center gap-2">🎤 Interview Prep</h3>
                <p className="text-xs text-slate-400">Auto-generates relevant mock interview questions.</p>
              </div>
              <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 col-span-2 flex items-center gap-4">
                <div className="p-3 bg-orange-500/10 rounded-lg">
                  <span className="text-2xl">✨</span>
                </div>
                <div>
                  <h3 className="text-orange-400 font-bold mb-1 text-sm">Claude AI Resume Builder</h3>
                  <p className="text-xs text-slate-400">Optimize or completely rebuild your current resume to perfectly align with any target job role.</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => loginWithRedirect()}
              className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-xl hover:from-purple-500 hover:to-indigo-500 transition-all shadow-[0_0_20px_rgba(168,85,247,0.4)] flex items-center justify-center gap-2"
            >
              Authenticate Access
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </button>
          </div>

          {/* Ambient gradients */}
          <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-purple-900/10 to-transparent pointer-events-none"></div>
        </div>
      )}
    </BrowserRouter>
  );
}

export default App;
