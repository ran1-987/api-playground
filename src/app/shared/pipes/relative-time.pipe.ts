import { Pipe, type PipeTransform } from '@angular/core';

/** Human friendly relative time, e.g. "just now", "5m ago", "2h ago". */
@Pipe({ name: 'relTime' })
export class RelativeTimePipe implements PipeTransform {
  transform(value: number | Date | null | undefined): string {
    if (value === null || value === undefined) {
      return '—';
    }
    const time = typeof value === 'number' ? value : value.getTime();
    const seconds = Math.max(0, Math.floor((Date.now() - time) / 1000));

    if (seconds < 45) {
      return 'just now';
    }
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
      return `${minutes}m ago`;
    }
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return `${hours}h ago`;
    }
    const days = Math.floor(hours / 24);
    if (days < 30) {
      return `${days}d ago`;
    }
    const months = Math.floor(days / 30);
    if (months < 12) {
      return `${months}mo ago`;
    }
    const years = Math.floor(days / 365);
    return `${years}y ago`;
  }
}
