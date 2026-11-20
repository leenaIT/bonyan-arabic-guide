import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { UploadPanel } from './UploadPanel';
import type { ReactNode } from 'react';

vi.mock('@tanstack/react-router', async importOriginal => ({
  ...await importOriginal<typeof import('@tanstack/react-router')>(),
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}));

afterEach(cleanup);
it('accepts an engineering plan before land confirmation without assigning unsupported findings', async () => {
  const onAnalysis = vi.fn();
  render(<UploadPanel active={false} onAnalysis={onAnalysis} />);
  fireEvent.change(screen.getByLabelText('رفع المخطط'), { target: { files: [new File(['plan'], 'plan.png', { type: 'image/png' })] } });
  await waitFor(() => expect(onAnalysis).toHaveBeenCalledWith(false));
  expect(onAnalysis).toHaveBeenCalledTimes(1);
});