'use client';

import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/utils';
import type { PaginationMeta } from '@/types';

export interface DatabaseColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => ReactNode;
}

interface DatabaseTableProps<T> {
  columns: DatabaseColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  meta: PaginationMeta | null;
  isLoading: boolean;
  emptyMessage: string;
  sortBy?: string;
  sortDir: 'asc' | 'desc';
  onSortChange: (key: string) => void;
  onPageChange: (page: number) => void;
}

export function DatabaseTable<T>({
  columns,
  rows,
  rowKey,
  meta,
  isLoading,
  emptyMessage,
  sortBy,
  sortDir,
  onSortChange,
  onPageChange,
}: DatabaseTableProps<T>) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white">
      {isLoading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState message={emptyMessage} />
      ) : (
        <>
          {/* Desktop/tablet: full table. Mobile: one stacked card per row —
              this generic component backs every "Base de datos" table
              (items/categories/locations/suppliers/movements/users), so a
              single fix here covers all of them instead of per-table rework. */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  {columns.map((column) => {
                    const isActive = sortBy === column.key;

                    return (
                      <th
                        key={column.key}
                        className={cn(
                          'px-4 py-3 font-medium',
                          column.align === 'right' && 'text-right',
                          column.align === 'center' && 'text-center'
                        )}
                      >
                        {column.sortable ? (
                          <button
                            type="button"
                            onClick={() => onSortChange(column.key)}
                            className="inline-flex items-center gap-1 hover:text-gray-700"
                          >
                            {column.header}
                            {isActive ? (
                              sortDir === 'asc' ? (
                                <ArrowUp className="h-3.5 w-3.5" />
                              ) : (
                                <ArrowDown className="h-3.5 w-3.5" />
                              )
                            ) : (
                              <ArrowUpDown className="h-3.5 w-3.5 text-gray-300" />
                            )}
                          </button>
                        ) : (
                          column.header
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={rowKey(row)} className="border-b border-gray-50 last:border-0">
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn(
                          'px-4 py-3 text-gray-600',
                          column.align === 'right' && 'text-right',
                          column.align === 'center' && 'text-center'
                        )}
                      >
                        {column.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col divide-y divide-gray-100 md:hidden">
            {rows.map((row) => (
              <div key={rowKey(row)} className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 p-4 text-sm">
                {columns.map((column) => (
                  <Fragment key={column.key}>
                    <span className="text-gray-400">{column.header}</span>
                    <span className={cn('text-gray-700', column.align === 'right' && 'text-right')}>
                      {column.render(row)}
                    </span>
                  </Fragment>
                ))}
              </div>
            ))}
          </div>
        </>
      )}

      {meta && <Pagination meta={meta} onPageChange={onPageChange} />}
    </div>
  );
}
