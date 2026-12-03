#!/usr/bin/env node
/**
 * Runs the unit tests affected by the staged changes:
 * - staged *.spec.ts files
 * - existing *.spec.ts files that (directly or transitively) import a staged file,
 *   including components whose templateUrl/styleUrl(s) point to a staged file.
 *
 * Changes to global test configuration run the complete test suite.
 *
 * Usage: node scripts/run-related-tests.mjs [--list]
 *   --list  only print the affected spec files, do not run them
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const SOURCE_DIR = 'src';
const SPEC_SUFFIX = '.spec.ts';
// Above this number of specs the complete suite is run instead of passing every file via --include
const MAX_INCLUDED_SPECS = 40;
const FULL_RUN_TRIGGERS = new Set([
  'package.json',
  'package-lock.json',
  'angular.json',
  'tsconfig.json',
  'tsconfig.spec.json',
  'karma.conf.js',
]);

const listOnly = process.argv.includes('--list');
const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();

const stagedFiles = git('diff', '--cached', '--name-only', '--no-renames', '-z').split('\0').filter(Boolean);
const sourceFiles = collectFiles(path.join(root, SOURCE_DIR)).map(toRepoPath);
const allSpecs = sourceFiles.filter(isSpec);

if (allSpecs.length === 0) {
  console.log('No *.spec.ts files found, skipping unit tests.');
  process.exit(0);
}

const fullRunTrigger = stagedFiles.find(file => FULL_RUN_TRIGGERS.has(file));
if (fullRunTrigger) {
  console.log(`${fullRunTrigger} is staged, running all unit tests.`);
  if (!listOnly) {
    runTests([]);
  }
  process.exit(0);
}

const relatedSpecs = findRelatedSpecs(stagedFiles, sourceFiles);

if (relatedSpecs.length === 0) {
  console.log('No unit tests affected by the staged files.');
  process.exit(0);
}

console.log(`Affected unit tests (${relatedSpecs.length}):`);
relatedSpecs.forEach(spec => console.log(`  ${spec}`));

if (listOnly) {
  process.exit(0);
}

if (relatedSpecs.length > MAX_INCLUDED_SPECS) {
  console.log(`More than ${MAX_INCLUDED_SPECS} affected unit tests, running all unit tests.`);
  runTests([]);
}

runTests(relatedSpecs);

function findRelatedSpecs(staged, files) {
  // Deleted files are no longer on disk but must stay resolvable to find the specs still importing them
  const knownFiles = new Set([...files, ...staged]);
  const importers = new Map();

  for (const file of files.filter(f => f.endsWith('.ts'))) {
    for (const dependency of getDependencies(file, knownFiles)) {
      if (!importers.has(dependency)) {
        importers.set(dependency, new Set());
      }
      importers.get(dependency).add(file);
    }
  }

  const affected = new Set(staged);
  const queue = [...staged];
  while (queue.length > 0) {
    for (const importer of importers.get(queue.shift()) ?? []) {
      if (!affected.has(importer)) {
        affected.add(importer);
        queue.push(importer);
      }
    }
  }

  return [...affected].filter(file => isSpec(file) && existsSync(path.join(root, file))).sort();
}

function getDependencies(file, knownFiles) {
  const content = readFileSync(path.join(root, file), 'utf8');
  const specifiers = ts.preProcessFile(content, true, true).importedFiles.map(ref => ref.fileName);
  specifiers.push(...getComponentResourceUrls(content));

  return specifiers
    .filter(specifier => specifier.startsWith('./') || specifier.startsWith('../'))
    .map(specifier => resolve(file, specifier, knownFiles))
    .filter(Boolean);
}

function getComponentResourceUrls(content) {
  const urls = [];
  for (const match of content.matchAll(/\b(?:templateUrl|styleUrl)\s*:\s*(['"`])(.+?)\1/g)) {
    urls.push(match[2]);
  }
  for (const match of content.matchAll(/\bstyleUrls\s*:\s*\[([^\]]*)\]/g)) {
    for (const url of match[1].matchAll(/(['"`])(.+?)\1/g)) {
      urls.push(url[2]);
    }
  }
  return urls;
}

function resolve(fromFile, specifier, knownFiles) {
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), specifier));
  return [base, `${base}.ts`, `${base}/index.ts`].find(candidate => knownFiles.has(candidate));
}

function runTests(specs) {
  const ngCli = path.join(root, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');
  const args = [
    ngCli,
    'test',
    '--watch=false',
    '--browsers=ChromeHeadless',
    '--progress=false',
    ...specs.map(spec => `--include=${spec}`),
  ];
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
  process.exit(result.status ?? 1);
}

function collectFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === 'node_modules' ? [] : collectFiles(fullPath);
    }
    return [fullPath];
  });
}

function toRepoPath(file) {
  return path.relative(root, file).split(path.sep).join('/');
}

function isSpec(file) {
  return file.endsWith(SPEC_SUFFIX);
}

function git(...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' });
}
