const BINARY_CONTENT_TYPE = /^(?:image|video|audio|font)\/|^application\/(?:pdf|zip|x-zip-compressed|gzip|x-gzip|x-tar|x-7z-compressed|x-rar-compressed|x-bzip2|wasm|vnd\.)/

export function isEditableContentType(contentType?: string | null): boolean {
  return !BINARY_CONTENT_TYPE.test(contentType ?? '')
}
