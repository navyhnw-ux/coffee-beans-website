import { render, screen, fireEvent } from '@/__tests__/utils/test-utils';
import { StarRating } from '@/components/StarRating';

describe('StarRating', () => {
  it('should render 5 stars', () => {
    render(<StarRating value={3} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(5);
  });

  it('should display correct filled stars based on value', () => {
    render(<StarRating value={3} />);
    const buttons = screen.getAllByRole('button');
    // First 3 stars should be filled (amber), last 2 should be empty (gray)
    expect(buttons[0].querySelector('svg')).toHaveClass('text-amber-400');
    expect(buttons[2].querySelector('svg')).toHaveClass('text-amber-400');
    expect(buttons[3].querySelector('svg')).toHaveClass('text-gray-300');
    expect(buttons[4].querySelector('svg')).toHaveClass('text-gray-300');
  });

  it('should call onChange when star is clicked', () => {
    const handleChange = jest.fn();
    render(<StarRating value={0} onChange={handleChange} />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[3]);

    expect(handleChange).toHaveBeenCalledWith(4);
  });

  it('should not call onChange when readonly', () => {
    const handleChange = jest.fn();
    render(<StarRating value={3} onChange={handleChange} readonly />);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[2]);

    expect(handleChange).not.toHaveBeenCalled();
  });

  it('should disable buttons when readonly', () => {
    render(<StarRating value={3} readonly />);
    const buttons = screen.getAllByRole('button');
    buttons.forEach((button) => {
      expect(button).toBeDisabled();
    });
  });

  it('should apply different sizes', () => {
    const { rerender } = render(<StarRating value={3} size="sm" />);
    let svg = screen.getAllByRole('button')[0].querySelector('svg');
    expect(svg).toHaveClass('w-4', 'h-4');

    rerender(<StarRating value={3} size="lg" />);
    svg = screen.getAllByRole('button')[0].querySelector('svg');
    expect(svg).toHaveClass('w-8', 'h-8');
  });

  it('should handle zero rating', () => {
    render(<StarRating value={0} />);
    const buttons = screen.getAllByRole('button');
    // All stars should be empty
    buttons.forEach((button) => {
      expect(button.querySelector('svg')).toHaveClass('text-gray-300');
    });
  });

  it('should handle full rating', () => {
    render(<StarRating value={5} />);
    const buttons = screen.getAllByRole('button');
    // All stars should be filled
    buttons.forEach((button) => {
      expect(button.querySelector('svg')).toHaveClass('text-amber-400');
    });
  });
});
