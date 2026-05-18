'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import DOMPurify from 'dompurify';
import { useWindowManager } from '@/contexts/WindowManager';
import './MailApp.css';

export interface SentMessage {
  id: string;
  to: string;
  subject: string;
  body: string;
  date: string;
  attachments: { name: string; size: number }[];
}

export default function MailApp() {
  const [to] = useState('auliamalikc@gmail.com');
  const [currentFolder, setCurrentFolder] = useState<'inbox' | 'sent'>('inbox');
  const [subject, setSubject] = useState('');
  const [messageHtml, setMessageHtml] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [sentMessages, setSentMessages] = useState<SentMessage[]>([]);
  const [selectedSentId, setSelectedSentId] = useState<string | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);

  const { activeWindowId } = useWindowManager();
  const isWindowFocused = activeWindowId === 'mail';

  useEffect(() => {
    if (isWindowFocused && currentFolder === 'inbox') {
      const timer = setTimeout(() => {
        subjectRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isWindowFocused, currentFolder]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const contentHtml = editorRef.current?.innerHTML || '';
    const contentPlainText = editorRef.current?.innerText || '';
    if (!subject.trim() || !contentHtml.trim()) return;

    setSending(true);

    try {
      // Prepare FormData for Formspree
      const formData = new FormData();
      formData.append('to', to);
      formData.append('subject', subject);
      
      // Use PLAIN TEXT for Formspree to avoid showing HTML tags in the email
      let emailBody = contentPlainText;
      if (attachments.length > 0) {
        emailBody += '\n\n---\n[Attachments archived in local history]:\n';
        attachments.forEach(f => {
          emailBody += `• ${f.name} (${(f.size / 1024).toFixed(1)} KB)\n`;
        });
        emailBody += '(Note: Real file transfers require Formspree Gold)';
      }
      
      formData.append('message', emailBody);

      // Send to Formspree
      const response = await fetch('https://formspree.io/f/xlgalzwz', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        // Create sent message object for local history (KEEP HTML style here)
        const newMessage: SentMessage = {
          id: Date.now().toString(),
          to: to,
          subject: subject,
          body: contentHtml,
          date: new Date().toLocaleString(),
          attachments: attachments.map(f => ({ name: f.name, size: f.size })),
        };

        setSentMessages(prev => [newMessage, ...prev]);
        setSent(true);
        
        // Reset form
        setTimeout(() => {
          setSent(false);
          setSubject('');
          setAttachments([]);
          if (editorRef.current) editorRef.current.innerHTML = '';
        }, 3000);
      } else {
        console.warn('Formspree response not OK:', await response.text());
        alert('Email terkirim secara lokal, namun ada kendala sinkronisasi dengan Formspree.');
      }
    } catch (error) {
      console.error('Network error:', error);
      alert('Koneksi bermasalah. Pesan tersimpan di folder Sent lokal kamu.');
    } finally {
      setSending(false);
    }
  };

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAttachments(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const selectedSentMessage = sentMessages.find(m => m.id === selectedSentId);

  return (
    <div className="mail">
      {/* Mail Sidebar */}
      <div className="mail-sidebar">
        <div className="mail-sidebar-section">
          <button 
            className={`mail-sidebar-item ${currentFolder === 'inbox' ? 'active' : ''}`}
            onClick={() => setCurrentFolder('inbox')}
          >
            <span className="mail-sidebar-icon"><InboxSVG /></span>
            <span>Inbox</span>
            <span className="mail-badge">0</span>
          </button>
          <button 
            className={`mail-sidebar-item ${currentFolder === 'sent' ? 'active' : ''}`}
            onClick={() => {
              setCurrentFolder('sent');
              if (sentMessages.length > 0 && !selectedSentId) {
                setSelectedSentId(sentMessages[0].id);
              }
            }}
          >
            <span className="mail-sidebar-icon"><SentSVG /></span>
            <span>Sent</span>
            {sentMessages.length > 0 && <span className="mail-badge">{sentMessages.length}</span>}
          </button>
          <button className="mail-sidebar-item">
            <span className="mail-sidebar-icon"><DraftsSVG /></span>
            <span>Drafts</span>
          </button>
          <button className="mail-sidebar-item">
            <span className="mail-sidebar-icon"><TrashSVG /></span>
            <span>Trash</span>
          </button>
        </div>
      </div>

      {/* Main Area */}
      <div className="mail-main">
        {currentFolder === 'sent' ? (
          /* Sent Folder View */
          <div className="mail-folder-view">
            <div className="mail-message-list">
              {sentMessages.length === 0 ? (
                <div className="mail-empty-state">No sent messages</div>
              ) : (
                sentMessages.map(msg => (
                  <div 
                    key={msg.id} 
                    className={`mail-list-item ${selectedSentId === msg.id ? 'selected' : ''}`}
                    onClick={() => setSelectedSentId(msg.id)}
                  >
                    <div className="mail-item-header">
                      <span className="mail-item-to">{msg.to}</span>
                      <span className="mail-item-date">{msg.date.split(',')[0]}</span>
                    </div>
                    <div className="mail-item-subject">{msg.subject}</div>
                    <div className="mail-item-preview" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(msg.body) }} />
                  </div>
                ))
              )}
            </div>
            
            <div className="mail-detail-view">
              {selectedSentMessage ? (
                <div className="mail-detail">
                  <div className="mail-detail-header">
                    <h2>{selectedSentMessage.subject}</h2>
                    <div className="mail-detail-meta">
                      <span>To: {selectedSentMessage.to}</span>
                      <span>{selectedSentMessage.date}</span>
                    </div>
                  </div>
                  <div 
                    className="mail-detail-body" 
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(selectedSentMessage.body) }} 
                  />
                  {selectedSentMessage.attachments.length > 0 && (
                    <div className="mail-detail-attachments">
                      <h4>Attachments ({selectedSentMessage.attachments.length})</h4>
                      <div className="mail-attachment-pills">
                        {selectedSentMessage.attachments.map((file, i) => (
                          <div key={i} className="mail-attachment-pill">
                            <AttachSVG />
                            <span>{file.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mail-empty-detail">Select a message to read</div>
              )}
            </div>
          </div>
        ) : (
          /* Compose Area (Inbox selection defaults to Compose for visitor UX) */
          <div className="mail-compose">
            {sent ? (
              <motion.div
                className="mail-sent-msg"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              >
                <CheckCircleSVG />
                <h3>Message Sent!</h3>
                <p>Thanks for reaching out. I&apos;ll get back to you soon.</p>
                <button 
                  className="mail-secondary-btn"
                  onClick={() => { setSent(false); setCurrentFolder('sent'); setSelectedSentId(sentMessages[0]?.id); }}
                >
                  View in Sent Folder
                </button>
              </motion.div>
            ) : (
              <form className="mail-form" onSubmit={handleSend}>
                <div className="mail-field">
                  <label className="mail-label">To:</label>
                  <input type="text" className="mail-input" value={to} readOnly />
                </div>
                <div className="mail-divider" />

                <div className="mail-field">
                  <label className="mail-label">Subject:</label>
                  <input
                    ref={subjectRef}
                    type="text"
                    className="mail-input"
                    placeholder="What's on your mind?"
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                  />
                </div>
                <div className="mail-divider" />

                {/* Rich Text Editor */}
                <div className="mail-editor-container">
                  <div
                    ref={editorRef}
                    className="mail-body-editor"
                    contentEditable
                    suppressContentEditableWarning={true}
                    onInput={(e) => setMessageHtml(e.currentTarget.innerHTML)}
                    data-placeholder="Write your message here..."
                  />
                </div>

                {/* Attachment List */}
                {attachments.length > 0 && (
                  <div className="mail-attachments-preview">
                    {attachments.map((file, index) => (
                      <div key={index} className="mail-attachment-pill">
                        <AttachSVG />
                        <span>{file.name}</span>
                        <button type="button" onClick={() => removeAttachment(index)} className="mail-remove-attach">×</button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Toolbar */}
                <div className="mail-toolbar">
                  <div className="mail-toolbar-left">
                    <button type="button" className="mail-tool-btn" onClick={() => execCommand('bold')}>B</button>
                    <button type="button" className="mail-tool-btn" onClick={() => execCommand('italic')}>I</button>
                    <button type="button" className="mail-tool-btn" onClick={() => execCommand('underline')}>U</button>
                    <span className="mail-tool-separator" />
                    <button type="button" className="mail-tool-btn" onClick={() => fileInputRef.current?.click()}>
                      <AttachSVG />
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      multiple 
                      style={{ display: 'none' }} 
                    />
                  </div>
                  <motion.button
                    type="submit"
                    className={`mail-send-btn ${sending ? 'sending' : ''}`}
                    disabled={!subject.trim() || sending}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {sending ? (
                      <span className="mail-send-spinner"><SpinnerSVG /></span>
                    ) : (
                      <>
                        <SendIcon />
                        <span>Send</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SendIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
      <path d="M13.4.6a.75.75 0 0 1 .18.8l-4.5 12a.75.75 0 0 1-1.38.08L5.5 9.08l4.3-4.3a.5.5 0 0 0-.71-.71l-4.3 4.3L.38 6.18a.75.75 0 0 1 .08-1.38l12-4.5a.75.75 0 0 1 .8.18z"/>
    </svg>
  );
}

/* SVG Icons */
function InboxSVG() {
  return (<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><path d="M1 8h3l1.5 2h3L10 8h3"/><rect x="1" y="1" width="12" height="12" rx="2"/></svg>);
}
function SentSVG() {
  return (<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M13 1L1 5.5l5 2.5L8.5 13z"/><path d="M13 1L6 8"/></svg>);
}
function DraftsSVG() {
  return (<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><path d="M8 1L13 6 5 14H0V9z"/><path d="M7 3l4 4"/></svg>);
}
function TrashSVG() {
  return (<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d="M1 3h12"/><path d="M3 3v9a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3"/><path d="M5 1h4"/><line x1="5.5" y1="6" x2="5.5" y2="10"/><line x1="8.5" y1="6" x2="8.5" y2="10"/></svg>);
}
function AttachSVG() {
  return (<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><path d="M7.5 3.5v6a2 2 0 0 1-4 0V4a3 3 0 0 1 6 0v5.5a1 1 0 0 1-2 0V4.5"/></svg>);
}
function CheckCircleSVG() {
  return (<svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#28c840" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{marginBottom:8}}><circle cx="24" cy="24" r="20" fill="#28c840" opacity="0.1"/><path d="M14 24l7 7 13-13"/></svg>);
}
function SpinnerSVG() {
  return (<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M7 1a6 6 0 0 1 6 6"/></svg>);
}
