export interface ExperienceRequest {
  title: string;
  company: string;
  employmentType?: string | null;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
  description: string;
}

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  employmentType: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string;
  createdAt?: string;
  updatedAt?: string;
}
