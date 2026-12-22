import { Pipe, PipeTransform } from '@angular/core';
import { InterpolationParameters, TranslatePipe } from '@ngx-translate/core';

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, character => HTML_ESCAPES[character]);
}

function escapeParameters(params: InterpolationParameters): InterpolationParameters {
  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => [
      key,
      typeof value === 'string'
        ? escapeHtml(value)
        : value && typeof value === 'object' && !Array.isArray(value)
          ? escapeParameters(value)
          : value,
    ])
  );
}

/**
 * Translate pipe for `[innerHTML]` bindings: the markup of the translation is kept, the interpolation parameters
 * (team names, titles, user names …) are HTML-escaped so they are rendered as plain text and cannot inject markup.
 */
@Pipe({ name: 'translateHtml', standalone: true, pure: false })
export class TranslateHtmlPipe extends TranslatePipe implements PipeTransform {
  override transform(query: string | undefined | null, params?: InterpolationParameters): string {
    return super.transform(query, params ? escapeParameters(params) : undefined);
  }
}
