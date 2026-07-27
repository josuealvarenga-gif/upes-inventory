import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { EventCard } from '@/components/calendar/EventCard';
import { MONTH_LABELS } from '@/lib/calendar/dateUtils';
import type { CalendarEvent } from '@/types';

interface DayEventsModalProps {
  date: Date | null;
  events: CalendarEvent[];
  onClose: () => void;
  onEventClick: (event: CalendarEvent) => void;
}

export function DayEventsModal({ date, events, onClose, onEventClick }: DayEventsModalProps) {
  const title = date ? `Eventos del ${date.getDate()} de ${MONTH_LABELS[date.getMonth()]}` : 'Eventos del día';

  return (
    <Modal open={!!date} title={title} onClose={onClose}>
      {events.length === 0 ? (
        <EmptyState message="No hay eventos este día." />
      ) : (
        <div className="flex max-h-[60vh] flex-col gap-2 overflow-y-auto pr-1">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onClick={() => onEventClick(event)} />
          ))}
        </div>
      )}
    </Modal>
  );
}
