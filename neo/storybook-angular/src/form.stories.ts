import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular';
import { NEO } from '@stuff-by-toby/neo-angular';

/** Reactive forms. The rules of the elements count as validators. */
@Component({
  selector: 'story-form',
  imports: [NEO, ReactiveFormsModule],
  template: `
    <main>
      <form class="fields" [formGroup]="form" (ngSubmit)="submit()">
        <neo-field label="Room name" formControlName="room" [error]="form.controls.room.touched && form.controls.room.invalid ? 'Enter a room name' : ''"></neo-field>
        <neo-number label="Radiators" min="1" max="12" formControlName="count"></neo-number>
        <neo-select label="Hub" required placeholder="Choose a hub" [options]="['Hall', 'Cellar']" formControlName="hub"></neo-select>
        <neo-checkbox formControlName="sure">I am sure</neo-checkbox>
        <neo-button type="submit" variant="primary">Save</neo-button>
        <output>{{ sent() }}</output>
      </form>
    </main>
  `,
})
class Page {
  readonly sent = signal('not sent');
  readonly form = new FormGroup({
    room: new FormControl('', { nonNullable: true, validators: Validators.required }),
    count: new FormControl<number | undefined>(2, { nonNullable: true }),
    hub: new FormControl('', { nonNullable: true }),
    sure: new FormControl(false, { nonNullable: true }),
  });

  submit(): void {
    this.form.markAllAsTouched();
    this.sent.set(this.form.valid ? JSON.stringify(this.form.value) : `not valid: ${Object.entries(this.form.controls).filter(([, one]) => one.invalid).map(([name, one]) => `${name} ${Object.keys(one.errors ?? {})}`).join(', ')}`);
  }
}

const meta: Meta = { title: 'Forms/In a form', component: Page, parameters: { layout: 'fullscreen', controls: { disable: true } } };
export default meta;

export const InAForm: StoryObj = {};
