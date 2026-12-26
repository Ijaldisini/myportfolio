export interface SkillRequest {
  categoryId: string;
  name: string;
  iconName: string;
}

export interface SkillCategorySummary {
  id: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SkillItem {
  id: string;
  categoryId: string;
  name: string;
  iconName: string;
  createdAt?: string;
  updatedAt?: string;
  category?: SkillCategorySummary;
}
