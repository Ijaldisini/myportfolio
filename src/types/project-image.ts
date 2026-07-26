export interface ProjectImageRequest {
  projectId: string;
  imageUrl: string;
  caption?: string | null;
  displayOrder: number;
}
