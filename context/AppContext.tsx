
import React, { createContext, useState, useEffect, useContext, useCallback, ReactNode } from 'react';
import type { User, Product, CartItem, Category, BalancePackage, DownloadRecord, AdminNotification, UserNotification, Transaction, TransactionType, InputField } from '../types';
import { INITIAL_CATEGORIES, ADMIN_EMAIL, INITIAL_BALANCE_PACKAGES, INITIAL_PRODUCTS } from '../constants';
import { INITIAL_SITE_CONTENT } from '../siteContent';

// Helper for deep object property access
const getNestedValue = (obj: any, path: string) => path.split('.').reduce((acc, part) => acc && acc[part], obj);

// Helper for deep object property setting
const setNestedValue = (obj: any, path: string, value: any) => {
    const keys = path.split('.');
    const lastKey = keys.pop() as string;
    const lastObj = keys.reduce((acc, key) => acc[key] = acc[key] || {}, obj);
    lastObj[lastKey] = value;
};

// --- Define API URL ---
const API_URL = 'http://localhost:3001/api';


interface AppContextType {
  user: User | null;
  isAdmin: boolean;
  products: Product[];
  categories: Category[];
  login: (email: string, pass: string) => Promise<boolean>;
  logout: () => void;
  register: (email: string, pass: string, mobileNumber: string) => Promise<boolean>;
  checkUserExists: (email: string, mobileNumber: string) => boolean;
  updateProfile: (name: string, bio: string) => void;
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  checkout: () => boolean;
  hasPurchased: (productId: string) => boolean;
  
  // Site Content Management
  isEditMode: boolean;
  toggleEditMode: () => void;
  siteContent: any;
  updateSiteContent: (path: string, value: any) => void;

  // Global Notification System
  notification: { message: string; type: 'success' | 'error' } | null;
  setNotification: (message: string, type?: 'success' | 'error') => void;
  clearNotification: () => void;
  
  // Editing Modal Control
  editingContent: { path: string; value: string } | null;
  startEditing: (path: string, value: string) => void;
  finishEditing: () => void;

  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  addToRecents: (productId: string) => void;
  anonymousRecents: string[]; // For public users
  createCategory: (name: string, description: string, parentId: string) => void;
  createProduct: (productData: Omit<Product, 'id' | 'views' | 'downloads' | 'rating' | 'date'>) => void;
  updateProduct: (productData: Product) => void;
  deleteProduct: (productId: string) => void;
  updateCategory: (categoryData: Category) => void;
  initiateDownload: (product: Product) => void;

  // Balance packages and purchasing
  balancePackages: BalancePackage[];
  updateBalancePackage: (packageData: BalancePackage) => void;
  addFunds: (pkg: BalancePackage) => void;

  // Admin User Management
  getAllUsers: () => User[];
  adminUpdateUser: (userId: string, email: string, password: string) => void;
  adminAdjustUserBalance: (userId: string, amount: number, reason: string) => void;
  adminToggleUserBlockStatus: (userId: string) => void;
  adminDeleteUser: (userId: string) => void;

  // Nav Link Management
  addNavLink: (text: string, path: string) => void;
  updateNavLink: (navItem: {id: string, text: string, path: string}) => void;
  deleteNavLink: (navItemId: string) => void;
  reorderNavLinks: (startIndex: number, endIndex: number) => void;

  // Activation Order & Notifications
  placeActivationOrder: (category: Category, orderDetails: any) => void;
  approveActivationOrder: (notificationId: string) => void;
  rejectActivationOrder: (notificationId: string, reason: string) => void;
  adminReplyToNotification: (notificationId: string, replyMessage: string) => void;
  deleteAdminNotification: (notificationId: string) => void;
  getAdminNotifications: () => AdminNotification[];
  markAdminNotificationAsRead: (notificationId: string) => void;
  clearAdminNotifications: () => void;

  // IMEI Order
  placeImeiOrder: (orderDetails: any) => void;
  
  // User Notifications
  getUserNotifications: () => UserNotification[];
  markUserNotificationAsRead: (notificationId: string) => void;
  deleteUserNotification: (notificationId: string) => void;
  clearUserNotifications: () => void;

  // Theme
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper functions to interact with localStorage
const getLocalStorage = <T,>(key: string, defaultValue: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage key “${key}”:`, error);
    return defaultValue;
  }
};

const setLocalStorage = <T,>(key: string, value: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error)
    {
    console.error(`Error writing to localStorage key “${key}”:`, error);
  }
};


export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('currentUser');
    return token && userData ? JSON.parse(userData) : null;
  });
  const [cart, setCart] = useState<CartItem[]>(getLocalStorage('cart', []));
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>(() => getLocalStorage('categories', INITIAL_CATEGORIES));
  const [balancePackages, setBalancePackages] = useState<BalancePackage[]>(() => getLocalStorage('balancePackages', INITIAL_BALANCE_PACKAGES));
  const [anonymousRecents, setAnonymousRecents] = useState<string[]>(() => getLocalStorage('anonymousRecents', []));
  const [allUsers, setAllUsers] = useState<Record<string, User>>(() => getLocalStorage('users', {}));
  const [adminNotifications, setAdminNotifications] = useState<AdminNotification[]>(() => getLocalStorage('adminNotifications', []));

  // --- New State for Live Editing and Content ---
  const [isEditMode, setIsEditMode] = useState(false);
  const [siteContent, setSiteContent] = useState<any>(() => {
    const storedContent = getLocalStorage('siteContent', INITIAL_SITE_CONTENT);
    // Safely handle legacy 'backgroundImage' property with a type assertion to prevent type errors and potential runtime errors.
    const heroAsAny = storedContent?.home?.hero as any;
    if (heroAsAny && heroAsAny.backgroundImage && typeof heroAsAny.backgroundImage === 'string') {
        heroAsAny.backgroundImages = [heroAsAny.backgroundImage];
        delete heroAsAny.backgroundImage;
    }
    return storedContent;
  });
  const [notification, setInternalNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [editingContent, setEditingContent] = useState<{ path: string; value: string } | null>(null);
  
  // --- Theme State ---
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getLocalStorage('theme', 'light'));

  const isAdmin = user?.email === ADMIN_EMAIL;
  
  // --- Data Fetching from Backend ---
  useEffect(() => {
    const fetchProducts = async () => {
        try {
            const response = await fetch(`${API_URL}/products`);
            if (!response.ok) {
                throw new Error(`Server responded with ${response.status}: ${response.statusText}`);
            }
            const data = await response.json();
            setAllUsers(data);
            setLocalStorage('products', data); // Cache the latest products
        } catch (error) {
            console.error("Backend fetch failed:", error);
            setNotification('Could not connect to server. Displaying cached data.', 'error');
            // Fallback strategy: Load from localStorage cache, then from initial constants.
            const cachedProducts = getLocalStorage('products', INITIAL_PRODUCTS);
            setAllUsers(cachedProducts);
            
            // If the cache was empty and we're using initial data, prime the cache.
            if (!localStorage.getItem('products')) {
                setLocalStorage('products', INITIAL_PRODUCTS);
            }
        }
    };
    fetchProducts();
  }, []);

  

  useEffect(() => {
    // Seed data if not present (for non-backend data)
    if (!localStorage.getItem('siteContent')) setLocalStorage('siteContent', INITIAL_SITE_CONTENT);
    if (!localStorage.getItem('balancePackages')) setLocalStorage('balancePackages', INITIAL_BALANCE_PACKAGES);
    if (!localStorage.getItem('adminNotifications')) setLocalStorage('adminNotifications', []);

    // Manage categories and data migrations
    let cats = getLocalStorage<Category[]>('categories', INITIAL_CATEGORIES);
    let catsUpdated = false;
    cats = (Array.isArray(cats) ? cats : []).filter(cat => cat && typeof cat === 'object' && !Array.isArray(cat)).map(cat => {
        if (cat.activationForm && typeof cat.activationForm === 'object' && !Array.isArray(cat.activationForm) && !('customFields' in cat.activationForm)) {
            console.log(`Migrating activation form for category: ${cat.name}`);
            catsUpdated = true;
            return {
                ...cat,
                activationForm: {
                    ...(cat.activationForm as any),
                    customFields: [
                        { id: `field-${Date.now()}-1`, name: 'email', label: 'Enter Email', placeholder: 'your@email.com', type: 'email', enabled: true },
                        { id: `field-${Date.now()}-2`, name: 'username', label: 'Enter USERNAME', placeholder: 'Enter Username', type: 'text', enabled: true },
                        { id: `field-${Date.now()}-3`, name: 'password', label: 'Enter Password', placeholder: 'Enter Password', type: 'password', enabled: true },
                    ]
                }
            };
        }
        return cat;
    });
    
    if (catsUpdated) {
        setLocalStorage('categories', cats);
    }
    setCategories(cats);
  }, []);

  // --- Theme Effect ---
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(theme === 'dark' ? 'light' : 'dark');
    root.classList.add(theme);
    setLocalStorage('theme', theme);
  }, [theme]);


  useEffect(() => { setLocalStorage('currentUser', user); }, [user]);
  useEffect(() => { setLocalStorage('cart', cart); }, [cart]);
  useEffect(() => { setLocalStorage('categories', categories); }, [categories]);
  useEffect(() => { setLocalStorage('balancePackages', balancePackages); }, [balancePackages]);
  useEffect(() => { setLocalStorage('siteContent', siteContent); }, [siteContent]);
  useEffect(() => { setLocalStorage('anonymousRecents', anonymousRecents); }, [anonymousRecents]);
  useEffect(() => { setLocalStorage('users', allUsers); }, [allUsers]);
  useEffect(() => { setLocalStorage('adminNotifications', adminNotifications); }, [adminNotifications]);

  // --- Theme Toggle Function ---
  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  // --- New Notification System ---
  const setNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setInternalNotification({ message, type });
    setTimeout(() => {
      setInternalNotification(null);
    }, 4000);
  };

  const clearNotification = () => {
    setInternalNotification(null);
  };

  // --- New Live Editing Functions ---
  const toggleEditMode = () => {
    if (isAdmin) setIsEditMode(prev => !prev);
  };
  
  const updateSiteContent = (path: string, value: any) => {
    const newContent = JSON.parse(JSON.stringify(siteContent)); // Deep copy
    setNestedValue(newContent, path, value);
    setSiteContent(newContent);
    setNotification('Content updated!', 'success');
  };
  
  const startEditing = (path: string, value: string) => {
    setEditingContent({ path, value });
  };

  const finishEditing = () => {
    setEditingContent(null);
  };
  
  // --- New Auth Functions ---
  const login = async (email: string, pass: string): Promise<boolean> => {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: pass }),
        });
        const data = await response.json();

        if (!response.ok) {
            setNotification(data.message || 'Login failed.', 'error');
            return false;
        }

        localStorage.setItem('token', data.token);
        setUser(data.user);
        setNotification('Login successful!');
        return true;
    } catch (error) {
        setNotification('Could not connect to the server.', 'error');
        return false;
    }
  };

  const register = async (email: string, pass: string, mobileNumber: string): Promise<boolean> => {
    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: pass, mobileNumber, name: '' }),
        });
        const data = await response.json();

        if (!response.ok) {
            setNotification(data.message || 'Registration failed.', 'error');
            return false;
        }
        
        localStorage.setItem('token', data.token);
        setUser(data.user);
        setNotification('Registration successful! You received a bonus balance of ₹25.');
        return true;
    } catch (error) {
        setNotification('Could not connect to the server.', 'error');
        return false;
    }
  };
  
  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    setCart([]);
    setIsEditMode(false); // Turn off edit mode on logout
    setLocalStorage('cart', []);
    setNotification('You have been logged out.');
  };

  const checkUserExists = (email: string, mobileNumber: string): boolean => {
    // This check should now be handled by the backend during registration.
    // The UI can show the error message returned from the API.
    // For now, we'll keep a simple client-side placeholder check.
    const users = (Object.values(allUsers) as User[]);
    if (users.some(u => u.email === email)) {
        setNotification('A user with this email already exists.', 'error');
        return true;
    }
    if (users.some(u => u.mobileNumber === mobileNumber)) {
        setNotification('A user with this mobile number already exists.', 'error');
        return true;
    }
    return false;
  };
  

  const updateProfile = (name: string, bio: string) => {
    // TODO: This needs to be a call to a backend endpoint: PUT /api/users/profile
    if (!user) return;
    const updatedUser = { 
        ...user, 
        profile: { 
            ...user.profile,
            name,
            bio 
        } 
    };
    setUser(updatedUser);
    setAllUsers(prev => ({ ...prev, [user.id]: updatedUser })); // Continue to update local cache for now
    setNotification('Profile updated successfully.');
  };

  const addToCart = (product: Product) => {
    if (cart.some(item => item.id === product.id)) {
      setNotification('This item is already in your cart.', 'error');
      return;
    }
    setCart(prevCart => [...prevCart, product]);
    setNotification(`${product.name} added to cart.`);
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
    setNotification('Item removed from cart.');
  };

  const clearCart = () => { setCart([]); };

  const checkout = (): boolean => {
    // TODO: This needs to be a call to a backend endpoint: POST /api/checkout
    if (!user) {
        setNotification('You must be logged in to checkout.', 'error');
        return false;
    }
    const totalPrice = cart.reduce((sum, item) => sum + item.price, 0);
    if (user.wallet.balance < totalPrice) {
      setNotification('Not enough balance to complete the purchase.', 'error');
      return false;
    }

    const newPurchasedIds = cart.map(item => item.id);
    const allIds = [...newPurchasedIds, ...user.visitedProductIds];
    const uniqueIds = [...new Set(allIds)];
    
    const newTransaction: Transaction = {
      id: `txn-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'purchase',
      amount: -totalPrice,
      description: `Purchased ${cart.length} item(s) from cart.`
    };

    const updatedUser: User = {
      ...user,
      wallet: { balance: user.wallet.balance - totalPrice },
      purchasedProductIds: [...user.purchasedProductIds, ...newPurchasedIds],
      visitedProductIds: uniqueIds.slice(0, 10),
      transactionHistory: [newTransaction, ...(user.transactionHistory || [])],
    };

    setUser(updatedUser);
    setAllUsers(prev => ({ ...prev, [user.id]: updatedUser }));
    setCart([]);
    setNotification('Purchase successful! Your downloads are available.');
    return true;
  };

  const hasPurchased = (productId: string): boolean => {
    return user?.purchasedProductIds.includes(productId) ?? false;
  };
  
  const addFunds = (pkg: BalancePackage) => {
    if (!user) {
      setNotification('You must be logged in to add funds.', 'error');
      return;
    }
    // This is a simulation. In a real app, this would be handled by an admin or payment gateway callback.
    // For now, we use adminAdjustUserBalance to simulate this.
    adminAdjustUserBalance(user.id, pkg.amount, `Added funds via balance package.`);
    setNotification(`₹${pkg.amount} has been successfully added to your wallet!`);
  };

  const updateBalancePackage = (packageData: BalancePackage) => {
    if (!isAdmin) return;
    setBalancePackages(prev => prev.map(p => p.id === packageData.id ? packageData : p));
    setNotification('Pricing package updated successfully.');
  };

  const addToRecents = useCallback((productId: string) => {
    if (user) {
      const updatedUser = { ...user };
      const filteredVisited = updatedUser.visitedProductIds.filter(id => id !== productId);
      const newVisited = [productId, ...filteredVisited].slice(0, 10);
      updatedUser.visitedProductIds = newVisited;
      setUser(updatedUser);
      setAllUsers(prev => ({...prev, [user.id]: updatedUser}));
    } else {
      setAnonymousRecents(prevRecents => {
        const filtered = prevRecents.filter(id => id !== productId);
        return [productId, ...filtered].slice(0, 10);
      });
    }
  }, [user]);

  const toggleFavorite = useCallback((productId: string) => {
    // TODO: This should be a POST /api/users/favorites endpoint
    if (!user) {
      setNotification('Please log in to manage favorites.', 'error');
      return;
    }
    const updatedUser = { ...user };
    const isFavorited = updatedUser.favoriteProductIds.includes(productId);
    if (isFavorited) {
      updatedUser.favoriteProductIds = updatedUser.favoriteProductIds.filter(id => id !== productId);
      setNotification('Removed from favorites.');
    } else {
      updatedUser.favoriteProductIds.push(productId);
      setNotification('Added to favorites.');
    }
    setUser(updatedUser);
    setAllUsers(prev => ({...prev, [user.id]: updatedUser}));
  }, [user, setNotification]);

  const isFavorite = useCallback((productId: string): boolean => {
    return user?.favoriteProductIds.includes(productId) ?? false;
  }, [user]);
  
  const initiateDownload = (product: Product) => {
    // TODO: This should be a POST /api/downloads endpoint
    if (!user) {
        setNotification('You must be logged in to download.', 'error');
        return;
    }
    
    if (!user.purchasedProductIds.includes(product.id)) {
        setNotification('You have not purchased this item.', 'error');
        return;
    }

    const updatedUser = { ...user };
    if (!updatedUser.downloadTimers) {
        updatedUser.downloadTimers = {};
    }

    const expiryTime = updatedUser.downloadTimers[product.id] || 0;
    const isTimerActive = expiryTime > Date.now();

    if (!isTimerActive) {
      const hasBeenDownloadedOnce = !!expiryTime;

      if (hasBeenDownloadedOnce) {
          if (updatedUser.wallet.balance < product.price) {
              setNotification(`Not enough balance to re-download. You need ₹${product.price}.`, 'error');
              return;
          }
          updatedUser.wallet.balance -= product.price;
          
          const newTransaction: Transaction = {
            id: `txn-${Date.now()}`,
            timestamp: new Date().toISOString(),
            type: 'purchase',
            amount: -product.price,
            description: `Re-downloaded: ${product.name}`
          };
          updatedUser.transactionHistory = [newTransaction, ...(user.transactionHistory || [])];
          
          setNotification(`Re-download successful. ₹${product.price} deducted.`);
      } else {
          setNotification('Download link is active for 6 hours.');
      }

      const SIX_HOURS_IN_MS = 6 * 60 * 60 * 1000;
      updatedUser.downloadTimers[product.id] = Date.now() + SIX_HOURS_IN_MS;
    }
    
    const newDownloadRecord: DownloadRecord = {
        productId: product.id,
        productName: product.name,
        downloadedAt: new Date().toISOString(),
    };
    if (!updatedUser.downloadHistory) {
        updatedUser.downloadHistory = [];
    }
    updatedUser.downloadHistory.unshift(newDownloadRecord);

    setUser(updatedUser);
    setAllUsers(prev => ({...prev, [user.id]: updatedUser}));
    window.open(product.downloadLink, '_blank');
  };

  // --- Functions below still use localStorage and would need to be migrated to the backend ---

  const createCategory = (name: string, description: string, parentId: string) => {
    if (!isAdmin) return;
    const newCategory: Category = { id: `cat-${Date.now()}`, name, description, parentId, imageUrl: 'folder' };
    setCategories(prev => [...prev, newCategory]);
    setNotification('New folder created successfully.');
  };

  const updateCategory = (categoryData: Category) => {
    if (!isAdmin) return;
    setCategories(prev => prev.map(c => c.id === categoryData.id ? categoryData : c));
    setNotification('Folder updated successfully.');
  };

  const createProduct = (productData: Omit<Product, 'id' | 'views' | 'downloads' | 'rating' | 'date'>) => {
    if (!isAdmin) return;
    const newProduct: Product = { ...productData, id: `prod-${Date.now()}`, date: new Date().toISOString().split('T')[0], views: 0, downloads: 0, rating: 0 };
    setProducts(prev => [newProduct, ...prev]);
    setNotification('New file/link added successfully.');
  };

  const updateProduct = (productData: Product) => {
    if (!isAdmin) return;
    setProducts(prev => prev.map(p => p.id === productData.id ? productData : p));
    setNotification('File/link updated successfully.');
  };

  const deleteProduct = (productId: string) => {
    if (!isAdmin) return;
    setProducts(prev => prev.filter(p => p.id !== productId));
    setNotification('File/link deleted successfully.');
  };

  const getAllUsers = (): User[] => {
    return (Object.values(allUsers) as User[]).filter(u => u.email !== ADMIN_EMAIL);
  };

  const adminUpdateUser = (userId: string, email: string, password: string) => {
    if (!isAdmin) return;
    const userToUpdate = allUsers[userId];
    if (!userToUpdate) return;
    
    const emailExists = (Object.values(allUsers) as User[]).some(u => u.email === email && u.id !== userId);
    if (emailExists) {
        setNotification('This email is already in use by another account.', 'error');
        return;
    }

    const updatedUser = { ...userToUpdate, email, password };
    setAllUsers(prev => ({ ...prev, [userId]: updatedUser }));
    setNotification('User credentials updated successfully.');
  };

  const adminAdjustUserBalance = (userId: string, amount: number, reason: string) => {
    if (!isAdmin) return;
    const userToUpdate = allUsers[userId];
    if (!userToUpdate) return;
    
    const newBalance = Math.max(0, userToUpdate.wallet.balance + amount);
    
    const newTransaction: Transaction = {
      id: `txn-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'admin_adjustment',
      amount: amount,
      description: reason || `Admin adjustment.`
    };

    const updatedUser = { 
        ...userToUpdate, 
        wallet: { balance: newBalance },
        transactionHistory: [newTransaction, ...(userToUpdate.transactionHistory || [])]
    };

    setAllUsers(prev => ({ ...prev, [userId]: updatedUser }));
    setNotification(`₹${Math.abs(amount)} ${amount > 0 ? 'added' : 'removed'}.`);
  };

  const adminToggleUserBlockStatus = (userId: string) => {
    if (!isAdmin) return;
    const userToUpdate = allUsers[userId];
    if (!userToUpdate) return;
    
    const updatedUser = { ...userToUpdate, isBlocked: !userToUpdate.isBlocked };
    setAllUsers(prev => ({ ...prev, [userId]: updatedUser }));
    setNotification(`User has been ${updatedUser.isBlocked ? 'blocked' : 'unblocked'}.`);
  };

  const adminDeleteUser = (userId: string) => {
    if (!isAdmin) return;
    const userToDelete = allUsers[userId];
    if (!userToDelete || userToDelete.email === ADMIN_EMAIL) return;

    const newAllUsers = { ...allUsers };
    delete newAllUsers[userId];
    setAllUsers(newAllUsers);
    setNotification(`User ${userToDelete.email} has been deleted.`);
  };

  const addNavLink = (text: string, path: string) => {
    if (!isAdmin) return;
    const newLink = { id: `nav-${Date.now()}`, text, path, requiresNoUser: path === '/login' };
    const newContent = JSON.parse(JSON.stringify(siteContent));
    if (!newContent.nav) newContent.nav = [];
    newContent.nav.push(newLink);
    setSiteContent(newContent);
    setNotification('Navigation link added.');
  };

  const updateNavLink = (navItem: {id: string, text: string, path: string}) => {
    if (!isAdmin) return;
    const newContent = JSON.parse(JSON.stringify(siteContent));
    const index = newContent.nav.findIndex((item: any) => item.id === navItem.id);
    if (index !== -1) {
      newContent.nav[index] = { ...navItem, requiresNoUser: navItem.path === '/login' };
      setSiteContent(newContent);
      setNotification('Navigation link updated.');
    }
  };
  
  const deleteNavLink = (navItemId: string) => {
    if (!isAdmin) return;
    const newContent = JSON.parse(JSON.stringify(siteContent));
    newContent.nav = newContent.nav.filter((item: any) => item.id !== navItemId);
    setSiteContent(newContent);
    setNotification('Navigation link removed.');
  };

  const reorderNavLinks = (startIndex: number, endIndex: number) => {
    if (!isAdmin) return;
    
    const newContent = JSON.parse(JSON.stringify(siteContent));
    const nav = newContent.nav || [];
    const [removed] = nav.splice(startIndex, 1);
    nav.splice(endIndex, 0, removed);
    newContent.nav = nav;

    setSiteContent(newContent);
    setNotification('Navigation menu reordered.');
  };

    const generateOrderId = () => String(Math.floor(10000000 + Math.random() * 90000000));
  
    const placeImeiOrder = (orderDetails: any) => {
        if (!user) {
            setNotification('You must be logged in to place an order.', 'error');
            return;
        }

        const { quantity, price, title, ...formDetails } = orderDetails;
        const totalPrice = quantity * price;

        if (user.wallet.balance < totalPrice) {
            setNotification('You do not have enough balance for this order.', 'error');
            return;
        }

        const newTransaction: Transaction = {
            id: `txn-${Date.now()}`,
            timestamp: new Date().toISOString(),
            type: 'order',
            amount: -totalPrice,
            description: `Order: ${title} (Qty: ${quantity})`
        };
        
        const updatedUser: User = {
            ...user,
            wallet: { balance: user.wallet.balance - totalPrice },
            transactionHistory: [newTransaction, ...(user.transactionHistory || [])]
        };
        
        const orderId = generateOrderId();
        const adminMessage = `New IMEI order #${orderId} from ${user.email} for "${title}": Qty=${quantity}, Total=₹${totalPrice}`;
        const newAdminNotification: AdminNotification = {
            id: `notif-${Date.now()}`,
            message: adminMessage,
            timestamp: new Date().toISOString(),
            read: false,
            type: 'order',
            status: 'pending',
            userId: user.id,
            orderDetails: {
                ...formDetails,
                quantity,
                totalPrice,
                categoryName: title,
            },
            orderId,
        };
        setAdminNotifications(prev => [newAdminNotification, ...prev]);
        
        let detailsString = `Your order for "${title}" is pending approval. ₹${totalPrice.toFixed(2)} has been deducted from your wallet.\n\nSubmitted Details:\n- Quantity: ${quantity}`;
        let formFieldsConfig: InputField[] = [];
        try {
            formFieldsConfig = JSON.parse(siteContent.imeiOrderPage.formFieldsJSON);
        } catch (e) {
            console.error("Failed to parse form fields JSON from siteContent:", e);
        }
        for (const field of formFieldsConfig) {
            if (formDetails[field.name]) {
                const label = field.label || field.name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                detailsString += `\n- ${label}: ${formDetails[field.name]}`;
            }
        }

        const newUserNotification: UserNotification = {
            id: `user-notif-${Date.now() + 1}`,
            title: `Order #${orderId} Placed`,
            message: detailsString,
            timestamp: new Date().toISOString(),
            read: false,
            status: 'pending',
            type: 'order',
            orderId,
        };

        updatedUser.notifications = [newUserNotification, ...(updatedUser.notifications || [])];
        
        setUser(updatedUser);
        setAllUsers(prev => ({...prev, [user.id]: updatedUser}));

        setNotification(siteContent.imeiOrderPage.orderSuccessMessage || 'Order placed!', 'success');
    };

    const placeActivationOrder = (category: Category, orderDetails: any) => {
        if (!user) {
            setNotification('You must be logged in to place an order.', 'error');
            return;
        }
        const config = category.activationForm;
        if (!config) return;

        const totalPrice = orderDetails.quantity * config.pricePerUnit;

        if (user.wallet.balance < totalPrice) {
            setNotification('You do not have enough balance for this order.', 'error');
            return;
        }
        
        const newTransaction: Transaction = {
            id: `txn-${Date.now()}`,
            timestamp: new Date().toISOString(),
            type: 'order',
            amount: -totalPrice,
            description: `Order: ${category.name} (Qty: ${orderDetails.quantity})`
        };

        const updatedUser = { 
            ...user, 
            wallet: { balance: user.wallet.balance - totalPrice },
            transactionHistory: [newTransaction, ...(user.transactionHistory || [])]
        };

        const orderId = generateOrderId();
        const adminMessage = `New order #${orderId} from ${user.email} in "${category.name}": Qty=${orderDetails.quantity}, Total=₹${totalPrice}`;
        const newAdminNotification: AdminNotification = {
            id: `notif-${Date.now()}`,
            message: adminMessage,
            timestamp: new Date().toISOString(),
            read: false,
            type: 'order',
            status: 'pending',
            userId: user.id,
            orderDetails: { ...orderDetails, categoryName: category.name, totalPrice },
            orderId,
        };
        setAdminNotifications(prev => [newAdminNotification, ...prev]);
        
        const { quantity, ...formDetails } = orderDetails;
        let detailsString = `Your order for ${quantity} units is pending approval. ₹${totalPrice.toFixed(2)} has been deducted from your wallet.\n\nSubmitted Details:\n- Quantity: ${quantity}`;
        const customFields = config.customFields || [];
        for (const field of customFields) {
            if (formDetails[field.name]) {
                detailsString += `\n- ${field.label}: ${formDetails[field.name]}`;
            }
        }

        const newUserNotification: UserNotification = {
            id: `user-notif-${Date.now() + 1}`,
            title: `Order #${orderId} Placed`,
            message: detailsString,
            timestamp: new Date().toISOString(),
            read: false,
            status: 'pending',
            type: 'order',
            orderId,
        };

        if (!updatedUser.notifications) updatedUser.notifications = [];
        updatedUser.notifications.unshift(newUserNotification);
        
        setUser(updatedUser);
        setAllUsers(prev => ({...prev, [user.id]: updatedUser}));

        setNotification(siteContent.activationForm.orderSuccessMessage || 'Order placed!', 'success');
    };
    
    const approveActivationOrder = (notificationId: string) => {
        if (!isAdmin) return;
        
        const notification = adminNotifications.find(n => n.id === notificationId);
        if (!notification || !notification.userId || !notification.orderId) return;

        setAdminNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, status: 'approved', read: true } : n));
        
        const userToNotify = allUsers[notification.userId];
        if (userToNotify) {
            const updatedNotifications = (userToNotify.notifications || []).map((un): UserNotification => {
                if (un.orderId === notification.orderId) {
                    return {
                        ...un,
                        status: 'approved',
                        title: `Order #${un.orderId} Approved`,
                        read: false,
                        timestamp: new Date().toISOString(),
                    };
                }
                return un;
            });
            
            const updatedUser = { ...userToNotify, notifications: updatedNotifications };
            
            const newAllUsers = { ...allUsers, [userToNotify.id]: updatedUser };
            setAllUsers(newAllUsers);
            
            if(user && user.id === userToNotify.id) {
                setUser(updatedUser);
            }
        }
        setNotification('Order approved and user has been notified.');
    };

    const rejectActivationOrder = (notificationId: string, reason: string) => {
        if (!isAdmin) return;

        const notification = adminNotifications.find(n => n.id === notificationId);
        if (!notification || !notification.userId || !notification.orderId) return;

        const priceToRefund = notification.orderDetails?.totalPrice || 0;

        setAdminNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, status: 'rejected', read: true, rejectionReason: reason } : n));
        
        const userToNotify = allUsers[notification.userId];
        if (userToNotify) {
            const newTransaction: Transaction = {
                id: `txn-${Date.now()}`,
                timestamp: new Date().toISOString(),
                type: 'refund',
                amount: priceToRefund,
                description: `Refund for rejected order: ${notification.orderDetails.categoryName}`
            };

            const updatedNotifications = (userToNotify.notifications || []).map((un): UserNotification => {
                if (un.orderId === notification.orderId) {
                    return {
                        ...un,
                        status: 'rejected',
                        title: `Order #${un.orderId} Rejected`,
                        rejectionReason: reason,
                        read: false,
                        timestamp: new Date().toISOString(),
                    };
                }
                return un;
            });
            
            const updatedUser = { ...userToNotify };
            updatedUser.wallet.balance += priceToRefund;
            updatedUser.notifications = updatedNotifications;
            updatedUser.transactionHistory = [newTransaction, ...(updatedUser.transactionHistory || [])];
            
            const newAllUsers = { ...allUsers, [userToNotify.id]: updatedUser };
            setAllUsers(newAllUsers);
            
            if(user && user.id === userToNotify.id) {
                setUser(updatedUser);
            }
        }
        setNotification('Order rejected, balance refunded, and user notified.');
    };

    const adminReplyToNotification = (notificationId: string, replyMessage: string) => {
        if (!isAdmin) return;

        const notification = adminNotifications.find(n => n.id === notificationId);
        if (!notification || !notification.userId || !notification.orderId) return;

        setAdminNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, isReplied: true, read: true } : n));
        
        const userToNotify = allUsers[notification.userId];
        if (userToNotify) {
            const updatedNotifications = (userToNotify.notifications || []).map(un => {
                if (un.orderId === notification.orderId) {
                    return {
                        ...un,
                        adminReply: replyMessage,
                        title: `Reply for Order #${un.orderId}`,
                        read: false,
                        timestamp: new Date().toISOString(),
                    };
                }
                return un;
            });
            
            const updatedUser = { ...userToNotify, notifications: updatedNotifications };
            
            const newAllUsers = { ...allUsers, [userToNotify.id]: updatedUser };
            setAllUsers(newAllUsers);
            
            if(user && user.id === userToNotify.id) {
                setUser(updatedUser);
            }
        }
        setNotification('Reply sent to user.');
    };

    const deleteAdminNotification = (notificationId: string) => {
        if (!isAdmin) return;
        setAdminNotifications(prev => prev.filter(n => n.id !== notificationId));
        setNotification('Notification deleted.');
    };

  const getAdminNotifications = (): AdminNotification[] => {
    return adminNotifications;
  };
  
  const markAdminNotificationAsRead = (notificationId: string) => {
    setAdminNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n));
  };
  
  const clearAdminNotifications = () => {
    setAdminNotifications([]);
  };

  const getUserNotifications = (): UserNotification[] => {
      return user?.notifications || [];
  };

  const markUserNotificationAsRead = (notificationId: string) => {
      if (!user) return;
      const updatedUser = { ...user };
      if (!updatedUser.notifications) return;
      updatedUser.notifications = updatedUser.notifications.map(n => n.id === notificationId ? { ...n, read: true } : n);
      setUser(updatedUser);
      setAllUsers(prev => ({ ...prev, [user.id]: updatedUser }));
  };
  
  const deleteUserNotification = (notificationId: string) => {
        if (!user) return;
        const updatedUser = { ...user };
        if (!updatedUser.notifications) return;
        updatedUser.notifications = updatedUser.notifications.filter(n => n.id !== notificationId);
        setUser(updatedUser);
        setAllUsers(prev => ({ ...prev, [user.id]: updatedUser }));
    };

  const clearUserNotifications = () => {
      if (!user) return;
      const updatedUser = { ...user, notifications: [] };
      setUser(updatedUser);
      setAllUsers(prev => ({ ...prev, [user.id]: updatedUser }));
  };


  const value = {
    user, isAdmin, products, categories,
    login, logout, register, checkUserExists, updateProfile,
    cart, addToCart, removeFromCart, clearCart,
    checkout, hasPurchased,
    toggleFavorite, isFavorite, addToRecents, anonymousRecents,
    createCategory, createProduct, updateProduct, deleteProduct, updateCategory,
    isEditMode, toggleEditMode, siteContent, updateSiteContent,
    notification, setNotification, clearNotification,
    editingContent, startEditing, finishEditing,
    initiateDownload,
    balancePackages, updateBalancePackage, addFunds,
    getAllUsers, adminUpdateUser, adminAdjustUserBalance, adminDeleteUser, adminToggleUserBlockStatus,
    addNavLink, updateNavLink, deleteNavLink, reorderNavLinks,
    placeActivationOrder, approveActivationOrder, rejectActivationOrder, deleteAdminNotification, getAdminNotifications, markAdminNotificationAsRead, clearAdminNotifications, adminReplyToNotification,
    placeImeiOrder,
    getUserNotifications, markUserNotificationAsRead, deleteUserNotification, clearUserNotifications,
    theme, toggleTheme,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
