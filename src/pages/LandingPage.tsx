import { memo } from 'react';

interface LandingPageProps {
    onEnter: () => void;
    onGestureMode: () => void;
    isLoading: boolean;
}

export const LandingPage = memo(function LandingPage({
    onEnter,
    onGestureMode,
    isLoading
}: LandingPageProps) {
    return (
        <div className="landing-overlay">
            {/* Decorative elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Floating particles effect */}
                {[...Array(20)].map((_, i) => (
                    <div
                        key={i}
                        className="absolute w-1 h-1 rounded-full bg-pink-300 opacity-30"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
                            animationDelay: `${Math.random() * 2}s`,
                        }}
                    />
                ))}
            </div>

            {/* Glass container */}
            <div className="glass rounded-2xl p-12 text-center max-w-lg mx-4">
                {/* Subtitle */}
                <p
                    className="text-xs tracking-[0.3em] text-pink-200/60 mb-4"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                >
                    ✦ INTERACTIVE 3D EXPERIENCE ✦
                </p>

                {/* Main title */}
                <h1 className="title mb-2">DREAMY</h1>
                <h1 className="title" style={{ marginTop: '-1.5rem' }}>XMAS</h1>

                {/* Description */}
                <p className="text-sm text-pink-100/50 mt-6 mb-8 leading-relaxed">
                    Click to toggle between harmony and chaos.<br />
                    Use gestures to control the magic.
                </p>

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <button
                        className="btn-primary"
                        onClick={onEnter}
                        onTouchEnd={(e) => {
                            e.preventDefault();
                            onEnter();
                        }}
                    >
                        ENTER
                    </button>

                    <button
                        className="btn-secondary"
                        onClick={onGestureMode}
                        onTouchEnd={(e) => {
                            e.preventDefault();
                            if (!isLoading) onGestureMode();
                        }}
                        disabled={isLoading}
                    >
                        {isLoading ? 'LOADING...' : 'GESTURE MODE'}
                    </button>
                </div>

                {/* Hint */}
                <p className="text-[10px] text-pink-200/30 mt-8 tracking-wider">
                    ✦ Pinch to gather • Open palm to scatter ✦
                </p>
            </div>

            {/* Bottom decoration */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
                <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-pink-400/30 to-transparent" />
            </div>

            {/* Keyframe animation */}
            <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.3; }
          50% { transform: translateY(-20px) rotate(180deg); opacity: 0.6; }
        }
      `}</style>
        </div>
    );
});
