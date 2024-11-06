const uploadFile = async (files: File[]) => {
  const urls = await Promise.all(
    files.map(async (file) => {
      const res = await fetch(`/api/upload?fileName=${encodeURIComponent(file.name)}&contentType=${encodeURIComponent(file.type)}`);
      const { url, readUrl } = (await res.json()) as { url: string; readUrl: string; fileName: string };

      const uploadRes = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type
        },
        body: file,
        mode: 'cors'
      });

      if (!uploadRes.ok) {
        throw new Error(`Failed to upload file: ${file.name}`);
      }

      return readUrl;
    })
  );

  return urls;
};

export default uploadFile;
