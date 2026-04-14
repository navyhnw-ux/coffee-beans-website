/**
 * File upload validation utilities
 */

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// Magic bytes for common image formats
const MAGIC_BYTES: Record<string, number[][]> = {
  'image/jpeg': [[0xff, 0xd8, 0xff]],
  'image/png': [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
  'image/gif': [[0x47, 0x49, 0x46, 0x38, 0x37, 0x61], [0x47, 0x49, 0x46, 0x38, 0x39, 0x61]], // GIF87a or GIF89a
  'image/webp': [[0x52, 0x49, 0x46, 0x46]], // RIFF (WebP starts with RIFF....WEBP)
};

/**
 * Validate file MIME type
 */
export function validateFileType(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `不支持的文件类型: ${file.type}。支持的类型: JPEG, PNG, WebP, GIF`,
    };
  }
  return { valid: true };
}

/**
 * Validate file size
 */
export function validateFileSize(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `文件大小超出限制: ${(file.size / 1024 / 1024).toFixed(2)}MB，最大允许: ${MAX_FILE_SIZE / 1024 / 1024}MB`,
    };
  }
  return { valid: true };
}

/**
 * Validate magic bytes to ensure file content matches extension
 * This prevents malicious files disguised as images
 */
export async function validateMagicBytes(buffer: Buffer, mimeType: string): Promise<boolean> {
  const expectedBytes = MAGIC_BYTES[mimeType];
  if (!expectedBytes) return false;

  for (const bytes of expectedBytes) {
    let match = true;
    for (let i = 0; i < bytes.length; i++) {
      if (buffer[i] !== bytes[i]) {
        match = false;
        break;
      }
    }
    if (match) return true;
  }

  // Special check for WebP (RIFF....WEBP)
  if (mimeType === 'image/webp') {
    if (
      buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 &&
      buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Detect MIME type from magic bytes
 */
export function detectMimeType(buffer: Buffer): string | null {
  for (const [mimeType, bytePatterns] of Object.entries(MAGIC_BYTES)) {
    for (const bytes of bytePatterns) {
      let match = true;
      for (let i = 0; i < bytes.length; i++) {
        if (buffer[i] !== bytes[i]) {
          match = false;
          break;
        }
      }
      if (match) return mimeType;
    }
  }

  // Check for WebP
  if (
    buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 &&
    buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

/**
 * Comprehensive file validation
 */
export async function validateUpload(file: File): Promise<{ valid: boolean; error?: string }> {
  // Check file type
  const typeResult = validateFileType(file);
  if (!typeResult.valid) return typeResult;

  // Check file size
  const sizeResult = validateFileSize(file);
  if (!sizeResult.valid) return sizeResult;

  // Read first bytes for magic number validation
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Validate magic bytes match claimed MIME type
  const magicValid = await validateMagicBytes(buffer, file.type);
  if (!magicValid) {
    return {
      valid: false,
      error: '文件内容与扩展名不匹配，可能存在安全风险',
    };
  }

  return { valid: true };
}
