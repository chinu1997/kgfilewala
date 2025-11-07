
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { Product } from '../types';
import { useAppContext } from '../context/AppContext';

const Tag: React.FC<{ tag: string }> = ({ tag }) => {
    const baseClasses = "text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5";
    const styles: { [key: string]: string } = {
        new: 'bg-yellow-400 text-yellow-900',
        featured: 'bg-cyan-400 text-cyan-900',
        paid: 'bg-pink-400 text-pink-900',
    };
    const icons: { [key: string]: React.ReactNode } = {
        new: <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v1H5V4zM5 8h10a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1V9a1 1 0 011-1z" /><path d="M9 12a1 1 0 112 0 1 1 0 01-2 0z" /></svg>,
        featured: <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>,
        paid: <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h12v10H6v-4a2 2 0 00-2 2v4a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 4a1 1 0 100 2h4a1 1 0 100-2H6z" clipRule="evenodd" /></svg>,
    };
    return (
        <span className={`${baseClasses} ${styles[tag] || 'bg-gray-400 text-gray-900'}`}>
            {icons[tag]}
            {tag.charAt(0).toUpperCase() + tag.slice(1)}
        </span>
    );
};


const MetaItem: React.FC<{ icon: React.ReactNode, text: string | number }> = ({ icon, text }) => (
    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
        {icon}
        <span className="text-sm font-medium">{text}</span>
    </div>
);

const FileListItem: React.FC<{ product: Product }> = ({ product }) => {
    const { user, addToCart, hasPurchased, isFavorite, toggleFavorite, addToRecents } = useAppContext();
    const navigate = useNavigate();
    const location = useLocation();

    const isPaid = product.price > 0;
    const isFavorited = isFavorite(product.id);

    const handleDownload = () => {
        addToRecents(product.id);
        if (!user && isPaid) {
            navigate('/login', { state: { from: location } });
            return;
        }
        if (isPaid) {
            if (hasPurchased(product.id)) {
                 alert(`You already own ${product.name}! Download link: ${product.downloadLink}`);
            } else {
                addToCart(product);
                navigate('/cart');
            }
        } else {
            // Logic for direct download of free files
            window.location.href = product.downloadLink;
        }
    };
    
    const handleAddToCart = () => {
        addToRecents(product.id);
        if (!user) {
            navigate('/login', { state: { from: location } });
            return;
        }
        addToCart(product);
    }

    return (
        <div className="bg-white dark:bg-slate-800 p-4 sm:p-5 rounded-xl shadow-sm border border-gray-200/80 dark:border-slate-700 flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="flex-shrink-0">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            </div>
            <div className="flex-grow">
                <div className="flex items-center gap-2">
                    <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200 leading-tight">{product.name}</h3>
                    {user && (
                        <button onClick={() => toggleFavorite(product.id)} title={isFavorited ? "Remove from favorites" : "Add to favorites"}>
                            <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 transition-colors ${isFavorited ? 'text-yellow-400' : 'text-slate-300 dark:text-slate-600 hover:text-yellow-400'}`} viewBox="0 0 20 20" fill="currentColor">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        </button>
                    )}
                </div>
                
                <div className="flex items-center gap-3 my-2.5 flex-wrap">
                    {product.tags.map(tag => <Tag key={tag} tag={tag} />)}
                    {/* Placeholder for stars */}
                    <div className="flex items-center text-gray-300 dark:text-slate-600">
                        {[...Array(5)].map((_, i) => (
                             <svg key={i} xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                        ))}
                    </div>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{product.description}</p>

                <div className="flex items-center gap-4 flex-wrap text-xs">
                    <MetaItem icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} text={product.date || ''} />
                    <MetaItem icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>} text={product.size} />
                    <MetaItem icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>} text={`${product.views} Views`} />
                    <MetaItem icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" /></svg>} text={`${product.downloads} Downloads`} />
                </div>
            </div>

            <div className="w-full md:w-auto flex-shrink-0 flex md:flex-col items-center justify-end gap-2 mt-3 md:mt-0">
                {isPaid ? (
                    <>
                        <p className="font-bold text-lg text-slate-800 dark:text-slate-200 mr-auto md:mr-0 md:mb-2">₹{product.price.toFixed(2)}</p>
                        <button onClick={handleAddToCart} className="w-1/2 md:w-full text-center bg-white dark:bg-slate-700 border-2 border-slate-300 dark:border-slate-500 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 font-bold py-2 px-4 rounded-lg text-sm transition-colors">Add to Cart</button>
                        <button onClick={handleDownload} className="w-1/2 md:w-full text-center bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-lg text-sm transition-colors">Buy Now</button>
                    </>
                ) : (
                    <button onClick={handleDownload} className="w-full md:w-auto bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-6 rounded-lg text-sm transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block mr-1.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                        Download
                    </button>
                )}
            </div>
        </div>
    );
};

export default FileListItem;
