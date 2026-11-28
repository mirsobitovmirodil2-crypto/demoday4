import { CheckCircle2, Info } from 'lucide-react';
import { useState } from 'react';
import { useSmartFit } from '../context/useSmartFit';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toast } = useSmartFit();

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-area">
        <TopBar onOpenMenu={() => setSidebarOpen(true)} />
        <main className="page-content">{children}</main>
      </div>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast.type === 'info' ? (
            <Info size={18} style={{ color: 'var(--info)' }} />
          ) : (
            <CheckCircle2 size={18} style={{ color: 'var(--accent-text)' }} />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
