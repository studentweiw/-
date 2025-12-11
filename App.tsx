import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Photo, FolderStats } from './types';
import { getPhotos, savePhoto, getFolderStats } from './services/storageService';
import { Button } from './components/Button';
import { FolderList } from './components/FolderList';
import { UploadModal } from './components/UploadModal';

const App: React.FC = () => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Load photos on mount
  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = async () => {
    setLoading(true);
    try {
      const data = await getPhotos();
      setPhotos(data);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (photoData: Omit<Photo, 'id' | 'timestamp'>) => {
    try {
      await savePhoto(photoData);
      await loadPhotos(); // Refresh list
      showNotification('上传成功！');
    } catch (error) {
      console.error(error);
      showNotification('上传失败，请重试');
    }
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleShare = () => {
    // In a real app with routing, this would copy the specific URL.
    // For this demo, we simulate the action.
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      showNotification('链接已复制，去微信群粘贴吧！');
    }).catch(() => {
      showNotification('复制失败，请手动复制链接');
    });
  };

  const folderStats: FolderStats[] = useMemo(() => getFolderStats(photos), [photos]);
  
  const existingFolderNames = useMemo(() => folderStats.map(f => f.name), [folderStats]);

  const filteredPhotos = useMemo(() => {
    if (!selectedFolder) return photos;
    return photos.filter(p => p.folderName === selectedFolder);
  }, [photos, selectedFolder]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Sticky Header */}
      <header className="bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-brand-600 text-white p-1.5 rounded-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">巡小利</h1>
          </div>
          <Button 
            variant="ghost" 
            onClick={handleShare}
            className="text-brand-600"
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>}
          >
            分享到群
          </Button>
        </div>
      </header>

      {/* Filter Bar */}
      <FolderList 
        folders={folderStats} 
        selectedFolder={selectedFolder} 
        onSelect={setSelectedFolder} 
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <svg className="animate-spin h-8 w-8 text-brand-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        ) : filteredPhotos.length === 0 ? (
          <div className="text-center py-20">
             <div className="mx-auto h-24 w-24 text-gray-300">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
             </div>
             <h3 className="mt-2 text-sm font-medium text-gray-900">暂无照片</h3>
             <p className="mt-1 text-sm text-gray-500">
               {selectedFolder ? `"${selectedFolder}" 文件夹为空` : "点击下方按钮开始拍照上传"}
             </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredPhotos.map((photo) => (
              <div key={photo.id} className="relative group bg-white rounded-lg shadow-sm overflow-hidden aspect-square border border-gray-100">
                <img 
                  src={photo.url} 
                  alt={photo.folderName} 
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-3">
                   <p className="text-white text-sm font-medium">{photo.folderName}</p>
                   <p className="text-gray-300 text-xs">{new Date(photo.timestamp).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' })}</p>
                </div>
                {/* Always show badge on mobile, hover on desktop handled by opacity above */}
                <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded text-xs text-white md:hidden">
                  {photo.folderName}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Floating Action Button (FAB) */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="bg-brand-600 hover:bg-brand-700 text-white rounded-full p-4 shadow-lg focus:outline-none focus:ring-4 focus:ring-brand-300 transition-all transform hover:scale-110 active:scale-95 flex items-center justify-center"
          aria-label="上传照片"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
        </button>
      </div>

      {/* Upload Modal */}
      <UploadModal 
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleUpload}
        existingFolders={existingFolderNames}
      />

      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-6 py-3 rounded-full shadow-lg z-50 flex items-center space-x-2 animate-bounce-in">
          <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          <span>{notification}</span>
        </div>
      )}
    </div>
  );
};

export default App;