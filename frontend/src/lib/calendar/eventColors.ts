import type { CalendarEventColor, CalendarEventType } from '@/types';

export const EVENT_TYPE_OPTIONS: { value: CalendarEventType; label: string; color: CalendarEventColor }[] = [
  { value: 'entrada_proveedor', label: 'Entrada de proveedor', color: 'green' },
  { value: 'salida_inventario', label: 'Salida de inventario', color: 'orange' },
  { value: 'transferencia', label: 'Transferencia', color: 'blue' },
  { value: 'visita_tecnico', label: 'Visita de técnico', color: 'purple' },
  { value: 'devolucion', label: 'Devolución', color: 'gray' },
];

export const EVENT_COLOR_CLASSES: Record<CalendarEventColor, { bg: string; text: string; border: string; dot: string }> = {
  green: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500' },
  orange: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500' },
  blue: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200', dot: 'bg-purple-500' },
  gray: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200', dot: 'bg-gray-500' },
};
