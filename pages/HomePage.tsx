
import React, { useState, FormEvent, ChangeEvent, useRef, useEffect } from 'react';
import type { Product, Category } from '../types';
import CategoryCard from '../components/CategoryCard';
import { useAppContext } from '../context/AppContext';
import RecentFileCard from '../components/RecentFileCard';
import Editable from '../components/Editable';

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

// Modal for managing hero slider images
const ManageSlidesModal: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
    const { siteContent, updateSiteContent, setNotification } = useAppContext();
    const [images, setImages] = useState<string[]>(siteContent?.home?.hero?.backgroundImages || []);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setImages(siteContent?.home?.hero?.backgroundImages || []);
        }
    }, [isOpen, siteContent]);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (images.length >= 10) {
            setNotification('You can upload a maximum of 10 images.', 'error');
            return;
        }
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImages(prev => [...prev, reader.result as string]);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleDelete = (indexToDelete: number) => {
        if (images.length <= 1) {
            setNotification('You must have at least one background image.', 'error');
            return;
        }
        setImages(prev => prev.filter((_, index) => index !== indexToDelete));
    };

    const handleSave = () => {
        updateSiteContent('home.hero.backgroundImages', images);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Manage Hero Slides">
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {images.map((imgSrc, index) => (
                        <div key={index} className="relative group aspect-video">
                            <img src={imgSrc} className="w-full h-full object-cover rounded-md" alt={`Slide ${index + 1}`} />
                            <button
                                onClick={() => handleDelete(index)}
                                className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={images.length <= 1}
                            >
                               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                            </button>
                        </div>
                    ))}
                </div>

                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-slate-400 hover:border-cyan-500 text-slate-500 dark:text-slate-400 font-bold py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={images.length >= 10}
                >
                    + Add Image ({images.length}/10)
                </button>
            </div>
            <button onClick={handleSave} className="w-full mt-4 bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg">
                Save Changes
            </button>
        </Modal>
    );
};


const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { user, products, categories, isEditMode, siteContent } = useAppContext();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  
  const [isSlidesModalOpen, setSlidesModalOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const backgroundImages = siteContent?.home?.hero?.backgroundImages || [];

  useEffect(() => {
    if (backgroundImages.length > 1) {
      const timer = setInterval(() => {
        setCurrentSlide(prev => (prev + 1) % backgroundImages.length);
      }, 5000); // Change slide every 5 seconds
      return () => clearInterval(timer);
    }
  }, [backgroundImages.length]);

  const nextSlide = () => setCurrentSlide(prev => (prev + 1) % backgroundImages.length);
  const prevSlide = () => setCurrentSlide(prev => (prev - 1 + backgroundImages.length) % backgroundImages.length);
  
  const filteredTopLevelCategories = categories
    .filter(c => !c.parentId)
    .filter(category =>
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  
  const recentFiles = user?.visitedProductIds
    .map(id => products.find(p => p.id === id))
    .filter((p): p is Product => p !== undefined) ?? [];

  const favoriteFiles = user?.favoriteProductIds
    .map(id => products.find(p => p.id === id))
    .filter((p): p is Product => p !== undefined) ?? [];

  return (
    <div className="w-full">
      {/* Modal for editing categories */}
      <Modal isOpen={!!editingCategory} onClose={() => setEditingCategory(null)} title="Edit Folder">
        {editingCategory && (
            <CategoryEditForm category={editingCategory} onSave={() => setEditingCategory(null)} />
        )}
      </Modal>

      {/* New Slider Management Modal */}
      <ManageSlidesModal isOpen={isSlidesModalOpen} onClose={() => setSlidesModalOpen(false)} />

      {/* Hero Section */}
      <section 
        className="relative text-white py-20 md:py-32"
      >
        {/* Slides */}
        {backgroundImages.map((img, index) => (
          <div
            key={index}
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out"
            style={{ backgroundImage: `url('${img}')`, opacity: index === currentSlide ? 1 : 0 }}
          />
        ))}

        {isEditMode && (
          <div className="absolute top-4 right-4 z-30">
             <button onClick={() => setSlidesModalOpen(true)} className="text-xs bg-blue-500 hover:bg-blue-600 px-3 py-2 rounded shadow-lg">
                Manage Slides
              </button>
          </div>
        )}
        
        {/* Slider Navigation */}
        {backgroundImages.length > 1 && (
            <>
                <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 bg-black/30 hover:bg-black/50 rounded-full transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 bg-black/30 hover:bg-black/50 rounded-full transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2 bg-black/30 rounded-full px-2 py-1">
                    {backgroundImages.map((_, index) => (
                        <button key={index} onClick={() => setCurrentSlide(index)} className={`w-2.5 h-2.5 rounded-full transition-colors ${index === currentSlide ? 'bg-white' : 'bg-white/50 hover:bg-white/75'}`} />
                    ))}
                </div>
            </>
        )}

        <div className="relative container mx-auto px-4 text-center z-10">
          <Editable
            as="h1"
            contentKey="home.hero.title"
            className="text-4xl md:text-6xl font-black tracking-wider mb-4 bg-gradient-to-r from-red-500 via-orange-400 to-yellow-300 bg-clip-text text-transparent [text-shadow:1px_1px_3px_rgba(0,0,0,0.4)]"
          />
          <Editable
            as="p"
            contentKey="home.hero.subtitle"
            className="text-2xl md:text-4xl font-bold text-slate-200 uppercase tracking-widest [text-shadow:1px_1px_2px_rgba(0,0,0,0.6)]"
          />
          <div className="max-w-2xl mx-auto mt-8">
            <div className="relative">
              <input 
                type="search"
                placeholder="Search Categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-4 pl-12 rounded-full bg-white/90 dark:bg-slate-800/90 border-2 border-transparent focus:border-cyan-400 focus:ring-cyan-400 transition-all text-slate-800 dark:text-white shadow-lg placeholder:text-slate-500 dark:placeholder:text-slate-400"
              />
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <div className="bg-white dark:bg-slate-800 shadow-lg md:rounded-lg md:-mt-10 relative z-20 md:mx-auto md:max-w-7xl">
        <div className="p-4 sm:p-6">
          {/* File Manager View */}
          <section>
            <div className="flex justify-between items-center mb-4">
              <Editable as="h2" contentKey="home.sections.fileManager" className="text-sm font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider" />
            </div>
            {filteredTopLevelCategories.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                 {filteredTopLevelCategories.map(category => (
                    <CategoryCard 
                      key={category.id} 
                      category={category}
                      onEdit={() => setEditingCategory(category)}
                    />
                 ))}
              </div>
            ) : (
              <div className="text-center p-10 bg-gray-50 dark:bg-slate-700 rounded-lg">
                <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">No categories found for "{searchQuery}"</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-2">Try a different search term.</p>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Recent & Favorite Files Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <section>
                <Editable as="h2" contentKey="home.sections.recentFiles" className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4" />
                <div>
                    {user ? (
                        recentFiles.length > 0 ? (
                            <div className="grid grid-cols-1 gap-3">
                                {recentFiles.map(file => <RecentFileCard key={file.id} product={file} />)}
                            </div>
                        ) : (
                            <div className="text-center p-4 bg-slate-100 dark:bg-slate-800 rounded-lg border dark:border-slate-700"><p className="text-slate-500 dark:text-slate-400">Files you interact with will appear here.</p></div>
                        )
                    ) : (
                        <div className="text-center p-4 bg-slate-100 dark:bg-slate-800 rounded-lg border dark:border-slate-700"><p className="text-slate-500 dark:text-slate-400">Log in to see your recently visited files.</p></div>
                    )}
                </div>
            </section>
            <section>
                <Editable as="h2" contentKey="home.sections.favoriteFiles" className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-4" />
                <div>
                     {user ? (
                        favoriteFiles.length > 0 ? (
                            <div className="grid grid-cols-1 gap-3">
                                {favoriteFiles.map(file => <RecentFileCard key={file.id} product={file} isFavoriteView={true} />)}
                            </div>
                        ) : (
                            <div className="text-center p-4 bg-slate-100 dark:bg-slate-800 rounded-lg border dark:border-slate-700"><p className="text-slate-500 dark:text-slate-400">Your favorite files will appear here.</p></div>
                        )
                    ) : (
                         <div className="text-center p-4 bg-slate-100 dark:bg-slate-800 rounded-lg border dark:border-slate-700"><p className="text-slate-500 dark:text-slate-400">Log in to see your favorite files.</p></div>
                    )}
                </div>
            </section>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
