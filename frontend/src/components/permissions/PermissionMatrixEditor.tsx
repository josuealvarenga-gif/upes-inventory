'use client';

import { Check } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { PERMISSION_ACTIONS, PERMISSION_GROUP_ORDER, PERMISSION_MODULES } from '@/lib/permissionModules';
import { cn } from '@/lib/utils';
import type { PermissionAction, PermissionMatrix, PermissionModule } from '@/types';

interface PermissionMatrixEditorProps {
  matrix: PermissionMatrix;
  onToggle: (module: PermissionModule, action: PermissionAction) => void;
}

/**
 * The full "every module in the system, grouped by category" checkbox grid.
 * Shared by the role-defaults screen (/dashboard/permissions) and the
 * per-user override screen (/dashboard/users/[id]) so both always show the
 * exact same catalog of tabs.
 */
export function PermissionMatrixEditor({ matrix, onToggle }: PermissionMatrixEditorProps) {
  return (
    <div className="flex flex-col gap-4">
      {PERMISSION_GROUP_ORDER.map((group) => {
        const groupModules = PERMISSION_MODULES.filter((m) => m.group === group);

        return (
          <Card key={group} className="overflow-hidden !p-0">
            <div className="border-b border-gray-100 bg-gray-50/70 px-4 py-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">{group}</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-500">
                    <th className="px-4 py-3 font-medium">Módulo</th>
                    {PERMISSION_ACTIONS.map((action) => (
                      <th key={action.value} className="px-4 py-3 text-center font-medium">
                        {action.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {groupModules.map((module) => (
                    <tr key={module.value} className="border-b border-gray-50 last:border-0">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className={cn('flex h-7 w-7 items-center justify-center rounded-lg', module.classes)}>
                            <module.icon className="h-4 w-4" />
                          </span>
                          <span className="font-medium text-gray-800">{module.label}</span>
                        </div>
                      </td>
                      {PERMISSION_ACTIONS.map((action) => {
                        const granted = matrix[module.value]?.[action.value] ?? false;

                        return (
                          <td key={action.value} className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => onToggle(module.value, action.value)}
                              aria-pressed={granted}
                              aria-label={`${action.label} ${module.label}`}
                              className={cn(
                                'inline-flex h-5 w-5 items-center justify-center rounded border transition-colors',
                                granted
                                  ? cn(action.classes, 'text-white')
                                  : 'border-gray-300 bg-white text-transparent hover:border-gray-400'
                              )}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
