
import React, { useState, useEffect, useRef, ChangeEvent } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import Editable from './Editable';
import NavItemEditModal from './NavItemEditModal';
import type { AdminNotification } from '../types';

const Header = () => {
  const { 
    user, logout, isAdmin, isEditMode, toggleEditMode, siteContent, updateSiteContent, 
    deleteNavLink, reorderNavLinks, 
    getAdminNotifications, 
    getUserNotifications,
    theme, toggleTheme,
  } = useAppContext();
  
  const navigate = useNavigate();
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isNavModalOpen, setNavModalOpen] = useState(false);
  const [editingNavItem, setEditingNavItem] = useState(null);

  // --- Drag and Drop State ---
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const handleEditNav = (item: any) => {
    setEditingNavItem(item);
    setNavModalOpen(true);
  };

  const handleAddNav = () => {
    setEditingNavItem(null);
    setNavModalOpen(true);
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const handleLogoUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateSiteContent('header.logoUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // --- Drag and Drop Handlers ---
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    dragItem.current = index;
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    dragOverItem.current = index;
  };

  const handleDrop = () => {
    if (dragItem.current !== null && dragOverItem.current !== null && dragItem.current !== dragOverItem.current) {
      reorderNavLinks(dragItem.current, dragOverItem.current);
    }
    dragItem.current = null;
    dragOverItem.current = null;
  };

  const handleDragEnd = () => {
    dragItem.current = null;
    dragOverItem.current = null;
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); // Necessary to allow dropping
  };


  const activeLinkClass = 'text-cyan-400 font-semibold';
  const inactiveLinkClass = 'text-gray-300 hover:text-white';
  const linkBaseClass = 'px-3 py-2 transition-colors duration-300';

  const logoUrl = siteContent?.header?.logoUrl;
  const adminNotifications = getAdminNotifications();
  const adminUnreadCount = adminNotifications.filter(n => !n.read).length;

  const userNotifications = getUserNotifications();
  const userUnreadCount = userNotifications.filter(n => !n.read).length;


  return (
    <>
      <NavItemEditModal 
        isOpen={isNavModalOpen} 
        onClose={() => setNavModalOpen(false)} 
        navItem={editingNavItem} 
      />
      <header className="bg-[#2a2d34] dark:bg-[#32363e] text-white shadow-lg relative z-50">
        <div className="container mx-auto px-4 flex justify-between items-center py-3">
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <Link to="/">
                <img src={logoUrl} alt="Site Logo" className="h-10 max-w-48 object-contain"/>
              </Link>
            ) : (
              <Link to="/">
                <Editable as="span" contentKey="header.title" className="text-2xl font-black tracking-wider bg-gradient-to-r from-red-500 via-orange-400 to-yellow-300 bg-clip-text text-transparent" />
              </Link>
            )}
            {isEditMode && (
              <>
                <button onClick={handleLogoUploadClick} className="text-xs bg-blue-500 hover:bg-blue-600 px-2 py-1 rounded">
                  Upload Logo
                </button>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                <button onClick={handleAddNav} className="bg-green-500 text-white rounded-full flex items-center justify-center h-6 w-6 hover:bg-green-600" title="Add Nav Item">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
                </button>
              </>
            )}
          </div>
          
          <nav 
            className="hidden md:flex items-center space-x-1 text-md font-medium"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            {(siteContent?.nav || []).map((item: any, index: number) => {
              if (item.requiresNoUser && user) return null;

              return (
                <div 
                  key={item.id} 
                  className={`relative group flex items-center rounded-md transition-all ${isEditMode ? 'cursor-move' : ''}`}
                  draggable={isEditMode}
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragEnter={(e) => handleDragEnter(e, index)}
                >
                  <NavLink to={item.path} className={({ isActive }) => `${linkBaseClass} ${isActive ? activeLinkClass : inactiveLinkClass}`}>
                    <Editable contentKey={`nav.${index}.text`} as="span"/>
                  </NavLink>
                  {isEditMode && (
                    <div className="flex items-center ml-1 opacity-0 group-hover:opacity-100 transition-opacity absolute -right-8 top-1/2 -translate-y-1/2 bg-[#3b3e47] p-1 rounded-md">
                      <button onClick={() => handleEditNav(item)} className="p-1 text-blue-300 hover:text-white" title="Edit Nav Item">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                      </button>
                      <button onClick={() => deleteNavLink(item.id)} className="p-1 text-red-400 hover:text-red-300" title="Delete Nav Item">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-4">
             <button onClick={toggleTheme} className="p-2 rounded-full text-gray-300 hover:text-white hover:bg-slate-700 transition-colors">
              {theme === 'light' ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              )}
            </button>
            {isAdmin && (
              <Link to="/notifications" className="relative text-gray-300 hover:text-white p-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                {adminUnreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-white text-xs items-center justify-center">{adminUnreadCount}</span>
                    </span>
                )}
              </Link>
            )}
            {user && !isAdmin && (
              <Link to="/notifications" className="relative text-gray-300 hover:text-white p-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                {userUnreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-cyan-500 text-white text-xs items-center justify-center">{userUnreadCount}</span>
                    </span>
                )}
              </Link>
            )}
            {isAdmin && (
              <button
                onClick={toggleEditMode}
                className={`font-semibold py-2 px-4 rounded-lg transition-colors text-sm ${isEditMode ? 'bg-red-500 hover:bg-red-600' : 'bg-green-600 hover:bg-green-700'}`}
              >
                {isEditMode ? 'Finish Editing' : 'Edit Site'}
              </button>
            )}
            {user && (
              <div className="relative" ref={dropdownRef}>
                <button onClick={() => setDropdownOpen(!isDropdownOpen)} className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  <span className='font-semibold hidden sm:inline'><Editable contentKey="header.walletLabel" as="span"/></span>
                </button>
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-lg shadow-xl py-2 z-50 border border-gray-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
                    <div className="px-4 py-2 border-b dark:border-slate-700">
                      <p className="font-bold truncate">{user.email}</p>
                      <p className="text-sm text-cyan-500 font-semibold">₹{user.wallet.balance.toFixed(2)}</p>
                    </div>
                    <NavLink to="/profile" onClick={() => setDropdownOpen(false)} className="block w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-slate-700"><Editable contentKey="header.dropdown.profile" as="span"/></NavLink>
                    <NavLink to="/downloads" onClick={() => setDropdownOpen(false)} className="block w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-slate-700"><Editable contentKey="header.dropdown.downloads" as="span"/></NavLink>
                    <NavLink to="/cart" onClick={() => setDropdownOpen(false)} className="block w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-slate-700"><Editable contentKey="header.dropdown.cart" as="span"/></NavLink>
                    {isAdmin && <NavLink to="/users" onClick={() => setDropdownOpen(false)} className="block w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-slate-700"><Editable contentKey="header.dropdown.manageUsers" as="span"/></NavLink>}
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 font-semibold"><Editable contentKey="header.dropdown.logout" as="span"/></button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;
