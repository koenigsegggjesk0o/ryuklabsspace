'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWindowManager } from '@/contexts/WindowManager';
import MenuBar from '@/components/menubar/MenuBar';
import Dock from '@/components/dock/Dock';
import ControlCenter from '@/components/controlcenter/ControlCenter';
import DesktopIcon, { FolderIconSVG, SummerExeIconSVG, ServicesIconSVG, ContactIconSVG } from '@/components/desktop/DesktopIcon';
import Window from '@/components/window/Window';
import AppGroupIcon from '@/components/desktop/AppGroupIcon';
// import TerminalApp from '@/components/apps/terminal/TerminalApp';
// import FinderApp from '@/components/apps/finder/FinderApp';
// import SettingsApp from '@/components/apps/settings/SettingsApp';
// import SafariApp from '@/components/apps/safari/SafariApp';
// import MailApp from '@/components/apps/mail/MailApp';
// import PhotosApp from '@/components/apps/photos/PhotosApp';
// import MessageApp from '@/components/apps/messages/MessageApp';
// import NotesApp from '@/components/apps/notes/NotesApp';
// import SwitchGame from '@/components/desktop/SwitchGame';

const TerminalApp = React.lazy(() => import('@/components/apps/terminal/TerminalApp'));
const FinderApp = React.lazy(() => import('@/components/apps/finder/FinderApp'));
const SettingsApp = React.lazy(() => import('@/components/apps/settings/SettingsApp'));
const SafariApp = React.lazy(() => import('@/components/apps/safari/SafariApp'));
const MailApp = React.lazy(() => import('@/components/apps/mail/MailApp'));
const PhotosApp = React.lazy(() => import('@/components/apps/photos/PhotosApp'));
const MessageApp = React.lazy(() => import('@/components/apps/messages/MessageApp'));
const NotesApp = React.lazy(() => import('@/components/apps/notes/NotesApp'));
const PklApp = React.lazy(() => import('@/components/apps/pkl/PklApp'));
const RemoteApp = React.lazy(() => import('@/components/apps/pkl/RemoteApp'));
const ServicesApp = React.lazy(() => import('@/components/apps/services/ServicesApp'));
const ContactApp = React.lazy(() => import('@/components/apps/contact/ContactApp'));
// Paint and Trash apps removed
const ArcadeGame = React.lazy(() => import('@/components/desktop/ArcadeGame'));
const SwitchGame = React.lazy(() => import('@/components/desktop/SwitchGame'));
const MatrixRain = React.lazy(() => import('@/components/desktop/MatrixRain'));
const ContextMenu = React.lazy(() => import('@/components/desktop/ContextMenu'));
const NotificationCenter = React.lazy(() => import('@/components/desktop/NotificationCenter'));
const StickyNotes = React.lazy(() => import('@/components/desktop/StickyNotes'));
import JijiEasterEgg from '@/components/desktop/JijiEasterEgg';
import SpotlightSearch from '@/components/desktop/SpotlightSearch';
import { playSystemSound } from '@/hooks/useSound';
import './Desktop.css';

export default function Desktop() {
  const { openWindow, theme } = useWindowManager();
  const [flowerClicks, setFlowerClicks] = useState(0);
  const [showArcade, setShowArcade] = useState(false);
  const [showSwitch, setShowSwitch] = useState(false);
  const [showMatrix, setShowMatrix] = useState(false);
  const [wallpaper, setWallpaper] = useState<{ gradient: string; base: string } | null>({
    gradient: 'radial-gradient(at 30% 30%, hsla(200,60%,85%,1) 0px, transparent 50%), radial-gradient(at 70% 70%, hsla(210,40%,90%,1) 0px, transparent 50%), radial-gradient(at 50% 50%, hsla(195,50%,80%,1) 0px, transparent 50%)',
    base: '#e8f0f8'
  });

  // Listen for wallpaper changes from Settings
  React.useEffect(() => {
    // Load saved wallpaper on mount
    try {
      const saved = localStorage.getItem('ryuk-wallpaper-v2');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.gradient && data.base) setWallpaper({ gradient: data.gradient, base: data.base });
      }
    } catch {}

    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.gradient && detail?.base) {
        setWallpaper({ gradient: detail.gradient, base: detail.base });
      }
    };
    window.addEventListener('ryuk-wallpaper-change', handler);
    return () => window.removeEventListener('ryuk-wallpaper-change', handler);
  }, []);

  // Listen for global keyboard mechanical switch sounds when typing
  React.useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl) {
        const tagName = activeEl.tagName.toLowerCase();
        const isInput = tagName === 'input' || tagName === 'textarea' || activeEl.hasAttribute('contenteditable');
        
        if (isInput) {
          // Play a distinct mechanical clack for ALL keys!
          playSystemSound('keypress', e.key);
        }
      }
    };
    
    window.addEventListener('keydown', handleGlobalKeyDown, true);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown, true);
  }, []);

  // Listen for matrix.exe start event from Terminal
  React.useEffect(() => {
    const handleStartMatrix = () => setShowMatrix(true);
    window.addEventListener('start-matrix', handleStartMatrix);
    return () => window.removeEventListener('start-matrix', handleStartMatrix);
  }, []);

  const GRID_WIDTH = 110;
  const GRID_HEIGHT = 100;
  const TOP_OFFSET = 48;
  const RIGHT_OFFSET = 20;

  const [iconPositions, setIconPositions] = useState<Record<string, { top: number, right: number, groupId?: string }>>({
    'documents': { top: TOP_OFFSET, right: RIGHT_OFFSET },
    'projects': { top: TOP_OFFSET + GRID_HEIGHT, right: RIGHT_OFFSET },
    'services': { top: TOP_OFFSET + GRID_HEIGHT * 2, right: RIGHT_OFFSET },
    'contact': { top: TOP_OFFSET + GRID_HEIGHT * 3, right: RIGHT_OFFSET }
  });

  const [customFolders, setCustomFolders] = useState<{ id: string; label: string; top: number; right: number; groupId?: string }[]>([]);
  const [appGroups, setAppGroups] = useState<{ id: string; label: string; top: number; right: number }[]>([]);
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);

  const [selectedIconId, setSelectedIconId] = useState<string | null>(null);
  const [dragSelection, setDragSelection] = useState<{ startX: number, startY: number, endX: number, endY: number } | null>(null);
  const [dragSelectedIds, setDragSelectedIds] = useState<string[]>([]);
  const [isJiggleMode, setIsJiggleMode] = useState(false);
  const dragRef = React.useRef<{
    startX: number; startY: number;
    ids: string[];
    startPositions: Record<string, { top: number; right: number; isCustom: boolean }>;
  } | null>(null);

  // --- Centralized snap-to-grid with folder grouping ---
  const snapIconToGrid = (id: string, unsnappedTop: number, unsnappedRight: number, isCustomFolder: boolean) => {
    const row = Math.round((unsnappedTop - TOP_OFFSET) / GRID_HEIGHT);
    const col = Math.round((unsnappedRight - RIGHT_OFFSET) / GRID_WIDTH);
    const screenH = typeof window !== 'undefined' ? window.innerHeight : 768;
    const maxRow = Math.max(0, Math.floor((screenH - 180) / GRID_HEIGHT));
    const finalRow = Math.max(0, Math.min(row, maxRow));
    const finalCol = Math.max(0, col);
    const finalTop = TOP_OFFSET + finalRow * GRID_HEIGHT;
    const finalRight = RIGHT_OFFSET + finalCol * GRID_WIDTH;

    // --- Folder Grouping Logic ---
    let occupantId: string | null = null;
    let isOccupantCustomFolder = false;
    const isOverlap = (t: number, r: number) =>
      Math.round((t - TOP_OFFSET) / GRID_HEIGHT) === finalRow && Math.round((r - RIGHT_OFFSET) / GRID_WIDTH) === finalCol;

    for (const [key, pos] of Object.entries(iconPositions)) {
      if (key !== id && isOverlap(pos.top, pos.right) && !pos.groupId) { occupantId = key; break; }
    }
    if (!occupantId) {
      for (const folder of customFolders) {
        if (folder.id !== id && isOverlap(folder.top, folder.right) && !folder.groupId) { occupantId = folder.id; isOccupantCustomFolder = true; break; }
      }
    }
    if (!occupantId) {
      for (const group of appGroups) {
        if (group.id !== id && isOverlap(group.top, group.right)) { occupantId = group.id; break; }
      }
    }

    let updatedIcons = { ...iconPositions };
    let updatedFolders = [...customFolders];
    let updatedGroups = [...appGroups];

    if (occupantId) {
      const isOccupantAppGroup = appGroups.some(g => g.id === occupantId);
      if (isOccupantAppGroup) {
        if (isCustomFolder) updatedFolders = updatedFolders.map(f => f.id === id ? { ...f, groupId: occupantId } : f);
        else updatedIcons[id] = { ...updatedIcons[id], groupId: occupantId };
      } else {
        const newGroupId = `group-${Date.now()}`;
        updatedGroups.push({ id: newGroupId, label: 'Folder', top: finalTop, right: finalRight });
        if (isOccupantCustomFolder) updatedFolders = updatedFolders.map(f => f.id === occupantId ? { ...f, groupId: newGroupId } : f);
        else updatedIcons[occupantId!] = { ...updatedIcons[occupantId!], groupId: newGroupId };
        if (isCustomFolder) updatedFolders = updatedFolders.map(f => f.id === id ? { ...f, groupId: newGroupId } : f);
        else updatedIcons[id] = { ...updatedIcons[id], groupId: newGroupId };
      }
      playSystemSound('open');
    } else {
      if (isCustomFolder) updatedFolders = updatedFolders.map(f => f.id === id ? { ...f, top: finalTop, right: finalRight, groupId: undefined } : f);
      else updatedIcons[id] = { ...updatedIcons[id], top: finalTop, right: finalRight, groupId: undefined };
    }

    // Cleanup single/empty groups
    updatedGroups.forEach(group => {
      const items = [
        ...Object.keys(updatedIcons).filter(k => updatedIcons[k].groupId === group.id).map(k => ({ id: k, isCustom: false })),
        ...updatedFolders.filter(f => f.groupId === group.id).map(f => ({ id: f.id, isCustom: true }))
      ];
      if (items.length <= 1) {
        updatedGroups = updatedGroups.filter(g => g.id !== group.id);
        if (openGroupId === group.id) setOpenGroupId(null);
        if (items.length === 1) {
          const r = items[0];
          if (r.isCustom) updatedFolders = updatedFolders.map(f => f.id === r.id ? { ...f, groupId: undefined, top: group.top, right: group.right } : f);
          else updatedIcons[r.id] = { ...updatedIcons[r.id], groupId: undefined, top: group.top, right: group.right };
        }
      }
    });

    setIconPositions(updatedIcons);
    setCustomFolders(updatedFolders);
    setAppGroups(updatedGroups);
    return { finalTop, finalRight };
  };

  const findNextAvailableGridSlot = () => {
    const screenH = typeof window !== 'undefined' ? window.innerHeight : 768;
    const maxSlotsPerCol = Math.max(1, Math.floor((screenH - 180) / GRID_HEIGHT));

    const occupied = new Set<string>();

    Object.entries(iconPositions).forEach(([id, pos]) => {
      if (!pos.groupId) {
        const row = Math.round((pos.top - TOP_OFFSET) / GRID_HEIGHT);
        const col = Math.round((pos.right - RIGHT_OFFSET) / GRID_WIDTH);
        occupied.add(`${row},${col}`);
      }
    });

    customFolders.forEach(f => {
      if (!f.groupId) {
        const row = Math.round((f.top - TOP_OFFSET) / GRID_HEIGHT);
        const col = Math.round((f.right - RIGHT_OFFSET) / GRID_WIDTH);
        occupied.add(`${row},${col}`);
      }
    });

    appGroups.forEach(g => {
      const row = Math.round((g.top - TOP_OFFSET) / GRID_HEIGHT);
      const col = Math.round((g.right - RIGHT_OFFSET) / GRID_WIDTH);
      occupied.add(`${row},${col}`);
    });

    for (let col = 0; col < 20; col++) {
      for (let row = 0; row < maxSlotsPerCol; row++) {
        if (!occupied.has(`${row},${col}`)) {
          return {
            top: TOP_OFFSET + row * GRID_HEIGHT,
            right: RIGHT_OFFSET + col * GRID_WIDTH
          };
        }
      }
    }

    return { top: TOP_OFFSET, right: RIGHT_OFFSET };
  };

  const snapMultipleIconsToGrid = (moves: { id: string; unsnappedTop: number; unsnappedRight: number; isCustom: boolean }[]) => {
    if (moves.length === 1) {
      const m = moves[0];
      snapIconToGrid(m.id, m.unsnappedTop, m.unsnappedRight, m.isCustom);
      return;
    }

    let updatedIcons = { ...iconPositions };
    let updatedFolders = [...customFolders];
    let updatedGroups = [...appGroups];

    const screenH = typeof window !== 'undefined' ? window.innerHeight : 768;
    const maxRow = Math.max(0, Math.floor((screenH - 180) / GRID_HEIGHT));

    moves.forEach(m => {
      const row = Math.round((m.unsnappedTop - TOP_OFFSET) / GRID_HEIGHT);
      const col = Math.round((m.unsnappedRight - RIGHT_OFFSET) / GRID_WIDTH);
      const finalRow = Math.max(0, Math.min(row, maxRow));
      const finalCol = Math.max(0, col);
      const finalTop = TOP_OFFSET + finalRow * GRID_HEIGHT;
      const finalRight = RIGHT_OFFSET + finalCol * GRID_WIDTH;

      if (m.isCustom) {
        updatedFolders = updatedFolders.map(f => f.id === m.id ? { ...f, top: finalTop, right: finalRight } : f);
      } else if (updatedIcons[m.id]) {
        updatedIcons[m.id] = { ...updatedIcons[m.id], top: finalTop, right: finalRight };
      } else {
        updatedGroups = updatedGroups.map(g => g.id === m.id ? { ...g, top: finalTop, right: finalRight } : g);
      }
    });

    setIconPositions(updatedIcons);
    setCustomFolders(updatedFolders);
    setAppGroups(updatedGroups);
  };

  // --- Centralized Drag: pure pointer events, no HTML5, no framer drag ---
  const handleIconDragStart = (id: string, e: React.PointerEvent) => {
    // Determine which icons to drag (group or single)
    const idsToMove = (dragSelectedIds.length > 1 && dragSelectedIds.includes(id))
      ? [...dragSelectedIds] : [id];

    // Record start positions
    const startPositions: Record<string, { top: number; right: number; isCustom: boolean }> = {};
    idsToMove.forEach(itemId => {
      const isCustom = itemId.startsWith('folder-');
      if (isCustom) {
        const f = customFolders.find(f => f.id === itemId);
        if (f) startPositions[itemId] = { top: f.top, right: f.right, isCustom: true };
      } else if (iconPositions[itemId]) {
        startPositions[itemId] = { top: iconPositions[itemId].top, right: iconPositions[itemId].right, isCustom: false };
      } else {
        // AppGroup
        const g = appGroups.find(g => g.id === itemId);
        if (g) startPositions[itemId] = { top: g.top, right: g.right, isCustom: false };
      }
    });

    dragRef.current = { startX: e.clientX, startY: e.clientY, ids: idsToMove, startPositions };

    // Apply drag visual feedback — disable transitions, lift z-index
    idsToMove.forEach(itemId => {
      const el = document.getElementById(itemId);
      if (el) {
        el.style.zIndex = '200';
        el.style.transition = 'none';
        el.style.filter = 'drop-shadow(0 15px 20px rgba(0,0,0,0.35))';
      }
    });

    const onMove = (me: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = me.clientX - dragRef.current.startX;
      const dy = me.clientY - dragRef.current.startY;
      // Update top/right directly on DOM — NO transform, NO React state
      dragRef.current.ids.forEach(itemId => {
        const start = dragRef.current!.startPositions[itemId];
        if (!start) return;
        const el = document.getElementById(itemId);
        if (el) {
          el.style.top = `${start.top + dy}px`;
          el.style.right = `${start.right - dx}px`;
        }
      });
    };

    const onUp = (ue: PointerEvent) => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      if (!dragRef.current) return;
      const dx = ue.clientX - dragRef.current.startX;
      const dy = ue.clientY - dragRef.current.startY;
      const moved = Math.abs(dx) > 3 || Math.abs(dy) > 3;

      // Set spring transition BEFORE React re-renders so the snap animates
      dragRef.current.ids.forEach(itemId => {
        const el = document.getElementById(itemId);
        if (el) {
          el.style.transition = 'top 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), right 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.3s ease';
          el.style.filter = '';
          el.style.zIndex = '';
          // Clean up transition after animation
          setTimeout(() => { if (el) el.style.transition = ''; }, 400);
        }
      });

      if (moved) {
        const moves = dragRef.current.ids.map(itemId => {
          const start = dragRef.current!.startPositions[itemId];
          return {
            id: itemId,
            unsnappedTop: start.top + dy,
            unsnappedRight: start.right - dx,
            isCustom: start.isCustom
          };
        });
        snapMultipleIconsToGrid(moves);
      } else {
        // Click with no movement — force React re-render to reset DOM styles
        setIconPositions(prev => ({ ...prev }));
      }
      dragRef.current = null;
    };

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  };

  // Handle custom folder deletion from Jiggle Mode 'X' badge
  React.useEffect(() => {
    const handleDelete = (e: Event) => {
      const id = (e as CustomEvent).detail;
      if (id) {
        setCustomFolders(prev => prev.filter(f => f.id !== id));
        if (selectedIconId === id) setSelectedIconId(null);
        playSystemSound('minimize');
      }
    };
    document.addEventListener('delete-custom-folder', handleDelete);
    return () => document.removeEventListener('delete-custom-folder', handleDelete);
  }, [selectedIconId]);

  // Handle App Group deletion from Jiggle Mode 'X' badge
  React.useEffect(() => {
    const handleDeleteGroup = (e: Event) => {
      const id = (e as CustomEvent).detail;
      if (id) {
        setCustomFolders(prev => prev.map(f => f.groupId === id ? { ...f, groupId: undefined } : f));
        setIconPositions(prev => {
          const updated = { ...prev };
          Object.keys(updated).forEach(k => {
            if (updated[k].groupId === id) updated[k].groupId = undefined;
          });
          return updated;
        });
        setAppGroups(prev => prev.filter(g => g.id !== id));
        playSystemSound('minimize');
      }
    };
    document.addEventListener('delete-app-group', handleDeleteGroup);
    return () => document.removeEventListener('delete-app-group', handleDeleteGroup);
  }, []);

  // Sync selection events from context menu
  React.useEffect(() => {
    const handleSelect = (e: Event) => {
      const id = (e as CustomEvent).detail?.id;
      if (id) setSelectedIconId(id);
    };
    window.addEventListener('select-desktop-icon', handleSelect);
    return () => window.removeEventListener('select-desktop-icon', handleSelect);
  }, []);

  // Keyboard Backspace/Delete listener to delete selected custom folder
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Backspace' || e.key === 'Delete') && selectedIconId) {
        if (selectedIconId.startsWith('folder-')) {
          e.preventDefault();
          setCustomFolders(prev => prev.filter(f => f.id !== selectedIconId));
          setSelectedIconId(null);
          playSystemSound('minimize');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIconId]);

  // Actively clear previous session data instantly on mount
  React.useEffect(() => {
    try {
      localStorage.removeItem('ryuk-icon-positions');
      localStorage.removeItem('ryuk-custom-folders');
      localStorage.removeItem('ryuk-app-groups');
    } catch {}
  }, []);

  const handleContextMenuAction = (action: string) => {
    if (action === 'new-folder') {
      const nextSlot = findNextAvailableGridSlot();
      const id = `folder-${Date.now()}`;
      const newFolder = {
        id,
        label: 'Untitled Folder',
        top: nextSlot.top,
        right: nextSlot.right
      };
      const updated = [...customFolders, newFolder];
      setCustomFolders(updated);
      playSystemSound('click');
    } else if (action.startsWith('delete-folder:')) {
      const idToDelete = action.replace('delete-folder:', '');
      const updated = customFolders.filter(f => f.id !== idToDelete);
      setCustomFolders(updated);
      if (selectedIconId === idToDelete) setSelectedIconId(null);
      playSystemSound('minimize');
    } else if (action === 'clean-up-folders') {
      // Rearrange remaining custom folders in neat column rows
      const topOffset = 48;
      const heightPerSlot = 100;
      const colWidth = 110;
      const screenH = typeof window !== 'undefined' ? window.innerHeight : 768;
      const maxSlotsPerCol = Math.max(1, Math.floor((screenH - 180) / heightPerSlot));

      const updated = customFolders.map((folder, index) => {
        const slotIdx = 4 + index; // Keep default 4 icons on far right
        const colIndex = Math.floor(slotIdx / maxSlotsPerCol);
        const rowIndex = slotIdx % maxSlotsPerCol;
        return {
          ...folder,
          top: topOffset + rowIndex * heightPerSlot,
          right: 20 + colIndex * colWidth
        };
      });
      setCustomFolders(updated);
      localStorage.setItem('ryuk-custom-folders', JSON.stringify(updated));
      playSystemSound('click');
    } else if (action === 'delete-all-folders') {
      setCustomFolders([]);
      localStorage.removeItem('ryuk-custom-folders');
      setSelectedIconId(null);
      playSystemSound('minimize');
    } else if (action === 'new-sticky') {
      window.dispatchEvent(new CustomEvent('add-sticky-note', {
        detail: { x: window.innerWidth / 2 - 120, y: window.innerHeight / 2 - 120 }
      }));
    } else if (action === 'change-wallpaper') {
      try {
        localStorage.setItem('ryuk-settings-target-section', 'wallpaper');
      } catch {}
      openWindow('settings');
      // Dispatch custom event as backup for when SettingsApp is already mounted
      window.dispatchEvent(new CustomEvent('open-settings-section', { detail: { section: 'wallpaper' } }));
    } else if (action === 'get-info-desktop') {
      openWindow('settings');
      window.dispatchEvent(new CustomEvent('flash-dynamic-island', { detail: 'System Info: Opened ⚙️' }));
      playSystemSound('click');
    } else if (action.startsWith('get-info:')) {
      openWindow('finder');
      window.dispatchEvent(new CustomEvent('flash-dynamic-island', { detail: 'Folder Info: Opened 📂' }));
      playSystemSound('click');
    }
  };

  const handleDesktopClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('wallpaper-gradient') || (e.target as HTMLElement).classList.contains('desktop-wallpaper')) {
      setSelectedIconId(null);
      setDragSelectedIds([]);
    }
  };

  // Smart click handler: preserves group selection if icon is already in the group
  const handleIconClick = (id: string) => {
    if (dragSelectedIds.length > 1 && dragSelectedIds.includes(id)) {
      // Already part of a group selection — do NOT reset
      return;
    }
    // Single click on an unselected icon — reset to just this one
    setDragSelectedIds([]);
    setSelectedIconId(id);
  };

  const handleDesktopDoubleClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('wallpaper-gradient')) {
      const x = e.clientX - 110;
      const y = e.clientY - 10;
      window.dispatchEvent(new CustomEvent('add-sticky-note', { detail: { x, y } }));
    }
  };

  const handleFlowerClick = () => {
    const newClicks = flowerClicks + 1;
    setFlowerClicks(newClicks);
    if (newClicks >= 3) {
      setShowArcade(true);
      setFlowerClicks(0); // Reset for next time
    }
  };

  return (
    <div 
      className="desktop" 
      data-theme={theme} 
      onClick={handleDesktopClick}
      onMouseDown={(e) => {
        const target = e.target as Element;
        if (target.classList.contains('desktop') || target.classList.contains('desktop-wallpaper') || target.classList.contains('wallpaper-gradient')) {
          setDragSelection({ startX: e.clientX, startY: e.clientY, endX: e.clientX, endY: e.clientY });
          setSelectedIconId(null);
          setDragSelectedIds([]);
          setIsJiggleMode(false);
          setOpenGroupId(null); // Close opened folder
        }
      }}
      onMouseMove={(e) => {
        if (dragSelection) {
          const newSelection = { ...dragSelection, endX: e.clientX, endY: e.clientY };
          setDragSelection(newSelection);
          
          const left = Math.min(newSelection.startX, newSelection.endX);
          const top = Math.min(newSelection.startY, newSelection.endY);
          const right = Math.max(newSelection.startX, newSelection.endX);
          const bottom = Math.max(newSelection.startY, newSelection.endY);

          const icons = document.querySelectorAll('.desktop-icon');
          const selected: string[] = [];
          icons.forEach(icon => {
            const rect = icon.getBoundingClientRect();
            if (rect.left < right && rect.right > left && rect.top < bottom && rect.bottom > top) {
              const id = icon.id || icon.parentElement?.getAttribute('data-icon-id');
              if (id) selected.push(id);
            }
          });
          setDragSelectedIds(selected);
        }
      }}
      onMouseUp={() => {
        if (dragSelection) {
          if (dragSelectedIds.length === 1) {
            setSelectedIconId(dragSelectedIds[0]);
          }
          setDragSelection(null);
        }
      }}
      onMouseLeave={() => {
        if (dragSelection) {
          setDragSelection(null);
        }
      }}
    >
      {/* Drag Selection Box */}
      {dragSelection && (
        <div style={{
          position: 'absolute',
          border: '1px solid rgba(0, 120, 215, 0.8)',
          backgroundColor: 'rgba(0, 120, 215, 0.3)',
          left: Math.min(dragSelection.startX, dragSelection.endX),
          top: Math.min(dragSelection.startY, dragSelection.endY),
          width: Math.abs(dragSelection.endX - dragSelection.startX),
          height: Math.abs(dragSelection.endY - dragSelection.startY),
          pointerEvents: 'none',
          zIndex: 40,
        }} />
      )}
      {/* Wallpaper */}
      <div 
        className="desktop-wallpaper" 
        style={wallpaper ? { backgroundColor: wallpaper.base, transition: 'background-color 0.5s ease' } : undefined}
        suppressHydrationWarning
      >
        <div 
          className="wallpaper-gradient" 
          style={wallpaper ? { backgroundImage: wallpaper.gradient, transition: 'background-image 0.5s ease' } : undefined} 
          suppressHydrationWarning
        />
      </div>

      {/* Easter Egg Trigger */}
      <div 
        className="easter-egg-trigger"
        onClick={handleFlowerClick}
        style={{
          position: 'absolute',
          left: '10%',
          bottom: '25%',
          width: '500px',
          height: '500px',
          cursor: 'pointer',
          zIndex: 10,
          opacity: 0.8,
          transition: 'transform 0.2s',
          backgroundImage: 'url(/flower.png)',
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          filter: 'drop-shadow(0 5px 10px rgba(0,0,0,0.3))'
        }}
      />

      {/* Arcade Game Overlay (Vertical Gameboy) */}
      <AnimatePresence>
        {showArcade && <ArcadeGame onClose={() => setShowArcade(false)} />}
      </AnimatePresence>

      {/* Switch Game Overlay (Horizontal Switch Lite) */}
      <AnimatePresence>
        {showSwitch && (
          <React.Suspense fallback={null}>
            <SwitchGame onClose={() => setShowSwitch(false)} />
          </React.Suspense>
        )}
      </AnimatePresence>

      {/* Menu Bar */}
      <MenuBar />

      {/* Control Center */}
      <ControlCenter />

      {/* Desktop Icons */}
      {!iconPositions['documents']?.groupId && (
        <DesktopIcon
          id="documents"
          label="Documents"
          icon={<FolderIconSVG />}
          position={iconPositions['documents']}
          selected={selectedIconId === 'documents' || dragSelectedIds.includes('documents')}
          isGroupSelected={dragSelectedIds.length > 1 && dragSelectedIds.includes('documents')}
          isJiggleMode={isJiggleMode}
          onEnterJiggleMode={() => setIsJiggleMode(true)}
          onIconDragStart={handleIconDragStart}
          onClick={() => handleIconClick('documents')}
          onDoubleClick={() => openWindow('finder')}
        />
      )}
      {!iconPositions['projects']?.groupId && (
        <DesktopIcon
          id="projects"
          label="Projects"
          icon={<FolderIconSVG />}
          position={iconPositions['projects']}
          selected={selectedIconId === 'projects' || dragSelectedIds.includes('projects')}
          isGroupSelected={dragSelectedIds.length > 1 && dragSelectedIds.includes('projects')}
          isJiggleMode={isJiggleMode}
          onEnterJiggleMode={() => setIsJiggleMode(true)}
          onIconDragStart={handleIconDragStart}
          onClick={() => handleIconClick('projects')}
          onDoubleClick={() => openWindow('finder')}
        />
      )}
      {!iconPositions['services']?.groupId && (
        <DesktopIcon
          id="services"
          label="n8n Services"
          icon={<ServicesIconSVG />}
          position={iconPositions['services']}
          selected={selectedIconId === 'services' || dragSelectedIds.includes('services')}
          isGroupSelected={dragSelectedIds.length > 1 && dragSelectedIds.includes('services')}
          isJiggleMode={isJiggleMode}
          onEnterJiggleMode={() => setIsJiggleMode(true)}
          onIconDragStart={handleIconDragStart}
          onClick={() => handleIconClick('services')}
          onDoubleClick={() => openWindow('services')}
        />
      )}
      {!iconPositions['contact']?.groupId && (
        <DesktopIcon
          id="contact"
          label="Contact Me"
          icon={<ContactIconSVG />}
          position={iconPositions['contact']}
          selected={selectedIconId === 'contact' || dragSelectedIds.includes('contact')}
          isGroupSelected={dragSelectedIds.length > 1 && dragSelectedIds.includes('contact')}
          isJiggleMode={isJiggleMode}
          onEnterJiggleMode={() => setIsJiggleMode(true)}
          onIconDragStart={handleIconDragStart}
          onClick={() => handleIconClick('contact')}
          onDoubleClick={() => openWindow('contact')}
        />
      )}

      {/* Custom Folders */}
      {customFolders.filter(f => !f.groupId).map((folder) => (
        <div key={folder.id} style={{ display: 'contents' }}>
          <DesktopIcon
            id={folder.id}
            label={folder.label}
            icon={<FolderIconSVG />}
            position={{ top: folder.top, right: folder.right }}
            selected={selectedIconId === folder.id || dragSelectedIds.includes(folder.id)}
            isGroupSelected={dragSelectedIds.length > 1 && dragSelectedIds.includes(folder.id)}
            isJiggleMode={isJiggleMode}
            onEnterJiggleMode={() => setIsJiggleMode(true)}
            onIconDragStart={handleIconDragStart}
            onClick={() => handleIconClick(folder.id)}
            onDoubleClick={() => openWindow('finder')}
          />
        </div>
      ))}

      {/* App Groups */}
      {appGroups.map(group => {
        const groupItems = [
          ...Object.entries(iconPositions).filter(([k, v]) => v.groupId === group.id).map(([k, v]) => {
            let label = k;
            if (k === 'services') label = 'n8n Services';
            else if (k === 'contact') label = 'Contact Me';
            
            let icon = <FolderIconSVG />;
            if (k === 'summer-exe') icon = <SummerExeIconSVG />;
            else if (k === 'services') icon = <ServicesIconSVG />;
            else if (k === 'contact') icon = <ContactIconSVG />;
            
            return { id: k, isCustom: false, label, icon };
          }),
          ...customFolders.filter(f => f.groupId === group.id).map(f => ({ id: f.id, isCustom: true, label: f.label, icon: <FolderIconSVG /> }))
        ];
        return (
          <AppGroupIcon 
            key={group.id} 
            id={group.id}
            label={group.label}
            position={{ top: group.top, right: group.right }}
            items={groupItems}
            isJiggleMode={isJiggleMode}
            onIconDragStart={handleIconDragStart}
            onClick={() => { playSystemSound('open'); setOpenGroupId(group.id); }}
          />
        );
      })}

      {/* App Group Overlay (Opened Folder) */}
      <AnimatePresence>
        {openGroupId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.15)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              zIndex: 99,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onClick={() => { if (!isJiggleMode) setOpenGroupId(null); }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              style={{
                width: 400,
                height: 400,
                backgroundColor: 'rgba(255, 255, 255, 0.4)',
                backdropFilter: 'blur(25px)',
                borderRadius: 30,
                border: '1px solid rgba(255, 255, 255, 0.5)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
                display: 'flex',
                flexWrap: 'wrap',
                alignContent: 'flex-start',
                padding: 30,
                gap: 20
              }}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
              {/* Render icons inside the opened group */}
            {[
              ...Object.entries(iconPositions).filter(([k, v]) => v.groupId === openGroupId).map(([k, v]) => {
                let label = k;
                if (k === 'services') label = 'n8n Services';
                else if (k === 'contact') label = 'Contact Me';
                
                let icon = <FolderIconSVG />;
                if (k === 'summer-exe') icon = <SummerExeIconSVG />;
                else if (k === 'services') icon = <ServicesIconSVG />;
                else if (k === 'contact') icon = <ContactIconSVG />;
                
                return { id: k, isCustom: false, label, icon };
              }),
              ...customFolders.filter(f => f.groupId === openGroupId).map(f => ({ id: f.id, isCustom: true, label: f.label, icon: <FolderIconSVG /> }))
            ].map((item) => (
              <div key={item.id} style={{ position: 'relative', width: 100, height: 100 }}>
                <DesktopIcon
                  id={`overlay-${item.id}`}
                  label={item.label}
                  icon={item.icon}
                  position={{ top: 0, right: 0 }}
                  onClick={() => {
                    if (!isJiggleMode) {
                      if (item.id === 'summer-exe') window.open('https://www.summerexe.com/', '_blank');
                      else if (item.id === 'services' || item.id === 'contact') openWindow(item.id);
                      else openWindow('finder');
                      setOpenGroupId(null);
                    }
                  }}
                />
              </div>
            ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Windows */}
      <Window id="terminal" className="window-dark">
        <TerminalApp />
      </Window>

      <Window id="finder">
        <FinderApp />
      </Window>

      <Window id="settings">
        <SettingsApp />
      </Window>

      <Window id="safari">
        <SafariApp />
      </Window>

      <Window id="mail">
        <MailApp />
      </Window>

      <Window id="photos">
        <PhotosApp />
      </Window>

      <Window id="messages">
        <MessageApp />
      </Window>

      <Window id="remote">
        <RemoteApp />
      </Window>

      <Window id="pkl">
        <PklApp />
      </Window>

      <Window id="notes">
        <NotesApp />
      </Window>

      <Window id="services">
        <ServicesApp />
      </Window>

      <Window id="contact">
        <ContactApp />
      </Window>



      {/* Dock */}
      <Dock />

      {/* Jiji Easter Egg Mascot */}
      <JijiEasterEgg onTriggerGame={() => setShowSwitch(true)} />

      {/* Spotlight Search Overlay */}
      <SpotlightSearch />

      {/* Matrix Rain Fullscreen Overlay (lazy loaded) */}
      <AnimatePresence>
        {showMatrix && (
          <React.Suspense fallback={null}>
            <MatrixRain onClose={() => setShowMatrix(false)} />
          </React.Suspense>
        )}
      </AnimatePresence>

      {/* Context Menu, Notification Center & Sticky Notes Widget (lazy loaded) */}
      <React.Suspense fallback={null}>
        <ContextMenu onAction={handleContextMenuAction} />
        <NotificationCenter />
        <StickyNotes />
      </React.Suspense>
    </div>
  );
}

