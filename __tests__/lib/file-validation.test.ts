import {
  validateFileType,
  validateFileSize,
  detectMimeType,
} from '@/lib/file-validation';

describe('File Validation', () => {
  describe('validateFileType', () => {
    it('should accept valid image types', () => {
      const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      validTypes.forEach((type) => {
        const file = new File([''], 'test.jpg', { type });
        const result = validateFileType(file);
        expect(result.valid).toBe(true);
      });
    });

    it('should reject invalid types', () => {
      const file = new File([''], 'test.pdf', { type: 'application/pdf' });
      const result = validateFileType(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('不支持的文件类型');
    });
  });

  describe('validateFileSize', () => {
    it('should accept files under 5MB', () => {
      const file = new File(['x'.repeat(1024)], 'test.jpg', { type: 'image/jpeg' });
      const result = validateFileSize(file);
      expect(result.valid).toBe(true);
    });

    it('should reject files over 5MB', () => {
      // Create a file larger than 5MB
      const largeContent = 'x'.repeat(6 * 1024 * 1024);
      const file = new File([largeContent], 'test.jpg', { type: 'image/jpeg' });
      const result = validateFileSize(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('文件大小超出限制');
    });
  });

  describe('detectMimeType', () => {
    it('should detect PNG magic bytes', () => {
      // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
      const buffer = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      const result = detectMimeType(buffer);
      expect(result).toBe('image/png');
    });

    it('should detect JPEG magic bytes', () => {
      // JPEG magic bytes: FF D8 FF
      const buffer = Buffer.from([0xff, 0xd8, 0xff, 0x00, 0x00]);
      const result = detectMimeType(buffer);
      expect(result).toBe('image/jpeg');
    });

    it('should return null for unknown magic bytes', () => {
      const buffer = Buffer.from([0x00, 0x00, 0x00, 0x00]);
      const result = detectMimeType(buffer);
      expect(result).toBeNull();
    });
  });
});
