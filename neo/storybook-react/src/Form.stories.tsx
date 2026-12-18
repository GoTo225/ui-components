import { useState, type FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoCheckbox, NeoField, NeoNumber, NeoSelect } from '@stuff-by-toby/neo-react';

/** State in React, checked by the browser. */
function Page() {
  const [room, setRoom] = useState('');
  const [count, setCount] = useState<number | undefined>(2);
  const [hub, setHub] = useState('');
  const [sure, setSure] = useState(false);
  const [sent, setSent] = useState('not sent');
  function submit(event: FormEvent) {
    event.preventDefault();
    setSent(JSON.stringify({ room, count, hub, sure }));
  }
  return (
    <main>
      <form className="fields" onSubmit={submit}>
        <NeoField label="Room name" required value={room} onInput={(event) => setRoom(event.target.value)} />
        <NeoNumber label="Radiators" min={1} max={12} value={count} onInput={(event) => setCount(event.target.value)} />
        <NeoSelect label="Hub" required placeholder="Choose a hub" options={['Hall', 'Cellar']} value={hub} onChange={(event) => setHub(event.target.value)} />
        <NeoCheckbox checked={sure} onChange={(event) => setSure(event.target.checked)}>I am sure</NeoCheckbox>
        <NeoButton type="submit" variant="primary">Save</NeoButton>
        <output>{sent}</output>
      </form>
    </main>
  );
}

const meta: Meta = { title: 'Forms/In a form', component: Page, parameters: { layout: 'fullscreen', controls: { disable: true } } };
export default meta;

export const InAForm: StoryObj = {};
