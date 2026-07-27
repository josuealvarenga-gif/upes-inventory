'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertTriangle, Pencil, Plus, QrCode, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { Textarea } from '@/components/ui/Textarea';
import { GlobalLabelModal } from '@/components/inventory/GlobalLabelModal';
import { useDebounce } from '@/hooks/useDebounce';
import { categoriesApi } from '@/lib/api/categories';
import { extractErrorMessage } from '@/lib/api/client';
import { itemsApi, type ItemPayload } from '@/lib/api/items';
import { locationsApi } from '@/lib/api/locations';
import { suppliersApi } from '@/lib/api/suppliers';
import { formatCurrency } from '@/lib/utils';
import type { Category, Item, Location, PaginationMeta, ProductType, Supplier } from '@/types';

const EMPTY_FORM: ItemPayload = {
  sku: '',
  barcode: '',
  name: '',
  brand: '',
  model: '',
  description: '',
  category_id: '',
  location_id: '',
  supplier_id: '',
  type: 'material',
  unit: 'unidad',
  quantity: 0,
  min_stock: 0,
  max_stock: null,
  reorder_point: null,
  unit_price: 0,
  warranty_months: null,
  is_active: true,
};

const PRODUCT_TYPE_OPTIONS: { value: ProductType; label: string }[] = [
  { value: 'equipo', label: 'Equipo' },
  { value: 'material', label: 'Material' },
  { value: 'herramienta', label: 'Herramienta' },
  { value: 'consumible', label: 'Consumible' },
];

const PRODUCT_TYPE_TONE: Record<ProductType, 'blue' | 'teal' | 'purple' | 'gray'> = {
  equipo: 'blue',
  material: 'teal',
  herramienta: 'purple',
  consumible: 'gray',
};

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const debouncedSearch = useDebounce(search);
  const [isLoading, setIsLoading] = useState(true);

  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [form, setForm] = useState<ItemPayload>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [labelSku, setLabelSku] = useState<string | null>(null);

  useEffect(() => {
    categoriesApi.list({ per_page: 100 }).then((res) => setCategories(res.data));
    locationsApi.list({ per_page: 100 }).then((res) => setLocations(res.data));
    suppliersApi.list({ per_page: 100 }).then((res) => setSuppliers(res.data));
  }, []);

  async function load() {
    setIsLoading(true);
    try {
      const response = await itemsApi.list({
        page,
        search: debouncedSearch || undefined,
        low_stock: lowStockOnly || undefined,
      });
      setItems(response.data);
      setMeta(response.meta);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debouncedSearch, lowStockOnly]);

  function openCreateModal() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEditModal(item: Item) {
    setEditing(item);
    setForm({
      sku: item.sku,
      barcode: item.barcode ?? '',
      name: item.name,
      brand: item.brand ?? '',
      model: item.model ?? '',
      description: item.description ?? '',
      category_id: item.category_id,
      location_id: item.location_id,
      supplier_id: item.supplier_id ?? '',
      type: item.type ?? 'material',
      unit: item.unit,
      quantity: item.quantity,
      min_stock: item.min_stock,
      max_stock: item.max_stock,
      reorder_point: item.reorder_point,
      unit_price: item.unit_price,
      warranty_months: item.warranty_months,
      is_active: item.is_active,
    });
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    const payload: ItemPayload = { ...form, supplier_id: form.supplier_id || null };

    try {
      if (editing) {
        await itemsApi.update(editing.id, payload);
        toast.success('Artículo actualizado correctamente.');
      } else {
        await itemsApi.create(payload);
        toast.success('Artículo creado correctamente.');
      }

      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: Item) {
    if (!confirm(`¿Eliminar el artículo "${item.name}"?`)) return;

    try {
      await itemsApi.remove(item.id);
      toast.success('Artículo eliminado correctamente.');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-bold text-gray-900">Artículos</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            placeholder="Buscar por nombre o SKU..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => {
                setPage(1);
                setLowStockOnly(e.target.checked);
              }}
            />
            Solo stock bajo
          </label>
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Nuevo
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <Spinner />
        ) : items.length === 0 ? (
          <EmptyState message="No hay artículos registrados." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="px-4 py-3 font-medium">SKU</th>
                  <th className="px-4 py-3 font-medium">Nombre</th>
                  <th className="px-4 py-3 font-medium">Tipo</th>
                  <th className="px-4 py-3 font-medium">Categoría</th>
                  <th className="px-4 py-3 font-medium">Ubicación</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Valor</th>
                  <th className="px-4 py-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{item.sku}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{item.name}</td>
                    <td className="px-4 py-3">
                      {item.type && <Badge tone={PRODUCT_TYPE_TONE[item.type]}>{item.type_label}</Badge>}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{item.category?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{item.location?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-800">{item.quantity}</span>
                        {item.is_low_stock && (
                          <Badge tone="yellow">
                            <AlertTriangle className="mr-1 h-3 w-3" />
                            Bajo
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{formatCurrency(item.total_value)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setLabelSku(item.sku)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                          aria-label="Generar QR / código de barras"
                        >
                          <QrCode className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(item)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                          aria-label="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600"
                          aria-label="Eliminar"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && <Pagination meta={meta} onPageChange={setPage} />}
      </div>

      <Modal open={modalOpen} title={editing ? 'Editar artículo' : 'Nuevo artículo'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto pr-1">
          {editing && (
            <Button type="button" variant="secondary" size="sm" className="self-start" onClick={() => setLabelSku(editing.sku)}>
              <QrCode className="h-3.5 w-3.5" />
              Generar QR / código de barras
            </Button>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="SKU"
              required
              value={form.sku}
              onChange={(e) => setForm((prev) => ({ ...prev, sku: e.target.value }))}
            />
            <Input
              label="Código de barras"
              value={form.barcode ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, barcode: e.target.value }))}
            />
            <Select
              label="Tipo"
              required
              value={form.type}
              onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as ProductType }))}
            >
              {PRODUCT_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <Input
            label="Nombre"
            required
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="Marca"
              value={form.brand ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, brand: e.target.value }))}
            />
            <Input
              label="Modelo"
              value={form.model ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, model: e.target.value }))}
            />
            <Input
              label="Unidad"
              value={form.unit}
              onChange={(e) => setForm((prev) => ({ ...prev, unit: e.target.value }))}
            />
          </div>

          <Textarea
            label="Descripción"
            value={form.description ?? ''}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="Categoría"
              required
              value={form.category_id}
              onChange={(e) => setForm((prev) => ({ ...prev, category_id: e.target.value }))}
            >
              <option value="">Selecciona...</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>

            <Select
              label="Ubicación"
              required
              value={form.location_id}
              onChange={(e) => setForm((prev) => ({ ...prev, location_id: e.target.value }))}
            >
              <option value="">Selecciona...</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </Select>
          </div>

          <Select
            label="Proveedor (opcional)"
            value={form.supplier_id ?? ''}
            onChange={(e) => setForm((prev) => ({ ...prev, supplier_id: e.target.value }))}
          >
            <option value="">Sin proveedor</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {!editing && (
              <Input
                label="Stock inicial"
                type="number"
                min={0}
                value={form.quantity}
                onChange={(e) => setForm((prev) => ({ ...prev, quantity: Number(e.target.value) }))}
              />
            )}
            <Input
              label="Stock mínimo"
              type="number"
              min={0}
              value={form.min_stock}
              onChange={(e) => setForm((prev) => ({ ...prev, min_stock: Number(e.target.value) }))}
            />
            <Input
              label="Precio unitario"
              type="number"
              min={0}
              step="0.01"
              value={form.unit_price}
              onChange={(e) => setForm((prev) => ({ ...prev, unit_price: Number(e.target.value) }))}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              label="Stock máximo"
              type="number"
              min={0}
              value={form.max_stock ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, max_stock: e.target.value ? Number(e.target.value) : null }))}
            />
            <Input
              label="Punto de reorden"
              type="number"
              min={0}
              value={form.reorder_point ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, reorder_point: e.target.value ? Number(e.target.value) : null }))}
            />
            <Input
              label="Garantía (meses)"
              type="number"
              min={0}
              value={form.warranty_months ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, warranty_months: e.target.value ? Number(e.target.value) : null }))}
            />
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSaving}>
              Guardar
            </Button>
          </div>
        </form>
      </Modal>

      <GlobalLabelModal open={!!labelSku} initialCode={labelSku ?? undefined} onClose={() => setLabelSku(null)} />
    </div>
  );
}
