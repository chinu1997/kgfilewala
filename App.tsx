
import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import CategoryPage from './pages/CategoryPage';
import CartPage from './pages/CartPage';
import PricingPage from './pages/PricingPage';
import AdminPage from './pages/AdminPage';
import DownloadsPage from './pages/DownloadsPage';
import RecentPage from './pages/RecentPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import Notification from './components/Notification';
import EditModal from './components/EditModal';
import UsersPage from './pages/UsersPage';
import WhatsAppButton from './components/WhatsAppButton';
import NavItemEditModal from './components/NavItemEditModal';
import ToolsPage from './pages/ToolsPage';
import NotificationsPage from './pages/NotificationsPage';
import ImeiOrderPage from './pages/ImeiOrderPage';
import OurUsersPage from './pages/OurUsersPage';

// Inner component to access context
const ThemedApp = () => {
  const { theme } = useAppContext();
  
  return (
    <div 
      className={`min-h-screen flex flex-col font-['Poppins',_sans-serif] ${theme === 'dark' ? 'dark bg-slate-900 text-slate-300' : 'bg-[#F0F2F5] text-slate-800'}`}
    >
      <Header />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/category/:categoryId" element={<CategoryPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/recent" element={<RecentPage />} />
          <Route path="/downloads" element={<DownloadsPage />} />
          <Route path="/admin" element={<AdminPage />} /> 
          <Route path="/tools" element={<ToolsPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/our-users" element={<OurUsersPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/imei-order" element={<ImeiOrderPage />} />
        </Routes>
      </main>
      <Footer />
      <Notification />
      <EditModal />
      <WhatsAppButton />
    </div>
  );
}


function App() {
  return (
    <AppProvider>
      <HashRouter>
        <ThemedApp />
      </HashRouter>
    </AppProvider>
  );
}

export default App;