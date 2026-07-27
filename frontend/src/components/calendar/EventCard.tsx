import { cn } from '@/lib/utils';
import { EVENT_COLOR_CLASSES } from '@/lib/calendar/eventColors';
import type { CalendarEvent } from '@/types';

interface EventCardProps {
  event: CalendarEvent;
  onClick: () => void;
}

export function EventCard({ event, onClick }: EventCardProps) {
  const classes = EVENT_COLOR_CLASSES[event.color];

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={event.title}
      className={cn(
        'w-full truncate rounded border px-1.5 py-0.5 text-left text-xs font-medium',
        classes.bg,
        classes.text,
        classes.border,
        'hover:opacity-80'
      )}
    >
      {event.title}
    </button>
  );
}
