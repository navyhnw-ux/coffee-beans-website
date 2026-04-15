import { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';

// Add any providers here if needed
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

const customRender = (ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) =>
  render(ui, { wrapper: AllTheProviders, ...options });

// Re-export everything
export * from '@testing-library/react';
export { customRender as render };

// Mock data factories
export const mockProduct = {
  id: 'test-product-id',
  slug: 'test-product',
  name: '测试咖啡豆',
  intro: '这是一款测试用的咖啡豆',
  price: 128.0,
  spec: '200g/袋',
  origin: '埃塞俄比亚',
  flavor: ['花香', '柑橘', '蜂蜜'],
  categoryId: 'light-roast',
  image: '/images/test.jpg',
  sortOrder: 0,
  published: true,
};

export const mockCategory = {
  id: 'light-roast',
  name: '浅烘焙',
  nameEn: 'Light Roast',
  sortOrder: 0,
};

export const mockReview = {
  id: 'test-review-id',
  productId: 'test-product-id',
  rating: 5,
  name: '测试用户',
  content: '非常好喝！',
  createdAt: new Date(),
  approved: true,
};
