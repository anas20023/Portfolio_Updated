export async function uploadToImageKit(
  file: File | Blob | string,
  fileName: string,
  folder = '/portfolio'
) {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) {
    throw new Error('IMAGEKIT_PRIVATE_KEY is missing in environment variables.');
  }

  const formData = new FormData();
  if (typeof file === 'string') {
    formData.append('file', file);
  } else {
    formData.append('file', file, fileName);
  }
  formData.append('fileName', fileName);
  formData.append('folder', folder);

  const authHeader = `Basic ${Buffer.from(`${privateKey}:`).toString('base64')}`;

  const response = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
    method: 'POST',
    headers: {
      Authorization: authHeader,
    },
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'ImageKit upload failed');
  }

  return {
    url: data.url as string,
    fileId: data.fileId as string,
    name: data.name as string,
  };
}
