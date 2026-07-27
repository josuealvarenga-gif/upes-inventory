'use client';

import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { extractErrorMessage } from '@/lib/api/client';
import { reportsApi, type ReportResult } from '@/lib/api/reports';

const REPORT_LABELS: Record<string, string> = {
  stock_by_location: 'Existencias por bodega',
  stock_by_technician: 'Inventario por técnico',
  stock_by_vehicle: 'Inventario por vehículo',
  valued_inventory: 'Inventario valorizado',
  inventory_rotation: 'Rotación de inventario',
  most_used_items: 'Productos más utilizados',
  items_without_movement: 'Productos sin movimiento',
  consumption_by_project: 'Material consumido por proyecto',
  consumption_by_client: 'Material consumido por cliente',
  movement_history: 'Historial de movimientos',
  low_stock: 'Productos próximos a agotarse',
  warranties: 'Equipos en garantía',
  installed_by_client: 'Equipos instalados por cliente',
  stock_by_supplier: 'Inventario por proveedor',
  adjustments: 'Ajustes de inventario',
  count_differences: 'Diferencias entre físico y sistema',
};

export default function ReportsPage() {
  const [reports, setReports] = useState<string[]>([]);
  const [selected, setSelected] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [result, setResult] = useState<ReportResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    reportsApi.list().then((list) => {
      setReports(list);
      setSelected(list[0] ?? '');
    });
  }, []);

  async function load() {
    if (!selected) return;
    setIsLoading(true);
    try {
      const response = await reportsApi.run(selected, { date_from: dateFrom || undefined, date_to: dateTo || undefined });
      setResult(response);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  async function handleExport() {
    if (!selected) return;
    setIsExporting(true);
    try {
      const blob = await reportsApi.export(selected, { date_from: dateFrom || undefined, date_to: dateTo || undefined });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${selected}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reportes</h1>
        <p className="text-sm text-gray-500">Selecciona un reporte y, si aplica, un rango de fechas.</p>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <Select label="Reporte" value={selected} onChange={(e) => setSelected(e.target.value)}>
          {reports.map((report) => (
            <option key={report} value={report}>
              {REPORT_LABELS[report] ?? report}
            </option>
          ))}
        </Select>
        <Input label="Desde" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        <Input label="Hasta" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        <Button variant="secondary" onClick={load}>
          Aplicar
        </Button>
        <Button variant="secondary" onClick={handleExport} isLoading={isExporting}>
          <Download className="h-4 w-4" />
          Exportar a Excel
        </Button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        {isLoading || !result ? (
          <Spinner />
        ) : result.data.length === 0 ? (
          <EmptyState message="Sin datos para este reporte." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  {result.columns.map((column) => (
                    <th key={column.key} className="px-4 py-3 font-medium">
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.data.map((row, index) => (
                  <tr key={index} className="border-b border-gray-50 last:border-0">
                    {result.columns.map((column) => (
                      <td key={column.key} className="px-4 py-3 text-gray-600">
                        {String(row[column.key] ?? '—')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
