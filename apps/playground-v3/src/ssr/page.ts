import { afterNextRender, Component, signal } from '@angular/core';
import { WuBadgeDirective } from '@wirabyte/ui/badge';
import { WuButtonDirective } from '@wirabyte/ui/button';
import { WuTableModule } from '@wirabyte/ui/table';

/**
 * The page of the prerendered build (`ng build --configuration ssr`, dist/playground-v3-ssr): the directives that
 * write their own elements into the host. The server sends them in the HTML and the browser hydrates the page, so
 * each must end up there once: e2e/tests/hydration.spec.ts. It is a development build, where Angular reports every
 * node it does not find where the server left it (NG0500 and the like).
 */
@Component({
  selector: 'app-root',
  imports: [WuButtonDirective, WuBadgeDirective, WuTableModule],
  host: { '[attr.data-hydrated]': 'hydrated() ? "" : null' },
  template: `
    <main style="padding: 1rem; display: flex; flex-wrap: wrap; gap: 1rem; align-items: center">
      <a wuButton id="ssr-link" href="#" label="Open" icon="pi pi-arrow-right" iconPos="right" size="small"></a>
      <button pButton id="ssr-inbox" type="button" label="Inbox" icon="pi pi-inbox" badge="3"></button>
      <button wuButton id="ssr-busy" type="button" label="Save" [loading]="busy()"></button>
      <button wuButton id="ssr-locked" type="button" label="Locked" disabled [loading]="busy()"></button>
      <button wuButton id="ssr-tone" type="button" label="Tone" [severity]="busy() ? 'danger' : 'success'"></button>
      <button wuButton id="ssr-done" type="button" label="Done" (click)="busy.set(false)"></button>
      <button wuButton id="ssr-own" type="button"><span>Own</span></button>
      <button wuButton id="ssr-mixed" type="button" icon="pi pi-check">{{ busy() ? 'Saving' : 'Save' }}</button>
      <button wuButton id="ssr-mixed-el" type="button" icon="pi pi-check" label="Go"><b>now</b></button>
      <i id="ssr-bell" class="pi pi-bell" wuBadge value="5" severity="danger"></i>
      <wu-table id="ssr-table" [value]="rows" [resizableColumns]="true" [tableStyle]="{ width: '24rem' }">
        <ng-template pTemplate="header">
          <tr>
            <th pResizableColumn>Name</th>
            <th pResizableColumn>Score</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-r>
          <tr>
            <td>{{ r.name }}</td>
            <td>{{ r.score }}</td>
          </tr>
        </ng-template>
      </wu-table>
    </main>
  `,
})
export class SsrPage {
  /** Set after the first render in the browser, which is the one that hydrates: the tests wait for it. */
  readonly hydrated = signal(false);
  /** Loading from the start, so the server sends the buttons with a spinner (and "Tone" as danger); "Done" ends it. */
  readonly busy = signal(true);
  readonly rows = [
    { name: 'Ada', score: 91 },
    { name: 'Linus', score: 78 },
  ];

  constructor() {
    afterNextRender(() => this.hydrated.set(true));
  }
}
