#!/usr/bin/env node
/**
 * One-command installer for Screenshot Design Skill.
 *
 *   npx --yes github:armilkchen/screenshot-design-skill --force
 *   node scripts/install.mjs --global --agents=claude-code,codex,cursor
 *
 * Copies this skill into agent skill directories and runs npm ci so Sharp
 * is ready. Requires Node.js 22.12+ and npm.
 */

import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const thisFile = fileURLToPath(import.meta.url);
const skillRoot = resolve(dirname(thisFile), '..');
const skillName = 'screenshot-design';
const repoSlug = 'armilkchen/screenshot-design-skill';
const skipNames = new Set([
  '.git',
  'node_modules',
  '.DS_Store',
  'Thumbs.db',
  'coverage',
  '.nyc_output',
]);

const agentHomes = {
  'claude-code': [join(homedir(), '.claude', 'skills')],
  codex: [
    join(homedir(), '.agents', 'skills'),
    join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'skills'),
  ],
  cursor: [
    join(homedir(), '.agents', 'skills'),
    join(homedir(), '.cursor', 'skills'),
  ],
  universal: [join(homedir(), '.agents', 'skills')],
};

function printHelp() {
  console.log(`Screenshot Design Skill installer

Usage:
  npx --yes github:armilkchen/screenshot-design-skill --force
  node scripts/install.mjs [options]

Options:
  --global              Install for the current user (default)
  --project             Install into the current project
  --agents=<list>       Comma-separated agents: claude-code,codex,cursor,universal
                        Default: claude-code,codex,cursor
  --dir=<path>          Extra destination directory (repeatable)
  --skip-deps           Copy files only; do not run npm ci
  --force               Replace an existing installation
  -y, --yes             Accepted for npx compatibility; no effect
  -h, --help            Show this help
`);
}

function parseArgs(argv) {
  const options = {
    scope: 'global',
    agents: ['claude-code', 'codex', 'cursor'],
    dirs: [],
    skipDeps: false,
    force: false,
    help: false,
  };

  for (const arg of argv) {
    if (arg === '-h' || arg === '--help') options.help = true;
    else if (arg === '-y' || arg === '--yes') continue;
    else if (arg === '--global') options.scope = 'global';
    else if (arg === '--project') options.scope = 'project';
    else if (arg === '--skip-deps') options.skipDeps = true;
    else if (arg === '--force') options.force = true;
    else if (arg.startsWith('--agents=')) {
      options.agents = arg
        .slice('--agents='.length)
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean);
    } else if (arg.startsWith('--dir=')) {
      options.dirs.push(resolve(arg.slice('--dir='.length)));
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

function projectSkillRoots() {
  return [
    join(process.cwd(), '.claude', 'skills'),
    join(process.cwd(), '.agents', 'skills'),
    join(process.cwd(), '.cursor', 'skills'),
    join(process.cwd(), '.codex', 'skills'),
  ];
}

function destinationsFor(options) {
  const roots = new Set(options.dirs);

  if (options.scope === 'project') {
    for (const root of projectSkillRoots()) roots.add(root);
  } else {
    for (const agent of options.agents) {
      const homes = agentHomes[agent];
      if (!homes) {
        throw new Error(
          `Unknown agent "${agent}". Use: ${Object.keys(agentHomes).join(', ')}`,
        );
      }
      for (const root of homes) roots.add(root);
    }
  }

  return [...roots].map((root) => join(root, skillName));
}

function isCompleteSkill(dir) {
  return (
    existsSync(join(dir, 'SKILL.md')) &&
    existsSync(join(dir, 'package.json')) &&
    existsSync(join(dir, 'package-lock.json')) &&
    existsSync(join(dir, 'scripts', 'render.mjs'))
  );
}

function assertPackageName(dir) {
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  if (pkg.name !== skillName) {
    throw new Error(`Unexpected package name: ${pkg.name}`);
  }
}

async function resolveSourceDir() {
  if (isCompleteSkill(skillRoot)) {
    assertPackageName(skillRoot);
    return { dir: skillRoot, cleanup: null };
  }

  const staging = mkdtempSync(join(tmpdir(), 'screenshot-design-src-'));
  const zipPath = join(staging, 'repo.zip');
  const zipUrl = `https://codeload.github.com/${repoSlug}/zip/refs/heads/main`;
  const response = await fetch(zipUrl);
  if (!response.ok) {
    rmSync(staging, { recursive: true, force: true });
    throw new Error(`Download failed: HTTP ${response.status} (${zipUrl})`);
  }
  writeFileSync(zipPath, Buffer.from(await response.arrayBuffer()));

  const extractRoot = join(staging, 'extract');
  mkdirSync(extractRoot, { recursive: true });
  // Prefer PowerShell on Windows; fall back to tar elsewhere.
  let extracted = false;
  if (process.platform === 'win32') {
    const ps = spawnSync(
      'powershell.exe',
      [
        '-NoProfile',
        '-Command',
        `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${extractRoot.replace(/'/g, "''")}' -Force`,
      ],
      { stdio: 'inherit' },
    );
    extracted = ps.status === 0;
  }
  if (!extracted) {
    const tar = spawnSync('tar', ['-xf', zipPath, '-C', extractRoot], {
      stdio: 'inherit',
    });
    if (tar.status !== 0) {
      rmSync(staging, { recursive: true, force: true });
      throw new Error('Failed to extract the downloaded skill archive.');
    }
  }

  const top = readdirSync(extractRoot).find((name) =>
    statSync(join(extractRoot, name)).isDirectory(),
  );
  if (!top) {
    rmSync(staging, { recursive: true, force: true });
    throw new Error('Downloaded archive was empty.');
  }
  const dir = join(extractRoot, top);
  if (!isCompleteSkill(dir)) {
    rmSync(staging, { recursive: true, force: true });
    throw new Error('Downloaded archive did not contain the skill files.');
  }
  assertPackageName(dir);
  return {
    dir,
    cleanup: () => rmSync(staging, { recursive: true, force: true }),
  };
}

function clearDirectory(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copySkill(sourceDir, dest, force) {
  if (existsSync(dest) && !force) {
    throw new Error(
      `Already installed at ${dest}. Re-run with --force to replace it.`,
    );
  }

  mkdirSync(dirname(dest), { recursive: true });
  mkdirSync(dest, { recursive: true });
  // Clear in place so Windows does not fail when the destination is the cwd.
  clearDirectory(dest);

  for (const entry of readdirSync(sourceDir)) {
    if (skipNames.has(entry)) continue;
    cpSync(join(sourceDir, entry), join(dest, entry), {
      recursive: true,
      force: true,
    });
  }
}

function runNpmCi(dest) {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const args = existsSync(join(dest, 'package-lock.json'))
    ? ['ci', '--include=optional']
    : ['install', '--include=optional'];
  const result = spawnSync(npm, args, {
    cwd: dest,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: process.env,
  });
  if (result.status !== 0) {
    throw new Error(`${args[0] === 'ci' ? 'npm ci' : 'npm install'} failed in ${dest}`);
  }
}

function uniqueResolvedPaths(paths) {
  const seen = new Set();
  const unique = [];
  for (const path of paths) {
    const key = resolve(path).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(path);
  }
  return unique;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const destinations = uniqueResolvedPaths(destinationsFor(options));
  if (destinations.length === 0) {
    throw new Error('No install destinations resolved.');
  }

  const source = await resolveSourceDir();
  try {
    console.log(`Installing ${skillName} from ${source.dir}`);
    for (const dest of destinations) {
      console.log(`→ ${dest}`);
      copySkill(source.dir, dest, options.force);
      if (!options.skipDeps) {
        console.log('  npm ci');
        runNpmCi(dest);
      }
    }
  } finally {
    source.cleanup?.();
  }

  console.log(`
Done. Open a new agent session, then try:

  使用 screenshot-design，帮我把这张截图美化一下，不添加文字。

Or:
  $screenshot-design /screenshot-design
`);
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : '';
if (invokedPath && resolve(thisFile) === invokedPath) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
