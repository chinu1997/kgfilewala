import React from 'react';
import { Link } from 'react-router-dom';
import type { Category } from '../types';
import { useAppContext } from '../context/AppContext';

interface FolderCardProps {
  category: Category;
  onEdit: () => void;
}

const FolderCard: React.FC<FolderCardProps> = ({ category, onEdit }) => {
  const { isAdmin, isEditMode } = useAppContext();

  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onEdit();
  };

  return (
    <div className="relative group">
      <Link 
        to={`/category/${category.id}`} 
        className="flex items-center p-4 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg shadow-sm hover:shadow-md hover:border-cyan-300 dark:hover:border-cyan-500 transition-all duration-300"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-400 mr-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
        </svg>

        <div>
          <h3 className="font-bold text-slate-800 dark:text-slate-200 leading-tight">{category.name}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">{category.description}</p>
        </div>
      </Link>
      {isAdmin && isEditMode && (
         <button 
           onClick={handleEditClick} 
           className="absolute top-2 right-2 p-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 shadow-lg transition-transform hover:scale-110 opacity-0 group-hover:opacity-100"
           title="Edit Folder"
         >
           <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
              <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
           </svg>
         </button>
      )}
    </div>
  );
};

export default FolderCard;