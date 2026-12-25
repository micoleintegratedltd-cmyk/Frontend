import { cn } from '@/utils/cn';
import { formatTime, formatWeekday } from '@/utils/format';

const optionClass = (selected, soft) =>
  cn(
    'cursor-pointer border text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
    selected && soft && 'border-primary bg-primary-soft text-primary',
    selected && !soft && 'border-primary bg-primary text-white',
    !selected && 'border-border bg-white text-ink hover:border-primary/40',
  );

/** Day buttons ("Tue / 27"). `days` = ["YYYY-MM-DD"]; `large` for the provider's cards. */
export function DayOptions({ days, day, onDay, large = false }) {
  return (
    <div
      role="group"
      aria-label="Day"
      className={cn(
        'grid gap-1.5',
        large ? 'grid-cols-3 gap-2.5 sm:grid-cols-6' : 'auto-cols-fr grid-flow-col',
      )}
    >
      {days.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={day === value}
          onClick={() => onDay(value)}
          className={cn(
            'flex flex-col',
            large ? 'gap-1 rounded-lg py-3.5' : 'rounded-md py-2',
            optionClass(day === value),
          )}
        >
          <span className={cn('text-label font-normal', day !== value && 'text-muted')}>
            {formatWeekday(`${value}T12:00`)}
          </span>
          <span className={cn('font-bold', large && 'text-2xl')}>
            {large ? Number(value.slice(-2)) : value.slice(-2)}
          </span>
        </button>
      ))}
    </div>
  );
}

/** `times` = ["HH:MM"]; `soft` shows the choice as a light outline (arrival windows). */
export function TimeOptions({ times, time, onTime, format, soft = false, className }) {
  return (
    <div
      role="group"
      aria-label="Time"
      className={cn('grid grid-cols-3 gap-2 sm:grid-cols-4', className)}
    >
      {times.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={time === value}
          onClick={() => onTime(value)}
          className={cn('h-11 rounded-md text-sm font-semibold', optionClass(time === value, soft))}
        >
          {format(value)}
        </button>
      ))}
    </div>
  );
}

/** Pick a visit day and time. `days` = ["YYYY-MM-DD"], `times` = ["HH:MM"]. */
export default function SlotPicker({ days, times, day, time, onDay, onTime }) {
  return (
    <div className="flex flex-col gap-4">
      <DayOptions days={days} day={day} onDay={onDay} />
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink">Time</span>
        <TimeOptions
          times={times}
          time={time}
          onTime={onTime}
          format={(value) => formatTime(`${days[0]}T${value}`)}
        />
      </div>
    </div>
  );
}
