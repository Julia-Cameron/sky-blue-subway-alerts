// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Login from './login';
import { logingUser } from '../services/authServices';

vi.mock('../services/authServices', () => ({ logingUser: vi.fn() }));

afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.resetAllMocks();
});

function renderLogin() {
    render(
        <MemoryRouter initialEntries={['/log-in']}>
            <Routes>
                <Route path="/log-in" element={<Login />} />
                <Route path="/live-feed" element={<p>Live feed page</p>} />
                <Route path="/moderator-view" element={<p>Moderator page</p>} />
            </Routes>
        </MemoryRouter>
    );
}

function submitLogin() {
    fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-password' } });
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));
}

describe('Login', () => {
    it('sends a commuter to the live feed after signing in', async () => {
        logingUser.mockResolvedValue({ user: { role: 'commuter' } });
        renderLogin();
        submitLogin();

        expect(await screen.findByText('Live feed page')).toBeTruthy();
        expect(logingUser).toHaveBeenCalledWith({ email: 'test@example.com', password: 'test-password' });
    });

    it('sends a moderator to the moderator view', async () => {
        logingUser.mockResolvedValue({ user: { role: 'moderator' } });
        renderLogin();
        submitLogin();

        expect(await screen.findByText('Moderator page')).toBeTruthy();
    });

    it('shows the error when sign-in fails', async () => {
        logingUser.mockRejectedValue(new Error('Invalid email or password'));
        renderLogin();
        submitLogin();

        expect(await screen.findByText('Invalid email or password')).toBeTruthy();
    });
});
