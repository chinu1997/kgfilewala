
import React, { useState, useEffect } from 'react';
import type { Product } from '../types';
import { useAppContext } from '../context/AppContext';

interface DownloadItemProps {
    product: Product;
}

const DownloadItem: React.FC<DownloadItemProps> = ({ product }) => {
    const { user, initiateDownload } = useAppContext();
    const [remainingTime, setRemainingTime] = useState(0);

    const expiryTime = user?.downloadTimers?.[product.id] || 0;
    
    useEffect(() => {
        const isTimerActive = expiryTime > Date.now();
        if (!isTimerActive) {
            setRemainingTime(0);
            return;
        }

        const calculateRemaining = () => {
            const now = Date.now();
            const remaining = Math.max(0, expiryTime - now);
            setRemainingTime(remaining);
        };

        calculateRemaining();
        const intervalId = setInterval(calculateRemaining, 1000);

        return () => clearInterval(intervalId);
    }, [expiryTime, user]); // Depend on user to re-evaluate when timers change

    const handleDownloadClick = () => {
        initiateDownload(product);
    };

    const formatTime = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };

    const isTimerActive = remainingTime > 0;
    const hasBeenDownloadedOnce = !!expiryTime;

    return (
        <div className="bg-white/80 dark:bg-slate-700/80 p-4 rounded-lg flex flex-col sm:flex-row justify-between items-center gap-4 shadow-md">
            <div className="flex-grow w-full">
                <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200">{product.name}</h3>
                {isTimerActive ? (
                     <p className="text-sm text-green-600 dark:text-green-400 font-semibold">Link active for: {formatTime(remainingTime)}</p>
                ) : (
                     <p className="text-slate-500 dark:text-slate-400 text-sm">Purchased</p>
                )}
            </div>
            <button 
                onClick={handleDownloadClick} 
                className={`text-white font-bold py-2 px-5 rounded-lg transition-colors text-center w-full sm:w-48 flex-shrink-0
                    ${isTimerActive ? 'bg-green-600 hover:bg-green-700' : 'bg-cyan-500 hover:bg-cyan-600'}`}
            >
                {isTimerActive ? (
                    'Download Now'
                ) : hasBeenDownloadedOnce ? (
                    `Re-Download (₹${product.price})`
                ) : (
                    'Download'
                )}
            </button>
        </div>
    );
};

export default DownloadItem;
