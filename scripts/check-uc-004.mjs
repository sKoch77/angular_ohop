#!/usr/bin/env node

import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const root = new URL('..', import.meta.url);
const rootPath =
  root.pathname.startsWith('/') && process.platform === 'win32'
    ? root.pathname.slice(1).replaceAll('/', '\\')
    : root.pathname;
const srcPath = join(rootPath, 'src');

function sourceFiles(directory) {
  const files = [];

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...sourceFiles(path));
    } else if (['.ts', '.html'].includes(extname(entry.name))) {
      files.push(path);
    }
  }

  return files;
}

function displayPath(path) {
  return relative(rootPath, path).replaceAll('\\', '/');
}

const legacyPatterns = [
  { name: '@Input', regex: /@Input(?:\s*\([^)]*\))?\s*/ },
  { name: '@Output', regex: /@Output(?:\s*\([^)]*\))?\s*/ },
  { name: 'EventEmitter', regex: /\bEventEmitter\b/ },
  { name: 'ngOnChanges', regex: /\bngOnChanges\s*\(/ },
  { name: 'explicitly non-standalone', regex: /standalone\s*:\s*false/ },
];

const violations = [];
const classes = [];
const bindings = [];

for (const path of sourceFiles(srcPath)) {
  const source = readFileSync(path, 'utf8');
  const rel = displayPath(path);

  if (extname(path) === '.ts') {
    const classMatches = source.matchAll(/(?:export\s+)?(?:abstract\s+)?class\s+([A-Za-z0-9_]+)/g);

    for (const match of classMatches) {
      classes.push({ name: match[1], file: rel });
    }

    for (const pattern of legacyPatterns) {
      if (pattern.regex.test(source)) {
        violations.push(`${rel}: legacy ${pattern.name}`);
      }
    }
  } else {
    const tagMatches = source.matchAll(/<app-([a-z0-9-]+)([\s\S]*?)>/g);

    for (const match of tagMatches) {
      const tag = match[1];
      const attributes = match[2];
      const bindingMatches = attributes.matchAll(/\[([a-zA-Z][\w-]*)\]="([^"]*)"|\(([a-zA-Z][\w-]*)\)="([^"]*)"/g);

      for (const binding of bindingMatches) {
        const name = binding[1] ?? binding[3];
        const expression = binding[2] ?? binding[4];
        bindings.push({ tag, name, expression, file: rel });
      }
    }
  }
}

const routeSource = readFileSync(join(srcPath, 'app', 'app.routes.ts'), 'utf8');
const routePaths = Array.from(routeSource.matchAll(/\bpath\s*:\s*['"]([^'"]+)['"]/g), match => match[1]);
const routeEntries = Array.from(routeSource.matchAll(/^\s*\{\s*path\s*:\s*['"]([^'"]+)['"]/gm), match => match[1]);

const formlyFiles = [
  'src/app/standalone/components/general/formly/field-type/checkbox-field/checkbox-field.component.ts',
  'src/app/standalone/components/general/formly/wrapper/horizontal-wrapper/horizontal-wrapper.component.ts',
  'src/app/standalone/components/general/formly/wrapper/horizontal-checkbox-wrapper/horizontal-checkbox-wrapper.component.ts',
  'src/app/standalone/components/general/formly/wrapper/validation-wrapper/validation-wrapper.component.ts',
];

for (const rel of formlyFiles) {
  const source = readFileSync(join(rootPath, rel), 'utf8');
  if (!source.includes('UC-004 BR-002') || !/\bextends\s+(FieldType|FieldWrapper)\b/.test(source)) {
    violations.push(`${rel}: UC-004 BR-002 Formly base-class marker or inheritance missing`);
  }
  if (/@Input/.test(source)) {
    violations.push(`${rel}: UC-004 BR-002 base-class inputs must not be redeclared`);
  }
}

const a7Files = [
  'src/app/standalone/components/main/race-info/organizational/registration/race-registration.component.ts',
  'src/app/standalone/components/main/management/monitoring/registrations/registration-team-switch/add-team-select-box/add-team-select-box.component.ts',
  'src/app/standalone/components/main/management/monitoring/chats/chats-monitoring.component.ts',
];

for (const rel of a7Files) {
  const source = readFileSync(join(rootPath, rel), 'utf8');
  if (!source.includes('UC-004 BR-004')) {
    violations.push(`${rel}: UC-004 BR-004 derived-value marker missing`);
  }
  if (/this\.(?:userId|teams|paddleMarketChats\$|guestBookChats\$)\s*=/.test(source)) {
    violations.push(`${rel}: UC-004 BR-004 writes a component input`);
  }
}

for (const route of routeEntries) {
  if (route === '' || route === '**') continue;
  const entryPattern = new RegExp(
    `path\\s*:\\s*['"]${route.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"][\\s\\S]*?(?:loadComponent|component)\\s*:`,
    'm'
  );
  if (!entryPattern.test(routeSource)) {
    violations.push(`src/app/app.routes.ts: route "${route}" has no loadComponent or component`);
  }
}

console.log(`UC-004 component inventory: ${classes.length} classes`);
console.log(`UC-004 parent/template bindings: ${bindings.length}`);
console.log(`UC-004 route paths: ${routePaths.join(', ')}`);

if (violations.length > 0) {
  console.error('UC-004 legacy API inventory failures:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log(
  'UC-004 inventory: no decorator inputs/outputs, EventEmitters, ngOnChanges or explicitly non-standalone classes.'
);
