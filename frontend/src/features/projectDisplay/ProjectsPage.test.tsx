import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ProjectsPage from './ProjectsPage';
import { mockGraphQL, projects, writeups } from '../../testUtils/mockGraphQL';

function renderAt(path: string) {
    window.history.pushState({}, '', path);
    return render(
        <BrowserRouter>
            <Routes>
                <Route path="/projects/*" element={<ProjectsPage />} />
            </Routes>
        </BrowserRouter>
    );
}

describe('ProjectsPage', () => {
    afterEach(() => {
        window.history.pushState({}, '', '/');
        vi.unstubAllGlobals();
    });

    it('ends a project page with a link back to every project', async () => {
        const server = mockGraphQL({ raytracerImages: () => [] });
        const { container } = renderAt('/projects/raytracer');

        expect(screen.getByRole('heading', { name: 'Browser Raytracer' })).toBeInTheDocument();
        const back = screen.getByRole('link', { name: 'Back to Projects' });
        expect(back).toHaveAttribute('href', '/projects');
        expect(back).toHaveClass('w-100');
        expect(container.querySelector(':scope > :last-child a:last-child')).toBe(back);
        // Then takes in the (empty) images, within the test
        await waitFor(() => expect(server.requests()).toHaveLength(1));
    });

    it('routes /projects/splats to the splat viewer', () => {
        vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
        renderAt('/projects/splats');

        expect(screen.getByRole('heading', { name: 'Gaussian Splatting' })).toBeInTheDocument();
    });

    for (const id of ['broadAR', 'metaAvatars', 'foundationDbFs'] as const) {
        it(`routes /projects/${id} to its write-up, in place of the external page it redirected to`, async () => {
            // Every project gets the same write-up: the page itself is tested in ProjectWriteupPage.test
            const server = mockGraphQL({
                projectInfo: ({ id }) => projects[id as keyof typeof projects] ?? null,
                projectWriteup: () => writeups.broadAR,
            });
            const { container } = renderAt(`/projects/${id}`);

            expect(await screen.findByRole('heading', { level: 2 })).toHaveTextContent(projects[id].name);
            expect(server.requests().map(request => request.variables)).toEqual([{ id }]);
            expect(screen.getByText(writeups.broadAR.context)).toBeInTheDocument();
            const back = screen.getByRole('link', { name: 'Back to Projects' });
            expect(container.querySelector(':scope > :last-child a:last-child')).toBe(back);
            expect(window.location.href).toBe(`${window.location.origin}/projects/${id}`);
        });
    }

    it('keeps routing the paths below a project to it', async () => {
        const server = mockGraphQL({ raytracerImages: () => [] });
        renderAt('/projects/raytracer/more');

        expect(screen.getByRole('heading', { name: 'Browser Raytracer' })).toBeInTheDocument();
        await waitFor(() => expect(server.requests()).toHaveLength(1));
    });

    it('shows the list of projects at a path no project has', async () => {
        const server = mockGraphQL({ projectInfos: () => [] });
        renderAt('/projects/nothingHere');

        expect(screen.getByRole('heading', { name: 'Side Projects' })).toBeInTheDocument();
        await waitFor(() => expect(server.requests()).toHaveLength(3));
    });

    it('leaves the link out of the list of projects', async () => {
        const server = mockGraphQL({ projectInfos: () => [] });
        renderAt('/projects');

        expect(screen.getByRole('heading', { name: 'Side Projects' })).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Back to Projects' })).not.toBeInTheDocument();
        // Then takes in each category's (empty) projects, within the test
        await waitFor(() => expect(server.requests()).toHaveLength(3));
    });
});
