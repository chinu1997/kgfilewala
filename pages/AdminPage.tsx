
import React from 'react';
import { useAppContext } from '../context/AppContext';
import BackButton from '../components/BackButton';
import type { AdminNotification, User } from '../types';

const AdminPage = () => {
    const { getAdminNotifications, approveActivationOrder, getAllUsers, notification, user: currentUser, isAdmin } = useAppContext();

    const users = getAllUsers();
    
    // Create a map for quick user lookup
    const userMap = users.reduce((acc, user) => {
        acc[user.id] = user;
        return acc;
    }, {} as Record<string, User>);

    // Add admin to map for cases where admin is the user
    if (isAdmin && currentUser) {
        userMap[currentUser.id] = currentUser;
    }

    const findUser = (userId?: string): User | undefined => {
        return userId ? userMap[userId] : undefined;
    };

    const pendingOrders = getAdminNotifications().filter(
        (n): n is Required<AdminNotification> => n.type === 'order' && n.status === 'pending'
    );
    
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-6xl mx-auto bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg p-8 rounded-xl shadow-lg">
                <BackButton />
                <h1 className="text-4xl font-bold mb-8 text-slate-800 dark:text-slate-200">Admin Panel - Pending Orders</h1>
                {notification && <div className="bg-green-500/10 text-green-800 p-3 rounded-md mb-6">{notification.message}</div>}
                
                <div className="overflow-x-auto">
                    {pendingOrders.length === 0 ? (
                         <div className="bg-slate-200/50 dark:bg-slate-700/50 p-8 rounded-lg text-center">
                            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">No Pending Orders</h2>
                            <p className="text-slate-600 dark:text-slate-400 mt-4 max-w-2xl mx-auto">
                                All activation orders have been processed. New orders will appear here for your approval.
                            </p>
                        </div>
                    ) : (
                        <table className="w-full text-left">
                            <thead className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 uppercase text-sm">
                                <tr>
                                    <th className="p-3">User</th>
                                    <th className="p-3">Category</th>
                                    <th className="p-3">Order Info</th>
                                    <th className="p-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingOrders.map(order => {
                                    const user = findUser(order.userId);
                                    return (
                                        <tr key={order.id} className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 align-top">
                                            <td className="p-3">
                                                <div className="font-bold">{user?.profile.name || '(No Name)'}</div>
                                                <div className="text-sm text-slate-500 dark:text-slate-400">{user?.email || 'Unknown Email'}</div>
                                                <div className="text-sm text-slate-500 dark:text-slate-400">{user?.mobileNumber || ''}</div>
                                            </td>
                                            <td className="p-3 text-sm">
                                                <p className="font-bold text-slate-700 dark:text-slate-300">{order.orderDetails.categoryName}</p>
                                            </td>
                                             <td className="p-3 text-sm">
                                                <div className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-1 text-slate-700 dark:text-slate-300 text-xs">
                                                    <div className="font-semibold">Quantity:</div>
                                                    <div>{order.orderDetails.quantity} units</div>
                                                    
                                                    <div className="font-semibold">Total Cost:</div>
                                                    <div>₹{order.orderDetails.totalPrice.toFixed(2)}</div>
                                                    
                                                    {Object.entries(order.orderDetails)
                                                        .filter(([key]) => !['quantity', 'totalPrice', 'categoryName'].includes(key))
                                                        .map(([key, value]) => {
                                                            const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
                                                            return (
                                                                <React.Fragment key={key}>
                                                                    <div className="font-semibold">{label}:</div>
                                                                    <div className="font-mono bg-slate-200 dark:bg-slate-600 px-1.5 py-0.5 rounded">{String(value)}</div>
                                                                </React.Fragment>
                                                            );
                                                        })
                                                    }
                                                </div>
                                            </td>
                                            <td className="p-3 text-right">
                                                <button onClick={() => approveActivationOrder(order.id)} className="bg-green-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-600 transition-colors">
                                                    Approve
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminPage;