
import React, { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import BackButton from '../components/BackButton';
import Editable from '../components/Editable';

const ProfilePage = () => {
  const { user, updateProfile, notification, siteContent } = useAppContext();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.profile.name || '');
  const [bio, setBio] = useState(user?.profile.bio || '');

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateProfile(name, bio);
  };

  if (!user) {
    return <div className="text-center text-2xl p-8">Loading...</div>;
  }
  
  const transactions = user.transactionHistory || [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg p-8 rounded-xl shadow-lg">
        <BackButton />
        <h1 className="text-4xl font-bold mb-8 border-b-2 border-cyan-500 pb-4 text-slate-800 dark:text-slate-200">
          <Editable contentKey="profilePage.title" as="span" />
        </h1>

        {notification && <div className="bg-green-500/10 border border-green-500/30 text-green-800 dark:text-green-300 p-3 rounded-md mb-6">{notification.message}</div>}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1 bg-slate-200/50 dark:bg-slate-700/50 p-6 rounded-lg">
              <div className="text-center">
                  <img src={`https://i.pravatar.cc/150?u=${user.id}`} alt="Profile" className="w-32 h-32 rounded-full mx-auto mb-4 border-4 border-cyan-500"/>
                  <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-200">{user.profile.name || user.email}</h2>
                  <p className="text-slate-500 dark:text-slate-400">{user.email}</p>
                  <div className="mt-6 bg-white/80 dark:bg-slate-600/80 p-4 rounded-lg">
                      <p className="text-lg text-slate-600 dark:text-slate-300"><Editable contentKey="profilePage.balanceLabel" as="span" /></p>
                      <p className="text-4xl font-bold text-cyan-500">₹{user.wallet.balance.toFixed(2)}</p>
                  </div>
              </div>
          </div>

          <div className="md:col-span-2 bg-slate-200/50 dark:bg-slate-700/50 p-6 rounded-lg">
            <h3 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-200">
              <Editable contentKey="profilePage.updateInfoTitle" as="span" />
            </h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-600 dark:text-slate-400">
                  <Editable contentKey="profilePage.fullNameLabel" as="span" />
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full p-3 rounded-md bg-white/80 dark:bg-slate-600/80 border-2 border-slate-300/50 dark:border-slate-500/50 focus:border-cyan-500 focus:ring-cyan-500 transition-all text-slate-800 dark:text-slate-200"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label htmlFor="bio" className="block text-sm font-medium text-slate-600 dark:text-slate-400">
                  <Editable contentKey="profilePage.bioLabel" as="span" />
                </label>
                <textarea
                  id="bio"
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1 block w-full p-3 rounded-md bg-white/80 dark:bg-slate-600/80 border-2 border-slate-300/50 dark:border-slate-500/50 focus:border-cyan-500 focus:ring-cyan-500 transition-all text-slate-800 dark:text-slate-200"
                  placeholder="Tell us a little about yourself"
                />
              </div>
              <div>
                <button type="submit" className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg transition-colors text-lg">
                  <Editable contentKey="profilePage.saveChangesButton" as="span" />
                </button>
              </div>
            </form>
          </div>
        </div>
        
        {/* Transaction History */}
        <div className="mt-10 bg-slate-200/50 dark:bg-slate-700/50 p-6 rounded-lg">
            <h3 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-200">
              <Editable contentKey="profilePage.transactionsTitle" as="span" />
            </h3>
            {transactions.length > 0 ? (
                <div className="overflow-x-auto max-h-96">
                    <table className="w-full text-left">
                        <thead className="bg-slate-300 dark:bg-slate-600 text-slate-600 dark:text-slate-300 uppercase text-sm sticky top-0">
                            <tr>
                                <th className="p-3">Date</th>
                                <th className="p-3">Description</th>
                                <th className="p-3 text-right">Amount (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-300/50 dark:divide-slate-600/50">
                            {transactions.map(tx => (
                                <tr key={tx.id} className="hover:bg-slate-300/40 dark:hover:bg-slate-600/40">
                                    <td className="p-3 text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap">{new Date(tx.timestamp).toLocaleString()}</td>
                                    <td className="p-3 text-slate-700 dark:text-slate-300">{tx.description}</td>
                                    <td className={`p-3 text-right font-semibold whitespace-nowrap ${tx.amount > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {tx.amount > 0 ? `+${tx.amount.toFixed(2)}` : tx.amount.toFixed(2)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="text-center text-slate-500 dark:text-slate-400 py-6">You have no transactions yet.</p>
            )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;