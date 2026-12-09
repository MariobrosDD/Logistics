import { Pipe, PipeTransform } from '@angular/core';

const dateTime = new Intl.DateTimeFormat('es', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

const relative = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });

@Pipe({ name: 'dateTime' })
export class DateTimePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return value ? dateTime.format(new Date(value)) : '—';
  }
}

@Pipe({ name: 'timeAgo' })
export class TimeAgoPipe implements PipeTransform {
  transform(value: string | null | undefined, now = Date.now()): string {
    if (!value) {
      return '—';
    }
    const minutes = Math.round((new Date(value).getTime() - now) / 60_000);
    if (Math.abs(minutes) < 60) {
      return relative.format(minutes, 'minute');
    }
    const hours = Math.round(minutes / 60);
    if (Math.abs(hours) < 24) {
      return relative.format(hours, 'hour');
    }
    return relative.format(Math.round(hours / 24), 'day');
  }
}
