import { FormattedPostResponse, JsonPlaceholderPost } from '../interfaces/external-post.interface';

export class PostFormatterUtil {
  public static obfuscateText(input: string): string {
    if (!input) {
      return '';
    }
    return input
      .split(/\s+/)
      .map(word => {
        if (word.length <= 2) {
          return '*'.repeat(word.length);
        }
        return `${word[0]}${'*'.repeat(word.length - 2)}${word[word.length - 1]}`;
      })
      .join(' ');
  }

  public static formatPost(post: JsonPlaceholderPost): FormattedPostResponse {
    const cleanTitle = post.title.trim();
    const titlePreview = cleanTitle.length > 28 ? `${cleanTitle.slice(0, 28)}...` : cleanTitle;

    return {
      id: post.id,
      maskedAuthorRef: `USR-${String(post.userId).padStart(4, '0')}`,
      titlePreview,
      obfuscatedBody: this.obfuscateText(post.body),
      processedAt: new Date().toISOString(),
    };
  }
}