export type AboutRequest = {
  fullName: string;
  headline: string;
  bio: string;
  profileImageUrl: string;
  location?: string | null;
  email: string;
};
