/**
 * Download binary or text data as a file in the browser.
 * Accepts: Blob, ArrayBuffer, TypedArray (Uint8Array etc.), string, BlobPart[] or Response.
 *
 * Examples:
 *   await downloadFile(response, 'report', 'pdf')
 *   downloadFile(uint8Array, 'image', 'png')
 */
export async function downloadFile(
  data: Blob | ArrayBuffer | ArrayBufferView | string | BlobPart[] | Response,
  fileName = 'download',
  fileExtension = '',
  mimeType?: string,
): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('downloadFile can only be used in a browser environment');
  }

  if (!data) {
    throw new Error('No data provided to downloadFile');
  }

  // Handle axios-style responses where the payload is in `data` (e.g. axios response)
  // If an axios response object is passed (has `data`, optional `headers`), unwrap `.data`.
  // Also extract filename from Content-Disposition and content-type from headers if present.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (typeof data === 'object' && data !== null && 'data' in data && !(data instanceof Blob) && !(data instanceof Response)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const maybeAxios = data as any;
    if (maybeAxios.headers) {
      // Prefer header content-type when caller didn't provide a mimeType explicitly
      if (!mimeType && maybeAxios.headers['content-type']) {
        mimeType = maybeAxios.headers['content-type'];
      }
      // Try to extract filename from Content-Disposition if fileExtension or fileName not explicit
      if (!fileExtension || fileExtension === '') {
        const filename = parseContentDispositionFilename(maybeAxios.headers['content-disposition']);
        if (filename) {
          const idx = filename.lastIndexOf('.');
          if (idx > 0) {
            fileExtension = filename.slice(idx + 1);
            fileName = filename.slice(0, idx);
          } else {
            fileName = filename;
          }
        }
      }
    }
    data = maybeAxios.data;
  }

  // Normalize to a Blob
  let blob: Blob;
  if (data instanceof Response) {
    blob = await data.blob();
  } else if (data instanceof Blob) {
    blob = data;
  } else {
    const parts: BlobPart[] =
      data instanceof ArrayBuffer || ArrayBuffer.isView(data) ? [data as ArrayBuffer] : Array.isArray(data) ? (data as BlobPart[]) : [data as BlobPart];
    blob = new Blob(parts, { type: mimeType || getMimeType(fileExtension) || 'application/octet-stream' });
  }

  const ext = fileExtension.startsWith('.') ? fileExtension.slice(1) : fileExtension;
  const safeFileName = fileName || 'download';
  const downloadName = safeFileName.includes('.') ? safeFileName : (ext ? `${safeFileName}.${ext}` : safeFileName);

  const url = URL.createObjectURL(blob);
  try {
    // IE / old Edge fallback
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const anyWindow = window as any;
    if (anyWindow.navigator && typeof anyWindow.navigator.msSaveOrOpenBlob === 'function') {
      anyWindow.navigator.msSaveOrOpenBlob(blob, downloadName);
      return;
    }

    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = downloadName;

    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
}





function parseContentDispositionFilename(contentDisposition?: string): string | undefined {
  if (!contentDisposition) return undefined;
  // Examples of header values:
  // attachment; filename="report.pdf"
  // attachment; filename*=UTF-8''report%20(1).pdf
  const filenameRegex = /filename\*?=(?:UTF-8''|")?([^;"']+)/i;
  const match = filenameRegex.exec(contentDisposition);
  if (!match) return undefined;
  let filename = match[1].trim();
  // Remove surrounding quotes if present
  filename = filename.replace(/^"|"$/g, '');
  try {
    // decode percent-encoding in filename* cases
    filename = decodeURIComponent(filename);
  } catch (e) {
    // ignore decode errors and return raw value
    console.log(e)
  }
  return filename;
}

function getMimeType(ext?: string): string | undefined {
  if (!ext) return undefined;
  const map: Record<string, string> = {
    pdf: 'application/pdf',
    csv: 'text/csv',
    txt: 'text/plain',
    json: 'application/json',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    xls: 'application/vnd.ms-excel',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    doc: 'application/msword',
  };
  const e = ext.toLowerCase().replace(/^\./, '');
  return map[e];
}