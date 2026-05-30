import '@testing-library/jest-dom';
import { useUIStore } from '../store/useUIStore';

// Reset Zustand store between tests to prevent state pollution
beforeEach(() => {
  useUIStore.setState({
    selectedStudentId: 'stu_001',
    statusFilter: 'all',
  });
});
