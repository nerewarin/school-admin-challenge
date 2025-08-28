import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock react-toastify
vi.mock('react-toastify', () => ({
  toast: {
    info: vi.fn(),
    error: vi.fn(),
    success: vi.fn(),
    warning: vi.fn(),
  },
}));

// Mock react-router-dom hooks
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useParams: () => ({}),
  };
});

// Mock Redux store
vi.mock('@/store', () => ({
  store: {
    getState: vi.fn(),
    dispatch: vi.fn(),
  },
}));
