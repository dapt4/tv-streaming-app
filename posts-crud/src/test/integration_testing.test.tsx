import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PostForm from '../components/PostForm';

const noop = async () => {};

describe('PostForm — integration testing (create mode)', () => {
  it('renders empty fields', () => {
    render(<PostForm onSubmit={noop} onCancel={noop} />);
    expect((screen.getByLabelText('Título') as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText('Contenido') as HTMLTextAreaElement).value).toBe('');
  });

  it('shows validation errors when submitted empty', async () => {
    render(<PostForm onSubmit={noop} onCancel={noop} />);
    fireEvent.click(screen.getByText('Crear post'));
    expect(await screen.findByText('El título es obligatorio')).toBeTruthy();
    expect(await screen.findByText('El contenido es obligatorio')).toBeTruthy();
  });

  it('shows error when title is too short', async () => {
    render(<PostForm onSubmit={noop} onCancel={noop} />);
    await userEvent.type(screen.getByLabelText('Título'), 'abc');
    fireEvent.click(screen.getByText('Crear post'));
    expect(await screen.findByText('Mínimo 5 caracteres')).toBeTruthy();
  });

  it('shows error when body is too short', async () => {
    render(<PostForm onSubmit={noop} onCancel={noop} />);
    await userEvent.type(screen.getByLabelText('Título'), 'Valid title');
    await userEvent.type(screen.getByLabelText('Contenido'), 'short');
    fireEvent.click(screen.getByText('Crear post'));
    expect(await screen.findByText('Mínimo 10 caracteres')).toBeTruthy();
  });

  it('calls onSubmit with form data when valid', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<PostForm onSubmit={onSubmit} onCancel={noop} />);
    await userEvent.type(screen.getByLabelText('Título'), 'Valid title here');
    await userEvent.type(screen.getByLabelText('Contenido'), 'Valid body content here');
    fireEvent.click(screen.getByText('Crear post'));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Valid title here', body: 'Valid body content here' })
      );
    });
  });

  it('calls onCancel when cancel button is clicked', () => {
    const onCancel = vi.fn();
    render(<PostForm onSubmit={noop} onCancel={onCancel} />);
    fireEvent.click(screen.getByText('Cancelar'));
    expect(onCancel).toHaveBeenCalled();
  });
});

describe('PostForm — integration testing (edit mode)', () => {
  const initial = { id: 1, userId: 2, title: 'Original title', body: 'Original body text' };

  it('pre-fills fields with initial data', () => {
    render(<PostForm initial={initial} onSubmit={noop} onCancel={noop} />);
    expect((screen.getByLabelText('Título') as HTMLInputElement).value).toBe('Original title');
    expect((screen.getByLabelText('Contenido') as HTMLTextAreaElement).value).toBe('Original body text');
  });

  it('shows "Guardar cambios" button in edit mode', () => {
    render(<PostForm initial={initial} onSubmit={noop} onCancel={noop} />);
    expect(screen.getByText('Guardar cambios')).toBeTruthy();
  });

  it('clears title error when user starts typing', async () => {
    render(<PostForm onSubmit={noop} onCancel={noop} />);
    fireEvent.click(screen.getByText('Crear post'));
    expect(await screen.findByText('El título es obligatorio')).toBeTruthy();
    await userEvent.type(screen.getByLabelText('Título'), 'A');
    expect(screen.queryByText('El título es obligatorio')).toBeNull();
  });
});
