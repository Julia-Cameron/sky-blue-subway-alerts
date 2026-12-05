// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

afterEach(() => {
    cleanup();
    localStorage.clear();
});

function renderProtectedPage() {
    render(
        <MemoryRouter initialEntries={['/protected']}>
            <Routes>
                <Route path="/" element={<p>Public page</p>} />
                <Route path="/protected" element={<ProtectedRoute><p>Protected page</p></ProtectedRoute>} />
            </Routes>
        </MemoryRouter>
    );
}

describe('ProtectedRoute', () => {
    it('redirects signed-out users to the public page', () => {
        renderProtectedPage();

        expect(screen.getByText('Public page')).toBeTruthy();
        expect(screen.queryByText('Protected page')).toBeNull();
    });

    it('clears an invalid stored token and redirects', () => {
        localStorage.setItem('token', 'undefined');
        renderProtectedPage();

        expect(screen.getByText('Public page')).toBeTruthy();
        expect(localStorage.getItem('token')).toBeNull();
    });

    it('shows the protected page when a token exists', () => {
        localStorage.setItem('token', 'test-token');
        renderProtectedPage();

        expect(screen.getByText('Protected page')).toBeTruthy();
    });
});
