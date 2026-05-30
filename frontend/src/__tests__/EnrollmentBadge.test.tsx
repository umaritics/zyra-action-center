import { render, screen } from '@testing-library/react';
import { EnrollmentBadge } from '../components/ui/EnrollmentBadge';

describe('EnrollmentBadge', () => {
  it('renders "At Risk" for at_risk status', () => {
    render(<EnrollmentBadge status="at_risk" />);
    expect(screen.getByText('At Risk')).toBeInTheDocument();
  });

  it('renders "Active" for active status', () => {
    render(<EnrollmentBadge status="active" />);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('applies at_risk styling', () => {
    const { container } = render(<EnrollmentBadge status="at_risk" />);
    const badge = container.firstChild as HTMLElement;
    expect(badge).toHaveClass('bg-red-50', 'text-red-700');
  });

  it('applies active styling', () => {
    const { container } = render(<EnrollmentBadge status="active" />);
    const badge = container.firstChild as HTMLElement;
    expect(badge).toHaveClass('bg-emerald-50', 'text-emerald-700');
  });
});
