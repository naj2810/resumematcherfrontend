import { useEffect, useState } from 'react';

// Generates random properties for our floating elements
const generateParticles = (count: number) => {
    return Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        animationDuration: `${Math.random() * 10 + 15}s`, // 15-25s
        animationDelay: `${Math.random() * 10}s`, // stagger start
        size: Math.random() * 60 + 20, // 20-80px
        opacity: Math.random() * 0.15 + 0.05, // very subtle 0.05-0.2
        type: Math.random() > 0.5 ? 'document' : 'node' // shapes
    }));
};

const AnimatedBackground = () => {
    const [particles, setParticles] = useState<any[]>([]);

    useEffect(() => {
        // Only run on client to avoid hydration mismatch if SSR
        setParticles(generateParticles(20));
    }, []);

    return (
        <div className="fixed inset-0 overflow-hidden pointer-events-none -z-0 bg-[#0f172a]">
            {/* Dynamic Mesh Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-[#0f172a] to-purple-900/20 mix-blend-overlay"></div>

            {/* Pulsing Core Accents */}
            <div className="absolute top-[20%] left-[10%] w-96 h-96 bg-purple-600/20 rounded-full blur-[100px] animate-pulse-glow"></div>
            <div className="absolute top-[60%] right-[10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] animate-pulse-glow" style={{ animationDelay: '2s' }}></div>

            {/* Floating Tech Elements */}
            {particles.map((p) => (
                <div
                    key={p.id}
                    className="absolute bottom-[-100px] animate-float-up"
                    style={{
                        left: p.left,
                        width: `${p.size}px`,
                        height: p.type === 'document' ? `${p.size * 1.4}px` : `${p.size}px`,
                        animationDuration: p.animationDuration,
                        animationDelay: p.animationDelay,
                        opacity: p.opacity,
                        border: '1px solid rgba(139, 92, 246, 0.3)',
                        borderRadius: p.type === 'document' ? '4px' : '50%',
                        background: 'linear-gradient(135deg, rgba(139,92,246,0.1) 0%, transparent 100%)',
                        boxShadow: '0 0 15px rgba(139, 92, 246, 0.1)',
                    }}
                >
                    {/* Inner detail for documents to look like resumes */}
                    {p.type === 'document' && (
                        <div className="w-full h-full p-2 flex flex-col gap-2">
                            <div className="w-3/4 h-1 bg-purple-400/20 rounded-full"></div>
                            <div className="w-full h-1 bg-purple-400/20 rounded-full"></div>
                            <div className="w-5/6 h-1 bg-purple-400/20 rounded-full"></div>
                            <div className="w-1/2 h-1 bg-purple-400/20 rounded-full mt-2"></div>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default AnimatedBackground;
