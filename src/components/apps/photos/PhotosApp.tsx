'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './PhotosApp.css';

interface Photo {
  id: string;
  gradient: string;
  label: string;
  date: string;
}

const photos: Photo[] = [
  { id: '1', gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', label: 'E-Commerce UI', date: 'Oct 2024' },
  { id: '2', gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', label: 'Mobile Screens', date: 'Sep 2024' },
  { id: '3', gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', label: 'Dashboard Charts', date: 'Aug 2024' },
  { id: '4', gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', label: 'Brand Identity', date: 'Jul 2024' },
  { id: '5', gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', label: 'Landing Page', date: 'Jun 2024' },
  { id: '6', gradient: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)', label: 'Design System', date: 'May 2024' },
  { id: '7', gradient: 'linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)', label: 'App Icons', date: 'Apr 2024' },
  { id: '8', gradient: 'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)', label: 'Illustrations', date: 'Mar 2024' },
  { id: '9', gradient: 'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)', label: 'Web Animations', date: 'Feb 2024' },
  { id: '10', gradient: 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)', label: 'UI Kit', date: 'Jan 2024' },
  { id: '11', gradient: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)', label: 'Prototype', date: 'Dec 2023' },
  { id: '12', gradient: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)', label: 'Wireframes', date: 'Nov 2023' },
];

export default function PhotosApp() {
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [activeTab, setActiveTab] = useState('all');

  return (
    <div className="photos-app">
      {/* Toolbar */}
      <div className="photos-toolbar">
        <div className="photos-tabs">
          {['All Photos', '2024', '2023'].map(tab => {
            const tabKey = tab === 'All Photos' ? 'all' : tab;
            return (
              <button
                key={tab}
                className={`photos-tab ${activeTab === tabKey ? 'active' : ''}`}
                onClick={() => setActiveTab(tabKey)}
              >
                {tab}
              </button>
            );
          })}
        </div>
        <span className="photos-count">{photos.length} items</span>
      </div>

      {/* Grid */}
      <div className="photos-grid-scroll">
        <div className="photos-grid">
          {photos
            .filter(p => {
              if (activeTab === 'all') return true;
              return p.date.includes(activeTab);
            })
            .map((photo, i) => (
            <motion.button
              key={photo.id}
              className="photos-grid-item"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03, duration: 0.3 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelectedPhoto(photo)}
            >
              <div
                className="photos-thumb"
                style={{ background: photo.gradient }}
              >
                <span className="photos-thumb-label">
                  {photo.label.charAt(0)}{photo.label.charAt(1)}
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            className="photos-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedPhoto(null)}
          >
            <motion.div
              className="photos-lightbox-content"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              onClick={e => e.stopPropagation()}
            >
              <div
                className="photos-lightbox-image"
                style={{ background: selectedPhoto.gradient }}
              >
                <span className="photos-lightbox-letter">
                  {selectedPhoto.label.charAt(0)}{selectedPhoto.label.charAt(1)}
                </span>
              </div>
              <div className="photos-lightbox-info">
                <h3>{selectedPhoto.label}</h3>
                <p>{selectedPhoto.date}</p>
              </div>
              <button
                className="photos-lightbox-close"
                onClick={() => setSelectedPhoto(null)}
              >
                ✕
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
