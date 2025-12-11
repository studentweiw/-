import { Photo, FolderStats } from '../types';

const STORAGE_KEY = 'xunxiaoli_photos_v1';

// Simulate a backend delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const getPhotos = async (): Promise<Photo[]> => {
  await delay(100); // Simulate network
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  try {
    const photos: Photo[] = JSON.parse(stored);
    // Sort by newest first
    return photos.sort((a, b) => b.timestamp - a.timestamp);
  } catch (e) {
    console.error("Failed to parse photos", e);
    return [];
  }
};

export const savePhoto = async (photoData: Omit<Photo, 'id' | 'timestamp'>): Promise<Photo> => {
  await delay(300); // Simulate upload
  const newPhoto: Photo = {
    ...photoData,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
  };

  const currentPhotos = await getPhotos();
  const updatedPhotos = [newPhoto, ...currentPhotos];
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPhotos));
  } catch (e) {
    throw new Error("Storage full! In a real app, this would upload to a cloud server.");
  }
  
  return newPhoto;
};

export const getFolderStats = (photos: Photo[]): FolderStats[] => {
  const map = new Map<string, { count: number; latest: number; url: string }>();

  photos.forEach(p => {
    const current = map.get(p.folderName) || { count: 0, latest: 0, url: '' };
    map.set(p.folderName, {
      count: current.count + 1,
      latest: Math.max(current.latest, p.timestamp),
      url: p.timestamp >= current.latest ? p.url : current.url
    });
  });

  return Array.from(map.entries()).map(([name, stats]) => ({
    name,
    count: stats.count,
    latestPhotoUrl: stats.url
  })).sort((a, b) => b.name.localeCompare(a.name)); // Sort folders alphabetically
};