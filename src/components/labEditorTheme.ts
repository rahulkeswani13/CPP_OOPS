// CodeMirror theme for the practice-lab editor, built from the site's CSS
// variables so dark/light switching needs no JavaScript. The type import is
// erased at runtime, so importing this module never pulls the editor into
// the main bundle — it is used from inside the lazy editor chunk only.

import type { Extension } from '@codemirror/state'

/** Build the lab editor theme from a lazily imported EditorView class. */
export function createLabTheme(EditorView: typeof import('codemirror').EditorView): Extension {
  return EditorView.theme({
    '&': {
      color: 'var(--text-hi)',
      backgroundColor: 'var(--base)',
      fontFamily: 'var(--font-code)',
      fontSize: '0.875rem',
    },
    '&.cm-focused': {
      outline: 'none',
    },
    '.cm-content': {
      caretColor: 'var(--accent)',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: 'var(--accent)',
    },
    '.cm-gutters': {
      backgroundColor: 'var(--raised)',
      color: 'var(--text-hi)',
      border: 'none',
      opacity: 0.5,
    },
    '.cm-activeLine': {
      backgroundColor: 'var(--raised)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'var(--raised)',
    },
  })
}
