
import React, { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { BalancePackage } from '../types';
import { useAppContext } from '../context/AppContext';
import BackButton from '../components/BackButton';
import Editable from '../components/Editable';

// Modal for editing a balance package (Admin only)
const EditPackageModal = ({ isOpen, onClose, pkg }: { isOpen: boolean, onClose: () => void, pkg: BalancePackage }) => {
    const { updateBalancePackage } = useAppContext();
    const [amount, setAmount] = useState(pkg.amount);
    const [price, setPrice] = useState(pkg.price);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        updateBalancePackage({ ...pkg, amount, price });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4" onClick={onClose}>
            <div className="bg-slate-100 dark:bg-slate-800 p-8 rounded-lg shadow-2xl w-full max-w-md relative" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white text-2xl font-bold">&times;</button>
                <h2 className="text-2xl font-bold text-center mb-6 text-slate-800 dark:text-slate-200">Edit Balance Package</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-slate-600 dark:text-slate-400 font-semibold">Amount (INR)</label>
                        <input type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} required className="w-full p-2 rounded bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white border border-slate-300" />
                    </div>
                     <div>
                        <label className="block text-slate-600 dark:text-slate-400 font-semibold">Price (INR)</label>
                        <input type="number" value={price} onChange={e => setPrice(Number(e.target.value))} required className="w-full p-2 rounded bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white border border-slate-300" />
                    </div>
                    <button type="submit" className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg">Save Changes</button>
                </form>
            </div>
        </div>
    );
};


// Modal for UPI payment
const PaymentModal = ({ isOpen, onClose, pkg }: { isOpen: boolean, onClose: () => void, pkg: BalancePackage }) => {
    const { siteContent } = useAppContext();
    const upiId = siteContent?.pricing?.upiId || '';
    const adminWhatsappNumber = siteContent?.pricing?.adminWhatsappNumber || '';

    if (!isOpen) return null;
    
    const upiUrl = `upi://pay?pa=${upiId}&pn=KGFILEWALA&am=${pkg.price}.00&cu=INR&tn=Add ${pkg.amount} to wallet`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiUrl)}`;
    const titleText = siteContent?.pricing?.paymentTitle.replace('{amount}', pkg.amount.toLocaleString()) || `Add ₹${pkg.amount} to Wallet`;
    const whatsappUrl = `https://wa.me/${adminWhatsappNumber}?text=Hi, I have made a payment of ₹${pkg.price} to add ₹${pkg.amount} to my wallet. Please verify and update my balance.`;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4" onClick={onClose}>
            <div className="bg-slate-100 dark:bg-slate-800 p-8 rounded-lg shadow-2xl w-full max-w-md relative text-center" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white text-2xl font-bold">&times;</button>
                <h2 className="text-2xl font-bold mb-4 text-slate-800 dark:text-slate-200">{titleText}</h2>
                <p className="text-slate-600 dark:text-slate-400 mb-6"><Editable as="span" contentKey="pricing.paymentInstructions" /></p>
                <img src={qrCodeUrl} alt="UPI QR Code" className="mx-auto rounded-lg mb-4 border-4 border-white dark:border-slate-700 shadow-md"/>
                <div className="bg-yellow-100 dark:bg-yellow-900/30 p-2 rounded text-sm text-yellow-800 dark:text-yellow-300 mb-4">
                  <strong>Amount:</strong> ₹{pkg.price} | <strong>To:</strong> {upiId}
                </div>
                 <a 
                    href={whatsappUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="mt-4 flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                >
                    <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" alt="WhatsApp" className="w-6 h-6"/>
                    <Editable contentKey="pricing.adminWhatsappButtonText" />
                </a>
            </div>
        </div>
    );
};


const PricingPage = () => {
    const { user, balancePackages, isAdmin, isEditMode, siteContent } = useAppContext();
    const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState<BalancePackage | null>(null);

    const handleBuyClick = (pkg: BalancePackage) => {
        if (!user) return;
        setSelectedPackage(pkg);
        setPaymentModalOpen(true);
    };
    
    const handleEditClick = (pkg: BalancePackage) => {
        setSelectedPackage(pkg);
        setEditModalOpen(true);
    };

    const CheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500 dark:text-green-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>;

    return (
        <div className="container mx-auto px-4 py-8 sm:py-16">
            <div className="max-w-4xl mx-auto">
                <BackButton />
                <div className="text-center mb-12">
                    <Editable as="h1" contentKey="pricing.mainTitle" className="text-5xl font-extrabold text-slate-800 dark:text-slate-200" />
                    <Editable as="p" contentKey="pricing.subtitle" className="text-lg text-slate-600 dark:text-slate-400 mt-4 max-w-3xl mx-auto" />
                </div>
                
                {!user && (
                    <div className="text-center p-6 bg-yellow-500/10 border border-yellow-500/30 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-700/30 dark:text-yellow-300 rounded-lg mb-10 max-w-3xl mx-auto">
                        <p className="font-semibold">You must be logged in to add funds.</p>
                        <p>Please <Link to="/login" className="font-bold underline">log in</Link> or <Link to="/login" className="font-bold underline">create an account</Link>.</p>
                    </div>
                )}
                
                {isAdmin && isEditMode && (
                  <div className="text-center p-4 bg-blue-500/10 border-2 border-dashed border-blue-500/30 dark:bg-blue-900/20 dark:border-blue-700/30 rounded-lg mb-10 max-w-2xl mx-auto">
                    <h3 className="text-xl font-bold text-blue-800 dark:text-blue-200">Admin: Set Your UPI ID</h3>
                    <p className="text-blue-700 dark:text-blue-300 text-sm mb-2">Click the text below to set the UPI ID for receiving payments.</p>
                    <Editable contentKey="pricing.upiId" as="div" className="font-mono bg-white dark:bg-slate-700 p-2 rounded text-lg" />
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-center">
                    {balancePackages.map((pkg, index) => {
                       const isFeatured = index === 1; // Highlight the middle package
                       return (
                        <div key={pkg.id} className={`relative bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-lg flex flex-col text-center transition-all duration-300 group h-full ${isFeatured ? 'border-2 border-cyan-500 transform md:-translate-y-4 shadow-2xl dark:border-cyan-400' : 'border dark:border-slate-700'}`}>
                            {isFeatured && <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-cyan-500 text-white text-xs font-bold px-4 py-1 rounded-full">MOST POPULAR</span>}

                            {isAdmin && isEditMode && (
                                <button onClick={() => handleEditClick(pkg)} className="absolute top-2 right-2 p-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 shadow-lg transition-transform hover:scale-110 opacity-0 group-hover:opacity-100">
                                   <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                                </button>
                            )}
                            <h3 className="text-3xl font-bold text-cyan-600 dark:text-cyan-400">₹{pkg.amount.toLocaleString()}</h3>
                            <p className="text-xl text-slate-800 dark:text-slate-200 mb-4 font-semibold">Balance</p>
                            <p className="text-4xl font-extrabold text-slate-700 dark:text-slate-300 mb-6">Pay ₹{pkg.price}</p>
                           
                           <ul className="space-y-3 text-slate-600 dark:text-slate-400 mb-8 text-left flex-grow">
                               <li className="flex items-center gap-3"><CheckIcon /> Instant Balance Update</li>
                               <li className="flex items-center gap-3"><CheckIcon /> Secure UPI Payment</li>
                               <li className="flex items-center gap-3"><CheckIcon /> Access All Files</li>
                           </ul>

                            <button 
                                onClick={() => handleBuyClick(pkg)} 
                                disabled={!user}
                                className={`mt-auto w-full font-bold py-3 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed ${isFeatured ? 'bg-cyan-500 hover:bg-cyan-600 text-white shadow-lg hover:shadow-cyan-500/50' : 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-600 dark:hover:bg-slate-500 text-slate-800 dark:text-slate-200'}`}
                            >
                                Add Funds
                            </button>
                        </div>
                       )
                    })}
                </div>

                {selectedPackage && <PaymentModal isOpen={isPaymentModalOpen} onClose={() => setPaymentModalOpen(false)} pkg={selectedPackage} />}
                {selectedPackage && <EditPackageModal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} pkg={selectedPackage} />}
            </div>
        </div>
    );
};

export default PricingPage;
