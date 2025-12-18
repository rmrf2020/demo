interface GestureCursorProps {
    position: { x: number; y: number } | null;
    gesture: 'pinch' | 'open' | 'none';
}

export function GestureCursor({ position, gesture }: GestureCursorProps) {
    if (!position) return null;

    const getGestureStyle = () => {
        switch (gesture) {
            case 'pinch':
                return {
                    width: '16px',
                    height: '16px',
                    background: 'radial-gradient(circle, #FF69B4 0%, transparent 70%)',
                    border: '2px solid #FF69B4',
                    boxShadow: '0 0 15px rgba(255, 105, 180, 0.8)',
                };
            case 'open':
                return {
                    width: '32px',
                    height: '32px',
                    background: 'radial-gradient(circle, #E0B0FF 0%, transparent 70%)',
                    border: '2px solid #E0B0FF',
                    boxShadow: '0 0 25px rgba(224, 176, 255, 0.8)',
                };
            default:
                return {
                    width: '24px',
                    height: '24px',
                    background: 'radial-gradient(circle, #FFB7C5 0%, transparent 70%)',
                    border: '2px solid #FFB7C5',
                    boxShadow: '0 0 20px rgba(255, 183, 197, 0.6)',
                };
        }
    };

    const style = getGestureStyle();

    return (
        <div
            className="gesture-cursor"
            style={{
                left: position.x,
                top: position.y,
                ...style,
            }}
        />
    );
}
