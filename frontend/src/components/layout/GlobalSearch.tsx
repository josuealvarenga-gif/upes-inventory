'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { QrCode, Search, X } from 'lucide-react';
import { QrScannerModal } from '@/components/inventory/QrScannerModal';
import { useDebounce } from '@/hooks/useDebounce';
import { searchApi, type GlobalSearchResults } from '@/lib/api/search';

const EMPTY_RESULTS: GlobalSearchResults = { items: [], serials: [], clients: [], projects: [] };

const GROUP_LABELS: Record<keyof GlobalSearchResults, string> = {
  items: 'Artículos',
  serials: 'Números de serie',
  clients: 'Clientes',
  projects: 'Proyectos',
};

export function GlobalSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GlobalSearchResults>(EMPTY_RESULTS);
  const [open, setOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const debouncedQuery = useDebounce(query);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (debouncedQuery.trim().length < 2) {
      setResults(EMPTY_RESULTS);
      return;
    }

    searchApi.query(debouncedQuery).then(setResults).catch(() => setResults(EMPTY_RESULTS));
  }, [debouncedQuery]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const hasResults = Object.values(results).some((group) => group.length > 0);

  function handleScan(value: string) {
    setScannerOpen(false);
    setQuery(value);
    setOpen(true);
  }

  function goTo(url: string) {
    setOpen(false);
    setQuery('');
    router.push(url);
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5">
        <Search className="h-4 w-4 text-gray-400" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Buscar por SKU, serie, cliente o proyecto..."
          className="w-full border-0 bg-transparent text-sm text-gray-700 focus:outline-none"
        />
        {query && (
          <button onClick={() => setQuery('')} aria-label="Limpiar">
            <X className="h-3.5 w-3.5 text-gray-400" />
          </button>
        )}
        <button onClick={() => setScannerOpen(true)} aria-label="Escanear código" className="text-gray-400 hover:text-primary-600">
          <QrCode className="h-4 w-4" />
        </button>
      </div>

      {open && debouncedQuery.trim().length >= 2 && (
        <div className="absolute z-50 mt-1 w-full rounded-lg border border-gray-200 bg-white shadow-lg">
          {!hasResults ? (
            <p className="px-4 py-3 text-sm text-gray-400">Sin resultados.</p>
          ) : (
            (Object.keys(results) as (keyof GlobalSearchResults)[]).map((group) =>
              results[group].length === 0 ? null : (
                <div key={group} className="border-b border-gray-50 last:border-0">
                  <p className="px-4 pt-2 text-xs font-semibold uppercase tracking-wide text-gray-400">{GROUP_LABELS[group]}</p>
                  {results[group].map((result) => (
                    <button
                      key={result.id}
                      onClick={() => goTo(result.url)}
                      className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                    >
                      {result.label}
                    </button>
                  ))}
                </div>
              )
            )
          )}
        </div>
      )}

      <QrScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} onScan={handleScan} />
    </div>
  );
}
