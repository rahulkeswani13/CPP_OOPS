import { useState } from 'react';

interface CodeBlockProps {
  code: string;
  caption?: string;
}

// Read-only C++ snippet (≤12 lines by content convention) with a copy button.
// Never executes code.
export default function CodeBlock({ code, caption }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <figure className="overflow-hidden rounded-[var(--radius)] border border-line bg-base">
      <div className="flex items-center justify-between gap-2 border-b border-line px-3">
        <figcaption className="py-1.5 text-xs text-mid">
          {caption ?? 'C++'}
        </figcaption>
        <button
          type="button"
          onClick={() => void copy()}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded px-3 text-sm text-mid underline-offset-4 hover:underline"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre
        className="overflow-x-auto p-4 text-sm leading-relaxed"
        tabIndex={0}
        aria-label={caption ?? 'C++ code sample'}
      >
        <code style={{ fontFamily: 'var(--font-code)' }}>{code}</code>
      </pre>
      <span aria-live="polite" className="sr-only">
        {copied ? 'Code copied to clipboard' : ''}
      </span>
    </figure>
  );
}
