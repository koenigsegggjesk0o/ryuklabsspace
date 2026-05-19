'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWindowManager } from '@/contexts/WindowManager';
import MenuBar from '@/components/menubar/MenuBar';
import Dock from '@/components/dock/Dock';
import ControlCenter from '@/components/controlcenter/ControlCenter';
import DesktopIcon, { FolderIconSVG, SummerExeIconSVG } from '@/components/desktop/DesktopIcon';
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
    'summer-exe': { top: TOP_OFFSET + GRID_HEIGHT * 2, right: RIGHT_OFFSET }
  });

  const [customFolders, setCustomFolders] = useState<{ id: string; label: string; top: number; right: number; groupId?: string }[]>([]);
  const [appGroups, setAppGroups] = useState<{ id: string; label: string; top: number; right: number }[]>([]);
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);

  const [selectedIconId, setSelectedIconId] = useState<string | null>(null);
  const [dragSelection, setDragSelection] = useState<{ startX: number, startY: number, endX: number, endY: number } | null>(null);
  const [dragSelectedIds, setDragSelectedIds] = useState<string[]>([]);
  const [isJiggleMode, setIsJiggleMode] = useState(false);

  const handleUpdatePosition = (id: string, dx: number, dy: number, isCustomFolder: boolean = false) => {
    let currentTop = 0;
    let currentRight = 0;
    
    if (isCustomFolder) {
      const folder = customFolders.find(f => f.id === id);
      if (folder) {
        currentTop = folder.top;
        currentRight = folder.right;
      }
    } else {
      currentTop = iconPositions[id]?.top || 0;
      currentRight = iconPositions[id]?.right || 0;
    }

    const newTopUnsnapped = currentTop + dy;
    const newRightUnsnapped = currentRight - dx; // dx is positive when moving right, but 'right' css property decreases

    // Snap to grid
    const row = Math.round((newTopUnsnapped - TOP_OFFSET) / GRID_HEIGHT);
    const col = Math.round((newRightUnsnapped - RIGHT_OFFSET) / GRID_WIDTH);
    
    const screenH = typeof window !== 'undefined' ? window.innerHeight : 768;
    const maxRow = Math.max(0, Math.floor((screenH - 180) / GRID_HEIGHT));
    
    const finalRow = Math.max(0, Math.min(row, maxRow));
    const finalCol = Math.max(0, col); // Prevent going off the right edge (col 0)

    const finalTop = TOP_OFFSET + finalRow * GRID_HEIGHT;
    const finalRight = RIGHT_OFFSET + finalCol * GRID_WIDTH;

    // --- App Folder Grouping Logic ---
    let occupantId: string | null = null;
    let isOccupantCustomFolder = false;

    const isOverlap = (t: number, r: number) => {
      return Math.round((t - TOP_OFFSET) / GRID_HEIGHT) === finalRow && Math.round((r - RIGHT_OFFSET) / GRID_WIDTH) === finalCol;
    };

    for (const [key, pos] of Object.entries(iconPositions)) {
      if (key !== id && isOverlap(pos.top, pos.right) && !pos.groupId) {
        occupantId = key;
        isOccupantCustomFolder = false;
        break;
      }
    }
    
    if (!occupantId) {
      for (const folder of customFolders) {
        if (folder.id !== id && isOverlap(folder.top, folder.right) && !folder.groupId) {
          occupantId = folder.id;
          isOccupantCustomFolder = true;
          break;
        }
      }
    }

    if (!occupantId) {
      for (const group of appGroups) {
        if (group.id !== id && isOverlap(group.top, group.right)) {
          occupantId = group.id;
          break; // It's an AppGroup
        }
      }
    }

    let updatedIconPositions = { ...iconPositions };
    let updatedCustomFolders = [...customFolders];
    let updatedAppGroups = [...appGroups];

    if (occupantId) {
       const isOccupantAppGroup = appGroups.some(g => g.id === occupantId);
       
       if (isOccupantAppGroup) {
         // Add dragged icon to existing group
         if (isCustomFolder) {
           updatedCustomFolders = updatedCustomFolders.map(f => f.id === id ? { ...f, groupId: occupantId } : f);
         } else {
           updatedIconPositions[id] = { ...updatedIconPositions[id], groupId: occupantId };
         }
       } else {
         // Create a NEW AppGroup
         const newGroupId = `group-${Date.now()}`;
         updatedAppGroups.push({ id: newGroupId, label: 'Folder', top: finalTop, right: finalRight });
         
         if (isOccupantCustomFolder) {
           updatedCustomFolders = updatedCustomFolders.map(f => f.id === occupantId ? { ...f, groupId: newGroupId } : f);
         } else {
           updatedIconPositions[occupantId] = { ...updatedIconPositions[occupantId], groupId: newGroupId };
         }

         if (isCustomFolder) {
           updatedCustomFolders = updatedCustomFolders.map(f => f.id === id ? { ...f, groupId: newGroupId } : f);
         } else {
           updatedIconPositions[id] = { ...updatedIconPositions[id], groupId: newGroupId };
         }
       }
       playSystemSound('open');
    } else {
       // Normal snap to empty slot
       if (isCustomFolder) {
         updatedCustomFolders = updatedCustomFolders.map(f => f.id === id ? { ...f, top: finalTop, right: finalRight, groupId: undefined } : f);
       } else {
         updatedIconPositions[id] = { ...updatedIconPositions[id], top: finalTop, right: finalRight, groupId: undefined };
       }
    }

    // --- Cleanup Empty or Single-Item Groups ---
    updatedAppGroups.forEach(group => {
      const itemsInGroup = [
        ...Object.keys(updatedIconPositions).filter(k => updatedIconPositions[k].groupId === group.id).map(k => ({ id: k, isCustom: false })),
        ...updatedCustomFolders.filter(f => f.groupId === group.id).map(f => ({ id: f.id, isCustom: true }))
      ];
      
      if (itemsInGroup.length <= 1) {
        // Dismantle the group
        updatedAppGroups = updatedAppGroups.filter(g => g.id !== group.id);
        if (openGroupId === group.id) setOpenGroupId(null);
        
        // If there's 1 item left, return it to the desktop at the group's old position
        if (itemsInGroup.length === 1) {
          const remaining = itemsInGroup[0];
          if (remaining.isCustom) {
            updatedCustomFolders = updatedCustomFolders.map(f => f.id === remaining.id ? { ...f, groupId: undefined, top: group.top, right: group.right } : f);
          } else {
            updatedIconPositions[remaining.id] = { ...updatedIconPositions[remaining.id], groupId: undefined, top: group.top, right: group.right };
          }
        }
      }
    });

    // Save states
    setCustomFolders(updatedCustomFolders);
    setIconPositions(updatedIconPositions);
    setAppGroups(updatedAppGroups);

    return { deltaX: finalRight - currentRight, deltaY: finalTop - currentTop };
  };

  // Handle group drag: apply the same delta to ALL selected icons
  const handleGroupDrag = (dx: number, dy: number, sourceId: string) => {
    dragSelectedIds.forEach(itemId => {
      const isCustom = itemId.startsWith('folder-');
      handleUpdatePosition(itemId, dx, dy, isCustom);
    });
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
      const existingCount = 3 + customFolders.length; // 3 default icons on the right
      const topOffset = 48;
      const heightPerSlot = 100;
      const colWidth = 110;
      
      const screenH = typeof window !== 'undefined' ? window.innerHeight : 768;
      const maxSlotsPerCol = Math.max(1, Math.floor((screenH - 180) / heightPerSlot));
      
      const colIndex = Math.floor(existingCount / maxSlotsPerCol);
      const rowIndex = existingCount % maxSlotsPerCol;
      
      const top = topOffset + rowIndex * heightPerSlot;
      const right = 20 + colIndex * colWidth;

      const id = `folder-${Date.now()}`;
      const newFolder = {
        id,
        label: 'Untitled Folder',
        top,
        right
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
        const slotIdx = 3 + index; // Keep default 3 icons on far right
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
    }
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
      onDoubleClick={handleDesktopDoubleClick}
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
          isJiggleMode={isJiggleMode}
          dragSelectedIds={dragSelectedIds}
          onEnterJiggleMode={() => setIsJiggleMode(true)}
          onUpdatePosition={(dx, dy) => handleUpdatePosition('documents', dx, dy)}
          onGroupDrag={handleGroupDrag}
          onClick={() => setSelectedIconId('documents')}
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
          isJiggleMode={isJiggleMode}
          dragSelectedIds={dragSelectedIds}
          onEnterJiggleMode={() => setIsJiggleMode(true)}
          onUpdatePosition={(dx, dy) => handleUpdatePosition('projects', dx, dy)}
          onGroupDrag={handleGroupDrag}
          onClick={() => setSelectedIconId('projects')}
          onDoubleClick={() => openWindow('finder')}
        />
      )}
      {!iconPositions['summer-exe']?.groupId && (
        <DesktopIcon
          id="summer-exe"
          label="summer.exe"
          icon={<SummerExeIconSVG />}
          position={iconPositions['summer-exe']}
          selected={selectedIconId === 'summer-exe' || dragSelectedIds.includes('summer-exe')}
          isJiggleMode={isJiggleMode}
          dragSelectedIds={dragSelectedIds}
          onEnterJiggleMode={() => setIsJiggleMode(true)}
          onUpdatePosition={(dx, dy) => handleUpdatePosition('summer-exe', dx, dy)}
          onGroupDrag={handleGroupDrag}
          onClick={() => setSelectedIconId('summer-exe')}
          href="https://www.summerexe.com/"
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
            isJiggleMode={isJiggleMode}
            dragSelectedIds={dragSelectedIds}
            onEnterJiggleMode={() => setIsJiggleMode(true)}
            onUpdatePosition={(dx, dy) => handleUpdatePosition(folder.id, dx, dy, true)}
            onGroupDrag={handleGroupDrag}
            onClick={() => setSelectedIconId(folder.id)}
            onDoubleClick={() => openWindow('finder')}
          />
        </div>
      ))}

      {/* App Groups */}
      {appGroups.map(group => {
        const groupItems = [
          ...Object.entries(iconPositions).filter(([k, v]) => v.groupId === group.id).map(([k, v]) => ({ id: k, isCustom: false, label: k, icon: k === 'summer-exe' ? <SummerExeIconSVG /> : <FolderIconSVG /> })),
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
            onUpdatePosition={(dx, dy) => handleUpdatePosition(group.id, dx, dy, false)}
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
              ...Object.entries(iconPositions).filter(([k, v]) => v.groupId === openGroupId).map(([k, v]) => ({ id: k, isCustom: false, label: k, icon: k === 'summer-exe' ? <SummerExeIconSVG /> : <FolderIconSVG /> })),
              ...customFolders.filter(f => f.groupId === openGroupId).map(f => ({ id: f.id, isCustom: true, label: f.label, icon: <FolderIconSVG /> }))
            ].map((item, idx) => {
              const row = Math.floor(idx / 3);
              const col = idx % 3;
              return (
                <div key={item.id} style={{ position: 'relative', width: 100, height: 100 }}>
                  <DesktopIcon
                    id={item.id}
                    label={item.label}
                    icon={item.icon}
                    position={{ top: 0, right: 0 }}
                    isJiggleMode={isJiggleMode}
                    onEnterJiggleMode={() => setIsJiggleMode(true)}
                    onUpdatePosition={(dx, dy) => {
                      // Allow dragging OUT of the folder
                      const result = handleUpdatePosition(item.id, dx, dy, item.isCustom);
                      if (!isJiggleMode) setOpenGroupId(null); // close folder on drop
                      return result;
                    }}
                    onClick={() => {
                      if (!isJiggleMode) {
                        if (item.id === 'summer-exe') window.open('https://www.summerexe.com/', '_blank');
                        else openWindow('finder');
                      }
                    }}
                  />
                </div>
              );
            })}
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

      <Window id="notes">
        <NotesApp />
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

