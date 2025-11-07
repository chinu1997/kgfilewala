
import React, { useState, useMemo, FormEvent } from 'react';
import { useAppContext } from '../context/AppContext';
import type { InputField } from '../types';

interface ImeiOrderModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ImeiOrderModal: React.FC<ImeiOrderModalProps> = ({ isOpen, onClose }) => {
    const { user, siteContent, placeImeiOrder, setNotification } = useAppContext();
    const config = siteContent.imeiOrderPage;
    
    let formFields: InputField[] = [];
    try {
        formFields = JSON.parse(config.formFieldsJSON);
    } catch (e) {
        console.error("Failed to parse form fields JSON from siteContent:", e);
    }
    
    const initialFormState = formFields.reduce((acc, field) => {
        acc[field.name] = '';
        return acc;
    }, {} as Record<string, string>);

    const [formData, setFormData] = useState(initialFormState);
    const [quantity, setQuantity] = useState(1);

    const pricePerUnit = parseFloat(config.price) || 0;
    const totalPrice = useMemo(() => quantity * pricePerUnit, [quantity, pricePerUnit]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!user) {
            setNotification('You must be logged in to place an order.', 'error');
            return;
        }

        placeImeiOrder({
            ...formData,
            quantity,
            price: pricePerUnit,
            title: config.title,
        });

        // Reset form and close modal
        setFormData(initialFormState);
        setQuantity(1);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4" onClick={onClose}>
            <div className="bg-slate-100 dark:bg-slate-800 p-6 sm:p-8 rounded-lg shadow-2xl w-full max-w-lg relative" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white text-3xl font-bold">&times;</button>
                <h1 className="text-2xl font-bold mb-2 text-slate-800 dark:text-slate-200 text-center">{config.title}</h1>
                
                <div className="text-center mb-6">
                    <p className="text-4xl font-extrabold text-cyan-500">{config.priceNote} {config.price}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold mt-1">{config.deliveryTime}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{config.avgDeliveryTime}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                    {formFields.map(field => (
                        <div key={field.name}>
                            <label htmlFor={field.name} className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{field.label}</label>
                            <input
                                type={field.type}
                                id={field.name}
                                name={field.name}
                                value={formData[field.name]}
                                onChange={handleInputChange}
                                required={field.required}
                                placeholder={field.placeholder}
                                className="w-full p-2 rounded bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 dark:text-white"
                            />
                        </div>
                    ))}
                    <div>
                        <label htmlFor="quantity" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">{config.quantityLabel}</label>
                        <input
                            type="number"
                            id="quantity"
                            name="quantity"
                            value={quantity}
                            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                            required
                            min="1"
                            className="w-full p-2 rounded bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 dark:text-white"
                        />
                    </div>
                     <div className="p-3 bg-slate-200 dark:bg-slate-700/50 rounded-lg text-center">
                        <p className="text-md font-semibold text-slate-700 dark:text-slate-300">Total Price</p>
                        <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">₹{totalPrice.toFixed(2)}</p>
                    </div>

                    <button
                        type="submit"
                        disabled={!user}
                        className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 px-4 rounded-lg transition-colors text-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {config.orderButtonText}
                    </button>
                    {!user && <p className="text-center text-sm text-red-500 dark:text-red-400 mt-1">You must be logged in to place an order.</p>}
                </form>
            </div>
        </div>
    );
};

export default ImeiOrderModal;