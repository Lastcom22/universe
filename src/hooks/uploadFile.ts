const uploadFile = async (files: File[]) => {
  const formData = new FormData();
  files.map((fl) => {
    formData.append('file', fl);
  });

  const res: { url: string[] } = (await fetch('/api/upload', {
    method: 'POST',
    body: formData
  }).then((res) => res.json())) as { url: string[] };

  if (res.url && Array.isArray(res.url)) {
    return res.url;
  }
  return [];
};

export default uploadFile;
