import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDateKey, isSameDay, WEEKDAY_LABELS } from '@/lib/calendar/dateUtils';
import { EventCard } from '@/components/calendar/EventCard';
import type { CalendarEvent } from '@/types';

const MAX_VISIBLE_EVENTS = 8;

interface WeekGridProps {
  days: Date[];
  eventsByDay: Map<string, CalendarEvent[]>;
  onEventClick: (event: CalendarEvent) => void;
  onDayClick: (date: Date) => void;
  onShowMore: (date: Date) => void;
}

export function WeekGrid({ days, eventsByDay, onEventClick, onDayClick, onShowMore }: WeekGridProps) {
  const today = new Date();

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50">
        {days.map((day, i) => {
          const isToday = isSameDay(day, today);

          return (
            <div key={formatDateKey(day)} className="flex flex-col items-center gap-1 px-2 py-2">
              <span className="text-xs font-semibold text-gray-500">{WEEKDAY_LABELS[i]}</span>
              <span
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium',
                  isToday ? 'bg-primary-600 text-white' : 'text-gray-700'
                )}
              >
                {day.getDate()}
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => {
          const key = formatDateKey(day);
          const dayEvents = eventsByDay.get(key) ?? [];
          const visibleEvents = dayEvents.slice(0, MAX_VISIBLE_EVENTS);
          const hiddenCount = dayEvents.length - visibleEvents.length;

          return (
            <div
              key={key}
              onClick={() => onDayClick(day)}
              className="group flex min-h-[420px] cursor-pointer flex-col gap-1 border-r border-gray-100 p-1.5 last:border-r-0"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDayClick(day);
                }}
                className="flex items-center justify-center gap-1 self-end rounded p-0.5 text-gray-300 opacity-0 hover:bg-gray-100 hover:text-primary-600 group-hover:opacity-100"
                aria-label="Agendar visita"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>

              <div className="flex flex-col gap-1">
                {visibleEvents.map((event) => (
                  <EventCard key={event.id} event={event} onClick={() => onEventClick(event)} />
                ))}
                {hiddenCount > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onShowMore(day);
                    }}
                    className="text-left text-xs font-medium text-gray-500 hover:text-primary-600"
                  >
                    +{hiddenCount} más
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
