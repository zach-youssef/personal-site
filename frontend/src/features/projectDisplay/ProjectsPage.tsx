import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { SiteText, SiteTextContents } from '../../content/text/SiteText';
import ProjectDisplayContainer from './ProjectDisplayContainer';
import ProjectsLinkButton from './ProjectsLinkButton';
import SokobanPage from '../sokoban/SokobanPage';
import SeamCarverPage from '../seamCarver/SeamCarverPage';
import WebGLDemoPage from '../webgl/WebGLDemoPage';
import RaytracerPage from '../raytracer/RaytracerPage';
import PpuPage from '../ppu/PpuPage';
import ZgalPage from '../zgal/ZgalPage';
import SplatPage from '../splat/SplatPage';
import ProjectWriteupPage from '../projectWriteup/ProjectWriteupPage';
import { WRITEUP_IDS } from '../projectWriteup/ProjectWriteup';
import { Container } from 'react-bootstrap';

// A project shown on this site, ending with a way back to the list
function ProjectPage({children}: {children: React.ReactNode}) {
    return (
        <>
            {children}
            <Container className="my-4">
                <ProjectsLinkButton>{SiteTextContents[SiteText.BackToProjects]}</ProjectsLinkButton>
            </Container>
        </>
    );
}

function ProjectsPage() {
    let categoryLabels = [
        ["PROFESSIONAL", SiteTextContents[SiteText.WorkHeader]],
        ["PERSONAL", SiteTextContents[SiteText.Personal]],
        ["UNIVERSITY", SiteTextContents[SiteText.ProjectHeader]],
    ];

    return(
        // Paths are relative to where the page is mounted (/projects/*). Each project also takes the
        // paths below it, and any other path shows the list of projects.
        <Routes>
            <Route path="sokoban/*" element={<ProjectPage><SokobanPage /></ProjectPage>} />
            <Route path="raytracer/*" element={<ProjectPage><RaytracerPage /></ProjectPage>} />
            <Route path="seamCarver/*" element={<ProjectPage><SeamCarverPage /></ProjectPage>} />
            <Route path="webglDemo/*" element={<ProjectPage><WebGLDemoPage /></ProjectPage>} />
            <Route path="vkPPU/*" element={<ProjectPage><PpuPage /></ProjectPage>} />
            <Route path="zgal/*" element={<ProjectPage><ZgalPage /></ProjectPage>} />
            <Route path="splats/*" element={<ProjectPage><SplatPage /></ProjectPage>} />
            {WRITEUP_IDS.map(id => (
                <Route key={id} path={`${id}/*`} element={<ProjectPage><ProjectWriteupPage id={id} /></ProjectPage>} />
            ))}
            <Route path="*" element={
                // The categories reach the edges of the page's container, without a gutter of their own
                <Container className="px-0">
                    {
                        categoryLabels.map(entry => (
                            <div key={entry[0]} style={{padding: "0em 0em 2em"}}>
                                <div className="d-flex flex-wrap">
                                    <div className="mb-3">
                                        <h2>{entry[1]}</h2>
                                    </div>
                                </div>
                                <div className="d-flex flex-wrap">
                                    <ProjectDisplayContainer category={entry[0]}/>
                                </div>
                            </div>
                        ))
                    }
                </Container>
            } />
        </Routes>
    );
}

export default ProjectsPage;