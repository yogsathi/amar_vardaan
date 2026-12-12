'use client';

import React, { useRef, useState } from 'react';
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
  Code,
} from 'lucide-react';

export function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [htmlMode, setHtmlMode] = useState(false);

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

  const insertImage = () => {
    const url = prompt('Enter Image URL (or paste from Media Library)');
    if (url) exec('insertImage', url);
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
          onClick={insertImage}
          className="rounded p-1.5 hover:bg-neutral-200"
          title="Insert Image URL"
        >
          <ImageIcon className="h-4 w-4" />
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
          className="w-full p-4 font-mono text-xs focus:outline-none"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange(e.currentTarget.innerHTML)}
          dangerouslySetInnerHTML={{ __html: value }}
          className="editorial-prose min-h-[320px] p-4 focus:outline-none"
        />
      )}
    </div>
  );
}
