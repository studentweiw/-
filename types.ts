export interface Photo {
  id: string;
  url: string; // Base64 for this demo
  folderName: string;
  timestamp: number;
  uploader?: string; // Optional user name
}

export interface FolderStats {
  name: string;
  count: number;
  latestPhotoUrl?: string;
}

export enum AppView {
  GALLERY = 'GALLERY',
  FOLDERS = 'FOLDERS'
}
