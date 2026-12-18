import { Component, VERSION, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular';
import { NEO } from '@stuff-by-toby/neo-angular';
import { items } from '../../storybook-shared/describe';

@Component({
  selector: 'story-page',
  imports: [NEO, FormsModule, ReactiveFormsModule],
  template: `
    <main>
      <h1>Angular {{ version }}</h1>
      <section>
        <h2>Switch</h2>
        <neo-switch id="dark" [checked]="false" (checkedChange)="theme($event)">Dark theme</neo-switch>
        <neo-switch id="night" [(ngModel)]="night">Night mode</neo-switch>
        <neo-switch disabled>Not available</neo-switch>
        <output id="night-out">{{ night() ? 'on' : 'off' }}</output>
      </section>
      <section>
        <h2>Menu</h2>
        <neo-menu id="menu" (neoSelect)="picked.set($event.detail.value)">
          <neo-button slot="trigger">Device options</neo-button>
          @for (item of items; track item.value) {
            @if (item.danger) { <hr> }
            <neo-menu-item [value]="item.value" [danger]="item.danger" [disabled]="item.disabled">
              <svg slot="icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="item.icon"/></svg>
              {{ item.label }}
            </neo-menu-item>
          }
        </neo-menu>
        <output id="menu-out">{{ picked() }}</output>
      </section>
      <form id="form" [formGroup]="form" (ngSubmit)="submit()">
        <h2>Form</h2>
        <neo-switch id="away" name="away" formControlName="away">Away</neo-switch>
        <neo-switch id="terms" name="terms" value="yes" required formControlName="terms">Accept the terms</neo-switch>
        <div class="row">
          <neo-button type="submit" variant="primary">Save</neo-button>
          <neo-button type="reset">Reset</neo-button>
          <output id="form-out">{{ sent() }}</output>
        </div>
      </form>
    </main>
  `,
})
class Page {
  readonly version = VERSION.major;
  readonly items = items;
  readonly night = signal(true);
  readonly picked = signal('nothing chosen');
  readonly sent = signal('not sent');
  readonly form = new FormGroup({ away: new FormControl(false), terms: new FormControl(false) });

  theme(dark: boolean): void {
    document.documentElement.dataset['theme'] = dark ? 'dark' : 'light';
  }

  submit(): void {
    if (this.form.invalid) return;
    const { away, terms } = this.form.value;
    this.sent.set(JSON.stringify({ ...(away && { away: 'on' }), ...(terms && { terms: 'yes' }) }));
  }
}

const meta: Meta = { title: 'Overview', component: Page, parameters: { layout: 'fullscreen', controls: { disable: true } } };
export default meta;

/** All components on one page. The automated tests run against this story. */
export const AllTogether: StoryObj = {};
