/**
 * Formats a string of rate comments into an array of strings.
 * Splits by semicolons, newlines, and other common delimiters.
 */
export const formatRateComments = (comments: string | null | undefined): string[] => {
  if (!comments) return [];
  
  // Split by common delimiters: semicolon, newline, or double spaces
  const splitPattern = /[;;\n]|\s{2,}/;
  
  return comments
    .split(splitPattern)
    .map(comment => comment.trim())
    .filter(comment => comment.length > 0 && comment !== '-');
};
