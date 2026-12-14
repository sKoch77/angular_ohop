#!/usr/bin/env node

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const angularVersion = manifest.dependencies?.['@angular/core'] ?? '';
const targetMajor = angularVersion.match(/(\d+)/)?.[1];

function runNpm(args) {
  const options = {
    cwd: new URL('..', import.meta.url),
    encoding: 'utf8',
  };

  if (process.platform === 'win32') {
    return execFileSync(process.env.ComSpec || 'cmd.exe', ['/d', '/c', 'npm.cmd', ...args], options);
  }

  return execFileSync('npm', args, options);
}

if (!targetMajor) {
  throw new Error('Cannot determine the target Angular major version from package.json.');
}

// UC-003 BR-001: Unsupported libraries stay visible and are not replaced automatically.
function listThirdPartyLibraries() {
  let output = '';

  try {
    output = runNpm(['outdated', '--json', '--long']);
  } catch (error) {
    output = typeof error.stdout === 'string' ? error.stdout : '';
  }

  const outdated = output ? (JSON.parse(output) ?? {}) : {};
  const dependencies = new Set([
    ...Object.keys(manifest.dependencies ?? {}),
    ...Object.keys(manifest.devDependencies ?? {}),
  ]);

  console.log(`Target Angular major: ${targetMajor}`);

  const upgradeable = Object.entries(outdated).filter(([name]) => dependencies.has(name));

  if (upgradeable.length === 0) {
    console.log('No third-party libraries have a newer release.');
    return;
  }

  for (const [name, details] of upgradeable) {
    const current = details.current ?? 'missing';
    const latest = details.latest ?? 'unknown';
    const kind = isDevelopmentTooling(name) ? 'development tooling' : 'third-party library';
    const compatibility = angularCompatibility(name, latest);
    console.log(`${name} (${kind}): current ${current}, latest ${latest}, ${compatibility}`);
  }
}

// UC-003 BR-002: Development tooling follows Angular compatibility and remains at a compatible version.
function isDevelopmentTooling(name) {
  return Object.hasOwn(manifest.devDependencies ?? {}, name);
}

function angularCompatibility(name, version) {
  try {
    const peerDependencies = JSON.parse(runNpm(['view', `${name}@${version}`, 'peerDependencies', '--json']));

    const angularPeer = Object.entries(peerDependencies ?? {}).find(
      ([peer]) => peer === '@angular/core' || peer === '@angular/common'
    );

    if (!angularPeer) {
      return 'no Angular peer declaration';
    }

    const [, range] = angularPeer;
    return declaresAngularMajor(range, targetMajor)
      ? 'declares Angular compatibility'
      : `does not declare Angular ${targetMajor} compatibility`;
  } catch {
    return 'compatibility could not be determined';
  }
}

function declaresAngularMajor(range, major) {
  if (typeof range !== 'string') {
    return false;
  }

  const ranges = range.split('||').map(part => part.trim());
  return ranges.some(part => {
    if (part.includes(`^${major}.`) || part.includes(`~${major}.`) || part.includes(`>=${major}.`)) {
      return true;
    }
    if (part === `${major}.x`) {
      return true;
    }
    return new RegExp(`(?:^|[<>=~^\\s])${major}(?:\\.|$)`).test(part);
  });
}

listThirdPartyLibraries();
