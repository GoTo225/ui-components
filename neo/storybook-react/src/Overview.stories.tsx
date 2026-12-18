import { useEffect, useState, version, type FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoMenu, NeoMenuItem, NeoSwitch } from '@stuff-by-toby/neo-react';
import { items } from '../../storybook-shared/describe';
import { Icon } from './Icon';

function Page() {
  const [dark, setDark] = useState<boolean>();
  const [night, setNight] = useState(true);
  const [picked, setPicked] = useState('nothing chosen');
  const [sent, setSent] = useState('not sent');

  useEffect(() => {
    if (dark !== undefined) document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));
  }

  return (
    <main>
      <h1>React {version.split('.')[0]}</h1>
      <section>
        <h2>Switch</h2>
        <NeoSwitch id="dark" checked={dark ?? false} onChange={(event) => setDark(event.target.checked)}>Dark theme</NeoSwitch>
        <NeoSwitch id="night" checked={night} onChange={(event) => setNight(event.target.checked)}>Night mode</NeoSwitch>
        <NeoSwitch disabled>Not available</NeoSwitch>
        <output id="night-out">{night ? 'on' : 'off'}</output>
      </section>
      <section>
        <h2>Menu</h2>
        <NeoMenu id="menu" onSelect={(event) => setPicked(event.detail.value)}>
          <NeoButton slot="trigger">Device options</NeoButton>
          {items.flatMap((item) => [
            ...(item.danger ? [<hr key="line" />] : []),
            <NeoMenuItem key={item.value} value={item.value} danger={item.danger} disabled={item.disabled}>
              <Icon slot="icon" path={item.icon} />{item.label}
            </NeoMenuItem>,
          ])}
        </NeoMenu>
        <output id="menu-out">{picked}</output>
      </section>
      <form id="form" onSubmit={submit}>
        <h2>Form</h2>
        <NeoSwitch id="away" name="away">Away</NeoSwitch>
        <NeoSwitch id="terms" name="terms" value="yes" required>Accept the terms</NeoSwitch>
        <div className="row">
          <NeoButton type="submit" variant="primary">Save</NeoButton>
          <NeoButton type="reset">Reset</NeoButton>
          <output id="form-out">{sent}</output>
        </div>
      </form>
    </main>
  );
}

const meta: Meta = { title: 'Overview', component: Page, parameters: { layout: 'fullscreen', controls: { disable: true } } };
export default meta;

/** All components on one page. The automated tests run against this story. */
export const AllTogether: StoryObj = {};
