import React, { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import BackButton from '../components/BackButton';
import type { User, AdminNotification } from '../types';

// Modal for entering rejection reason
const RejectionModal = ({ isOpen, onClose, onSubmit }: { isOpen: boolean, onClose: () => void, onSubmit: (reason: string) => void }) => {
    const [reason, setReason] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (reason.trim()) {
            onSubmit(reason);
        }
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4" onClick={onClose}>
            <div className="bg-slate-100 dark:bg-slate-800 p-8 rounded-lg shadow-2xl w-full max-w-md relative" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white text-3xl font-bold">&times;</button>
                <h2 className="text-2xl font-bold text-center mb-4 text-slate-800 dark:text-slate-200">Rejection Reason</h2>
                <p className="text-center text-slate-500 dark:text-slate-400 mb-6">Please provide a reason for rejecting this order. The user will see this comment.</p>
                <form onSubmit={handleSubmit}>
                    <textarea 
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        required
                        className="w-full p-3 rounded bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 h-28 text-lg dark:text-white"
                        placeholder="e.g., Incorrect username or password provided..."
                        autoFocus
                    />
                    <button type="submit" className="w-full mt-4 bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-4 rounded-lg">Confirm Rejection</button>
                </form>
            </div>
        </div>
    );
};

const ReplyModal = ({ isOpen, onClose, onSubmit }: { isOpen: boolean, onClose: () => void, onSubmit: (message: string) => void }) => {
    const [message, setMessage] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (message.trim()) {
            onSubmit(message);
        }
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4" onClick={onClose}>
            <div className="bg-slate-100 dark:bg-slate-800 p-8 rounded-lg shadow-2xl w-full max-w-md relative" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white text-3xl font-bold">&times;</button>
                <h2 className="text-2xl font-bold text-center mb-4 text-slate-800 dark:text-slate-200">Reply to User</h2>
                <p className="text-center text-slate-500 dark:text-slate-400 mb-6">Your message will be sent as a new notification to the user.</p>
                <form onSubmit={handleSubmit}>
                    <textarea 
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        required
                        className="w-full p-3 rounded bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 h-28 text-lg dark:text-white"
                        placeholder="Type your reply here..."
                        autoFocus
                    />
                    <button type="submit" className="w-full mt-4 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-lg">Send Reply</button>
                </form>
            </div>
        </div>
    );
};

const NotificationsPage = () => {
    const { 
        user, isAdmin, 
        getAdminNotifications, approveActivationOrder, rejectActivationOrder, deleteAdminNotification, adminReplyToNotification,
        getUserNotifications, markUserNotificationAsRead,
        getAllUsers, siteContent 
    } = useAppContext();
    const navigate = useNavigate();
    const [rejectingNotification, setRejectingNotification] = useState<AdminNotification | null>(null);
    const [replyingNotification, setReplyingNotification] = useState<AdminNotification | null>(null);

    if (!user) {
        navigate('/login');
        return null;
    }

    const allUsers = getAllUsers();
    const userMap = allUsers.reduce((acc, u) => {
        acc[u.id] = u;
        return acc;
    }, {} as Record<string, User>);
    
    if (isAdmin && user) {
        userMap[user.id] = user;
    }

    const findUser = (userId?: string): User | undefined => {
        return userId ? userMap[userId] : undefined;
    };
    
    const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
        const baseClasses = 'px-2 py-1 text-xs font-bold rounded-full capitalize';
        const styles: { [key: string]: string } = {
            pending: 'bg-yellow-200 text-yellow-800',
            approved: 'bg-green-200 text-green-800',
            rejected: 'bg-red-200 text-red-800',
            info: 'bg-blue-200 text-blue-800',
        };
        return <span className={`${baseClasses} ${styles[status]}`}>{status}</span>;
    };

    const AdminView = () => {
        const notifications = getAdminNotifications();
        return (
            <div>
                 <h1 className="text-4xl font-bold mb-8 text-slate-800 dark:text-slate-200">{siteContent.notificationsPage.adminTitle}</h1>
                 {notifications.length === 0 ? (
                    <p className="text-center p-8 bg-slate-200/50 dark:bg-slate-700/50 rounded-lg">{siteContent.notificationsPage.noAdminNotifications}</p>
                 ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left bg-white dark:bg-slate-800 rounded-lg shadow">
                            <thead className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 uppercase text-sm">
                                <tr>
                                    <th className="p-3">{siteContent.notificationsPage.userColumn}</th>
                                    <th className="p-3">{siteContent.notificationsPage.categoryAndCostColumn}</th>
                                    <th className="p-3">{siteContent.notificationsPage.submittedCredentialsColumn}</th>
                                    <th className="p-3">{siteContent.notificationsPage.statusColumn}</th>
                                    <th className="p-3">{siteContent.notificationsPage.dateColumn}</th>
                                    <th className="p-3 text-right">{siteContent.notificationsPage.actionsColumn}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {notifications.map(n => {
                                    const orderUser = findUser(n.userId);
                                    return (
                                    <tr key={n.id} className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 align-top">
                                        <td className="p-3">
                                            <div className="font-semibold">{orderUser?.profile.name || '(No Name)'}</div>
                                            <div className="text-sm text-slate-500 dark:text-slate-400">{orderUser?.email || 'System'}</div>
                                            <div className="text-sm text-slate-500 dark:text-slate-400">{orderUser?.mobileNumber || ''}</div>
                                        </td>
                                        
                                        {n.type === 'order' && n.orderDetails ? (
                                            <>
                                                <td className="p-3 text-sm">
                                                    <p className="font-bold text-slate-700 dark:text-slate-300">{n.orderDetails.categoryName}</p>
                                                    <p><strong>Qty:</strong> {n.orderDetails.quantity}</p>
                                                    <p><strong>Cost:</strong> ₹{n.orderDetails.totalPrice.toFixed(2)}</p>
                                                </td>
                                                <td className="p-3 text-sm text-slate-700 dark:text-slate-300 space-y-1">
                                                    {Object.entries(n.orderDetails).map(([key, value]) => {
                                                        if (['categoryName', 'quantity', 'totalPrice'].includes(key)) return null;
                                                        return <p key={key}><strong>{key}:</strong> {String(value)}</p>
                                                    })}
                                                </td>
                                            </>
                                        ) : (
                                            <td className="p-3 text-sm text-slate-600 dark:text-slate-400" colSpan={2}>{n.message}</td>
                                        )}

                                        <td className="p-3"><StatusBadge status={n.status || 'info'} /></td>
                                        <td className="p-3 text-sm text-slate-500 dark:text-slate-400">{new Date(n.timestamp).toLocaleString()}</td>
                                        <td className="p-3 text-right">
                                            <div className="flex justify-end gap-2">
                                                {n.type === 'order' && !n.isReplied && (
                                                    <button onClick={() => setReplyingNotification(n)} className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600" title={siteContent.notificationsPage.replyButton}>
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.707 3.293a1 1 0 010 1.414L5.414 7H11a7 7 0 017 7v2a1 1 0 11-2 0v-2a5 5 0 00-5-5H5.414l2.293 2.293a1 1 0 11-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                                                    </button>
                                                )}
                                                {n.status === 'pending' && (
                                                    <>
                                                        <button onClick={() => approveActivationOrder(n.id)} className="p-2 bg-green-500 text-white rounded hover:bg-green-600" title={siteContent.notificationsPage.approveButton}><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg></button>
                                                        <button onClick={() => setRejectingNotification(n)} className="p-2 bg-yellow-500 text-white rounded hover:bg-yellow-600" title={siteContent.notificationsPage.rejectButton}><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.365 8.365zm1.414-1.414L6.524 5.11a6 6 0 018.365 8.365zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" /></svg></button>
                                                    </>
                                                )}
                                                <button onClick={() => deleteAdminNotification(n.id)} className="p-2 bg-red-500 text-white rounded hover:bg-red-600" title={siteContent.notificationsPage.deleteButton}><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg></button>
                                            </div>
                                        </td>
                                    </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                 )}
                <RejectionModal
                    isOpen={!!rejectingNotification}
                    onClose={() => setRejectingNotification(null)}
                    onSubmit={(reason) => {
                        if (rejectingNotification) {
                            rejectActivationOrder(rejectingNotification.id, reason);
                        }
                        setRejectingNotification(null);
                    }}
                />
                <ReplyModal
                    isOpen={!!replyingNotification}
                    onClose={() => setReplyingNotification(null)}
                    onSubmit={(message) => {
                        if (replyingNotification) {
                            adminReplyToNotification(replyingNotification.id, message);
                        }
                        setReplyingNotification(null);
                    }}
                />
            </div>
        )
    }

    const UserView = () => {
        const notifications = getUserNotifications();
        return (
            <div>
                 <h1 className="text-4xl font-bold mb-8 text-slate-800 dark:text-slate-200">{siteContent.notificationsPage.userTitle}</h1>
                 {notifications.length === 0 ? (
                    <p className="text-center p-8 bg-slate-200/50 dark:bg-slate-700/50 rounded-lg">{siteContent.notificationsPage.noNotifications}</p>
                 ) : (
                    <div className="space-y-4">
                        {[...notifications].sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map(n => {
                            const messageParts = n.message.split('\n\nSubmitted Details:\n');
                            const hasDetails = messageParts.length > 1;

                            return (
                            <div key={n.id} className={`p-4 rounded-lg flex items-start gap-4 border-l-4 ${!n.read ? 'bg-white dark:bg-slate-700' : 'bg-slate-100 dark:bg-slate-800'}
                                ${n.status === 'approved' ? 'border-green-500' : n.status === 'rejected' ? 'border-red-500' : n.status === 'pending' ? 'border-yellow-500' : 'border-blue-500'}`}>
                                <div className="flex-grow">
                                    <div className="flex justify-between items-center">
                                        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">{n.title}</h3>
                                        {n.status && <StatusBadge status={n.status} />}
                                    </div>
                                    
                                    {n.orderId && (
                                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
                                            Order ID: <span className="font-mono bg-slate-200 dark:bg-slate-600 px-1.5 py-0.5 rounded">{n.orderId}</span>
                                        </p>
                                    )}

                                    {hasDetails ? (
                                        <>
                                            <p className="text-slate-600 dark:text-slate-400 mt-2">{messageParts[0]}</p>
                                            <div className="mt-3 bg-slate-100/50 dark:bg-slate-700/50 p-3 rounded-md border border-slate-200 dark:border-slate-600">
                                                <h4 className="font-semibold text-sm text-slate-700 dark:text-slate-300 mb-2">Submitted Details</h4>
                                                <ul className="space-y-1.5">
                                                    {messageParts[1].split('\n- ').filter(item => item.trim() !== '').map(item => {
                                                        const itemParts = item.split(': ');
                                                        const key = itemParts[0];
                                                        const value = itemParts.slice(1).join(': ');
                                                        return (
                                                            <li key={key} className="grid grid-cols-2 text-sm gap-x-4">
                                                                <span className="text-slate-500 dark:text-slate-400 font-medium truncate" title={key}>{key}</span>
                                                                <span className="font-semibold text-slate-800 dark:text-slate-200 text-right truncate" title={value}>{value}</span>
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            </div>
                                        </>
                                    ) : (
                                        <p className="text-slate-600 dark:text-slate-400 mt-2 whitespace-pre-wrap">{n.message}</p>
                                    )}
                                    
                                    {n.rejectionReason && (
                                        <div className="mt-2 p-3 bg-red-100 dark:bg-red-900/20 rounded-md border-l-4 border-red-500">
                                            <p className="text-sm font-semibold text-red-800 dark:text-red-200">Admin Comment:</p>
                                            <p className="text-sm text-red-700 dark:text-red-300 whitespace-pre-wrap">{n.rejectionReason}</p>
                                        </div>
                                    )}

                                    {n.adminReply && (
                                        <div className="mt-2 p-3 bg-blue-100 dark:bg-blue-900/20 rounded-md border-l-4 border-blue-500">
                                            <p className="text-sm font-semibold text-blue-800 dark:text-blue-200">Admin Reply:</p>
                                            <p className="text-sm text-blue-700 dark:text-blue-300 whitespace-pre-wrap">{n.adminReply}</p>
                                        </div>
                                    )}

                                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">{new Date(n.timestamp).toLocaleString()}</p>
                                </div>
                                <div className="flex gap-2">
                                    {!n.read && <button onClick={() => markUserNotificationAsRead(n.id)} className="p-2 text-slate-500 hover:text-green-600" title="Mark as read"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg></button>}
                                </div>
                            </div>
                        )})}
                    </div>
                 )}
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-6xl mx-auto bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg p-8 rounded-xl shadow-lg">
                <BackButton />
                {isAdmin ? <AdminView /> : <UserView />}
            </div>
        </div>
    );
};

export default NotificationsPage;
