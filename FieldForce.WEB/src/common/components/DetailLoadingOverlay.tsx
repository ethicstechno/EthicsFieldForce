import React from "react";

interface DetailLoadingOverlayProps {
    message?: string;
    onClose?: () => void;
}

export const DetailLoadingOverlay: React.FC<DetailLoadingOverlayProps> = ({
    message = "Fetching details, please wait...",
}) => {
    return (
        <div className="fixed inset-0 bg-white/70 dark:bg-[#0b1329]/85 backdrop-blur-[8px] flex flex-col items-center justify-center z-[9999] transition-all duration-300">
            <div className="flex flex-col items-center justify-center p-8 transform scale-100 transition-all duration-300">

                {/* Modern subtle loading circle */}
                <div className="mt-7 flex justify-center items-center">
                    <svg className="animate-spin h-7 w-7 text-primary dark:text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-20 dark:opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"></circle>
                        <path className="opacity-80 dark:opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                </div>

                {/* Subtle loading text */}
                <p className="text-[10.5px] font-bold text-gray-500 dark:text-slate-300 mt-4 tracking-widest uppercase">
                    {message}
                </p>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .animate-pulse-subtle {
                    animation: pulseSubtle 3s ease-in-out infinite;
                }
                @keyframes pulseSubtle {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.92; transform: scale(0.98); }
                }
            `}} />
        </div>
    );
};
