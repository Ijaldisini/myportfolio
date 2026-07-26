export interface CertificateRequest {
  title: string;
  slug: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string | null;
  certificateImageUrl: string;
}
