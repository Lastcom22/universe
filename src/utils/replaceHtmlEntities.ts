export const replaceHtmlEntities = (text: string): string => {
    const htmlEntitiesMap: { [key: string]: string } = {
      '&nbsp;': ' ',
      '&amp;': '&',
      '&lt;': '<',
      '&gt;': '>',
      '&quot;': '"',
      '&#39;': "'",
    };
  
    return text.replace(/&nbsp;|&amp;|&lt;|&gt;|&quot;|&#39;/g, (match): string => {
      return htmlEntitiesMap[match] ?? match;
    });
  };