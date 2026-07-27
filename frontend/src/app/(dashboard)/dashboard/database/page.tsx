'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Boxes, Download, MapPin, Tags, Truck, Users as UsersIcon, Warehouse } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { DatabaseTable, type DatabaseColumn } from '@/components/admin/DatabaseTable';
import { categoriesApi } from '@/lib/api/categories';
import { extractErrorMessage } from '@/lib/api/client';
import { databaseOverviewApi, type DatabaseOverviewParams, type DatabaseTable as TableKey } from '@/lib/api/databaseOverview';
import { itemsApi } from '@/lib/api/items';
import { locationsApi } from '@/lib/api/locations';
import { suppliersApi } from '@/lib/api/suppliers';
import { usersApi } from '@/lib/api/users';
import { useDebounce } from '@/hooks/useDebounce';
import { isAdminRole } from '@/lib/roles';
import { useAuthStore } from '@/store/authStore';
import { cn, formatCurrency, formatDate } from '@/lib/utils';
import type {
  Category,
  Item,
  Location,
  PaginationMeta,
  Role,
  StockMovement,
  Supplier,
  User,
} from '@/types';

const TABLE_TABS: { value: TableKey; label: string; icon: typeof Boxes; iconClasses: string }[] = [
  { value: 'items', label: 'Artículos', icon: Boxes, iconClasses: 'text-orange-500' },
  { value: 'categories', label: 'Categorías', icon: Tags, iconClasses: 'text-teal-500' },
  { value: 'locations', label: 'Ubicaciones', icon: MapPin, iconClasses: 'text-rose-500' },
  { value: 'suppliers', label: 'Proveedores', icon: Truck, iconClasses: 'text-violet-500' },
  { value: 'stock_movements', label: 'Movimientos', icon: Warehouse, iconClasses: 'text-lime-600' },
  { value: 'users', label: 'Usuarios', icon: UsersIcon, iconClasses: 'text-indigo-500' },
];

const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: 'admin', label: 'Administrador' },
  { value: 'editor', label: 'Editor' },
  { value: 'bodeguero', label: 'Bodeguero' },
  { value: 'viewer', label: 'Visualizador' },
];

const ROLE_BADGE_TONE: Record<Role, 'purple' | 'indigo' | 'yellow' | 'teal' | 'gray'> = {
  super_admin: 'purple',
  admin: 'indigo',
  editor: 'yellow',
  bodeguero: 'teal',
  viewer: 'gray',
};

const MOVEMENT_TYPE_OPTIONS = [
  { value: 'in', label: 'Entrada' },
  { value: 'out', label: 'Salida' },
  { value: 'adjustment', label: 'Ajuste' },
];

const MOVEMENT_TYPE_TONE: Record<string, 'green' | 'red' | 'yellow'> = {
  in: 'green',
  out: 'red',
  adjustment: 'yellow',
};

interface Filters {
  search: string;
  date_from: string;
  date_to: string;
  role: string;
  category_id: string;
  location_id: string;
  supplier_id: string;
  low_stock: boolean;
  type: string;
  user_id: string;
  item_id: string;
}

const EMPTY_FILTERS: Filters = {
  search: '',
  date_from: '',
  date_to: '',
  role: '',
  category_id: '',
  location_id: '',
  supplier_id: '',
  low_stock: false,
  type: '',
  user_id: '',
  item_id: '',
};

export default function DatabasePage() {
  const router = useRouter();
  const role = useAuthStore((state) => state.user?.role);

  const [table, setTable] = useState<TableKey>('items');
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const debouncedSearch = useDebounce(filters.search);

  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<string | undefined>('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const [rows, setRows] = useState<unknown[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    if (role && !isAdminRole(role)) {
      router.replace('/dashboard');
    }
  }, [role, router]);

  useEffect(() => {
    categoriesApi.list({ per_page: 100 }).then((res) => setCategories(res.data));
    locationsApi.list({ per_page: 100 }).then((res) => setLocations(res.data));
    suppliersApi.list({ per_page: 100 }).then((res) => setSuppliers(res.data));
    usersApi.list({ per_page: 100 }).then((res) => setUsers(res.data));
    itemsApi.list({ per_page: 100 }).then((res) => setItems(res.data));
  }, []);

  function changeTable(next: TableKey) {
    setTable(next);
    setFilters(EMPTY_FILTERS);
    setPage(1);
    setSortBy('created_at');
    setSortDir('desc');
  }

  function buildFilterParams(): Omit<DatabaseOverviewParams, 'page' | 'per_page'> {
    return {
      table,
      sort_by: sortBy,
      sort_dir: sortDir,
      search: debouncedSearch || undefined,
      date_from: filters.date_from || undefined,
      date_to: filters.date_to || undefined,
      role: table === 'users' ? filters.role || undefined : undefined,
      category_id: table === 'items' ? filters.category_id || undefined : undefined,
      location_id: table === 'items' ? filters.location_id || undefined : undefined,
      supplier_id: table === 'items' ? filters.supplier_id || undefined : undefined,
      low_stock: table === 'items' ? filters.low_stock || undefined : undefined,
      type: table === 'stock_movements' ? filters.type || undefined : undefined,
      user_id: table === 'stock_movements' ? filters.user_id || undefined : undefined,
      item_id: table === 'stock_movements' ? filters.item_id || undefined : undefined,
    };
  }

  async function load() {
    setIsLoading(true);
    try {
      const params: DatabaseOverviewParams = { ...buildFilterParams(), page };
      const response = await databaseOverviewApi.list(params);
      setRows(response.data);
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
  }, [table, page, sortBy, sortDir, debouncedSearch, filters.date_from, filters.date_to, filters.role, filters.category_id, filters.location_id, filters.supplier_id, filters.low_stock, filters.type, filters.user_id, filters.item_id]);

  async function handleExport() {
    setIsExporting(true);
    try {
      const blob = await databaseOverviewApi.export(buildFilterParams());
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${table}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response && err.response.data instanceof Blob) {
        try {
          const parsed = JSON.parse(await err.response.data.text());
          toast.error(parsed.message ?? 'No se pudo exportar el archivo.');
        } catch {
          toast.error('No se pudo exportar el archivo.');
        }
      } else {
        toast.error(extractErrorMessage(err));
      }
    } finally {
      setIsExporting(false);
    }
  }

  function updateFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleSortChange(key: string) {
    setPage(1);
    if (sortBy === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir('asc');
    }
  }

  const columns = useMemo<DatabaseColumn<unknown>[]>(() => {
    switch (table) {
      case 'users':
        return [
          { key: 'name', header: 'Nombre', sortable: true, render: (row) => (row as User).name },
          { key: 'email', header: 'Email', sortable: true, render: (row) => (row as User).email },
          {
            key: 'role',
            header: 'Rol',
            sortable: true,
            render: (row) => <Badge tone={ROLE_BADGE_TONE[(row as User).role]}>{(row as User).role_label}</Badge>,
          },
          { key: 'created_at', header: 'Creado', sortable: true, render: (row) => formatDate((row as User).created_at) },
        ];
      case 'categories':
        return [
          { key: 'name', header: 'Nombre', sortable: true, render: (row) => (row as Category).name },
          { key: 'description', header: 'Descripción', render: (row) => (row as Category).description || '—' },
          { key: 'items_count', header: 'Artículos', align: 'right', render: (row) => (row as Category).items_count ?? 0 },
          { key: 'created_at', header: 'Creado', sortable: true, render: (row) => formatDate((row as Category).created_at) },
        ];
      case 'locations':
        return [
          { key: 'name', header: 'Nombre', sortable: true, render: (row) => (row as Location).name },
          { key: 'description', header: 'Descripción', render: (row) => (row as Location).description || '—' },
          { key: 'created_at', header: 'Creado', sortable: true, render: (row) => formatDate((row as Location).created_at) },
        ];
      case 'suppliers':
        return [
          { key: 'name', header: 'Nombre', sortable: true, render: (row) => (row as Supplier).name },
          { key: 'contact_name', header: 'Contacto', render: (row) => (row as Supplier).contact_name || '—' },
          { key: 'email', header: 'Email', render: (row) => (row as Supplier).email || '—' },
          { key: 'phone', header: 'Teléfono', render: (row) => (row as Supplier).phone || '—' },
          { key: 'created_at', header: 'Creado', sortable: true, render: (row) => formatDate((row as Supplier).created_at) },
        ];
      case 'stock_movements':
        return [
          {
            key: 'type',
            header: 'Tipo',
            sortable: true,
            render: (row) => (
              <Badge tone={MOVEMENT_TYPE_TONE[(row as StockMovement).type] ?? 'gray'}>
                {(row as StockMovement).type_label}
              </Badge>
            ),
          },
          { key: 'item', header: 'Artículo', render: (row) => (row as StockMovement).item?.name ?? '—' },
          { key: 'user', header: 'Usuario', render: (row) => (row as StockMovement).user?.name ?? '—' },
          { key: 'quantity', header: 'Cantidad', align: 'right', sortable: true, render: (row) => (row as StockMovement).quantity },
          {
            key: 'previous_quantity',
            header: 'Stock anterior',
            align: 'right',
            render: (row) => (row as StockMovement).previous_quantity,
          },
          { key: 'new_quantity', header: 'Stock nuevo', align: 'right', render: (row) => (row as StockMovement).new_quantity },
          { key: 'note', header: 'Nota', render: (row) => (row as StockMovement).note || '—' },
          { key: 'created_at', header: 'Fecha', sortable: true, render: (row) => formatDate((row as StockMovement).created_at) },
        ];
      case 'items':
      default:
        return [
          { key: 'sku', header: 'SKU', sortable: true, render: (row) => (row as Item).sku },
          { key: 'name', header: 'Nombre', sortable: true, render: (row) => (row as Item).name },
          { key: 'category', header: 'Categoría', render: (row) => (row as Item).category?.name ?? '—' },
          { key: 'location', header: 'Ubicación', render: (row) => (row as Item).location?.name ?? '—' },
          { key: 'quantity', header: 'Stock', align: 'right', sortable: true, render: (row) => (row as Item).quantity },
          {
            key: 'unit_price',
            header: 'Precio',
            align: 'right',
            sortable: true,
            render: (row) => formatCurrency((row as Item).unit_price),
          },
          { key: 'created_at', header: 'Creado', sortable: true, render: (row) => formatDate((row as Item).created_at) },
        ];
    }
  }, [table]);

  if (role && !isAdminRole(role)) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Base de datos</h1>
        <p className="text-sm text-gray-500">Vista global de las tablas del sistema, con filtros y orden por columna.</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {TABLE_TABS.map((tab) => (
            <Button
              key={tab.value}
              variant={table === tab.value ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => changeTable(tab.value)}
            >
              <tab.icon className={cn('h-4 w-4', table === tab.value ? 'text-white' : tab.iconClasses)} />
              {tab.label}
            </Button>
          ))}
        </div>

        <Button variant="secondary" size="sm" onClick={handleExport} isLoading={isExporting}>
          <Download className="h-4 w-4" />
          Exportar a Excel
        </Button>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <Input
          label="Buscar"
          placeholder="Texto libre..."
          value={filters.search}
          onChange={(e) => updateFilter('search', e.target.value)}
        />
        <Input
          label="Desde"
          type="date"
          value={filters.date_from}
          onChange={(e) => updateFilter('date_from', e.target.value)}
        />
        <Input label="Hasta" type="date" value={filters.date_to} onChange={(e) => updateFilter('date_to', e.target.value)} />

        {table === 'users' && (
          <Select label="Rol" value={filters.role} onChange={(e) => updateFilter('role', e.target.value)}>
            <option value="">Todos</option>
            {ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        )}

        {table === 'items' && (
          <>
            <Select label="Categoría" value={filters.category_id} onChange={(e) => updateFilter('category_id', e.target.value)}>
              <option value="">Todas</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
            <Select label="Ubicación" value={filters.location_id} onChange={(e) => updateFilter('location_id', e.target.value)}>
              <option value="">Todas</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </Select>
            <Select label="Proveedor" value={filters.supplier_id} onChange={(e) => updateFilter('supplier_id', e.target.value)}>
              <option value="">Todos</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}
                </option>
              ))}
            </Select>
            <label className="flex items-center gap-2 pb-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={filters.low_stock}
                onChange={(e) => updateFilter('low_stock', e.target.checked)}
              />
              Solo stock bajo
            </label>
          </>
        )}

        {table === 'stock_movements' && (
          <>
            <Select label="Tipo" value={filters.type} onChange={(e) => updateFilter('type', e.target.value)}>
              <option value="">Todos</option>
              {MOVEMENT_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Select label="Usuario" value={filters.user_id} onChange={(e) => updateFilter('user_id', e.target.value)}>
              <option value="">Todos</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </Select>
            <Select label="Artículo" value={filters.item_id} onChange={(e) => updateFilter('item_id', e.target.value)}>
              <option value="">Todos</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.sku} — {item.name}
                </option>
              ))}
            </Select>
          </>
        )}
      </div>

      <DatabaseTable
        columns={columns}
        rows={rows}
        rowKey={(row) => (row as { id: string }).id}
        meta={meta}
        isLoading={isLoading}
        emptyMessage="No hay registros que coincidan con los filtros."
        sortBy={sortBy}
        sortDir={sortDir}
        onSortChange={handleSortChange}
        onPageChange={setPage}
      />
    </div>
  );
}
