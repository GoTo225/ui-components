import type { MouseEvent } from 'react';

/** The button opens the overlay right after it. */
export const openNext = (event: MouseEvent) => ((event.currentTarget as Element).nextElementSibling as HTMLElement & { show(): void }).show();
