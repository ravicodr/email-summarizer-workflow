export interface EmailSummary {
  id: number;
  sender: string;
  subject: string;
  body: string;
  summary: string;
  category: string;
  keywords: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}
