import {
  loginSchema,
  productSchema,
  categorySchema,
  reviewSchema,
  cartItemSchema,
} from '@/lib/validations';

describe('Validation Schemas', () => {
  describe('loginSchema', () => {
    it('should validate correct login input', () => {
      const result = loginSchema.safeParse({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid email', () => {
      const result = loginSchema.safeParse({
        email: 'invalid-email',
        password: 'password123',
      });
      expect(result.success).toBe(false);
    });

    it('should reject short password', () => {
      const result = loginSchema.safeParse({
        email: 'test@example.com',
        password: '12345',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('productSchema', () => {
    it('should validate correct product input', () => {
      const result = productSchema.safeParse({
        slug: 'ethiopia-yirgacheffe',
        name: '埃塞俄比亚耶加雪菲',
        price: 128.0,
        spec: '200g/袋',
        origin: '埃塞俄比亚',
        flavor: ['花香', '柑橘'],
        categoryId: 'light-roast',
        image: '/images/test.jpg',
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid slug format', () => {
      const result = productSchema.safeParse({
        slug: 'Invalid Slug!',
        name: '测试产品',
        price: 100,
        spec: '200g',
        origin: '测试产地',
        flavor: [],
        categoryId: 'test',
        image: '/test.jpg',
      });
      expect(result.success).toBe(false);
    });

    it('should reject negative price', () => {
      const result = productSchema.safeParse({
        slug: 'test-product',
        name: '测试产品',
        price: -10,
        spec: '200g',
        origin: '测试产地',
        flavor: [],
        categoryId: 'test',
        image: '/test.jpg',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('categorySchema', () => {
    it('should validate correct category input', () => {
      const result = categorySchema.safeParse({
        id: 'light-roast',
        name: '浅烘焙',
        nameEn: 'Light Roast',
        sortOrder: 0,
      });
      expect(result.success).toBe(true);
    });

    it('should reject empty id', () => {
      const result = categorySchema.safeParse({
        id: '',
        name: '测试分类',
        nameEn: 'Test',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('reviewSchema', () => {
    it('should validate correct review input', () => {
      const result = reviewSchema.safeParse({
        productId: 'product-123',
        rating: 5,
        name: '测试用户',
        content: '非常好喝！',
      });
      expect(result.success).toBe(true);
    });

    it('should reject rating out of range', () => {
      const result = reviewSchema.safeParse({
        productId: 'product-123',
        rating: 6,
        name: '测试用户',
      });
      expect(result.success).toBe(false);
    });

    it('should reject rating below 1', () => {
      const result = reviewSchema.safeParse({
        productId: 'product-123',
        rating: 0,
        name: '测试用户',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('cartItemSchema', () => {
    it('should validate correct cart item', () => {
      const result = cartItemSchema.safeParse({
        productId: 'product-123',
        quantity: 2,
      });
      expect(result.success).toBe(true);
    });

    it('should reject quantity over 99', () => {
      const result = cartItemSchema.safeParse({
        productId: 'product-123',
        quantity: 100,
      });
      expect(result.success).toBe(false);
    });

    it('should reject quantity below 1', () => {
      const result = cartItemSchema.safeParse({
        productId: 'product-123',
        quantity: 0,
      });
      expect(result.success).toBe(false);
    });
  });
});
