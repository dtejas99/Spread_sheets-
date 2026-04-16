import { render, screen } from '@testing-library/react';
import App from './App';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
});

test('renders spreadsheet shell', () => {
  render(<App />);
  expect(screen.getByText(/SheetMaster/i)).toBeInTheDocument();
  expect(screen.getByPlaceholderText(/enter value or formula/i)).toBeInTheDocument();
});
