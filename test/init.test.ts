import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { hasClientDependency, installClientPackage } from '../src/commands/init.ts'
import type { PackageInstallRunner } from '../src/commands/init.ts'

const CLIENT_SPEC = 'github:Aqutter/aqutter-js#3f250d6d9c09c48a9c0cfd7e783b8c2a884734fe'

let root: string

const writeJson = (filename: string, data: unknown): string => {
  const path = join(root, filename)
  writeFileSync(path, JSON.stringify(data, null, 2))
  return path
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'aqutter-init-'))
})

afterEach(() => {
  rmSync(root, { recursive: true, force: true })
})

describe('hasClientDependency', () => {
  it('returns true when @aqutter/aqutter is in dependencies or devDependencies', () => {
    const depFile = writeJson('package.json', { dependencies: { '@aqutter/aqutter': CLIENT_SPEC } })
    expect(hasClientDependency(depFile)).toBe(true)

    const devDepFile = writeJson('package.json', { devDependencies: { '@aqutter/aqutter': CLIENT_SPEC } })
    expect(hasClientDependency(devDepFile)).toBe(true)
  })

  it('returns false when missing, unreadable, or malformed JSON', () => {
    expect(hasClientDependency(join(root, 'package.json'))).toBe(false)

    const emptyFile = writeJson('package.json', { name: 'demo' })
    expect(hasClientDependency(emptyFile)).toBe(false)

    writeFileSync(join(root, 'package.json'), '{broken json')
    expect(hasClientDependency(join(root, 'package.json'))).toBe(false)
  })
})

describe('installClientPackage', () => {
  it('skips when --no-install is set', () => {
    writeJson('package.json', { name: 'demo' })
    const runner = vi.fn<PackageInstallRunner>(() => 0)

    const outcome = installClientPackage({ root, clientSpec: CLIENT_SPEC, skipInstall: true, runner })

    expect(outcome).toBe('skipped-flag')
    expect(runner).not.toHaveBeenCalled()
  })

  it('skips when package.json does not exist', () => {
    const runner = vi.fn<PackageInstallRunner>(() => 0)

    const outcome = installClientPackage({ root, clientSpec: CLIENT_SPEC, skipInstall: false, runner })

    expect(outcome).toBe('no-package-json')
    expect(runner).not.toHaveBeenCalled()
  })

  it('skips when @aqutter/aqutter is already installed', () => {
    writeJson('package.json', { dependencies: { '@aqutter/aqutter': CLIENT_SPEC } })
    const runner = vi.fn<PackageInstallRunner>(() => 0)

    const outcome = installClientPackage({ root, clientSpec: CLIENT_SPEC, skipInstall: false, runner })

    expect(outcome).toBe('already-installed')
    expect(runner).not.toHaveBeenCalled()
  })

  it('installs with detected pnpm package manager', () => {
    writeJson('package.json', { name: 'demo' })
    writeFileSync(join(root, 'pnpm-lock.yaml'), '')
    const runner = vi.fn<PackageInstallRunner>(() => 0)

    const outcome = installClientPackage({ root, clientSpec: CLIENT_SPEC, skipInstall: false, runner })

    expect(outcome).toBe('installed')
    expect(runner).toHaveBeenCalledOnce()
    expect(runner).toHaveBeenCalledWith('pnpm', ['add', CLIENT_SPEC], root)
  })

  it('falls back to npm install when no lockfile exists', () => {
    writeJson('package.json', { name: 'demo' })
    const runner = vi.fn<PackageInstallRunner>(() => 0)

    const outcome = installClientPackage({ root, clientSpec: CLIENT_SPEC, skipInstall: false, runner })

    expect(outcome).toBe('installed')
    expect(runner).toHaveBeenCalledOnce()
    expect(runner).toHaveBeenCalledWith('npm', ['install', CLIENT_SPEC], root)
  })
})
