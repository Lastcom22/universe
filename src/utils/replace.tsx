export const replace = (text: string, changes: { initial?: string; final?: string }[]) => {
    return changes.reduce((acc, elem) => acc.replaceAll(elem.initial ?? '', elem.final ?? ''), text ?? '');
  };