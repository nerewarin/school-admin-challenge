import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { AddNotice } from '../pages/add-notice-page';
import { noticeApi } from '../api/notice-api';

// Mock react-toastify
vi.mock('react-toastify', () => ({
  toast: {
    info: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock the PageContentHeader component
vi.mock('@/components/page-content-header', () => ({
  PageContentHeader: ({ heading }: { heading: string }) => <div data-testid="page-header">{heading}</div>,
}));

// Create test store
const createTestStore = () => {
  return configureStore({
    reducer: {
      [noticeApi.reducerPath]: noticeApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(noticeApi.middleware),
  });
};

// Test wrapper component
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const store = createTestStore();
  
  return (
    <Provider store={store}>
      <BrowserRouter>
        {children}
      </BrowserRouter>
    </Provider>
  );
};

describe('AddNotice Component', () => {
  const renderAddNotice = () => {
    return render(
      <TestWrapper>
        <AddNotice />
      </TestWrapper>
    );
  };

  beforeEach(() => {
    // Clear all mocks before each test
    vi.clearAllMocks();
  });

  describe('Form Rendering', () => {
    it('should render the add notice form with all required fields', async () => {
      renderAddNotice();

      // Check page header
      expect(screen.getByTestId('page-header')).toHaveTextContent('Add New Notice');

      // Check form fields
      expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/status/i)).toBeInTheDocument();
      expect(screen.getByText(/recipient/i)).toBeInTheDocument();
      expect(screen.getByText(/everyone/i)).toBeInTheDocument();
      expect(screen.getByText(/specific/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    });

    it('should have empty initial values', () => {
      renderAddNotice();

      const titleInput = screen.getByLabelText(/title/i) as HTMLInputElement;
      const descriptionInput = screen.getByLabelText(/description/i) as HTMLTextAreaElement;

      expect(titleInput.value).toBe('');
      expect(descriptionInput.value).toBe('');
    });
  });

  describe('Form Validation', () => {
    it('should show validation errors for empty required fields', async () => {
      renderAddNotice();

      const saveButton = screen.getByRole('button', { name: /save/i });
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText(/title is required/i)).toBeInTheDocument();
        expect(screen.getByText(/description is required/i)).toBeInTheDocument();
        expect(screen.getByText(/status is required/i)).toBeInTheDocument();
      });
    });
  });

  describe('Description Field Fix', () => {
    it('should have description field properly registered', () => {
      renderAddNotice();

      const descriptionInput = screen.getByLabelText(/description/i) as HTMLTextAreaElement;
      
      // Test that the field can accept input
      fireEvent.change(descriptionInput, { target: { value: 'Test description content' } });
      
      expect(descriptionInput.value).toBe('Test description content');
    });

    it('should not have content field (old field name)', () => {
      renderAddNotice();

      // Verify there's no field with 'content' label
      expect(screen.queryByLabelText(/content/i)).not.toBeInTheDocument();
      
      // Verify there is a field with 'description' label
      expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    });
  });

  describe('Form Interaction', () => {
    it('should allow typing in description field', () => {
      renderAddNotice();

      const descriptionInput = screen.getByLabelText(/description/i) as HTMLTextAreaElement;
      const testDescription = 'This is a detailed test notice description.';

      fireEvent.change(descriptionInput, { target: { value: testDescription } });
      
      expect(descriptionInput.value).toBe(testDescription);
    });

    it('should allow multiline input in description field', () => {
      renderAddNotice();

      const descriptionInput = screen.getByLabelText(/description/i) as HTMLTextAreaElement;
      const multilineDescription = 'Line 1\nLine 2\nLine 3';

      fireEvent.change(descriptionInput, { target: { value: multilineDescription } });
      
      expect(descriptionInput.value).toBe(multilineDescription);
    });
  });
});
