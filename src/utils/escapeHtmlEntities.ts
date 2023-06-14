export function decodeHTMLEntities(rawStr: string) {
	return rawStr.replaceAll("&lt;", "<").replaceAll("&gt;", ">");
  }
