import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import App from '../App';
import * as apiClient from '../services/apiClient';

describe('MarketPulse Frontend Foundation', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });
  test('renders MarketPulse header and displays API health response', async () => {
    vi.spyOn(apiClient, 'fetchHealthStatus').mockResolvedValue({
      success: true,
      data: {
        status: 'ok',
        environment: 'test',
        database: { status: 'connected', readyState: 1 },
      },
    });

    render(<App />);

    expect(screen.getByRole('heading', { name: /MarketPulse/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('ok')).toBeInTheDocument();
      expect(screen.getByText('connected')).toBeInTheDocument();
    });
  });

  test('renders error banner when backend health endpoint is unreachable', async () => {
    vi.spyOn(apiClient, 'fetchHealthStatus').mockRejectedValue(new Error('Network Error'));

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/API status unavailable: Network Error/i)).toBeInTheDocument();
    });
  });
});
