export type ProjectStatusValue = 'COMPLETED' | 'IN_PROGRESS' | 'ON_HOLD';

export interface ProjectRequest {
  categoryId: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  thumbnailUrl: string;
  githubUrl?: string | null;
  demoUrl?: string | null;
  architecture: string;
  role: string;
  status: ProjectStatusValue;
  lessonsLearned: string;
  startDate: string;
  endDate?: string | null;
  isFeatured: boolean;
  displayOrder: number;
  techStackIds?: string[];
  images?: { id?: string; imageUrl: string; caption?: string | null }[];
}
