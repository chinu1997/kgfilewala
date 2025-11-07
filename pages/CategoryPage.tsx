import React, { useState, useMemo, FormEvent, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import type { Product, Category } from '../types';
import Breadcrumbs from '../components/Breadcrumbs';
import FolderCard from '../components/FolderCard';
import Editable from '../components/Editable';
import ActivationForm from '../components/ActivationForm';
import ActivationFormSettingsModal from '../components/ActivationFormSettingsModal';


// Reusable Modal Component
const Modal: React.FC<{ isOpen: boolean; onClose: () => void; children: React.ReactNode; title: string }> = ({ isOpen, onClose, children, title }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4" onClick={onClose}>
            <div className="bg-slate-100 dark:bg-slate-800 p-6 sm:p-8 rounded-lg shadow-2xl w-full max-w-lg relative" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white text-3xl font-bold">&times;</button>
                <h2 className="text-2xl font-bold text-center mb-6 text-slate-800 dark:text-slate-200">{title}</h2>
                {children}
            </div>
        </div>
    );
};

// Form for editing a Category/Folder
const CategoryEditForm: React.FC<{ category: Category; onSave: () => void; }> = ({ category, onSave }) => {
    const { updateCategory } = useAppContext();
    const [formData, setFormData] = useState<Category>(category);

    useEffect(() => {
        setFormData(category);
    }, [category]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleIconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        updateCategory(formData);
        onSave();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            <div><label className="block text-slate-600 dark:text-slate-400 font-semibold">Folder Name</label><input type="text" name="name" value={formData.name} onChange={handleInputChange} required className="w-full p-2 rounded bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white border border-slate-300" /></div>
            <div><label className="block text-slate-600 dark:text-slate-400 font-semibold">Description</label><textarea name="description" value={formData.description} onChange={handleInputChange} required className="w-full p-2 rounded bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white border border-slate-300" /></div>
            <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold">Icon</label>
                <div className="flex items-center gap-4 mt-2">
                  <img src={formData.imageUrl} alt="Current Icon" className="w-16 h-16 object-contain rounded-md bg-white p-1 border" />
                  <input type="file" onChange={handleIconChange} accept="image/*" className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"/>
                </div>
            </div>
            <button type="submit" className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg">Save Changes</button>
        </form>
    );
};

// Form for creating/editing a Product
const ProductForm: React.FC<{ product?: Product; categoryId: string; onSave: () => void }> = ({ product, categoryId, onSave }) => {
    const { createProduct, updateProduct } = useAppContext();
    const [name, setName] = useState(product?.name || '');
    const [description, setDescription] = useState(product?.description || '');
    const [price, setPrice] = useState(product?.price || 0);
    const [size, setSize] = useState(product?.size || '');
    const [downloadLink, setDownloadLink] = useState(product?.downloadLink || '#');
    // FIX: Corrected state initialization to prevent runtime errors by safely accessing optional product property.
    const [tags, setTags] = useState(product?.tags ? product.tags.join(', ') : 'new, featured');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const productData = {
            name, description, price, size, downloadLink, categoryId,
            tags: tags.split(',').map(t => t.trim()).filter(Boolean) as ('new' | 'featured' | 'paid')[],
        };
        if (product) {
            updateProduct({ ...product, ...productData });
        } else {
            createProduct(productData);
        }
        onSave();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            <div><label className="block text-slate-600 dark:text-slate-400 font-semibold">Name</label><input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full p-2 rounded bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white border border-slate-300" /></div>
            <div><label className="block text-slate-600 dark:text-slate-400 font-semibold">Description</label><textarea value={description} onChange={e => setDescription(e.target.value)} required className="w-full p-2 rounded bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white border border-slate-300" /></div>
            <div><label className="block text-slate-600 dark:text-slate-400 font-semibold">Price (INR)</label><input type="number" value={price} onChange={e => setPrice(Number(e.target.value))} required className="w-full p-2 rounded bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white border border-slate-300" /></div>
            <div><label className="block text-slate-600 dark:text-slate-400 font-semibold">Size (e.g., 2.5 GB)</label><input type="text" value={size} onChange={e => setSize(e.target.value)} required className="w-full p-2 rounded bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white border border-slate-300" /></div>
            <div><label className="block text-slate-600 dark:text-slate-400 font-semibold">Download Link</label><input type="text" value={downloadLink} onChange={e => setDownloadLink(e.target.value)} required className="w-full p-2 rounded bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white border border-slate-300" /></div>
            <div><label className="block text-slate-600 dark:text-slate-400 font-semibold">Tags (comma-separated: new, featured, paid)</label><input type="text" value={tags} onChange={e => setTags(e.target.value)} required className="w-full p-2 rounded bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white border border-slate-300" /></div>
            <button type="submit" className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg">{product ? 'Save Changes' : 'Add Link'}</button>
        </form>
    );
};

// Form for creating a Category/Folder
const FolderForm: React.FC<{ parentId: string; onSave: () => void }> = ({ parentId, onSave }) => {
    const { createCategory } = useAppContext();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        createCategory(name, description, parentId);
        onSave();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div><label className="block text-slate-600 dark:text-slate-400 font-semibold">Folder Name</label><input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full p-2 rounded bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white border border-slate-300" /></div>
            <div><label className="block text-slate-600 dark:text-slate-400 font-semibold">Description</label><textarea value={description} onChange={e => setDescription(e.target.value)} required className="w-full p-2 rounded bg-white dark:bg-slate-700 dark:border-slate-600 dark:text-white border border-slate-300" /></div>
            <button type="submit" className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg">Create Folder</button>
        </form>
    );
};


const ProductRow: React.FC<{ product: Product; onEdit: () => void; }> = ({ product, onEdit }) => {
    const { user, addToCart, hasPurchased, isFavorite, toggleFavorite, addToRecents, isAdmin, deleteProduct } = useAppContext();
    const navigate = useNavigate();
    const location = useLocation();
    const isFavorited = isFavorite(product.id);

    const handleClick = () => {
        addToRecents(product.id);
        if (!user) {
            navigate('/login', { state: { from: location } });
            return;
        }
        if (hasPurchased(product.id)) {
            // FIX: Encapsulated alert message in a template literal to fix potential syntax errors with special characters in product names.
            alert(`You already own ${product.name}! Download link: ${product.downloadLink}`);
            return;
        }
        addToCart(product);
        navigate('/cart');
    };

    const handleFavoriteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        toggleFavorite(product.id);
    }
    
    const handleTestLink = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (product.downloadLink) {
            window.open(product.downloadLink, '_blank', 'noopener,noreferrer');
        }
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        // FIX: Encapsulated confirm message in a template literal to prevent syntax errors.
        if (window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
            deleteProduct(product.id);
        }
    }

    const isPurchased = hasPurchased(product.id);

    return (
        <div className="bg-white dark:bg-slate-700 p-4 rounded-lg flex justify-between items-center border border-gray-200 dark:border-slate-600 shadow-sm hover:shadow-md hover:border-cyan-300 dark:hover:border-cyan-500 transition-all duration-300 group">
            <div className="flex items-center gap-4 flex-grow min-w-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-400 dark:text-slate-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                         <h4 className="font-bold text-md text-slate-800 dark:text-slate-200 truncate" title={product.name}>{product.name}</h4>
                         {user && (
                             <button onClick={handleFavoriteClick} title={isFavorited ? "Remove from favorites" : "Add to favorites"} className="flex-shrink-0">
                                {/* FIX: Used template literal for dynamic className to resolve compilation errors from string concatenation. */}
                                <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transition-colors ${isFavorited ? 'text-yellow-400' : 'text-slate-400 dark:text-slate-500 hover:text-yellow-400'}`} viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                             </button>
                         )}
                    </div>
                    <p className="text-cyan-600 dark:text-cyan-400 font-semibold text-sm">₹{product.price.toFixed(2)}</p>
                </div>
            </div>
            <div className="flex items-center gap-2 ml-2 flex-shrink-0">
                {isAdmin && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={onEdit} title="Edit Link" className="p-2 rounded-full bg-slate-200 dark:bg-slate-600 hover:bg-blue-200 dark:hover:bg-blue-500 text-blue-600 dark:text-blue-300"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg></button>
                        <button onClick={handleTestLink} title="Test Link" className="p-2 rounded-full bg-slate-200 dark:bg-slate-600 hover:bg-green-200 dark:hover:bg-green-500 text-green-600 dark:text-green-300"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" /><path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" /></svg></button>
                        <button onClick={handleDelete} title="Delete Link" className="p-2 rounded-full bg-slate-200 dark:bg-slate-600 hover:bg-red-200 dark:hover:bg-red-500 text-red-600 dark:text-red-300"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg></button>
                    </div>
                )}
                <button 
                    onClick={handleClick}
                    disabled={isPurchased}
                    // FIX: Used template literal for dynamic className to resolve compilation errors from string concatenation.
                    className={`font-bold py-2 px-5 rounded-lg transition-transform transform hover:scale-105 text-white text-sm ${isPurchased ? 'bg-green-600 cursor-not-allowed' : 'bg-cyan-500 hover:bg-cyan-600'}`}
                >
                    {isPurchased ? 'Owned' : 'Get'}
                </button>
            </div>
        </div>
    );
};


const CategoryPage = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const { products, categories, isAdmin, isEditMode } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // State for modals
  const [isFolderModalOpen, setFolderModalOpen] = useState(false);
  const [isProductModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);
  const [productModalTitle, setProductModalTitle] = useState('');
  const [isActivationSettingsModalOpen, setActivationSettingsModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<Category | null>(null);


  const category = categories.find(c => c.id === categoryId);

  const { subCategories, products: categoryProducts } = useMemo(() => {
    let subCats = categories.filter(sc => sc.parentId === categoryId);
    let prods = products.filter(p => p.categoryId === categoryId);

    if (searchQuery) {
        subCats = subCats.filter(sc => sc.name.toLowerCase().includes(searchQuery.toLowerCase()));
        prods = prods.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    const sortByName = (a: {name: string}, b: {name: string}) => {
        if (sortOrder === 'asc') {
            return a.name.localeCompare(b.name);
        }
        return b.name.localeCompare(a.name);
    };

    subCats.sort(sortByName);
    prods.sort(sortByName);

    return { subCategories: subCats, products: prods };

  }, [categoryId, searchQuery, sortOrder, products, categories]);

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductModalTitle('Edit Downloadable Link');
    setProductModalOpen(true);
  };

  const handleAddNewAction = (title: string) => {
    setEditingProduct(undefined);
    setProductModalTitle(title);
    setProductModalOpen(true);
  }

  if (!category) {
      return (
        <div className="container mx-auto px-4 py-8">
          <div className="text-center p-10 bg-white dark:bg-slate-800 rounded-xl shadow-lg">
              <h2 className="text-2xl">Category not found. <Link to="/" className="text-cyan-600">Go Home</Link></h2>
          </div>
        </div>
      );
  }

  const totalFolders = subCategories.length;
  const totalFiles = categoryProducts.length;

  return(
    <div className="container mx-auto px-4 py-8">
      <Modal isOpen={isFolderModalOpen} onClose={() => setFolderModalOpen(false)} title="Create New Folder">
        <FolderForm parentId={categoryId!} onSave={() => setFolderModalOpen(false)} />
      </Modal>
      <Modal isOpen={isProductModalOpen} onClose={() => setProductModalOpen(false)} title={productModalTitle}>
        <ProductForm product={editingProduct} categoryId={categoryId!} onSave={() => setProductModalOpen(false)} />
      </Modal>
      <Modal isOpen={!!editingFolder} onClose={() => setEditingFolder(null)} title="Edit Folder">
        {editingFolder && <CategoryEditForm category={editingFolder} onSave={() => setEditingFolder(null)} />}
      </Modal>
      {isAdmin && category && <ActivationFormSettingsModal category={category} isOpen={isActivationSettingsModalOpen} onClose={() => setActivationSettingsModalOpen(false)} />}


      <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-xl shadow-lg">
        <Breadcrumbs categoryId={categoryId} />
        
        <div className="flex items-center gap-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-slate-200 mt-4">{category.name}</h1>
            {isAdmin && isEditMode && (
                <button
                    onClick={() => setEditingFolder(category)}
                    className="p-2 mt-4 rounded-full bg-blue-500 text-white hover:bg-blue-600 shadow-lg transition-transform hover:scale-110"
                    title="Edit This Folder"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                        <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
                    </svg>
                </button>
            )}
        </div>
        <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400 mt-2 mb-6">
            <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 bg-blue-500 rounded-full"></span>
                <span>{totalFolders} <Editable as="span" contentKey="category.folderLabel" /></span>
            </div>
             <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 bg-green-500 rounded-full"></span>
                <span>{totalFiles} <Editable as="span" contentKey="category.fileLabel" /></span>
            </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-6 border-t border-b border-gray-200 dark:border-slate-700 py-4">
            <div className="relative w-full sm:max-w-xs">
                 <input 
                    type="search"
                    // FIX: Used template literal for placeholder string to resolve compilation errors.
                    placeholder={`Search in ${category.name}...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full p-2.5 pl-10 rounded-md bg-gray-50 dark:bg-slate-700 border-2 border-gray-200 dark:border-slate-600 focus:border-cyan-500 focus:ring-cyan-500 transition-all text-slate-800 dark:text-white placeholder:text-slate-400"
                />
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-center">
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-400 hidden md:inline">Sort by: Title</span>
                <button 
                    onClick={() => setSortOrder('asc')}
                    // FIX: Used template literal for dynamic className to resolve compilation errors from string concatenation.
                    className={`px-3 py-1.5 rounded-md text-sm font-bold transition-colors ${sortOrder === 'asc' ? 'bg-orange-500 text-white' : 'bg-gray-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-500'}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block md:mr-1" viewBox="0 0 20 20" fill="currentColor"><path d="M3 3a1 1 0 000 2h11a1 1 0 100-2H3zM3 7a1 1 0 000 2h5a1 1 0 000-2H3zM3 11a1 1 0 100 2h4a1 1 0 100-2H3zM13 16a1 1 0 102 0v-5.586l1.293 1.293a1 1 0 001.414-1.414l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 101.414 1.414L13 10.414V16z" /></svg>
                    <span className="hidden md:inline">ASC</span>
                </button>
                <button 
                    onClick={() => setSortOrder('desc')}
                    // FIX: Used template literal for dynamic className to resolve compilation errors from string concatenation.
                    className={`px-3 py-1.5 rounded-md text-sm font-bold transition-colors ${sortOrder === 'desc' ? 'bg-orange-500 text-white' : 'bg-gray-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-500'}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block md:mr-1" viewBox="0 0 20 20" fill="currentColor"><path d="M3 3a1 1 0 000 2h11a1 1 0 100-2H3zM3 7a1 1 0 000 2h5a1 1 0 000-2H3zM3 11a1 1 0 100 2h4a1 1 0 100-2H3zM13 8a1 1 0 102 0V2.414l1.293 1.293a1 1 0 001.414-1.414l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 101.414 1.414L13 2.414V8z" /></svg>
                    <span className="hidden md:inline">DESC</span>
                </button>
                
                {isAdmin && (
                  <div className="flex items-center gap-2 border-l-2 dark:border-slate-600 ml-2 pl-2">
                    <button onClick={() => setFolderModalOpen(true)} className="px-3 py-1.5 rounded-md text-sm font-bold bg-blue-500 hover:bg-blue-600 text-white transition-colors">New Folder</button>
                    <button onClick={() => handleAddNewAction('Upload New File')} className="px-3 py-1.5 rounded-md text-sm font-bold bg-purple-500 hover:bg-purple-600 text-white transition-colors">Upload File</button>
                    <button onClick={() => handleAddNewAction('Add New Downloadable Link')} className="px-3 py-1.5 rounded-md text-sm font-bold bg-green-500 hover:bg-green-600 text-white transition-colors">Add New Link</button>
                    <button onClick={() => setActivationSettingsModalOpen(true)} className="px-3 py-1.5 rounded-md text-sm font-bold bg-teal-500 hover:bg-teal-600 text-white transition-colors">Activation Form</button>
                  </div>
                )}
            </div>
        </div>
        
        {totalFolders > 0 && (
          <div className="mb-10">
            <h2 className="text-xl font-bold mb-4 border-l-4 border-blue-500 pl-3 text-slate-700 dark:text-slate-300">
                <Editable as="span" contentKey="category.foldersTitle" /> ({totalFolders})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {subCategories.map(subCat => (
                <FolderCard key={subCat.id} category={subCat} onEdit={() => setEditingFolder(subCat)} />
              ))}
            </div>
          </div>
        )}

        {totalFiles > 0 && (
          <div className="mb-10">
             <h2 className="text-xl font-bold mb-4 border-l-4 border-green-500 pl-3 text-slate-700 dark:text-slate-300">
                <Editable as="span" contentKey="category.filesTitle" /> ({totalFiles})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categoryProducts.map(product => (
                <ProductRow key={product.id} product={product} onEdit={() => handleEditProduct(product)} />
              ))}
            </div>
          </div>
        )}

        {category.activationForm?.enabled && (
            <ActivationForm category={category} />
        )}

        {totalFolders === 0 && totalFiles === 0 && !category.activationForm?.enabled && (
           <div className="text-center p-10 bg-gray-50 dark:bg-slate-700 rounded-lg mt-6">
              <h2 className="text-2xl font-bold mb-4 text-slate-800 dark:text-slate-200">No Content Found</h2>
              <p className="text-slate-600 dark:text-slate-400">There are no files or sub-folders matching your search in this directory.</p>
           </div>
        )}

      </div>
    </div>
  );
};

export default CategoryPage;
