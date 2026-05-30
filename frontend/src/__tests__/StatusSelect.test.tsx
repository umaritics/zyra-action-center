import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StatusSelect } from '../components/ui/StatusBadge';

describe('StatusSelect', () => {
  it('renders with current status selected', () => {
    render(<StatusSelect status="todo" taskId="tsk_001" onUpdate={() => {}} />);
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.value).toBe('todo');
  });

  it('calls onUpdate with correct arguments when changed', async () => {
    const onUpdate = vi.fn();
    render(<StatusSelect status="todo" taskId="tsk_001" onUpdate={onUpdate} />);
    const select = screen.getByRole('combobox');
    await userEvent.selectOptions(select, 'completed');
    expect(onUpdate).toHaveBeenCalledWith('tsk_001', 'completed');
  });

  it('is disabled when disabled prop is true', () => {
    render(<StatusSelect status="todo" taskId="tsk_001" onUpdate={() => {}} disabled />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('renders all three status options', () => {
    render(<StatusSelect status="todo" taskId="tsk_001" onUpdate={() => {}} />);
    expect(screen.getByRole('option', { name: 'To Do' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'In Progress' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Completed' })).toBeInTheDocument();
  });
});
