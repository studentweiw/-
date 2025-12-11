import React from 'react';
import { FolderStats } from '../types';

interface FolderListProps {
  folders: FolderStats[];
  selectedFolder: string | null;
  onSelect: (folder: string | null) => void;
}

export const FolderList: React.FC<FolderListProps> = ({ folders, selectedFolder, onSelect }) => {
  return (
    <div className="w-full overflow-x-auto no-scrollbar py-2 bg-white border-b border-gray-200 sticky top-[60px] z-20">
      <div className="flex space-x-2 px-4">
        <button
          onClick={() => onSelect(null)}
          className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            selectedFolder === null
              ? 'bg-brand-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          全部
        </button>
        {folders.map((folder) => (
          <button
            key={folder.name}
            onClick={() => onSelect(folder.name)}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap flex items-center space-x-1 ${
              selectedFolder === folder.name
                ? 'bg-brand-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span>{folder.name}</span>
            <span className={`text-xs ml-1 ${selectedFolder === folder.name ? 'text-brand-200' : 'text-gray-400'}`}>
              {folder.count}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};