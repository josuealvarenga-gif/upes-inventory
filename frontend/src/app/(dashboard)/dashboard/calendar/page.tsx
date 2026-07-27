'use client';

import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { CalendarDays, CalendarRange, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { DayEventsModal } from '@/components/calendar/DayEventsModal';
import { EventDetailModal } from '@/components/calendar/EventDetailModal';
import { MonthGrid } from '@/components/calendar/MonthGrid';
import { ScheduleVisitModal } from '@/components/calendar/ScheduleVisitModal';
import { TypeFilterBar } from '@/components/calendar/TypeFilterBar';
import { WeekGrid } from '@/components/calendar/WeekGrid';
import { calendarApi } from '@/lib/api/calendar';
import { extractErrorMessage } from '@/lib/api/client';
import { clientsApi } from '@/lib/api/clients';
import { reportsApi } from '@/lib/api/reports';
import { techniciansApi } from '@/lib/api/technicians';
import {
  addMonths,
  addWeeks,
  formatDateKey,
  getMonthGridDays,
  getWeekDays,
  MONTH_LABELS,
} from '@/lib/calendar/dateUtils';
import { EVENT_TYPE_OPTIONS } from '@/lib/calendar/eventColors';
import { isAdminRole } from '@/lib/roles';
import { useAuthStore } from '@/store/authStore';
import type { CalendarEvent, CalendarEventType, Client, Technician } from '@/types';

type ViewMode = 'month' | 'week';

const ALL_TYPES = EVENT_TYPE_OPTIONS.map((option) => option.value);

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export default function CalendarPage() {
  const role = useAuthStore((state) => state.user?.role);
  const canDownloadSummary = isAdminRole(role) || role === 'editor';

  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [anchorDate, setAnchorDate] = useState<Date>(() => startOfDay(new Date()));

  const [allEvents, setAllEvents] = useState<CalendarEvent[]>([]);
  const [activeTypes, setActiveTypes] = useState<Set<CalendarEventType>>(new Set(ALL_TYPES));
  const [isLoading, setIsLoading] = useState(true);

  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [scheduleDate, setScheduleDate] = useState<Date | null>(null);
  const [dayModalDate, setDayModalDate] = useState<Date | null>(null);

  const [summaryDate, setSummaryDate] = useState<string>(formatDateKey(new Date()));
  const [isDownloading, setIsDownloading] = useState(false);

  const gridDays = useMemo(() => {
    if (viewMode === 'month') {
      return getMonthGridDays(anchorDate.getFullYear(), anchorDate.getMonth());
    }

    return getWeekDays(anchorDate);
  }, [viewMode, anchorDate]);

  const dateFrom = gridDays[0];
  const dateTo = gridDays[gridDays.length - 1];

  useEffect(() => {
    techniciansApi.list({ per_page: 100 }).then((res) => setTechnicians(res.data));
    clientsApi.list({ per_page: 100 }).then((res) => setClients(res.data));
  }, []);

  async function loadEvents() {
    setIsLoading(true);
    try {
      const events = await calendarApi.list({
        date_from: formatDateKey(dateFrom),
        date_to: formatDateKey(dateTo),
      });
      setAllEvents(events);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formatDateKey(dateFrom), formatDateKey(dateTo)]);

  const filteredEvents = useMemo(
    () => allEvents.filter((event) => activeTypes.has(event.type)),
    [allEvents, activeTypes]
  );

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const event of filteredEvents) {
      const key = formatDateKey(new Date(event.date));
      const list = map.get(key) ?? [];
      list.push(event);
      map.set(key, list);
    }
    return map;
  }, [filteredEvents]);

  function toggleType(type: CalendarEventType) {
    setActiveTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  }

  function goToPrevious() {
    setAnchorDate((prev) => (viewMode === 'month' ? addMonths(prev, -1) : addWeeks(prev, -1)));
  }

  function goToNext() {
    setAnchorDate((prev) => (viewMode === 'month' ? addMonths(prev, 1) : addWeeks(prev, 1)));
  }

  function goToToday() {
    setAnchorDate(startOfDay(new Date()));
  }

  async function handleDownloadSummary() {
    setIsDownloading(true);
    try {
      const blob = await reportsApi.dailySummary(summaryDate);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `resumen-diario-${summaryDate}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response && err.response.data instanceof Blob) {
        try {
          const parsed = JSON.parse(await err.response.data.text());
          toast.error(parsed.message ?? 'No se pudo descargar el resumen.');
        } catch {
          toast.error('No se pudo descargar el resumen.');
        }
      } else {
        toast.error(extractErrorMessage(err));
      }
    } finally {
      setIsDownloading(false);
    }
  }

  const headerLabel =
    viewMode === 'month'
      ? `${MONTH_LABELS[anchorDate.getMonth()]} ${anchorDate.getFullYear()}`
      : `${formatDateKey(gridDays[0])} — ${formatDateKey(gridDays[6])}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendario</h1>
          <p className="text-sm text-gray-500">Eventos de inventario y visitas de técnicos.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-white p-2">
          <Input
            type="date"
            value={summaryDate}
            onChange={(e) => setSummaryDate(e.target.value)}
            className="w-auto"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={handleDownloadSummary}
            isLoading={isDownloading}
            disabled={!canDownloadSummary}
            title={canDownloadSummary ? undefined : 'Solo administradores y editores pueden descargar el resumen del día.'}
          >
            <Download className="h-4 w-4" />
            Resumen del día
          </Button>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={goToPrevious} aria-label="Anterior">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="secondary" size="sm" onClick={goToToday}>
            Hoy
          </Button>
          <Button variant="secondary" size="sm" onClick={goToNext} aria-label="Siguiente">
            <ChevronRight className="h-4 w-4" />
          </Button>
          <span className="ml-2 text-base font-semibold capitalize text-gray-800">{headerLabel}</span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1">
          <Button
            variant={viewMode === 'month' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('month')}
          >
            <CalendarDays className="h-4 w-4" />
            Mes
          </Button>
          <Button
            variant={viewMode === 'week' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('week')}
          >
            <CalendarRange className="h-4 w-4" />
            Semana
          </Button>
        </div>
      </div>

      <TypeFilterBar activeTypes={activeTypes} onToggle={toggleType} />

      {isLoading ? (
        <Spinner />
      ) : viewMode === 'month' ? (
        <MonthGrid
          days={gridDays}
          visibleMonth={anchorDate.getMonth()}
          eventsByDay={eventsByDay}
          onEventClick={setSelectedEvent}
          onDayClick={(date) => setScheduleDate(date)}
          onShowMore={(date) => setDayModalDate(date)}
        />
      ) : (
        <WeekGrid
          days={gridDays}
          eventsByDay={eventsByDay}
          onEventClick={setSelectedEvent}
          onDayClick={(date) => setScheduleDate(date)}
          onShowMore={(date) => setDayModalDate(date)}
        />
      )}

      <DayEventsModal
        date={dayModalDate}
        events={dayModalDate ? eventsByDay.get(formatDateKey(dayModalDate)) ?? [] : []}
        onClose={() => setDayModalDate(null)}
        onEventClick={(event) => {
          setDayModalDate(null);
          setSelectedEvent(event);
        }}
      />

      <EventDetailModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onVisitUpdated={loadEvents}
      />

      <ScheduleVisitModal
        date={scheduleDate}
        technicians={technicians}
        clients={clients}
        onClose={() => setScheduleDate(null)}
        onCreated={loadEvents}
      />
    </div>
  );
}
