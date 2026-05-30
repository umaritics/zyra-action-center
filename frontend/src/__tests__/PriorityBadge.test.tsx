import { render, screen } from '@testing-library/react';
import { PriorityBadge } from '../components/ui/PriorityBadge';

describe('PriorityBadge', () => {
  it('renders "Urgent" for urgent priority', () => {
    render(<PriorityBadge priority="urgent" />);
    expect(screen.getByText('Urgent')).toBeInTheDocument();
  });

  it('applies urgent styling classes', () => {
    const { container } = render(<PriorityBadge priority="urgent" />);
    const badge = container.firstChild as HTMLElement;
    expect(badge).toHaveClass('bg-red-50', 'text-red-700');
  });

  it('renders "Low" for low priority', () => {
    render(<PriorityBadge priority="low" />);
    expect(screen.getByText('Low')).toBeInTheDocument();
  });

  it('renders all four priority levels without throwing', () => {
    const priorities = ['urgent', 'high', 'medium', 'low'] as const;
    priorities.forEach(priority => {
      expect(() => render(<PriorityBadge priority={priority} />)).not.toThrow();
    });
  });
});
