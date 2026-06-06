import { useRef, useState } from 'react';
import { SplitSquareHorizontal, FileText, Monitor, Moon, Sun, FileUp, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useActivePage, useWorkspace, actions } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { pdfFileToPages } from '@/lib/pdf';
import { toast } from 'sonner';

const VIEWS = [
  { id: 'notes',  icon: FileText,              label: 'Notes' },
  { id: 'split',  icon: SplitSquareHorizontal, label: 'Split' },
  { id: 'canvas', icon: Monitor,               label: 'Canvas' },
];

export default function Topbar() {
  const active      = useActivePage();
  const state       = useWorkspace();
  const { theme, toggle } = useTheme();
  const pdfRef      = useRef(null);
  const [importing, setImporting] = useState(false);

  if (!active) return null;
  const { notebook, page } = active;
  const view = page.view || 'split';

  // ── PDF Import ──────────────────────────────────────────────────────────
  const handlePdfClick = () => pdfRef.current?.click();

  const onPdfFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setImporting(true);
    const toastId = toast.loading(`Importing "${file.name}"…`);
    try {
      const pages = await pdfFileToPages(file, 2.5);
      const name  = file.name.replace(/\.pdf$/i, '');
      // Add PDF pages to the current notebook as a new section
      actions.addPagesFromPDF(notebook.id, null, pages, name);
      toast.success(
        `Imported ${pages.length} page${pages.length !== 1 ? 's' : ''} from "${file.name}"`,
        { id: toastId }
      );
    } catch (err) {
      console.error('PDF import error:', err);
      toast.error('PDF import failed — make sure the file is a valid PDF', { id: toastId });
    } finally {
      setImporting(false);
    }
  };

  return (
    <header className="h-12 flex items-center gap-2 px-4 border-b border-border bg-background/80 backdrop-blur-xl flex-shrink-0 z-10">

      {/* Page title (inline editable) */}
      <div className="flex-1 min-w-0">
        <h1
          className="font-display font-semibold text-sm truncate text-foreground/80 cursor-text outline-none"
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => {
            const name = e.target.textContent?.trim();
            if (name && name !== page.name) actions.renamePage(page.id, name);
            else e.target.textContent = page.name;
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
          }}
        >
          {page.name || 'Untitled'}
        </h1>
      </div>

      {/* ── Import PDF button ── */}
      <button
        onClick={handlePdfClick}
        disabled={importing}
        title="Import PDF — each page becomes a canvas page with the PDF as backdrop"
        className={cn(
          'flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium transition-all border',
          importing
            ? 'bg-muted text-muted-foreground border-border cursor-not-allowed'
            : 'bg-primary/10 text-primary border-primary/25 hover:bg-primary/20 hover:border-primary/40'
        )}
      >
        {importing
          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
          : <FileUp className="w-3.5 h-3.5" />
        }
        <span className="hidden sm:inline">{importing ? 'Importing…' : 'Import PDF'}</span>
      </button>
      {/* hidden file input */}
      <input
        ref={pdfRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={onPdfFile}
      />

      {/* ── View switcher ── */}
      <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-muted flex-shrink-0">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            data-testid={`view-${v.id}`}
            className={cn('view-pill', view === v.id && 'active')}
            onClick={() => actions.setPageView(page.id, v.id)}
            title={v.label}
          >
            <v.icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{v.label}</span>
          </button>
        ))}
      </div>

      {/* ── Theme toggle ── */}
      <button
        className="tool-btn flex-shrink-0"
        onClick={toggle}
        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {theme === 'dark'
          ? <Sun  className="w-4 h-4" />
          : <Moon className="w-4 h-4" />
        }
      </button>
    </header>
  );
}
