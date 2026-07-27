import { PackageOpen } from 'lucide-react';

export function EmptyState({ message = 'No hay registros disponibles.' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-14 text-gray-500">
      <PackageOpen className="h-10 w-10 text-gray-300" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
