import { renderHook, act } from '@testing-library/react';
import { useUIStore } from '../store/useUIStore';

describe('useUIStore', () => {
  it('defaults to stu_001', () => {
    const { result } = renderHook(() => useUIStore());
    expect(result.current.selectedStudentId).toBe('stu_001');
  });

  it('updates selectedStudentId correctly', () => {
    const { result } = renderHook(() => useUIStore());
    act(() => {
      result.current.setSelectedStudentId('stu_002');
    });
    expect(result.current.selectedStudentId).toBe('stu_002');
  });

  it('defaults statusFilter to all', () => {
    const { result } = renderHook(() => useUIStore());
    expect(result.current.statusFilter).toBe('all');
  });

  it('updates statusFilter correctly', () => {
    const { result } = renderHook(() => useUIStore());
    act(() => {
      result.current.setStatusFilter('completed');
    });
    expect(result.current.statusFilter).toBe('completed');
  });
});
