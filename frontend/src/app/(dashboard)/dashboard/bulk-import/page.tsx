'use client';

import { useEffect, useState } from 'react';
import { Download, Plus, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { bulkImportApi } from '@/lib/api/bulkImport';
import { extractErrorMessage } from '@/lib/api/client';
import { categoriesApi } from '@/lib/api/categories';
import { inventoryHoldersApi } from '@/lib/api/inventoryHolders';
import { itemsApi } from '@/lib/api/items';
import { locationsApi } from '@/lib/api/locations';
import { suppliersApi } from '@/lib/api/suppliers';
import type {
  BulkImport,
  BulkImportPreviewResult,
  BulkImportStatus,
  BulkImportType,
  Category,
  InventoryHolder,
  Item,
  Location,
  Supplier,
} from '@/types';

type Mode = 'excel' | 'manual';

const TYPE_OPTIONS: { value: BulkImportType; label: string }[] = [
  { value: 'items', label: 'Artículos' },
  { value: 'item_serials', label: 'Números de serie' },
  { value: 'item_lots', label: 'Lotes' },
];

const STATUS_TONE: Record<BulkImportStatus, 'green' | 'red' | 'yellow' | 'gray'> = {
  pending: 'gray',
  processing: 'yellow',
  completed: 'green',
  completed_with_errors: 'yellow',
  failed: 'red',
};

function emptyItemRow(): Record<string, string> {
  return {
    sku: '',
    name: '',
    description: '',
    type: 'equipo',
    category_id: '',
    location_id: '',
    supplier_id: '',
    quantity: '0',
    unit_price: '0',
    min_stock: '0',
  };
}

function emptySerialRow(): Record<string, string> {
  return { item_id: '', serial_number: '', supplier_id: '', current_holder_id: '', status: 'en_bodega' };
}

function emptyLotRow(): Record<string, string> {
  return { item_id: '', lot_code: '', quantity: '0', supplier_id: '', unit_cost: '0', current_holder_id: '' };
}

export default function BulkImportPage() {
  const [type, setType] = useState<BulkImportType>('items');
  const [mode, setMode] = useState<Mode>('excel');

  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [holders, setHolders] = useState<InventoryHolder[]>([]);

  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<BulkImportPreviewResult | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const [manualRows, setManualRows] = useState<Record<string, string>[]>([emptyItemRow()]);
  const [isSavingManual, setIsSavingManual] = useState(false);
  const [manualErrors, setManualErrors] = useState<Record<number, string[]>>({});

  const [history, setHistory] = useState<BulkImport[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  useEffect(() => {
    categoriesApi.list({ per_page: 200 }).then((res) => setCategories(res.data));
    locationsApi.list({ per_page: 200 }).then((res) => setLocations(res.data));
    suppliersApi.list({ per_page: 200 }).then((res) => setSuppliers(res.data));
    itemsApi.list({ per_page: 500 }).then((res) => setItems(res.data));
    inventoryHoldersApi.list().then(setHolders);
  }, []);

  function loadHistory() {
    setIsLoadingHistory(true);
    bulkImportApi
      .history({ per_page: 20 })
      .then((res) => setHistory(res.data))
      .finally(() => setIsLoadingHistory(false));
  }

  useEffect(loadHistory, []);

  useEffect(() => {
    setPreview(null);
    setFile(null);
    setManualRows([type === 'items' ? emptyItemRow() : type === 'item_serials' ? emptySerialRow() : emptyLotRow()]);
    setManualErrors({});
  }, [type]);

  async function handleDownloadTemplate() {
    try {
      const blob = await bulkImportApi.downloadTemplate(type);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `plantilla-${type}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  async function handlePreview() {
    if (!file) {
      toast.error('Selecciona un archivo primero.');

      return;
    }

    setIsUploading(true);
    try {
      const result = await bulkImportApi.preview(type, file);
      setPreview(result);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsUploading(false);
    }
  }

  async function handleConfirm() {
    if (!preview) return;

    setIsConfirming(true);
    try {
      await bulkImportApi.confirm(type, preview.bulk_import_id);
      toast.success('Carga confirmada. Se está procesando; revisa el historial para ver el resultado.');
      setPreview(null);
      setFile(null);
      loadHistory();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsConfirming(false);
    }
  }

  function addManualRow() {
    setManualRows((prev) => [
      ...prev,
      type === 'items' ? emptyItemRow() : type === 'item_serials' ? emptySerialRow() : emptyLotRow(),
    ]);
  }

  function removeManualRow(index: number) {
    setManualRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  }

  function updateManualRow(index: number, patch: Record<string, string>) {
    setManualRows((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  async function handleSaveManual() {
    setIsSavingManual(true);
    setManualErrors({});
    try {
      const records = manualRows.map((row) =>
        type === 'items'
          ? { ...row, quantity: Number(row.quantity || 0), unit_price: Number(row.unit_price || 0), min_stock: Number(row.min_stock || 0) }
          : type === 'item_lots'
            ? { ...row, quantity: Number(row.quantity || 0), unit_cost: Number(row.unit_cost || 0) }
            : row
      );

      const result = await bulkImportApi.manual(type, records);

      const errorsByRow: Record<number, string[]> = {};
      result.rows.forEach((r) => {
        if (r.errors.length > 0) errorsByRow[r.row - 1] = r.errors;
      });
      setManualErrors(errorsByRow);

      toast.success(`${result.success_count} registros guardados correctamente, ${result.error_count} con error.`);

      if (result.error_count === 0) {
        setManualRows([type === 'items' ? emptyItemRow() : type === 'item_serials' ? emptySerialRow() : emptyLotRow()]);
      }

      loadHistory();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSavingManual(false);
    }
  }

  async function handleDownloadErrors(bulkImportId: string) {
    try {
      const blob = await bulkImportApi.downloadErrors(bulkImportId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `errores-${bulkImportId}.txt`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Carga masiva</h1>
        <p className="text-sm text-gray-500">Importa datos por Excel o agrégalos manualmente, sin archivo.</p>
      </div>

      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Select value={type} onChange={(e) => setType(e.target.value as BulkImportType)} className="w-auto">
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>

          <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1">
            <Button variant={mode === 'excel' ? 'primary' : 'ghost'} size="sm" onClick={() => setMode('excel')}>
              Subir Excel
            </Button>
            <Button variant={mode === 'manual' ? 'primary' : 'ghost'} size="sm" onClick={() => setMode('manual')}>
              Agregar manualmente
            </Button>
          </div>

          <Button variant="secondary" size="sm" onClick={handleDownloadTemplate} className="ml-auto">
            <Download className="h-4 w-4" />
            Descargar plantilla
          </Button>
        </div>

        {mode === 'excel' ? (
          <div className="flex flex-col gap-3">
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-primary-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-primary-700 hover:file:bg-primary-100"
            />

            <Button onClick={handlePreview} isLoading={isUploading} disabled={!file} className="w-fit">
              <Upload className="h-4 w-4" />
              Subir y previsualizar
            </Button>

            {preview && (
              <div className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4">
                <div className="flex gap-4 text-sm">
                  <span>
                    Total: <strong>{preview.total}</strong>
                  </span>
                  <span className="text-green-700">
                    Válidas: <strong>{preview.valid_count}</strong>
                  </span>
                  <span className="text-red-700">
                    Con error: <strong>{preview.invalid_count}</strong>
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-gray-100 text-gray-500">
                        <th className="py-1.5 pr-2 font-medium">Fila</th>
                        <th className="py-1.5 pr-2 font-medium">Estado</th>
                        <th className="py-1.5 font-medium">Detalle</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.rows.map((row) => (
                        <tr key={row.row} className="border-b border-gray-50">
                          <td className="py-1.5 pr-2">{row.row}</td>
                          <td className="py-1.5 pr-2">
                            {row.errors.length === 0 ? (
                              <Badge tone="green">Válida</Badge>
                            ) : (
                              <Badge tone="red">Error</Badge>
                            )}
                          </td>
                          <td className="py-1.5 text-gray-600">
                            {row.errors.length === 0 ? '—' : row.errors.join(' | ')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <Button
                  onClick={handleConfirm}
                  isLoading={isConfirming}
                  disabled={preview.valid_count === 0}
                  className="w-fit"
                >
                  Confirmar carga ({preview.valid_count} registros)
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-gray-500">
                    {type === 'items' && (
                      <>
                        <th className="pb-1 pr-2 font-medium">SKU</th>
                        <th className="pb-1 pr-2 font-medium">Nombre</th>
                        <th className="pb-1 pr-2 font-medium">Tipo</th>
                        <th className="pb-1 pr-2 font-medium">Categoría</th>
                        <th className="pb-1 pr-2 font-medium">Ubicación</th>
                        <th className="pb-1 pr-2 font-medium">Proveedor</th>
                        <th className="pb-1 pr-2 font-medium">Cantidad</th>
                        <th className="pb-1 pr-2 font-medium">Precio</th>
                      </>
                    )}
                    {type === 'item_serials' && (
                      <>
                        <th className="pb-1 pr-2 font-medium">Artículo</th>
                        <th className="pb-1 pr-2 font-medium">Número de serie</th>
                        <th className="pb-1 pr-2 font-medium">Proveedor</th>
                        <th className="pb-1 pr-2 font-medium">Ubicación actual</th>
                      </>
                    )}
                    {type === 'item_lots' && (
                      <>
                        <th className="pb-1 pr-2 font-medium">Artículo</th>
                        <th className="pb-1 pr-2 font-medium">Código de lote</th>
                        <th className="pb-1 pr-2 font-medium">Cantidad</th>
                        <th className="pb-1 pr-2 font-medium">Costo unitario</th>
                        <th className="pb-1 pr-2 font-medium">Ubicación actual</th>
                      </>
                    )}
                    <th className="pb-1" />
                  </tr>
                </thead>
                <tbody>
                  {manualRows.map((row, index) => (
                    <tr key={index} className="align-top">
                      {type === 'items' && (
                        <>
                          <td className="py-1 pr-2">
                            <Input value={row.sku} onChange={(e) => updateManualRow(index, { sku: e.target.value })} className="w-28" />
                          </td>
                          <td className="py-1 pr-2">
                            <Input value={row.name} onChange={(e) => updateManualRow(index, { name: e.target.value })} className="w-40" />
                          </td>
                          <td className="py-1 pr-2">
                            <Select value={row.type} onChange={(e) => updateManualRow(index, { type: e.target.value })} className="w-32">
                              <option value="equipo">Equipo</option>
                              <option value="material">Material</option>
                              <option value="herramienta">Herramienta</option>
                              <option value="consumible">Consumible</option>
                            </Select>
                          </td>
                          <td className="py-1 pr-2">
                            <Select value={row.category_id} onChange={(e) => updateManualRow(index, { category_id: e.target.value })} className="w-36">
                              <option value="">Selecciona…</option>
                              {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                            </Select>
                          </td>
                          <td className="py-1 pr-2">
                            <Select value={row.location_id} onChange={(e) => updateManualRow(index, { location_id: e.target.value })} className="w-36">
                              <option value="">Selecciona…</option>
                              {locations.map((l) => (
                                <option key={l.id} value={l.id}>
                                  {l.name}
                                </option>
                              ))}
                            </Select>
                          </td>
                          <td className="py-1 pr-2">
                            <Select value={row.supplier_id} onChange={(e) => updateManualRow(index, { supplier_id: e.target.value })} className="w-36">
                              <option value="">—</option>
                              {suppliers.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.name}
                                </option>
                              ))}
                            </Select>
                          </td>
                          <td className="py-1 pr-2">
                            <Input type="number" value={row.quantity} onChange={(e) => updateManualRow(index, { quantity: e.target.value })} className="w-20" />
                          </td>
                          <td className="py-1 pr-2">
                            <Input type="number" value={row.unit_price} onChange={(e) => updateManualRow(index, { unit_price: e.target.value })} className="w-24" />
                          </td>
                        </>
                      )}

                      {type === 'item_serials' && (
                        <>
                          <td className="py-1 pr-2">
                            <Select value={row.item_id} onChange={(e) => updateManualRow(index, { item_id: e.target.value })} className="w-48">
                              <option value="">Selecciona…</option>
                              {items.map((i) => (
                                <option key={i.id} value={i.id}>
                                  {i.sku} — {i.name}
                                </option>
                              ))}
                            </Select>
                          </td>
                          <td className="py-1 pr-2">
                            <Input value={row.serial_number} onChange={(e) => updateManualRow(index, { serial_number: e.target.value })} className="w-40" />
                          </td>
                          <td className="py-1 pr-2">
                            <Select value={row.supplier_id} onChange={(e) => updateManualRow(index, { supplier_id: e.target.value })} className="w-36">
                              <option value="">—</option>
                              {suppliers.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.name}
                                </option>
                              ))}
                            </Select>
                          </td>
                          <td className="py-1 pr-2">
                            <Select value={row.current_holder_id} onChange={(e) => updateManualRow(index, { current_holder_id: e.target.value })} className="w-40">
                              <option value="">—</option>
                              {holders.map((h) => (
                                <option key={h.id} value={h.id}>
                                  {h.name}
                                </option>
                              ))}
                            </Select>
                          </td>
                        </>
                      )}

                      {type === 'item_lots' && (
                        <>
                          <td className="py-1 pr-2">
                            <Select value={row.item_id} onChange={(e) => updateManualRow(index, { item_id: e.target.value })} className="w-48">
                              <option value="">Selecciona…</option>
                              {items.map((i) => (
                                <option key={i.id} value={i.id}>
                                  {i.sku} — {i.name}
                                </option>
                              ))}
                            </Select>
                          </td>
                          <td className="py-1 pr-2">
                            <Input value={row.lot_code} onChange={(e) => updateManualRow(index, { lot_code: e.target.value })} className="w-32" />
                          </td>
                          <td className="py-1 pr-2">
                            <Input type="number" value={row.quantity} onChange={(e) => updateManualRow(index, { quantity: e.target.value })} className="w-20" />
                          </td>
                          <td className="py-1 pr-2">
                            <Input type="number" value={row.unit_cost} onChange={(e) => updateManualRow(index, { unit_cost: e.target.value })} className="w-24" />
                          </td>
                          <td className="py-1 pr-2">
                            <Select value={row.current_holder_id} onChange={(e) => updateManualRow(index, { current_holder_id: e.target.value })} className="w-40">
                              <option value="">—</option>
                              {holders.map((h) => (
                                <option key={h.id} value={h.id}>
                                  {h.name}
                                </option>
                              ))}
                            </Select>
                          </td>
                        </>
                      )}

                      <td className="py-1">
                        <Button type="button" variant="ghost" size="sm" onClick={() => removeManualRow(index)} aria-label="Quitar fila">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        {manualErrors[index] && (
                          <p className="mt-1 max-w-xs text-[11px] text-red-600">{manualErrors[index].join(' | ')}</p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={addManualRow}>
                <Plus className="h-4 w-4" />
                Agregar fila
              </Button>
              <Button onClick={handleSaveManual} isLoading={isSavingManual}>
                Guardar todo
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Historial de cargas</h2>
        {isLoadingHistory ? (
          <Spinner />
        ) : history.length === 0 ? (
          <EmptyState message="Aún no se han hecho cargas masivas." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="py-2 font-medium">Fecha</th>
                  <th className="py-2 font-medium">Tipo</th>
                  <th className="py-2 font-medium">Origen</th>
                  <th className="py-2 font-medium">Usuario</th>
                  <th className="py-2 font-medium">Total</th>
                  <th className="py-2 font-medium">Exitosas</th>
                  <th className="py-2 font-medium">Con error</th>
                  <th className="py-2 font-medium">Estado</th>
                  <th className="py-2 font-medium" />
                </tr>
              </thead>
              <tbody>
                {history.map((record) => (
                  <tr key={record.id} className="border-b border-gray-50">
                    <td className="py-2.5 text-gray-800">{new Date(record.created_at).toLocaleString('es-SV')}</td>
                    <td className="py-2.5 text-gray-800">{record.type_label}</td>
                    <td className="py-2.5 text-gray-500">{record.source_label}</td>
                    <td className="py-2.5 text-gray-500">{record.user.name ?? '—'}</td>
                    <td className="py-2.5 text-gray-800">{record.total_rows}</td>
                    <td className="py-2.5 text-green-700">{record.success_rows}</td>
                    <td className="py-2.5 text-red-700">{record.error_rows}</td>
                    <td className="py-2.5">
                      <Badge tone={STATUS_TONE[record.status]}>{record.status_label}</Badge>
                    </td>
                    <td className="py-2.5">
                      {record.has_error_file && (
                        <button
                          onClick={() => handleDownloadErrors(record.id)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                          title="Descargar errores"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
