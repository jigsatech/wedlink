import imageCompression from 'browser-image-compression';

function fileToBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca berkas.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadCompressedImage(
  file: File,
  authFetch: (input: string, init?: RequestInit) => Promise<Response>,
): Promise<string> {
  const compressed = await imageCompression(file, {
    maxSizeMB: 0.55,
    maxWidthOrHeight: 1600,
    useWebWorker: true,
    fileType: 'image/webp',
  });

  const dataBase64 = await fileToBase64(compressed);
  const res = await authFetch('/api/uploads', {
    method: 'POST',
    body: JSON.stringify({
      mimeType: compressed.type || 'image/webp',
      fileName: file.name,
      dataBase64,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Gagal mengunggah gambar.');
  }
  return data.url as string;
}

export async function uploadAudioFile(
  file: File,
  authFetch: (input: string, init?: RequestInit) => Promise<Response>,
): Promise<string> {
  if (file.size > 7.5 * 1024 * 1024) {
    throw new Error('Ukuran berkas audio maksimal 7,5 MB.');
  }
  const dataBase64 = await fileToBase64(file);
  const res = await authFetch('/api/uploads', {
    method: 'POST',
    body: JSON.stringify({
      mimeType: file.type || 'audio/mpeg',
      fileName: file.name,
      dataBase64,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Gagal mengunggah audio.');
  }
  return data.url as string;
}
