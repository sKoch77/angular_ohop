type Rgb = [number, number, number];
type Role = 'text' | 'surface' | 'line';

/** Colour of a palette entry in a role for the theme set on <html>, as the CSS custom properties define it. */
function themeColor(theme: string | null, name: string, role: Role): Rgb {
  const root = document.documentElement;
  if (theme) {
    root.setAttribute('data-theme', theme);
  } else {
    root.removeAttribute('data-theme');
  }
  const value = getComputedStyle(root).getPropertyValue(`--ohop-${name}-${role}`);
  return value.split(',').map(part => Number(part.trim())) as Rgb;
}

function hex(color: string): Rgb {
  return [1, 3, 5].map(index => parseInt(color.substring(index, index + 2), 16)) as Rgb;
}

/** Colour channels of a computed CSS colour such as `rgb(13, 20, 26)` or `rgba(51, 65, 85, 0.86)`. */
function rgb(color: string): Rgb {
  return (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number) as Rgb;
}

function luminance([r, g, b]: Rgb): number {
  const channel = (value: number) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** Blends a colour with an alpha onto an opaque background. */
function blend(color: Rgb, alpha: number, background: Rgb): Rgb {
  return color.map((value, index) => value * alpha + background[index] * (1 - alpha)) as Rgb;
}

function contrast(foreground: Rgb, background: Rgb): number {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('Theme definitions', () => {
  describe('UC-001: Theme wählen', () => {
    const initialTheme = document.documentElement.getAttribute('data-theme');

    afterEach(() => {
      if (initialTheme) {
        document.documentElement.setAttribute('data-theme', initialTheme);
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    });

    // Glossary "Dunkler Ton" (OQ-008), OQ-014, and their light replacements (OQ-010)
    const darkTones: [string, string, string][] = [
      ['black', '#000000', '#ffffff'],
      ['dark-blue', '#041d24', '#ffffff'],
      ['dark-blue-1', '#000f28', '#ffffff'],
      ['dark-blue-2', '#060d1a', '#eef2f6'],
      ['dark-blue-3', '#0d141a', '#f4f7fa'],
      ['dark-blue-4', '#1e2e3c', '#dde5ec'],
      ['blue-grey-1', '#000a1e', '#ffffff'],
      ['nav', '#1d3339', '#eef2f6'],
    ];

    // OQ-010, OQ-011, OQ-013: text colours in Theme Dark and in Theme Light
    const textColours: [string, string, string][] = [
      ['white', '#ffffff', '#0d141a'],
      ['blue-grey-3', '#cacadc', '#334155'],
      ['blue-grey-4', '#ecf3ff', '#334155'],
      ['light-brown-0', '#e9e8e3', '#334155'],
      ['blue-grey-2', '#64748b', '#475569'],
      ['primary', '#2aa3c1', '#1d6f83'],
      ['secondary', '#00c8dc', '#00788a'],
      ['gold', '#f59e0b', '#8a5a00'],
      ['silver', '#c0c0c0', '#6b7280'],
      ['cyan', '#2dd4e8', '#00788a'],
      ['grey', '#6c757d', '#475569'],
      ['slate', '#94a3b8', '#475569'],
    ];

    describe('C-003: Farbgebung Theme Dark', () => {
      darkTones.forEach(([name, dark]) => {
        it(`should keep the surface ${dark} (${name})`, () => {
          expect(themeColor('dark', name, 'surface')).toEqual(hex(dark));
        });
      });

      textColours.forEach(([name, dark]) => {
        it(`should keep the text colour ${dark} (${name})`, () => {
          expect(themeColor('dark', name, 'text')).toEqual(hex(dark));
        });
      });

      it('should show the colours of Theme Dark before a theme is set on the page (NFR-005)', () => {
        expect(themeColor(null, 'dark-blue-3', 'surface')).toEqual(hex('#0d141a'));
        expect(themeColor(null, 'white', 'text')).toEqual(hex('#ffffff'));
      });
    });

    describe('C-004: Farbgebung Theme Light', () => {
      darkTones.forEach(([name, dark, light]) => {
        it(`should replace the dark tone ${dark} (${name}) by ${light}`, () => {
          expect(themeColor('light', name, 'surface')).toEqual(hex(light));
        });
      });

      [
        ['primary', '#2aa3c1'],
        ['secondary', '#00c8dc'],
      ].forEach(([name, colour]) => {
        it(`should keep the Corporate-Blauton ${colour} (${name}) as surface and line`, () => {
          expect(themeColor('light', name, 'surface')).toEqual(hex(colour));
          expect(themeColor('light', name, 'line')).toEqual(hex(colour));
        });
      });

      textColours.forEach(([name, , light]) => {
        it(`should show text in ${name} as ${light} (OQ-010, OQ-011, OQ-013)`, () => {
          expect(themeColor('light', name, 'text')).toEqual(hex(light));
        });
      });
    });

    describe('NFR-002: Kontrast normaler Text in Theme Light', () => {
      const surfaces: [string, string][] = [
        ['page', 'dark-blue-3'],
        ['card', 'dark-blue-1'],
        ['header', 'dark-blue'],
      ];
      // blue-grey-3 has its own alpha of 0xdc in the palette
      const mainTexts: [string, number][] = [
        ['white', 1],
        ['blue-grey-3', 0xdc / 255],
        ['blue-grey-4', 1],
        ['blue-grey-2', 1],
        ['grey', 1],
      ];

      surfaces.forEach(([surfaceName, surface]) => {
        mainTexts.forEach(([text, alpha]) => {
          it(`should show ${text} text on the ${surfaceName} with at least 4.5:1`, () => {
            const background = themeColor('light', surface, 'surface');
            const foreground = blend(themeColor('light', text, 'text'), alpha, background);

            expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
          });
        });
      });

      ['primary', 'secondary', 'gold', 'silver', 'cyan', 'slate', 'light-brown-0'].forEach(text => {
        it(`should show ${text} text on a card with at least 4.5:1`, () => {
          const background = themeColor('light', 'dark-blue-1', 'surface');

          expect(contrast(themeColor('light', text, 'text'), background)).toBeGreaterThanOrEqual(4.5);
        });
      });

      describe('on a control with the surface #2aa3c1 (C-004)', () => {
        let page: HTMLElement;

        beforeEach(() => {
          page = document.createElement('div');
          document.body.appendChild(page);
        });

        afterEach(() => page.remove());

        it('should show the label of a primary button with at least 4.5:1 to its surface', () => {
          page.innerHTML = '<button type="button" class="btn btn-primary">Speichern</button>';
          document.documentElement.setAttribute('data-theme', 'light');
          const button = getComputedStyle(page.querySelector('.btn-primary') as HTMLElement);

          expect(rgb(button.backgroundColor)).toEqual(hex('#2aa3c1'));
          expect(contrast(rgb(button.color), rgb(button.backgroundColor))).toBeGreaterThanOrEqual(4.5);
        });
      });
    });

    describe('NFR-004: Kontrast Bedienelemente in Theme Light', () => {
      it('should show the border of the theme selection with at least 3:1 to the header', () => {
        const header = themeColor('light', 'dark-blue', 'surface');

        expect(contrast(themeColor('light', 'blue-grey-2', 'line'), header)).toBeGreaterThanOrEqual(3);
      });

      describe('controls on a page (C-004: surface #2aa3c1, border #1d6f83)', () => {
        let page: HTMLElement;

        beforeEach(() => {
          page = document.createElement('div');
          document.body.appendChild(page);
        });

        afterEach(() => page.remove());

        function styleInLight(selector: string): CSSStyleDeclaration {
          document.documentElement.setAttribute('data-theme', 'light');
          return getComputedStyle(page.querySelector(selector) as HTMLElement);
        }

        it('should show a primary button with the surface #2aa3c1 and a border of at least 3:1 to a card', () => {
          page.innerHTML = '<button type="button" class="btn btn-primary">Speichern</button>';
          const card = themeColor('light', 'dark-blue-1', 'surface');
          const button = styleInLight('.btn-primary');

          expect(rgb(button.backgroundColor)).toEqual(hex('#2aa3c1'));
          expect(rgb(button.borderTopColor)).toEqual(hex('#1d6f83'));
          expect(contrast(rgb(button.borderTopColor), card)).toBeGreaterThanOrEqual(3);
        });

        it('should show the border of an outline button in #1d6f83 with at least 3:1 to a card', () => {
          page.innerHTML = '<button type="button" class="btn btn-outline-primary">Abbrechen</button>';
          const card = themeColor('light', 'dark-blue-1', 'surface');
          const border = rgb(styleInLight('.btn-outline-primary').borderTopColor);

          expect(border).toEqual(hex('#1d6f83'));
          expect(contrast(border, card)).toBeGreaterThanOrEqual(3);
        });

        it('should show the border of a form field in #1d6f83 with at least 3:1 to the field', () => {
          page.innerHTML =
            '<form class="race-registration-form"><input class="form-control" aria-label="Teamname" /></form>';
          const field = styleInLight('.form-control');

          expect(rgb(field.borderTopColor)).toEqual(hex('#1d6f83'));
          expect(contrast(rgb(field.borderTopColor), rgb(field.backgroundColor))).toBeGreaterThanOrEqual(3);
        });
      });
    });

    describe('BR-003: Geltungsbereich der Theme-Wahl', () => {
      let page: HTMLElement;

      beforeEach(() => {
        page = document.createElement('div');
        document.body.appendChild(page);
      });

      afterEach(() => page.remove());

      function styleIn(theme: string, selector: string): CSSStyleDeclaration {
        document.documentElement.setAttribute('data-theme', theme);
        return getComputedStyle(page.querySelector(selector) as HTMLElement);
      }

      it('should show the text of a form in Theme Light in the dark replacement of white (C-004)', () => {
        page.innerHTML =
          '<form class="race-registration-form"><input class="form-control" aria-label="Teamname" /></form>';

        expect(rgb(styleIn('light', '.race-registration-form').color)).toEqual(hex('#0d141a'));
      });

      it('should show the text of a form in Theme Dark in its previous white (C-003)', () => {
        page.innerHTML =
          '<form class="race-registration-form"><input class="form-control" aria-label="Teamname" /></form>';

        expect(rgb(styleIn('dark', '.race-registration-form').color)).toEqual(hex('#ffffff'));
      });

      it('should show a diagram in Theme Light on its light surface, which is no dark tone (C-004)', () => {
        page.innerHTML = '<div class="statistics-slot-medium"></div>';

        expect(rgb(styleIn('light', '.statistics-slot-medium').backgroundColor)).toEqual(hex('#e9e8e3'));
      });
    });
  });
});
