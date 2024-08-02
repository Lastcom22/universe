import DOMPurify from 'dompurify';
import parse from 'html-react-parser';

export const ParceHtmlDOMPurify = (data: string) => {

    const sanitizedHtml = DOMPurify.sanitize(data ?? '', {
        ALLOWED_TAGS: [
          'a', 'abbr', 'b', 'blockquote', 'br', 'caption', 'code', 'col', 'colgroup', 'div', 'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 
          'hr', 'source', 'i', 'img', 'li', 'ol', 'p', 'pre', 'span', 'strong', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'ul', 
          'video', 'svg','iframe', 'g', 'path'
        ],
        ALLOWED_ATTR: [
          'abbr', 'align', 'alt', 'axis', 'border', 'cellpadding', 'cellspacing', 'cite', 'class', 'clear', 'color', 'cols', 'colspan', 
          'compact', 'coords', 'autoplay', 'loop', 'muted', 'datetime', 'dir', 'headers', 'height', 'hreflang', 'hspace', 'id', 'ismap', 'lang', 'longdesc', 
          'name', 'noshade', 'nowrap', 'href', 'rel', 'rev', 'rows', 'rowspan', 'rules', 'scope', 'shape', 'span', 'start', 'summary', 'tabindex', 
          'target', 'title', 'type', 'usemap', 'valign', 'value', 'vspace', 'width', 'style', 'src', 'fill', 'viewBox', 'xmlns', 'width', 
          'height', 'onmouseover', 'controls','onmouseout', 'stroke-linecap', 'd', 'stroke-linejoin', 'transform', 'stroke', 'stroke-width', 'version', 'xml:space', 'xmlns:xlink'
        ],
        FORBID_ATTR: ['onclick', 'onerror', 'onload', 'onchange'],
        FORBID_TAGS: ['script', 'object', 'embed', 'button']
      });
      return parse(sanitizedHtml ?? '')
}



