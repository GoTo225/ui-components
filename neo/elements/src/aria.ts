/**
 * Role and state go on the element as plain attributes, not through ElementInternals:
 * test tools such as Testing Library and Playwright only see attributes.
 */
export function setAttr(element: Element, name: string, value: string | null): void {
  if (value === null) element.removeAttribute(name);
  else if (element.getAttribute(name) !== value) element.setAttribute(name, value);
}

/** Sets a role unless the page already chose one. */
export function setRole(element: Element, role: string): void {
  if (!element.hasAttribute('role')) element.setAttribute('role', role);
}

const labelled = new WeakSet<Element>();
/** Names an element, unless the page named it already with aria-label or aria-labelledby. */
export function setLabel(element: Element, label: string): void {
  if (!labelled.has(element) && (element.hasAttribute('aria-label') || element.hasAttribute('aria-labelledby'))) return;
  if (label) labelled.add(element);
  else labelled.delete(element);
  setAttr(element, 'aria-label', label || null);
}
