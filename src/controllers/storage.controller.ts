import { uploadImageService } from '@/services/storage.service';

export async function uploadImageController(file: File) {
  return uploadImageService(file);
}
