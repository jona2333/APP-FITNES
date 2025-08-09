
import React from 'react';

interface SpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    text?: string;
}

const Spinner: React.FC<SpinnerProps> = ({ size = 'md', text }) => {
    const sizeClasses = {
        sm: 'h-6 w-6',
        md: 'h-10 w-10',
        lg: 'h-16 w-16',
    };

    return (
        <div className="flex flex-col items-center justify-center gap-4 py-8">
            <div
                className={`animate-spin rounded-full border-4 border-gray-600 border-t-cyan-500 ${sizeClasses[size]}`}
            ></div>
            {text && <p className="text-cyan-400 font-semibold text-lg">{text}</p>}
        </div>
    );
};

export default Spinner;
