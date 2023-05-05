export const formatIdentification = (val: string) => {
    return val
      .replaceAll(' ', '_')
      .replaceAll('á', 'a')
      .replaceAll('é', 'e')
      .replaceAll('í', 'i')
      .replaceAll('ó', 'o')
      .replaceAll('ú', 'u')
      .replaceAll('´', '')
      .toLowerCase();
  };