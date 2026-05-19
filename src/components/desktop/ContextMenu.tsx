'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { playSystemSound } from '@/hooks/useSound';
import './ContextMenu.css';

interface ContextMenuItem {
  label: string;
  icon?: string; // Path to pixel-art image
  shortcut?: string;
  divider?: boolean;
  action?: () => void;
  disabled?: boolean;
}

interface ContextMenuProps {
  onAction: (action: string) => void;
}

export default function ContextMenu({ onAction }: ContextMenuProps) {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [menuType, setMenuType] = useState<'desktop' | 'folder'>('desktop');
  const [targetIconId, setTargetIconId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Dynamic context menu items using actual retro pixel-art images
  const getMenuItems = (): ContextMenuItem[] => {
    if (menuType === 'folder') {
      return [
        { 
          label: 'Move to Trash', 
          icon: '/icons/trash.png', 
          action: () => {
            if (targetIconId) onAction(`delete-folder:${targetIconId}`);
          }
        },
        { 
          label: 'Get Info', 
          icon: '/icons/finder.png', 
          shortcut: '⌘I',
          action: () => {
            if (targetIconId) onAction(`get-info:${targetIconId}`);
          }
        }
      ];
    }

    return [
      { label: 'New Folder', icon: '/icons/folder.png', action: () => onAction('new-folder') },
      { label: 'New Sticky Note', icon: '/icons/catatan-keep.png', action: () => onAction('new-sticky') },
      { 
        label: 'Get Info', 
        icon: '/icons/finder.png', 
        shortcut: '⌘I',
        action: () => onAction('get-info-desktop')
      },
      { label: '', divider: true },
      { label: 'Change Wallpaper...', icon: '/icons/galery.png', action: () => onAction('change-wallpaper') },
      { label: 'Edit Widgets...', icon: '/icons/setting.png', disabled: true },
      { label: '', divider: true },
      { label: 'Use Stacks', icon: '/icons/finder.png', disabled: true },
      { label: 'Sort By', icon: '/icons/setting.png', disabled: true },
      { label: 'Clean Up', icon: '/icons/trash.png', action: () => onAction('clean-up-folders') },
      { label: 'Delete All Folders', icon: '/icons/trash.png', action: () => onAction('delete-all-folders') },
      { label: '', divider: true },
      { label: 'Show View Options', icon: '/icons/setting.png', shortcut: '⌘J' },
    ];
  };

  const handleContextMenu = useCallback((e: MouseEvent) => {
    const target = e.target as HTMLElement;
    
    // Check if right clicked desktop icon or folder
    const desktopIcon = target.closest('.desktop-icon') as HTMLElement;
    const isDesktopBackground = target.classList.contains('desktop') ||
                                target.classList.contains('desktop-wallpaper') ||
                                target.classList.contains('wallpaper-gradient') ||
                                target.classList.contains('easter-egg-trigger') ||
                                !!target.closest('.jiji-container') ||
                                !!target.closest('.jiji-sprite') ||
                                target.classList.contains('jiji-img');

    if (!desktopIcon && !isDesktopBackground) {
      // Force custom context menu everywhere to prevent default browser menu
      e.preventDefault();
      setMenuType('desktop');
      setTargetIconId(null);
    }
    e.preventDefault();
    playSystemSound('click');

    // Bounds checking
    const x = Math.min(e.clientX, window.innerWidth - 220);
    const y = Math.min(e.clientY, window.innerHeight - 340);
    setPosition({ x, y });

    if (desktopIcon) {
      const id = desktopIcon.getAttribute('data-icon-id');
      if (id && id.startsWith('folder-')) {
        setMenuType('folder');
        setTargetIconId(id);
        // Automatically set it selected globally
        window.dispatchEvent(new CustomEvent('select-desktop-icon', { detail: { id } }));
      } else {
        // Default documents/projects/etc
        setMenuType('desktop');
        setTargetIconId(null);
      }
    } else {
      setMenuType('desktop');
      setTargetIconId(null);
    }

    setVisible(true);
  }, []);

  const handleClick = useCallback((e: MouseEvent) => {
    if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
      setVisible(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('mousedown', handleClick);
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('mousedown', handleClick);
    };
  }, [handleContextMenu, handleClick]);

  const handleItemClick = (item: ContextMenuItem) => {
    if (item.disabled) return;
    playSystemSound('click');
    item.action?.();
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={menuRef}
          className="context-menu"
          style={{ left: position.x, top: position.y }}
          initial={{ opacity: 0, scale: 0.92, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: -4 }}
          transition={{ duration: 0.12, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {getMenuItems().map((item, i) =>
            item.divider ? (
              <div key={i} className="context-divider" />
            ) : (
              <button
                key={i}
                className={`context-item ${item.disabled ? 'disabled' : ''}`}
                onClick={() => handleItemClick(item)}
                disabled={item.disabled}
              >
                <span className="context-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {item.icon && (
                    <img 
                      src={item.icon} 
                      alt="" 
                      width={16} 
                      height={16} 
                      style={{ objectFit: 'contain' }}
                      draggable={false}
                    />
                  )}
                </span>
                <span className="context-label">{item.label}</span>
                {item.shortcut && <span className="context-shortcut">{item.shortcut}</span>}
              </button>
            )
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
