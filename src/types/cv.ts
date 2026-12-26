export interface CvRecord {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number | null;
  uploadedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CvRequest {
  fileName?: string;
  fileUrl?: string;
  fileSize?: number;
}

export interface CvUploadResult {
  fileName: string;
  fileUrl: string;
  fileSize: number;
}
