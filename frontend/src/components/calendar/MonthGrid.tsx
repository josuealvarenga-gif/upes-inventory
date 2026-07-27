import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDateKey, isSameDay, WEEKDAY_LABELS } from '@/lib/calendar/dateUtils';
import { EventCard } from '@/components/calendar/EventCard';
import type { CalendarEvent } from '@/types';

const MAX_VISIBLE_EVENTS = 3;

interface MonthGridProps {
  days: Date[];
  visibleMonth: number;
  eventsByDay: Map<string, CalendarEvent[]>;
  onEventClick: (event: CalendarEvent) => void;
  onDayClick: (date: Date) => void;
  onShowMore: (date: Date) => void;
}

export function MonthGrid({ days, visibleMonth, eventsByDay, onEventClick, onDayClick, onShowMore }: MonthGridProps) {
  const today = new Date();

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="px-2 py-2 text-center text-xs font-semibold text-gray-500">
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => {
          const key = formatDateKey(day);
          const dayEvents = eventsByDay.get(key) ?? [];
          const isCurrentMonth = day.getMonth() === visibleMonth;
          const isToday = isSameDay(day, today);
          const visibleEvents = dayEvents.slice(0, MAX_VISIBLE_EVENTS);
          const hiddenCount = dayEvents.length - visibleEvents.length;

          return (
            <div
              key={key}
              onClick={() => onDayClick(day)}
              className={cn(
                'group flex min-h-[110px] cursor-pointer flex-col gap-1 border-b border-r border-gray-100 p-1.5 last:border-r-0',
                !isCurrentMonth && 'bg-gray-50/60'
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
                    isToday ? 'bg-primary-600 text-white' : isCurrentMonth ? 'text-gray-700' : 'text-gray-300'
                  )}
                >
                  {day.getDate()}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDayClick(day);
                  }}
                  className="rounded p-0.5 text-gray-300 opacity-0 hover:bg-gray-100 hover:text-primary-600 group-hover:opacity-100"
                  aria-label="Agendar visita"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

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
