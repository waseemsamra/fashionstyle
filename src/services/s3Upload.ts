const IMAGEKIT_URL_ENDPOINT = import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT || 'https://ik.imagekit.io/traveldxb';
const IMAGEKIT_PUBLIC_KEY = import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY || '';

export interface UploadResponse {
  success: boolean;
  imageUrl?: string;
  imageKey?: string;
  error?: string;
}

export const uploadImageToS3 = async (
  file: File,
  folder: string = 'products'
): Promise<UploadResponse> => {
  try {
    const authRes = await fetch('/api/imagekit-auth');
    if (!authRes.ok) throw new Error('Failed to get upload auth');
    const { token, expire, signature } = await authRes.json();

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', file.name);
    formData.append('folder', `/fashion/${folder}`);
    formData.append('publicKey', IMAGEKIT_PUBLIC_KEY);
    formData.append('signature', signature);
    formData.append('expire', String(expire));
    formData.append('token', token);

    const res = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(err);
    }
    const data = await res.json();
    return { success: true, imageUrl: data.url, imageKey: data.filePath };
  } catch (error: any) {
    console.error('ImageKit upload error:', error);
    return { success: false, error: error.message || 'Upload failed' };
  }
};

export const uploadMultipleImages = async (
  files: File[],
  folder: string = 'products'
): Promise<UploadResponse[]> => {
  return Promise.all(files.map((f) => uploadImageToS3(f, folder)));
};

export const deleteImageFromS3 = async (_imageKey: string): Promise<boolean> => {
  // ImageKit deletion requires server-side private key; not implemented client-side
  return true;
};

export const getS3ImageUrl = (key: string): string => {
  if (!key) return '';
  if (key.startsWith('http')) return key;
  return `${IMAGEKIT_URL_ENDPOINT}/${key.replace(/^\//, '')}`;
};

export default { uploadImageToS3, uploadMultipleImages, deleteImageFromS3, getS3ImageUrl };
