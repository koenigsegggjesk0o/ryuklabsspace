'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { projects, projectCategories } from '@/data/projects';
import './FinderApp.css';

type ViewMode = 'grid' | 'list';

export default function FinderApp() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);

  React.useEffect(() => {
    const handleViewChange = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail === 'grid' || customEvent.detail === 'list') {
        setViewMode(customEvent.detail as ViewMode);
      } else if (customEvent.detail === 'columns') {
        // Fallback for columns if not implemented natively
        setViewMode('grid');
      }
    };
    
    const handleToggleSidebar = () => {
      setShowSidebar(prev => !prev);
    };

    window.addEventListener('change-view', handleViewChange);
    window.addEventListener('toggle-sidebar', handleToggleSidebar);
    
    return () => {
      window.removeEventListener('change-view', handleViewChange);
      window.removeEventListener('toggle-sidebar', handleToggleSidebar);
    };
  }, []);

  const filteredProjects = useMemo(() => {
    let filtered = projects;
    if (activeCategory !== 'All') {
      filtered = filtered.filter(p => p.category === activeCategory);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        p => p.title.toLowerCase().includes(q) || p.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    return filtered;
  }, [activeCategory, searchQuery]);

  return (
    <div className="finder">
      {/* Sidebar */}
      <AnimatePresence>
        {showSidebar && (
          <motion.div 
            className="finder-sidebar"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 220, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 40 }}
            style={{ overflow: 'hidden', flexShrink: 0 }}
          >
            <div style={{ width: 220 }}>
              <div className="finder-sidebar-section">
          <span className="finder-sidebar-label">Favorites</span>
          {projectCategories.map(cat => (
            <button
              key={cat}
              className={`finder-sidebar-item ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              <span className="finder-sidebar-icon">
                {cat === 'All' && <FolderSVG />}
                {cat === 'Web Apps' && <GlobeSVG />}
                {cat === 'Mobile' && <PhoneSVG />}
                {cat === 'Design' && <PaintSVG />}
              </span>
              <span>{cat}</span>
            </button>
          ))}
        </div>

        <div className="finder-sidebar-section">
          <span className="finder-sidebar-label">Tags</span>
          <button className="finder-sidebar-item">
            <span className="finder-tag-dot" style={{ background: '#ff5f57' }} />
            <span>Important</span>
          </button>
          <button className="finder-sidebar-item">
            <span className="finder-tag-dot" style={{ background: '#28c840' }} />
            <span>Active</span>
          </button>
          <button className="finder-sidebar-item">
            <span className="finder-tag-dot" style={{ background: '#007AFF' }} />
            <span>Featured</span>
          </button>
        </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="finder-main">
        {/* Toolbar */}
        <div className="finder-toolbar">
          <div className="finder-toolbar-left">
            <button className="finder-nav-btn" disabled>
              <ChevronLeftIcon />
            </button>
            <button className="finder-nav-btn" disabled>
              <ChevronRightIcon />
            </button>
            <span className="finder-path">{activeCategory === 'All' ? 'Projects' : activeCategory}</span>
          </div>
          <div className="finder-toolbar-right">
            <div className="finder-search">
              <SearchSmallIcon />
              <input
                type="text"
                placeholder="Search"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="finder-search-input"
              />
            </div>
            <div className="finder-view-toggle">
              <button
                className={`finder-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <GridIcon />
              </button>
              <button
                className={`finder-view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                <ListIcon />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="finder-content">
          <AnimatePresence mode="wait">
            {viewMode === 'grid' ? (
              <motion.div
                key="grid"
                className="finder-grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {filteredProjects.map((project, i) => (
                  <motion.button
                    key={project.id}
                    className={`finder-grid-item ${selectedProject === project.id ? 'selected' : ''}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03, duration: 0.25, ease: [0.25,0.46,0.45,0.94] }}
                    onClick={() => setSelectedProject(project.id === selectedProject ? null : project.id)}
                    whileHover={{ y: -3 }}
                  >
                    <div className="finder-item-preview">
                      <ProjectThumbnail category={project.category} title={project.title} />
                    </div>
                    <span className="finder-item-name">{project.title}</span>
                    <span className="finder-item-info">{project.subtitle}</span>
                  </motion.button>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="list"
                className="finder-list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {/* List header */}
                <div className="finder-list-header">
                  <span className="finder-list-col name-col">Name</span>
                  <span className="finder-list-col">Category</span>
                  <span className="finder-list-col">Tech</span>
                </div>
                {filteredProjects.map((project, i) => (
                  <motion.button
                    key={project.id}
                    className={`finder-list-item ${selectedProject === project.id ? 'selected' : ''}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03, duration: 0.2 }}
                    onClick={() => setSelectedProject(project.id === selectedProject ? null : project.id)}
                  >
                    <span className="finder-list-col name-col">
                      <span className="finder-list-icon"><FileSVG /></span>
                      {project.title}
                    </span>
                    <span className="finder-list-col text-secondary">{project.category}</span>
                    <span className="finder-list-col text-secondary">{project.tags.slice(0, 2).join(', ')}</span>
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Detail Panel */}
          <AnimatePresence>
            {selectedProject && (
              <motion.div
                className="finder-detail"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 260, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 350, damping: 35, mass: 0.5 }}
              >
                {(() => {
                  const p = projects.find(pr => pr.id === selectedProject);
                  if (!p) return null;
                  return (
                    <div className="finder-detail-inner">
                      <div className="finder-detail-preview">
                        <ProjectThumbnail category={p.category} title={p.title} large />
                      </div>
                      <h3 className="finder-detail-title">{p.title}</h3>
                      <p className="finder-detail-desc">{p.description}</p>
                      <div className="finder-detail-tags">
                        {p.tags.map(tag => (
                          <span key={tag} className="finder-detail-tag">{tag}</span>
                        ))}
                      </div>
                      <div className="finder-detail-links">
                        {p.link && (
                          <a href={p.link} className="finder-detail-link" target="_blank" rel="noopener noreferrer">
                            <LinkExtSVG /> Live Demo
                          </a>
                        )}
                        {p.github && (
                          <a href={p.github} className="finder-detail-link" target="_blank" rel="noopener noreferrer">
                            <GHSvg /> GitHub
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* Project Thumbnail Placeholder */
function ProjectThumbnail({ category, title, large }: { category: string; title: string; large?: boolean }) {
  const gradients: Record<string, string> = {
    'Web Apps': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'Mobile': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'Design': 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  };

  const gradient = gradients[category] || 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)';

  return (
    <div
      className={`project-thumb ${large ? 'large' : ''}`}
      style={{ background: gradient }}
    >
      <span className="project-thumb-text">{title.charAt(0)}</span>
    </div>
  );
}

/* SVG Icons */
function ChevronLeftIcon() {
  return (
    <svg width="8" height="12" viewBox="0 0 8 12" fill="currentColor">
      <path d="M7 1L2 6l5 5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="8" height="12" viewBox="0 0 8 12" fill="currentColor">
      <path d="M1 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function SearchSmallIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" opacity="0.4">
      <path d="M5 0a5 5 0 0 1 3.9 8.1l2.5 2.5a.6.6 0 0 1-.85.85l-2.5-2.5A5 5 0 1 1 5 0zm0 1.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z"/>
    </svg>
  );
}

function GridIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
      <rect x="0" y="0" width="6" height="6" rx="1.5"/>
      <rect x="8" y="0" width="6" height="6" rx="1.5"/>
      <rect x="0" y="8" width="6" height="6" rx="1.5"/>
      <rect x="8" y="8" width="6" height="6" rx="1.5"/>
    </svg>
  );
}

function ListIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
      <rect x="0" y="1" width="14" height="2.5" rx="1"/>
      <rect x="0" y="5.75" width="14" height="2.5" rx="1"/>
      <rect x="0" y="10.5" width="14" height="2.5" rx="1"/>
    </svg>
  );
}

/* Sidebar SVG Icons */
function FolderSVG() {
  return (<svg width="16" height="14" viewBox="0 0 16 14" fill="#5AC8FA"><path d="M1 2a1 1 0 0 1 1-1h4l2 2h6a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2z"/></svg>);
}
function GlobeSVG() {
  return (<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#007AFF" strokeWidth="1.2"><circle cx="7" cy="7" r="6"/><path d="M1 7h12"/><path d="M7 1a10 10 0 0 1 3 6 10 10 0 0 1-3 6 10 10 0 0 1-3-6 10 10 0 0 1 3-6z"/></svg>);
}
function PhoneSVG() {
  return (<svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="#A855F6" strokeWidth="1.2"><rect x="1" y="1" width="8" height="14" rx="2"/><line x1="4" y1="13" x2="6" y2="13"/></svg>);
}
function PaintSVG() {
  return (<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#FF9F0A" strokeWidth="1.3" strokeLinecap="round"><path d="M2 12 L9 2 L12 5 L5 12Z"/><circle cx="3" cy="12" r="1" fill="#FF9F0A"/></svg>);
}
function FileSVG() {
  return (<svg width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5"><path d="M1 2a1 1 0 0 1 1-1h5l4 4v7a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2z"/><path d="M7 1v4h4"/></svg>);
}
function LinkExtSVG() {
  return (<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" style={{marginRight:4}}><path d="M5 1H2a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V7"/><path d="M7 1h4v4"/><path d="M5 7L11 1"/></svg>);
}
function GHSvg() {
  return (<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{marginRight:4}}><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.3-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12 12 0 0 0 24 12C24 5.37 18.63 0 12 0z"/></svg>);
}
