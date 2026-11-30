import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { mockGraphQL, projects, sokobanResolvers } from './testUtils/mockGraphQL';

// App and ProjectsPage each use a BrowserRouter, so routing is driven by the window location
function renderAt(path: string) {
    window.history.pushState({}, '', path);
    return render(<App />);
}

describe('App routing', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        window.history.pushState({}, '', '/');
    });

    it('renders the home page at the root', async () => {
        mockGraphQL({ projectInfos: () => [projects.vkPPU] });
        renderAt('/');

        expect(screen.getByRole('heading', { name: 'About Me' })).toBeInTheDocument();
        expect(await screen.findByRole('heading', { name: 'Featured Projects' })).toBeInTheDocument();
        expect(screen.getByText('Vulkan Retro PPU')).toBeInTheDocument();
    });

    it('renders the home page at a path outside the projects', async () => {
        mockGraphQL({ projectInfos: () => [projects.vkPPU] });
        renderAt('/nothing/here');

        expect(screen.getByRole('heading', { name: 'About Me' })).toBeInTheDocument();
        expect(await screen.findByRole('heading', { name: 'Featured Projects' })).toBeInTheDocument();
    });

    it('renders a section per project category on the projects page', async () => {
        const server = mockGraphQL({
            projectInfos: ({ category }) => category === 'PERSONAL' ? [projects.vkPPU, projects.zgal] : [],
        });
        renderAt('/projects');

        // Professional work, then side projects, then university
        expect(screen.getAllByRole('heading', { level: 2 }).map(heading => heading.textContent))
            .toEqual(['Professional Work', 'Side Projects', 'University Projects']);
        expect(await screen.findByText('Vulkan Retro PPU')).toBeInTheDocument();
        expect(screen.getByText('ZGAL')).toBeInTheDocument();
        expect(server.requests().map(request => request.variables.category).sort())
            .toEqual(['PERSONAL', 'PROFESSIONAL', 'UNIVERSITY']);
    });

    it('routes to a project page', async () => {
        mockGraphQL(sokobanResolvers());
        renderAt('/projects/sokoban');

        expect(screen.getByText('Level Select')).toBeInTheDocument();
        expect(await screen.findByText('Next Move')).toBeEnabled();
        expect(screen.queryByRole('heading', { name: 'University Projects' })).not.toBeInTheDocument();
    });

    it('shows the PPU in the page rather than sending visitors to GitHub', () => {
        renderAt('/projects/vkPPU');

        expect(screen.getByRole('heading', { name: 'Vulkan Retro PPU' })).toBeInTheDocument();
        expect(window.location.pathname).toBe('/projects/vkPPU');
    });

    it('routes to the ZGAL page', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, text: async () => '', json: async () => ({ repository: 'https://github.com/o/r', commit: 'a'.repeat(40), dirty: true }) }) as Response));
        renderAt('/projects/zgal');

        expect(screen.getByRole('heading', { name: 'ZGAL', level: 2 })).toBeInTheDocument();
        // The backend serves the documentation, so the link leaves the app
        expect(screen.getByRole('link', { name: 'Read the documentation' })).toHaveAttribute('href', '/zgal/docs/');
        // Its sample's (empty) source and the source manifest arrive after it opens
        await waitFor(() => {
            expect(screen.getByLabelText('particles.zgal')).toHaveTextContent(/^$/);
            expect(screen.getByText('local build')).toBeInTheDocument();
        });
    });
});
