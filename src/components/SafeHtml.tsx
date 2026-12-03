import { useMemo } from 'react';
import { sanitizeHtml } from '../lib/formatters';

interface SafeHtmlProps {
  html: string;
  className?: string;
}

export function SafeHtml({ html, className = '' }: SafeHtmlProps) {
  const sanitized = useMemo(() => sanitizeHtml(html), [html]);

  return (
    <div
      className={`prose-content text-[#1F2937] leading-relaxed space-y-4 [&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-[#1B5E20] [&_h2]:mt-6 [&_h2]:mb-2 [&_h3]:font-heading [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-[#1F2937] [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_blockquote]:bg-[#FAF3E0] [&_blockquote]:border [&_blockquote]:border-[#A5D6A7]/60 [&_blockquote]:rounded-xl [&_blockquote]:p-4 [&_blockquote]:italic [&_blockquote]:text-[#1B5E20] [&_a]:text-[#2E7D32] [&_a]:underline [&_a]:font-medium ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
}
