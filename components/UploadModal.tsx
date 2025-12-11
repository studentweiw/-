import React, { useState, useRef, useEffect } from 'react';
import { Button } from './Button';
import { Photo } from '../types';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (photo: Omit<Photo, 'id' | 'timestamp'>) => Promise<void>;
  existingFolders: string[];
}

export const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUpload, existingFolders }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [folderName, setFolderName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setFile(null);
      setPreview(null);
      setFolderName('');
      setIsUploading(false);
    }
  }, [isOpen]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreview(base64);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!preview || !folderName.trim()) return;

    setIsUploading(true);
    await onUpload({
      url: preview,
      folderName: folderName.trim(),
    });
    setIsUploading(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="sm:flex sm:items-start">
                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                  <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                    上传照片
                  </h3>
                  
                  <div className="mt-4 space-y-4">
                    {/* Image Preview Area */}
                    <div 
                      className="relative w-full aspect-video bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {preview ? (
                        <img src={preview} alt="Preview" className="w-full h-full object-contain" />
                      ) : (
                        <div className="text-gray-500 flex flex-col items-center">
                          <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          <span>点击拍照或选择照片</span>
                        </div>
                      )}
                      <input 
                        ref={fileInputRef}
                        type="file" 
                        accept="image/*" 
                        capture="environment" // Prefer rear camera on mobile
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </div>

                    {/* Folder Selection */}
                    <div>
                      <label htmlFor="folder" className="block text-sm font-medium text-gray-700">
                        照片分类
                      </label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <input
                          type="text"
                          name="folder"
                          id="folder"
                          className="focus:ring-brand-500 focus:border-brand-500 block w-full rounded-md sm:text-sm border-gray-300 p-2 border"
                          placeholder="选择或输入文件夹名称"
                          value={folderName}
                          onChange={(e) => setFolderName(e.target.value)}
                          list="existing-folders"
                        />
                        <datalist id="existing-folders">
                          {existingFolders.map(f => <option key={f} value={f} />)}
                        </datalist>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                         输入新名称将自动创建新分类
                      </p>
                    </div>

                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <Button 
                type="submit" 
                disabled={!preview || !folderName || isUploading}
                isLoading={isUploading}
                className="w-full sm:w-auto sm:ml-3"
              >
                确认上传
              </Button>
              <Button 
                type="button" 
                variant="secondary"
                onClick={onClose}
                className="mt-3 w-full sm:mt-0 sm:w-auto"
              >
                取消
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};