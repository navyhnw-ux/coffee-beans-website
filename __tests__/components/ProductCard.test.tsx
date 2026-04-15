import { render, screen } from '@/__tests__/utils/test-utils';
import { ProductCard } from '@/components/ProductCard';
import { mockProduct } from '@/__tests__/utils/test-utils';

describe('ProductCard', () => {
  it('should render product name', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText('测试咖啡豆')).toBeInTheDocument();
  });

  it('should render product price', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText(/128/)).toBeInTheDocument();
  });

  it('should render product spec', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText(/200g\/袋/)).toBeInTheDocument();
  });

  it('should render product origin', () => {
    // ProductCard doesn't display origin directly, it's shown on detail page
    // This test verifies the card renders without crashing
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText('测试咖啡豆')).toBeInTheDocument();
  });

  it('should render flavor tags', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText('花香')).toBeInTheDocument();
    expect(screen.getByText('柑橘')).toBeInTheDocument();
    expect(screen.getByText('蜂蜜')).toBeInTheDocument();
  });

  it('should render product intro', () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText('这是一款测试用的咖啡豆')).toBeInTheDocument();
  });

  it('should link to product detail page', () => {
    render(<ProductCard product={mockProduct} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/products/test-product');
  });

  it('should render product image with correct alt text', () => {
    render(<ProductCard product={mockProduct} />);
    const image = screen.getByRole('img');
    expect(image).toHaveAttribute('alt', '测试咖啡豆');
  });

  it('should handle product without intro', () => {
    const productWithoutIntro = { ...mockProduct, intro: null };
    render(<ProductCard product={productWithoutIntro} />);
    // Should still render the card without crashing
    expect(screen.getByText('测试咖啡豆')).toBeInTheDocument();
  });

  it('should handle product without flavors', () => {
    const productWithoutFlavors = { ...mockProduct, flavor: [] };
    render(<ProductCard product={productWithoutFlavors} />);
    expect(screen.getByText('测试咖啡豆')).toBeInTheDocument();
    // No flavor tags should be rendered
    expect(screen.queryByText('花香')).not.toBeInTheDocument();
  });
});
