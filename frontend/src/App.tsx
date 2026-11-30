import React from 'react';
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import Navigation from './features/Navigation';
import './App.css';
import { Container } from 'react-bootstrap';
import Home from './features/Home';
import ProjectsPage from './features/projectDisplay/ProjectsPage';
import ThemeProvider from './theme/ThemeProvider';

function App() {
  return (
    <ThemeProvider>
    <Router>
          <Navigation />
          <Container >
            <Routes>
              <Route path="/projects/*" element={<ProjectsPage />} />
              {/* Any other path shows the home page */}
              <Route path="*" element={<Home />} />
            </Routes>
          </Container>
    </Router>
    </ThemeProvider>
  );
}

export default App;
