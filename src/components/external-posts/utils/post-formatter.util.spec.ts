import { PostFormatterUtil } from './post-formatter.util';

describe('PostFormatterUtil', () => {
  it('returns an empty string when text is empty', () => {
    expect(PostFormatterUtil.obfuscateText('')).toBe('');
  });

  it('obfuscates words while preserving short words and spaces', () => {
    expect(PostFormatterUtil.obfuscateText('Hi hello a')).toBe('** h***o *');
  });

  it('formats a post and truncates long titles', () => {
    const result = PostFormatterUtil.formatPost({
      userId: 12,
      id: 7,
      title: '  A title that is definitely longer than twenty-eight characters  ',
      body: 'Hello world',
    });

    expect(result).toMatchObject({
      id: 7,
      maskedAuthorRef: 'USR-0012',
      titlePreview: 'A title that is definitely l...',
      obfuscatedBody: 'H***o w***d',
    });
    expect(Date.parse(result.processedAt)).not.toBeNaN();
  });
});
