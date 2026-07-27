import { cn } from '@/lib/utils';
import { EVENT_COLOR_CLASSES, EVENT_TYPE_OPTIONS } from '@/lib/calendar/eventColors';
import type { CalendarEventType } from '@/types';

interface TypeFilterBarProps {
  activeTypes: Set<CalendarEventType>;
  onToggle: (type: CalendarEventType) => void;
}

export function TypeFilterBar({ activeTypes, onToggle }: TypeFilterBarProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {EVENT_TYPE_OPTIONS.map((option) => {
        const isActive = activeTypes.has(option.value);
        const classes = EVENT_COLOR_CLASSES[option.color];

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onToggle(option.value)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-opacity',
              isActive ? [classes.bg, classes.text, classes.border] : 'border-gray-200 bg-white text-gray-400 opacity-60'
            )}
          >
            <span className={cn('h-2 w-2 rounded-full', classes.dot)} />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
