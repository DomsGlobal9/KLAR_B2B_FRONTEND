import React, { useState, useEffect } from 'react';
import { Calendar, CalendarDayButton } from '../../../../@/components/ui/calendar';
import { Popover, PopoverContent, PopoverAnchor } from '../../../../@/components/ui/popover';
import { getHolidayForDate } from '@/utils/holidayData';
import { X, ArrowRight } from 'lucide-react';
import type { DateRange } from 'react-day-picker';

interface HotelDateRangePickerProps {
  checkIn: string;
  checkOut: string;
  onSelect: (checkIn: string, checkOut: string) => void;
  renderTrigger: (onClickCheckIn: () => void, onClickCheckOut: () => void) => React.ReactNode;
  isMobile?: boolean;
}

export default function HotelDateRangePicker({
  checkIn,
  checkOut,
  onSelect,
  renderTrigger,
  isMobile = false,
}: HotelDateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [selecting, setSelecting] = useState<'checkIn' | 'checkOut'>('checkIn');
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: checkIn ? new Date(checkIn) : undefined,
    to: checkOut ? new Date(checkOut) : undefined,
  });

  // Sync internal state if props change externally
  useEffect(() => {
    if (open) {
      setDateRange({
        from: checkIn ? new Date(checkIn) : undefined,
        to: checkOut ? new Date(checkOut) : undefined,
      });
    }
  }, [open, checkIn, checkOut]);

  const handleSelect = (range: DateRange | undefined, selectedDay: Date) => {
    if (!selectedDay) return;

    const formatLocal = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    if (selecting === 'checkIn') {
      // User picked Check-In. Set from, clear to, switch mode.
      setDateRange({ from: selectedDay, to: undefined });
      setSelecting('checkOut');
    } else {
      // User is picking Check-Out
      if (dateRange?.from && selectedDay > dateRange.from) {
        // Valid Check-Out date
        setDateRange({ from: dateRange.from, to: selectedDay });

        // Both are selected, trigger onSelect and close
        const fromStr = formatLocal(dateRange.from);
        const toStr = formatLocal(selectedDay);
        onSelect(fromStr, toStr);
        setTimeout(() => setOpen(false), 300);
      } else {
        // Picked a Check-Out that is BEFORE Check-In. Treat as new Check-In!
        setDateRange({ from: selectedDay, to: undefined });
        setSelecting('checkOut');
      }
    }
  };

  const getToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  };

  const renderCalendarContent = () => (
    <div className="flex flex-col bg-white flex-1 overflow-hidden">
      <div className="p-4 border-b flex items-center justify-between sticky top-0 bg-white z-10 lg:hidden shrink-0">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            {selecting === 'checkIn' ? 'Select Check-In' : 'Select Check-Out'}
          </h2>
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-600 mt-1">
            <span>
              {dateRange?.from
                ? dateRange.from.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
                : 'Check-In'}
            </span>
            <ArrowRight className="w-3 h-3 text-gray-400" />
            <span>
              {dateRange?.to
                ? dateRange.to.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
                : 'Check-Out'}
            </span>
          </div>
        </div>
        <button
          onClick={() => setOpen(false)}
          className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 shrink-0"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      <div className="p-2 sm:p-4 overflow-y-auto flex-1 pb-4">
        <Calendar
          mode="range"
          selected={dateRange}
          onSelect={handleSelect}
          numberOfMonths={isMobile ? 1 : 2}
          pagedNavigation={true}
          disabled={{ before: getToday() }}
          className="w-full"
          classNames={{
            root: 'w-fit relative mx-auto',
            months: 'flex flex-col lg:flex-row space-y-4 lg:space-y-0 lg:space-x-4 w-full mt-4',
            month: 'space-y-4 w-full lg:w-auto px-4',
            caption: 'flex justify-center pt-1 relative items-center mb-4',
            caption_label: 'text-lg font-bold text-gray-900',
            nav: 'absolute inset-x-0 top-5 flex w-full items-center justify-between px-6 z-10 pointer-events-none',
            button_previous:
              'h-10 w-10 bg-white border border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-50 shadow-sm transition-all pointer-events-auto [&>svg]:w-6 [&>svg]:h-6 [&>svg]:text-gray-700',
            button_next:
              'h-10 w-10 bg-white border border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-50 shadow-sm transition-all pointer-events-auto [&>svg]:w-6 [&>svg]:h-6 [&>svg]:text-gray-700',
            table: 'w-full border-collapse space-y-1',
            head_row: 'flex w-full mb-2',
            head_cell:
              'text-gray-500 rounded-md w-[14.28%] font-medium text-[11px] uppercase tracking-wider',
            row: 'flex w-full mt-2',
            cell: 'text-center text-sm p-0 relative [&:has([aria-selected])]:bg-blue-50 first:[&:has([aria-selected])]:rounded-l-lg last:[&:has([aria-selected])]:rounded-r-lg focus-within:relative focus-within:z-20 w-[14.28%] h-[56px]',
            day: 'h-8 w-8 p-0 font-normal aria-selected:opacity-100',
            day_range_start:
              'bg-blue-600 text-white hover:bg-blue-600 hover:text-white focus:bg-blue-600 focus:text-white rounded-l-lg',
            day_range_end:
              'bg-blue-600 text-white hover:bg-blue-600 hover:text-white focus:bg-blue-600 focus:text-white rounded-r-lg',
            day_selected:
              'bg-blue-50 text-blue-900 hover:bg-blue-50 hover:text-blue-900 focus:bg-blue-50 focus:text-blue-900',
            day_today: 'bg-gray-100 text-gray-900',
            day_outside: 'text-gray-400 opacity-50',
            day_disabled: 'text-gray-300 opacity-50',
            day_hidden: 'invisible',
          }}
          components={{
            DayButton: (props: any) => {
              const { day, modifiers } = props;
              const date = day.date;
              const holiday = getHolidayForDate(date);
              const isPast = date < getToday();

              return (
                <div className="relative flex flex-col items-center justify-start h-[48px] w-full">
                  <CalendarDayButton {...props} className="h-8 w-8 text-sm" />

                  {!isPast && holiday && (
                    <div className="absolute top-[28px] flex flex-col items-center w-full px-1 pointer-events-none">
                      <span className="text-[8px] font-bold text-orange-600 bg-orange-50 border border-orange-200 rounded px-1 truncate max-w-full leading-tight">
                        {holiday.name}
                      </span>
                    </div>
                  )}
                </div>
              );
            },
          }}
        />
      </div>
    </div>
  );

  // Render Popover for both Desktop and Mobile
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div className="w-full">
          {renderTrigger(
            () => {
              setSelecting('checkIn');
              setOpen(true);
            },
            () => {
              setSelecting('checkOut');
              setOpen(true);
            },
          )}
        </div>
      </PopoverAnchor>
      <PopoverContent
        className={`w-auto p-0 border-none shadow-2xl rounded-2xl overflow-hidden mt-2 z-[60] ${isMobile ? 'max-w-[95vw]' : ''}`}
        align="center"
      >
        {renderCalendarContent()}
      </PopoverContent>
    </Popover>
  );
}
