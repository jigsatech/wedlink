import AdmZip from 'adm-zip';

export interface ExtractedTemplateFile {
  filePath: string;
  mimeType: string;
  contentBase64: string;
  sizeBytes: number;
}

const MAX_ZIP_BYTES = 18 * 1024 * 1024; // 18 MB compressed
const MAX_TOTAL_UNCOMPRESSED_BYTES = 35 * 1024 * 1024; // 35 MB uncompressed
const MAX_FILE_COUNT = 250;

const MIME_BY_EXT: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.txt': 'text/plain; charset=utf-8',
};

function getExtension(filePath: string): string {
  const base = filePath.split('/').pop() || '';
  const dotIdx = base.lastIndexOf('.');
  if (dotIdx <= 0) return '';
  return base.slice(dotIdx).toLowerCase();
}

function shouldIgnoreEntry(rawPath: string): boolean {
  const normalized = rawPath.replace(/\\/g, '/');
  const segments = normalized.split('/').filter(Boolean);
  if (segments.length === 0) return true;
  for (const seg of segments) {
    if (
      seg === '__MACOSX' ||
      seg === '.git' ||
      seg === 'node_modules' ||
      seg === '.DS_Store' ||
      seg === 'Thumbs.db' ||
      seg.startsWith('._')
    ) {
      return true;
    }
  }
  return false;
}

function sanitizeRelativePath(inputPath: string): string | null {
  if (!inputPath || inputPath.includes('\0')) return null;
  const normalized = inputPath.replace(/\\/g, '/').replace(/^\/+/, '');
  const segments = normalized.split('/').filter((s) => s.length > 0 && s !== '.');
  if (segments.length === 0) return null;
  for (const seg of segments) {
    if (seg === '..' || seg.includes('..') || /[\x00-\x1f]/.test(seg)) {
      return null;
    }
  }
  return segments.join('/');
}

export function extractTemplateZip(zipBase64: string): {
  files: ExtractedTemplateFile[];
  totalBytes: number;
  detectedThumbnailPath: string | null;
} {
  const cleanBase64 = zipBase64.includes(',') ? zipBase64.split(',')[1] : zipBase64;
  const zipBuffer = Buffer.from(cleanBase64, 'base64');

  if (zipBuffer.length === 0) {
    throw new Error('File ZIP kosong.');
  }
  if (zipBuffer.length > MAX_ZIP_BYTES) {
    throw new Error('Ukuran file ZIP maksimal 18 MB.');
  }

  // Verify ZIP magic bytes (PK\x03\x04 or PK\x05\x06)
  if (
    zipBuffer.length < 4 ||
    zipBuffer[0] !== 0x50 ||
    zipBuffer[1] !== 0x4b
  ) {
    throw new Error('Berkas yang diunggah bukan file ZIP yang valid.');
  }

  let zip: AdmZip;
  try {
    zip = new AdmZip(zipBuffer);
  } catch {
    throw new Error('File ZIP rusak atau tidak dapat diekstrak.');
  }

  const rawEntries = zip.getEntries();
  interface RawFile {
    path: string;
    data: Buffer;
    mimeType: string;
  }

  const candidates: RawFile[] = [];
  let totalBytes = 0;

  for (const entry of rawEntries) {
    if (entry.isDirectory) continue;
    if (shouldIgnoreEntry(entry.entryName)) continue;

    const safePath = sanitizeRelativePath(entry.entryName);
    if (!safePath) {
      throw new Error('File ZIP mengandung jalur berkas yang tidak aman.');
    }

    const ext = getExtension(safePath);
    const mimeType = MIME_BY_EXT[ext];
    // Skip non-web files like README.md, LICENSE, package.json? Wait: .json is allowed, skip .md/.ts/.tsx silently
    if (!mimeType) {
      continue;
    }

    const data = entry.getData();
    totalBytes += data.length;
    if (totalBytes > MAX_TOTAL_UNCOMPRESSED_BYTES) {
      throw new Error('Total ukuran hasil ekstrak ZIP melebihi batas maksimal 35 MB.');
    }

    candidates.push({ path: safePath, data, mimeType });
    if (candidates.length > MAX_FILE_COUNT) {
      throw new Error(`Jumlah file di dalam ZIP melebihi batas maksimal ${MAX_FILE_COUNT} file.`);
    }
  }

  if (candidates.length === 0) {
    throw new Error('Tidak ditemukan berkas template web (HTML/CSS/JS/aset) di dalam file ZIP.');
  }

  // Locate the root folder containing index.html (handles GitHub ZIPs wrapped in repo-main/)
  const indexCandidates = candidates
    .filter((f) => {
      const base = f.path.split('/').pop()?.toLowerCase();
      return base === 'index.html' || base === 'index.htm';
    })
    .sort((a, b) => a.path.split('/').length - b.path.split('/').length);

  let rootPrefix = '';
  if (indexCandidates.length > 0) {
    const bestIndex = indexCandidates[0].path;
    const lastSlash = bestIndex.lastIndexOf('/');
    if (lastSlash !== -1) {
      rootPrefix = bestIndex.slice(0, lastSlash + 1);
    }
  } else {
    // Strip common single top-level directory if all files share one
    const firstSegs = new Set(candidates.map((c) => c.path.split('/')[0]));
    if (firstSegs.size === 1 && candidates.every((c) => c.path.includes('/'))) {
      rootPrefix = `${Array.from(firstSegs)[0]}/`;
    }
  }

  const normalizedMap = new Map<string, ExtractedTemplateFile>();
  for (const item of candidates) {
    let relPath = item.path;
    if (rootPrefix) {
      if (!relPath.startsWith(rootPrefix)) continue;
      relPath = relPath.slice(rootPrefix.length);
    }
    const cleanRel = sanitizeRelativePath(relPath);
    if (!cleanRel) continue;

    // Normalize root index.htm -> index.html
    const finalPath = cleanRel.toLowerCase() === 'index.htm' ? 'index.html' : cleanRel;

    normalizedMap.set(finalPath, {
      filePath: finalPath,
      mimeType: item.mimeType,
      contentBase64: item.data.toString('base64'),
      sizeBytes: item.data.length,
    });
  }

  // If no index.html at root, check if there is a single .html file at root and alias it to index.html
  if (!normalizedMap.has('index.html')) {
    const rootHtml = Array.from(normalizedMap.values()).find(
      (f) => !f.filePath.includes('/') && (f.filePath.endsWith('.html') || f.filePath.endsWith('.htm')),
    );
    if (rootHtml) {
      normalizedMap.set('index.html', {
        ...rootHtml,
        filePath: 'index.html',
      });
    } else {
      throw new Error(
        'File ZIP wajib berisi berkas index.html (di root ZIP atau di dalam folder utama ZIP).',
      );
    }
  }

  const files = Array.from(normalizedMap.values());

  // Optionally detect a preview/thumbnail image inside the ZIP
  const imageFiles = files.filter((f) =>
    f.mimeType === 'image/jpeg' || f.mimeType === 'image/png' || f.mimeType === 'image/webp',
  );
  const preferredThumb =
    imageFiles.find((f) => /(thumb|preview|cover|hero|banner)/i.test(f.filePath)) || null;

  return {
    files,
    totalBytes: files.reduce((acc, f) => acc + f.sizeBytes, 0),
    detectedThumbnailPath: preferredThumb ? preferredThumb.filePath : null,
  };
}

export function injectBridgeIntoHtml(html: string): string {
  if (html.includes('/templates/shared/jigsatech-bridge.js')) {
    return html;
  }
  const bridgeTag = '\n  <script src="/templates/shared/jigsatech-bridge.js"></script>\n';
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${bridgeTag}</body>`);
  }
  if (/<\/html>/i.test(html)) {
    return html.replace(/<\/html>/i, `${bridgeTag}</html>`);
  }
  return `${html}${bridgeTag}`;
}
