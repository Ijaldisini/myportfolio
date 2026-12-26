export interface SkillCategoryRequest {
  name: string;
}

export interface SkillCategoryItem {
  id: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
  skills?: Array<{
    id: string;
    categoryId: string;
    name: string;
    iconName: string;
  }>;
}
