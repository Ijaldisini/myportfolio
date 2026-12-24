import { ImageUploadPurpose, uploadImageService } from '@/services/storage.service';

export async function uploadImageController(file: File, purpose?: ImageUploadPurpose) {
  return uploadImageService(file, purpose);
}
