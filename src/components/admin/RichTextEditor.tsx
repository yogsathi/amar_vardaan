'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Heading2,
  Heading3,
  Link as LinkIcon,
  Image as ImageIcon,
  Video as VideoIcon,
  Code,
} from 'lucide-react';
import { MediaPickerModal } from './MediaPickerModal';

export function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [htmlMode, setHtmlMode] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaInitialType, setMediaInitialType] = useState<'image' | 'video'>('image');

  useEffect(() => {
    if (editorRef.current && !htmlMode && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value, htmlMode]);

  const isEmpty = !value || value === '<p><br></p>' || value === '<br>' || value.trim() === '';

  const exec = (command: string, val?: string) => {
    document.execCommand(command, false, val);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const insertLink = () => {
    const url = prompt('Enter URL (https://...)');
    if (url) exec('createLink', url);
  };

  const handleInsertMedia = (
    url: string,
    alt?: string,
    resourceType: 'image' | 'video' = 'image'
  ) => {
    let htmlToInsert = '';
    if (resourceType === 'video') {
      if (url.includes('youtube.com') || url.includes('vimeo.com')) {
        const embedUrl = url.includes('watch?v=')
          ? url.replace('watch?v=', 'embed/')
          : url;
        htmlToInsert = `<p><iframe src="${embedUrl}" width="100%" height="380" frameborder="0" allowfullscreen="true"></iframe></p>`;
      } else {
        htmlToInsert = `<p><video controls src="${url}" style="width:100%;max-height:420px;border-radius:6px;"></video></p>`;
      }
    } else {
      htmlToInsert = `<p><img src="${url}" alt="${(alt || '').replace(/"/g, '&quot;')}" /></p>`;
    }

    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand('insertHTML', false, htmlToInsert);
      onChange(editorRef.current.innerHTML);
    } else {
      onChange(`${value}\n${htmlToInsert}`);
    }
  };

  return (
    <div className="rounded border border-neutral-300 bg-white overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 border-b border-neutral-200 bg-neutral-50 p-2">
        <button
          type="button"
          onClick={() => exec('formatBlock', 'h2')}
          className="rounded p-1.5 hover:bg-neutral-200"
          title="Heading 2"
        >
          <Heading2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('formatBlock', 'h3')}
          className="rounded p-1.5 hover:bg-neutral-200"
          title="Heading 3"
        >
          <Heading3 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('bold')}
          className="rounded p-1.5 hover:bg-neutral-200"
          title="Bold"
        >
          <Bold className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('italic')}
          className="rounded p-1.5 hover:bg-neutral-200"
          title="Italic"
        >
          <Italic className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('underline')}
          className="rounded p-1.5 hover:bg-neutral-200"
          title="Underline"
        >
          <Underline className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('insertUnorderedList')}
          className="rounded p-1.5 hover:bg-neutral-200"
          title="Bullet List"
        >
          <List className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('insertOrderedList')}
          className="rounded p-1.5 hover:bg-neutral-200"
          title="Numbered List"
        >
          <ListOrdered className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('formatBlock', 'blockquote')}
          className="rounded p-1.5 hover:bg-neutral-200"
          title="Blockquote"
        >
          <Quote className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={insertLink}
          className="rounded p-1.5 hover:bg-neutral-200"
          title="Insert Link"
        >
          <LinkIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setMediaInitialType('image');
            setMediaOpen(true);
          }}
          className="rounded p-1.5 hover:bg-neutral-200"
          title="Insert Image from Media Library"
        >
          <ImageIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setMediaInitialType('video');
            setMediaOpen(true);
          }}
          className="rounded p-1.5 hover:bg-neutral-200"
          title="Insert Video from Media Library"
        >
          <VideoIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setHtmlMode((v) => !v)}
          className={`ml-auto inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold ${
            htmlMode ? 'bg-neutral-900 text-white' : 'bg-neutral-200 text-neutral-800'
          }`}
        >
          <Code className="h-3.5 w-3.5" />
          {htmlMode ? 'Visual' : 'HTML'}
        </button>
      </div>

      {htmlMode ? (
        <textarea
          rows={14}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Write your story here..."
          className="w-full p-4 font-mono text-xs focus:outline-none"
        />
      ) : (
        <div className="relative">
          {isEmpty && (
            <span className="pointer-events-none absolute left-4 top-4 text-sm text-neutral-400">
              Write your story here...
            </span>
          )}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={(e) => onChange(e.currentTarget.innerHTML)}
            className="editorial-prose min-h-[320px] p-4 focus:outline-none"
          />
        </div>
      )}
      <MediaPickerModal
        open={mediaOpen}
        initialType={mediaInitialType}
        onClose={() => setMediaOpen(false)}
        onSelect={handleInsertMedia}
      />
    </div>
  );
}
