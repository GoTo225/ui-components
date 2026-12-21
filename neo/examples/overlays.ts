import '@stuff-by-toby/neo-tokens/tokens.css';
import '../storybook-shared/page.css';
import '@stuff-by-toby/neo-elements';
import type { NeoDialog, NeoDrawer, NeoSelectDetail, NeoSheet, NeoSwitch, NeoToast } from '@stuff-by-toby/neo-elements';

document.getElementById('dark')!.addEventListener('change', (event) => {
  document.documentElement.dataset['theme'] = (event.target as NeoSwitch).checked ? 'dark' : 'light';
});

const last = document.getElementById('last')!;
const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const toast = byId<NeoToast>('toast');

const dialog = byId<NeoDialog>('dialog');
byId('open-dialog').addEventListener('click', () => dialog.show());
byId('delete').addEventListener('click', () => { dialog.close(); last.textContent = 'Dialog: deleted'; toast.show('Kitchen deleted', { kind: 'done' }); });
byId('keep').addEventListener('click', () => { dialog.close(); last.textContent = 'Dialog: kept'; });

byId('confirm').addEventListener('neo-confirm', () => { last.textContent = 'Confirm popup: removed'; });

const drawer = byId<NeoDrawer>('drawer');
byId('open-drawer').addEventListener('click', () => drawer.show());
byId('save-drawer').addEventListener('click', () => { drawer.close(); last.textContent = 'Drawer: saved'; toast.show('Settings saved', { kind: 'done' }); });

const sheet = byId<NeoSheet>('sheet');
byId('open-sheet').addEventListener('click', () => sheet.show());
byId('done-sheet').addEventListener('click', () => sheet.close());
for (const action of document.querySelectorAll('#sheet .sheet-actions button')) {
  action.addEventListener('click', () => { sheet.close(); last.textContent = `Sheet: ${action.textContent!.trim()}`; });
}

byId('saved').addEventListener('click', () => toast.show('Room saved', { kind: 'done' }));
byId('undo').addEventListener('click', () => toast.show('All lights are off', { action: 'Undo' }));
byId('failed').addEventListener('click', () => toast.show('The hub is offline', { kind: 'error' }));
toast.addEventListener('neo-toast-action', () => { last.textContent = 'Toast: undone'; });

byId('context').addEventListener('neo-select', (event) => { last.textContent = `Context menu: ${(event as CustomEvent<NeoSelectDetail>).detail.value}`; });
