export interface JsonPlaceholderPost {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export interface FormattedPostResponse {
  id: number;
  maskedAuthorRef: string;
  titlePreview: string;
  obfuscatedBody: string;
  processedAt: string;
}