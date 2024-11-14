const uploadFile = async (files: File[]) => {
  const urls = await Promise.all(
    files.map(async (file) => {
      if (process.env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_bpd') {
        const formData = new FormData();
        formData.append('fileName', file.name);
        formData.append('contentType', file.type);
        formData.append('file', file);

        const res = await fetch('/api/uploadDirectlyToBucket', {
          method: 'POST',
          body: formData
        });

        if (!res.ok) {
          throw new Error(`Failed to upload file: ${file.name}`);
        }

        const { readUrl } = (await res.json()) as { readUrl: string };
        return readUrl;
      } else {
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
      }
    })
  );

  return urls;
};

export default uploadFile;
