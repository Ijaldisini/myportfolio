import * as storageRepository from '@/repositories/storage.repository';

export async function uploadImageService(file: File) {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files are allowed');
  }
  return storageRepository.uploadImage(file);
}
