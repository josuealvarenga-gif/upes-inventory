'use client';

import { useEffect, useState } from 'react';
import { Activity, DollarSign, PieChart, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { kpisApi, type KpiSummary } from '@/lib/api/kpis';
import { formatCurrency } from '@/lib/utils';

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const width = max > 0 ? Math.max(4, Math.round((value / max) * 100)) : 0;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-xs text-gray-500">
        <span>{label}</span>
        <span className="font-medium text-gray-700">{value}</span>
      </div>
      <div className="h-2 rounded-full bg-gray-100">
        <div className="h-2 rounded-full bg-primary-500" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

export default function KpisPage() {
  const [kpis, setKpis] = useState<KpiSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    kpisApi
      .summary()
      .then(setKpis)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <Spinner />;
  if (!kpis) return <EmptyState message="No fue posible cargar los indicadores." />;

  const maxCrew = Math.max(0, ...kpis.consumption_by_crew.map((row) => row.total_quantity));
  const maxMaterial = Math.max(0, ...kpis.most_used_materials.map((row) => row.total_quantity));
  const compliance = kpis.physical_count_compliance;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Indicadores (KPIs)</h1>
        <p className="text-sm text-gray-500">Rotación, valorización, consumo por cuadrilla y cumplimiento de conteos.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="flex items-center gap-4">
          <div className="rounded-lg bg-green-50 p-3 text-green-600">
            <DollarSign className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-semibold text-gray-900">{formatCurrency(kpis.total_inventory_value)}</p>
            <p className="text-sm text-gray-500">Valorización total</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-semibold text-gray-900">{kpis.overall_rotation ?? '—'}</p>
            <p className="text-sm text-gray-500">Rotación de inventario (90 días)</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-semibold text-gray-900">{compliance.compliance_rate ?? '—'}%</p>
            <p className="text-sm text-gray-500">Cumplimiento de conteos físicos</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-gray-700">Consumo por cuadrilla</h2>
          {kpis.consumption_by_crew.length === 0 ? (
            <EmptyState message="Sin datos de consumo por cuadrilla." />
          ) : (
            <div className="flex flex-col gap-3">
              {kpis.consumption_by_crew.map((row) => (
                <Bar key={row.crew} label={row.crew} value={row.total_quantity} max={maxCrew} />
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-semibold text-gray-700">Materiales más utilizados</h2>
          {kpis.most_used_materials.length === 0 ? (
            <EmptyState message="Sin datos de materiales utilizados." />
          ) : (
            <div className="flex flex-col gap-3">
              {kpis.most_used_materials.map((row) => (
                <Bar key={row.item} label={row.item} value={row.total_quantity} max={maxMaterial} />
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-700">
          <PieChart className="h-4 w-4" />
          Conteos físicos completados
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-center">
          <div>
            <p className="text-xl font-semibold text-gray-900">{compliance.total_completed}</p>
            <p className="text-xs text-gray-500">Total completados</p>
          </div>
          <div>
            <p className="text-xl font-semibold text-green-600">{compliance.without_differences}</p>
            <p className="text-xs text-gray-500">Sin diferencias</p>
          </div>
          <div>
            <p className="text-xl font-semibold text-red-600">{compliance.with_differences}</p>
            <p className="text-xs text-gray-500">Con diferencias</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
