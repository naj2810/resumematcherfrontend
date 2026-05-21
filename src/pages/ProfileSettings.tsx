import { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import api from '../services/api';
import { User, Camera, Save, ArrowLeft, Loader2, Link as LinkIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ProfileSettings = () => {
    const { user: auth0User } = useAuth0();
    const navigate = useNavigate();
    
    // State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [profileImageUrl, setProfileImageUrl] = useState('');
    const [fileFile, setFileFile] = useState<File | null>(null);
    const [filePreview, setFilePreview] = useState<string | null>(null);
    const [status, setStatus] = useState<'idle' | 'loading' | 'saving' | 'success' | 'error'>('loading');

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const res = await api.get('/auth/me');
                const data = res.data;
                setName(data.name || auth0User?.name || '');
                setEmail(data.email || auth0User?.email || '');
                if (data.profilePicture) {
                    setProfileImageUrl(`http://localhost:5000${data.profilePicture}`); // Add configured base URL
                } else if (auth0User?.picture) {
                    setProfileImageUrl(auth0User.picture);
                }
                setStatus('idle');
            } catch (error) {
                console.error("Failed to load profile", error);
                setStatus('error');
            }
        };
        loadProfile();
    }, [auth0User]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setFileFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setFilePreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('saving');

        try {
            const formData = new FormData();
            formData.append('name', name);
            if (fileFile) formData.append('profilePicture', fileFile);

            const res = await api.put('/auth/profile', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.data.profilePicture) {
                setProfileImageUrl(`http://localhost:5000${res.data.profilePicture}`);
            }
            setStatus('success');
            setTimeout(() => setStatus('idle'), 3000);
            
            // Dispatch a custom event so Layout.tsx can re-fetch
            window.dispatchEvent(new Event('profileUpdated'));
            
        } catch (error) {
            console.error(error);
            setStatus('error');
            setTimeout(() => setStatus('idle'), 3000);
        }
    };

    if (status === 'loading') {
        return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="w-10 h-10 text-purple-500 animate-spin" /></div>;
    }

    return (
        <div className="relative z-10 animate-fade-in text-slate-100 pb-10 max-w-3xl mx-auto">
            {/* Header Section */}
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <button onClick={() => navigate(-1)} className="flex items-center text-slate-400 hover:text-white transition-colors mb-4 text-sm font-medium">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back
                    </button>
                    <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight mb-2">
                        Profile Config
                    </h1>
                    <p className="text-slate-400">Manage your NJ Resume Lab identity and visual presence.</p>
                </div>
            </header>

            <form onSubmit={handleSave} className="glass-panel p-8 rounded-3xl shadow-[0_0_30px_rgba(0,0,0,0.3)] relative overflow-hidden">
                <div className="absolute -top-32 -right-32 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

                <div className="flex flex-col md:flex-row gap-10 items-start">
                    {/* Avatar Upload */}
                    <div className="flex flex-col items-center gap-4">
                        <div className="relative group cursor-pointer">
                            <div className="w-40 h-40 rounded-[2rem] border-2 border-slate-700/50 group-hover:border-purple-500/50 shadow-xl overflow-hidden bg-slate-900 flex items-center justify-center flex-shrink-0 transition-all duration-300">
                                {filePreview || profileImageUrl ? (
                                    <img src={filePreview || profileImageUrl} alt="Avatar" className="w-full h-full object-cover" />
                                ) : (
                                    <User className="w-16 h-16 text-slate-600" />
                                )}
                                
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center">
                                    <Camera className="w-8 h-8 text-white mb-2" />
                                    <span className="text-xs text-white font-medium px-2 py-1 bg-white/20 rounded-full">Change Image</span>
                                </div>
                            </div>
                            <input 
                                type="file" 
                                accept="image/*" 
                                onChange={handleFileChange} 
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                        </div>
                        <p className="text-xs text-slate-500 max-w-[160px] text-center">Supported formats: JPG, PNG, WebP.</p>
                    </div>

                    {/* Details Input */}
                    <div className="flex-1 w-full space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-slate-300 mb-2">Display Name</label>
                            <input 
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                                placeholder="Your name"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-300 mb-2">Linked Auth0 Email</label>
                            <div className="relative">
                                <input 
                                    type="email"
                                    value={email}
                                    disabled
                                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-500 cursor-not-allowed"
                                />
                                <LinkIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                            </div>
                            <p className="text-xs mt-2 text-slate-500">Your email is managed securely via Auth0.</p>
                        </div>
                    </div>
                </div>

                {/* Footer / Submit */}
                <div className="mt-10 pt-6 border-t border-slate-800 flex items-center justify-between">
                    <div>
                        {status === 'success' && <span className="text-emerald-400 font-medium text-sm flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div> Profile updated successfully!</span>}
                        {status === 'error' && <span className="text-red-400 font-medium text-sm">Failed to update profile.</span>}
                    </div>
                    <button
                        type="submit"
                        disabled={status === 'saving'}
                        className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-xl hover:from-purple-500 hover:to-indigo-500 transition-all shadow-[0_0_15px_rgba(139,92,246,0.3)] disabled:opacity-50 flex items-center gap-2"
                    >
                        {status === 'saving' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {status === 'saving' ? 'Saving Data...' : 'Save Profile Details'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProfileSettings;
