import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgbPopoverModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Component that renders a tooltip.
 * Takes an Input of type ``{ text: string; link: string; title?: string; class?: string }``.
 *
 * @usageNotes
 * * ``link`` determines the hoverable text.
 * * ``title`` determines the title of the tooltip.
 * * ``text`` determines the tooltip content.
 * * ``class`` is applied to the tooltip link.
 *
 * All texts are translated.
 *
 */
@Component({
  selector: 'app-field-tooltip',
  templateUrl: './field-tooltip.component.html',
  imports: [CommonModule, TranslatePipe, NgbPopoverModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldTooltipComponent {
  readonly tooltipInfo = input.required<{
    text: string;
    link: string;
    title?: string;
    class?: string;
    iconSize?: string;
  }>();
}
