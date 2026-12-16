import { useState, useRef, useEffect } from 'react';
import { Wallet, Sun, Moon, LogIn, LogOut, ExternalLink, Download, Upload } from 'lucide-react';

function AdminAvatarSvg({ className = 'w-full h-full' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="adminAvatarBg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#10B981" />
          <stop offset="1" stopColor="#0D9488" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="20" fill="url(#adminAvatarBg)" />
      <circle cx="20" cy="15.5" r="6.5" fill="white" fillOpacity="0.95" />
      <path
        d="M8.5 34.5C10.2 28.4 14.6 24.5 20 24.5C25.4 24.5 29.8 28.4 31.5 34.5"
        fill="white"
        fillOpacity="0.95"
      />
    </svg>
  );
}

export default function Navbar({
  theme,
  onToggleTheme,
  isAdmin,
  onOpenLogin,
  onLogout,
  onExportData,
  onImportData,
}) {
  const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isAvatarMenuOpen) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsAvatarMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsAvatarMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAvatarMenuOpen]);

  useEffect(() => {
    if (!isAdmin) {
      setIsAvatarMenuOpen(false);
    }
  }, [isAdmin]);

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-14 sm:min-h-16 py-2 flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 shrink-0">
            <Wallet className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <div className="sm:hidden">
              <h1 className="text-xs font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                Uang Bulanan
              </h1>
              <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 leading-tight">
                C.211
              </p>
            </div>
            <h1 className="hidden sm:block text-lg font-bold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
              Catatan Uang Bulanan C.211
            </h1>
          </div>
        </div>

        {/* Actions (mobile kompak h-8 / 32px, desktop h-9 / 36px) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {isAdmin && (
            <a
              href="/?view=public"
              target="_blank"
              rel="noopener noreferrer"
              title="Buka halaman publik di tab baru"
              className="w-8 h-8 sm:w-auto sm:h-9 inline-flex items-center justify-center gap-1.5 sm:px-3 rounded-lg sm:rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 hover:bg-emerald-100/80 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold transition shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lihat Publik</span>
            </a>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            className="w-8 h-8 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-lg sm:rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>

          {isAdmin ? (
            /* Admin Avatar Dropdown */
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setIsAvatarMenuOpen((prev) => !prev)}
                aria-label="Menu Admin"
                aria-expanded={isAvatarMenuOpen}
                title="Admin"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden ring-2 ring-emerald-500/30 hover:ring-emerald-500/60 focus:outline-none focus:ring-emerald-500 transition cursor-pointer shrink-0 block"
              >
                <AdminAvatarSvg />
              </button>

              {isAvatarMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-1.5 z-50">
                  <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0">
                      <AdminAvatarSvg />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        Admin
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        Catatan C.211
                      </p>
                    </div>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAvatarMenuOpen(false);
                        onExportData?.();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Export Data</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        fileInputRef.current?.click();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                      <span>Import Data</span>
                    </button>

                    <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                    <button
                      type="button"
                      onClick={() => {
                        setIsAvatarMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      setIsAvatarMenuOpen(false);
                      if (file) {
                        onImportData?.(file);
                      }
                    }}
                  />
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="h-8 sm:h-9 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 rounded-lg sm:rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-[11px] sm:text-sm font-semibold shadow-sm shadow-emerald-600/20 transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
