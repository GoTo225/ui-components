/** What the buttons in an overlay story do: open the overlay after the button, or close the one around it. */
export const overlayProps = {
  openNext: (event: Event) => ((event.currentTarget as Element).nextElementSibling as HTMLElement & { show(): void }).show(),
  closeAround: (event: Event, tag: string) => ((event.currentTarget as Element).closest(tag) as HTMLElement & { close(): void }).close(),
};
