import { Bold, Heading2, Italic, Link2, List, Quote } from 'lucide-react';
import { useRef, useState } from 'react';
import { SafeHtml } from './SafeHtml';

interface RichTextEditorProps {
  value: string;
  onChange: (nextHtml: string) => void;
}

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  const wrapSelection = (before: string, after: string, fallbackText = 'text') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallbackText;
    const updated = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(updated);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    }, 0);
  };

  const insertLink = () => {
    const url = 'https://';
    wrapSelection(`<a href="${url}">`, '</a>', 'Link text');
  };

  return (
    <div className="rounded-2xl border border-[#E5DEC9] bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DEC9] bg-[#FAF3E0] px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => wrapSelection('<h2>', '</h2>', 'Section Heading')}
            title="Heading"
            className="rounded-lg p-1.5 text-[#1B5E20] hover:bg-white cursor-pointer"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection('<strong>', '</strong>', 'bold text')}
            title="Bold"
            className="rounded-lg p-1.5 text-[#1B5E20] hover:bg-white cursor-pointer"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection('<em>', '</em>', 'italic text')}
            title="Italic"
            className="rounded-lg p-1.5 text-[#1B5E20] hover:bg-white cursor-pointer"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection('<ul>\n  <li>', '</li>\n</ul>', 'List item')}
            title="Bullet List"
            className="rounded-lg p-1.5 text-[#1B5E20] hover:bg-white cursor-pointer"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection('<blockquote>', '</blockquote>', 'Highlighted note')}
            title="Quote"
            className="rounded-lg p-1.5 text-[#1B5E20] hover:bg-white cursor-pointer"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={insertLink}
            title="Insert Link"
            className="rounded-lg p-1.5 text-[#1B5E20] hover:bg-white cursor-pointer"
          >
            <Link2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection('<p>', '</p>', 'Write a paragraph...')}
            className="rounded-lg px-2 py-1 text-xs font-medium text-[#1B5E20] hover:bg-white cursor-pointer"
          >
            + Paragraph
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-white p-0.5 border border-[#E5DEC9]">
          <button
            type="button"
            onClick={() => setPreviewMode(false)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
              !previewMode ? 'bg-[#2E7D32] text-white' : 'text-gray-600'
            }`}
          >
            Write
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode(true)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
              previewMode ? 'bg-[#2E7D32] text-white' : 'text-gray-600'
            }`}
          >
            Preview
          </button>
        </div>
      </div>

      {previewMode ? (
        <div className="min-h-[220px] p-4">
          <SafeHtml html={value || '<p>Nothing to preview yet.</p>'} />
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          rows={9}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="<p>Write your article content here...</p>"
          className="w-full p-4 text-sm text-[#1F2937] focus:outline-none resize-y font-mono"
        />
      )}
    </div>
  );
}
