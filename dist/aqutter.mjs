#!/usr/bin/env node
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/config.ts
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
var CONFIG_FILE, FRAMEWORKS, ENVIRONMENT_NAME, DEFAULT_CONFIG, ConfigError, isRecord, findProjectRoot, parseConfig, WEB_COMMAND_KEYS, validateWebCommands, validateEnvironments, validateWebFramework, effectiveWeb, createProject, loadProject;
var init_config = __esm({
  "src/config.ts"() {
    "use strict";
    CONFIG_FILE = "aqutter.config.json";
    FRAMEWORKS = ["nuxt", "vite", "next", "custom"];
    ENVIRONMENT_NAME = /^[a-z][a-z0-9-]*$/;
    DEFAULT_CONFIG = {
      appDir: "aqutter",
      envDir: ".env",
      defaultDevEnv: ".env/.env.dev",
      defaultProdEnv: ".env/.env.prod",
      defaultPort: 3e3,
      artifactsDir: "artifacts",
      artifactName: "app",
      web: { framework: "vite" },
      environments: {},
      shell: {},
      plugins: []
    };
    ConfigError = class extends Error {
      constructor(message) {
        super(message);
        this.name = "ConfigError";
      }
    };
    isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
    findProjectRoot = (cwd) => {
      let dir = resolve(cwd);
      for (; ; ) {
        if (existsSync(join(dir, CONFIG_FILE))) {
          return dir;
        }
        const parent = dirname(dir);
        if (parent === dir) {
          return null;
        }
        dir = parent;
      }
    };
    parseConfig = (raw) => {
      if (!isRecord(raw)) {
        throw new ConfigError(`${CONFIG_FILE} \u5FC5\u9808\u662F JSON \u7269\u4EF6\u3002`);
      }
      const web = isRecord(raw.web) ? raw.web : {};
      const shell = isRecord(raw.shell) ? raw.shell : {};
      const merged = {
        ...DEFAULT_CONFIG,
        ...raw,
        web: { ...DEFAULT_CONFIG.web, ...web, frameworkExplicit: web.framework !== void 0 },
        environments: isRecord(raw.environments) ? raw.environments : {},
        shell: { ...DEFAULT_CONFIG.shell, ...shell }
      };
      if (raw.environments !== void 0 && !isRecord(raw.environments)) {
        throw new ConfigError("environments \u5FC5\u9808\u662F\u7269\u4EF6\uFF08\u540D\u7A31 \u2192 \u8A2D\u5B9A\uFF09\u3002");
      }
      if (!FRAMEWORKS.includes(merged.web.framework)) {
        throw new ConfigError(`web.framework \u5FC5\u9808\u662F ${FRAMEWORKS.join(" / ")}\uFF08\u76EE\u524D\uFF1A${String(merged.web.framework)}\uFF09\u3002`);
      }
      validateWebFramework(merged.web, "web");
      validateWebCommands(merged.web, "web");
      validateEnvironments(merged);
      if (!Array.isArray(merged.plugins)) {
        throw new ConfigError("plugins \u5FC5\u9808\u662F\u9663\u5217\u3002");
      }
      if (!Number.isInteger(merged.defaultPort) || merged.defaultPort < 1 || merged.defaultPort > 65535) {
        throw new ConfigError(`defaultPort \u5FC5\u9808\u662F 1\u201365535 \u7684\u6574\u6578\uFF08\u76EE\u524D\uFF1A${String(merged.defaultPort)}\uFF09\u3002`);
      }
      for (const key of ["appDir", "envDir", "defaultDevEnv", "defaultProdEnv", "artifactsDir", "artifactName"]) {
        if (typeof merged[key] !== "string" || merged[key] === "") {
          throw new ConfigError(`${key} \u5FC5\u9808\u662F\u975E\u7A7A\u5B57\u4E32\u3002`);
        }
      }
      return merged;
    };
    WEB_COMMAND_KEYS = ["devCommand", "buildCommand", "prepareCommand"];
    validateWebCommands = (web, where) => {
      for (const key of WEB_COMMAND_KEYS) {
        const value = web[key];
        if (value !== void 0 && (typeof value !== "string" || value.trim() === "")) {
          throw new ConfigError(`${where}.${key} \u5FC5\u9808\u662F\u975E\u7A7A\u5B57\u4E32\u3002`);
        }
      }
      if (web.outputDir !== void 0 && (typeof web.outputDir !== "string" || web.outputDir === "")) {
        throw new ConfigError(`${where}.outputDir \u5FC5\u9808\u662F\u975E\u7A7A\u5B57\u4E32\u3002`);
      }
      if (web.cleanDirs !== void 0 && (!Array.isArray(web.cleanDirs) || web.cleanDirs.some((dir) => typeof dir !== "string" || dir === ""))) {
        throw new ConfigError(`${where}.cleanDirs \u5FC5\u9808\u662F\u975E\u7A7A\u5B57\u4E32\u9663\u5217\u3002`);
      }
      if (web.framework !== void 0 && !FRAMEWORKS.includes(web.framework)) {
        throw new ConfigError(`${where}.framework \u5FC5\u9808\u662F ${FRAMEWORKS.join(" / ")}\uFF08\u76EE\u524D\uFF1A${String(web.framework)}\uFF09\u3002`);
      }
    };
    validateEnvironments = (config) => {
      for (const [name, environment] of Object.entries(config.environments)) {
        if (!ENVIRONMENT_NAME.test(name)) {
          throw new ConfigError(`environments \u7684\u540D\u7A31\u300C${name}\u300D\u4E0D\u5408\u6CD5\uFF1A\u9808\u70BA\u5C0F\u5BEB\u5B57\u6BCD\u958B\u982D\uFF0C\u5176\u5F8C\u70BA\u5C0F\u5BEB\u5B57\u6BCD\u3001\u6578\u5B57\u6216\u9023\u5B57\u865F\u3002`);
        }
        if (!isRecord(environment)) {
          throw new ConfigError(`environments.${name} \u5FC5\u9808\u662F\u7269\u4EF6\u3002`);
        }
        for (const key of ["envFile", "flavor", "signing"]) {
          const value = environment[key];
          if (value !== void 0 && (typeof value !== "string" || value === "")) {
            throw new ConfigError(`environments.${name}.${key} \u5FC5\u9808\u662F\u975E\u7A7A\u5B57\u4E32\u3002`);
          }
        }
        if (environment.web !== void 0) {
          if (!isRecord(environment.web)) {
            throw new ConfigError(`environments.${name}.web \u5FC5\u9808\u662F\u7269\u4EF6\u3002`);
          }
          validateWebCommands(environment.web, `environments.${name}.web`);
        }
      }
    };
    validateWebFramework = (web, where) => {
      const dev = web.devCommand ?? web.custom?.dev;
      const build = web.buildCommand ?? web.custom?.generate;
      const usesCommands = web.devCommand !== void 0 || web.buildCommand !== void 0 || web.custom !== void 0;
      const needsAll = web.framework === "custom" || usesCommands && web.frameworkExplicit === false;
      if (needsAll && (!dev || !build || !web.outputDir)) {
        throw new ConfigError(
          web.framework === "custom" ? `${where}.framework \u70BA custom \u6642\uFF0C\u5FC5\u9808\u63D0\u4F9B\u958B\u767C\u6307\u4EE4\uFF08devCommand\uFF09\u3001\u6253\u5305\u6307\u4EE4\uFF08buildCommand\uFF09\u8207 outputDir\uFF08\u975C\u614B\u7522\u7269\u76EE\u9304\uFF09\u3002` : `${where} \u7528\u4E86 devCommand / buildCommand \u537B\u6C92\u6709\u5BEB framework\uFF1A\u6C92\u6709\u6846\u67B6\u9810\u8A2D\u53EF\u4F9D\u8CF4\uFF0C\u5FC5\u9808\u540C\u6642\u63D0\u4F9B devCommand\u3001buildCommand \u8207 outputDir\uFF08\u6216\u6539\u5BEB framework \u53D6\u5F97\u9810\u8A2D\u503C\uFF09\u3002`
        );
      }
    };
    effectiveWeb = (config, environmentName) => {
      const overrides = environmentName ? config.environments[environmentName]?.web : void 0;
      return overrides ? { ...config.web, ...overrides, frameworkExplicit: config.web.frameworkExplicit || overrides.framework !== void 0 } : config.web;
    };
    createProject = (root, config) => {
      const appDir = resolve(root, config.appDir);
      const seedDir = join(appDir, "assets", "seed");
      return {
        root,
        config,
        appDir,
        artifactsDir: resolve(root, config.artifactsDir),
        seedDir,
        seedBundle: join(seedDir, "web-bundle.zip"),
        seedVersion: join(seedDir, "seed-version.json")
      };
    };
    loadProject = (cwd) => {
      const root = findProjectRoot(cwd);
      if (root === null) {
        throw new ConfigError(`\u627E\u4E0D\u5230 ${CONFIG_FILE}\u3002\u8ACB\u5728\u5C08\u6848\u6839\u76EE\u9304\u57F7\u884C \`aqutter init\`\u3002`);
      }
      const file = join(root, CONFIG_FILE);
      let raw;
      try {
        raw = JSON.parse(readFileSync(file, "utf8"));
      } catch (error) {
        throw new ConfigError(`${CONFIG_FILE} \u4E0D\u662F\u5408\u6CD5\u7684 JSON\uFF1A${error.message}`);
      }
      return createProject(root, parseConfig(raw));
    };
  }
});

// package.json
var package_default;
var init_package = __esm({
  "package.json"() {
    package_default = {
      name: "@aqutter/aqutter-cli",
      version: "0.0.0",
      description: "Aqutter CLI\uFF1A\u628A\u65E2\u6709\u7DB2\u9801\u5C08\u6848\u63A5\u4E0A Aqutter \u6BBC\uFF0C\u63D0\u4F9B dev / build / seed / flavor / \u7C3D\u7AE0 \u7B49\u6307\u4EE4\u3002",
      type: "module",
      license: "Apache-2.0",
      homepage: "https://github.com/Aqutter/aqutter-cli#readme",
      repository: {
        type: "git",
        url: "git+https://github.com/Aqutter/aqutter-cli.git"
      },
      bugs: {
        url: "https://github.com/Aqutter/aqutter-cli/issues"
      },
      bin: {
        aqutter: "./dist/aqutter.mjs"
      },
      files: [
        "dist",
        "template"
      ],
      engines: {
        node: ">=20"
      },
      scripts: {
        build: "node scripts/build.mjs",
        "manifest:sync": "node scripts/syncManifest.mjs",
        typecheck: "tsc --noEmit",
        test: "vitest run"
      },
      devDependencies: {
        "@types/node": "^22.10.0",
        esbuild: "^0.25.0",
        typescript: "^5.7.0",
        vitest: "^3.0.0"
      },
      dependencies: {
        fflate: "^0.8.2"
      }
    };
  }
});

// src/shared.ts
import { spawnSync } from "node:child_process";
import { existsSync as existsSync2, lstatSync, mkdirSync, readFileSync as readFileSync2, readdirSync, statSync } from "node:fs";
import { connect } from "node:net";
import { basename, join as join2 } from "node:path";
import readline from "node:readline";
var MIN_PORT, MAX_PORT, IS_WIN, SHORT_FLAGS, parseArgs, resolvePort, PORT_PROBE_TIMEOUT_MS, isPortInUse, waitForHttpReady, ensureSeedDir, StepFailure, createStep, resolveEnvFile, envNameOf, readAppVersion, ENTRY_KIND, walk, collectFiles, collectEntries, MASK_CHAR, PASSTHROUGH_PREFIXES, isTerminalControl, createPrompter;
var init_shared = __esm({
  "src/shared.ts"() {
    "use strict";
    MIN_PORT = 1;
    MAX_PORT = 65535;
    IS_WIN = process.platform === "win32";
    SHORT_FLAGS = { e: "env" };
    parseArgs = (argv) => {
      const positional = [];
      const flags = {};
      for (let index = 0; index < argv.length; index++) {
        const arg = argv[index];
        const long = /^--([^=]+)=(.*)$/.exec(arg);
        if (long) {
          flags[long[1]] = long[2];
          continue;
        }
        const short2 = /^-([A-Za-z])(?:=(.*))?$/.exec(arg);
        if (short2 && SHORT_FLAGS[short2[1]] !== void 0) {
          const name = SHORT_FLAGS[short2[1]];
          if (short2[2] !== void 0) {
            flags[name] = short2[2];
          } else {
            const next = argv[index + 1];
            if (next !== void 0 && !next.startsWith("-")) {
              flags[name] = next;
              index += 1;
            } else {
              flags[name] = "";
            }
          }
          continue;
        }
        positional.push(arg);
      }
      return {
        positional,
        flags
      };
    };
    resolvePort = (project, flags) => {
      if (flags.port === void 0) {
        return project.config.defaultPort;
      }
      const port = Number(flags.port);
      if (!Number.isInteger(port) || port < MIN_PORT || port > MAX_PORT) {
        return null;
      }
      return port;
    };
    PORT_PROBE_TIMEOUT_MS = 500;
    isPortInUse = async (port) => {
      const probe = (host) => new Promise((resolve7) => {
        const socket = connect({
          port,
          host
        });
        const done = (inUse) => {
          socket.destroy();
          resolve7(inUse);
        };
        socket.setTimeout(PORT_PROBE_TIMEOUT_MS, () => done(false));
        socket.once("connect", () => done(true));
        socket.once("error", () => done(false));
      });
      const results = await Promise.all([probe("127.0.0.1"), probe("::1")]);
      return results.some(Boolean);
    };
    waitForHttpReady = async (urls, options) => {
      const fetchFn = options.fetchFn ?? (async (url) => fetch(url, { signal: AbortSignal.timeout(Math.max(options.intervalMs * 4, 2e3)) }));
      const sleepFn = options.sleepFn ?? (async (ms) => new Promise((resolve7) => setTimeout(resolve7, ms)));
      const now = options.now ?? Date.now;
      const started = now();
      for (; ; ) {
        for (const url of urls) {
          try {
            const response = await fetchFn(url);
            if (response.status < 500) {
              return true;
            }
          } catch {
          }
        }
        const waited = now() - started;
        if (waited >= options.timeoutMs) {
          return false;
        }
        options.onWait?.(waited);
        await sleepFn(options.intervalMs);
      }
    };
    ensureSeedDir = (project) => {
      mkdirSync(project.seedDir, { recursive: true });
    };
    StepFailure = class extends Error {
      label;
      status;
      constructor(tag, label, status) {
        super(`[${tag}] \u6B65\u9A5F\u5931\u6557\uFF1A${label}\uFF08exit ${status ?? "signal"}\uFF09\u3002`);
        this.name = "StepFailure";
        this.label = label;
        this.status = status;
      }
    };
    createStep = (tag) => (label, command, args, cwd, secrets = [], env) => {
      const shown = args.map((arg) => secrets.includes(arg) ? "***" : arg);
      console.log(`
[${tag}] ${label}: ${command} ${shown.join(" ")}`);
      const result = spawnSync(command, args, {
        cwd,
        stdio: "inherit",
        shell: IS_WIN,
        env: env ?? process.env
      });
      if (result.status !== 0) {
        const failure = new StepFailure(tag, label, result.status);
        console.error(failure.message);
        throw failure;
      }
    };
    resolveEnvFile = (project, envPath) => {
      return existsSync2(join2(project.root, envPath)) ? envPath : null;
    };
    envNameOf = (envFile) => {
      const name = basename(envFile).replace(/^\.env\.?/, "");
      return name === "" ? null : name;
    };
    readAppVersion = (project) => {
      const pubspec = readFileSync2(join2(project.appDir, "pubspec.yaml"), "utf8");
      const match = /^version:\s*(\S+)/m.exec(pubspec);
      return match ? match[1] : null;
    };
    ENTRY_KIND = Object.freeze({
      file: "file",
      symlink: "symlink"
    });
    walk = (dir, { followSymlinks }) => {
      const entries = [];
      for (const name of readdirSync(dir)) {
        const full = join2(dir, name);
        const stats = followSymlinks ? statSync(full) : lstatSync(full);
        if (stats.isDirectory()) {
          entries.push(...walk(full, { followSymlinks }));
          continue;
        }
        entries.push({
          path: full,
          kind: stats.isSymbolicLink() ? ENTRY_KIND.symlink : ENTRY_KIND.file,
          mode: stats.mode
        });
      }
      return entries;
    };
    collectFiles = (dir) => {
      return walk(dir, { followSymlinks: true }).map((entry) => entry.path);
    };
    collectEntries = (dir) => {
      return walk(dir, { followSymlinks: false });
    };
    MASK_CHAR = "*";
    PASSTHROUGH_PREFIXES = ["\x1B[", "\r", "\n"];
    isTerminalControl = (text) => PASSTHROUGH_PREFIXES.some((prefix) => text.startsWith(prefix));
    createPrompter = ({ onClose }) => {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });
      const bufferedLines = [];
      let resolvePendingLine = null;
      rl.on("line", (line) => {
        if (resolvePendingLine === null) {
          bufferedLines.push(line);
          return;
        }
        const resolve7 = resolvePendingLine;
        resolvePendingLine = null;
        resolve7(line);
      });
      rl.on("close", () => {
        if (resolvePendingLine !== null) {
          onClose();
        }
      });
      const readLine = () => {
        const buffered = bufferedLines.shift();
        if (buffered !== void 0) {
          return Promise.resolve(buffered);
        }
        return new Promise((resolve7) => {
          resolvePendingLine = resolve7;
        });
      };
      let masked = false;
      const writeToOutput = rl._writeToOutput.bind(rl);
      rl._writeToOutput = (text) => {
        if (!masked || isTerminalControl(text)) {
          writeToOutput(text);
          return;
        }
        const prompt = rl.getPrompt();
        const visible = text.startsWith(prompt) ? prompt : "";
        writeToOutput(visible + MASK_CHAR.repeat(text.length - visible.length));
      };
      const ask = async (label, { secret = false } = {}) => {
        rl.setPrompt(label);
        rl.prompt();
        masked = secret;
        const answer = await readLine();
        masked = false;
        return secret ? answer : answer.trim();
      };
      const askWithDefault = async (label, defaultValue) => {
        const answer = await ask(`${label} [${defaultValue}]\uFF1A`);
        return answer === "" ? defaultValue : answer;
      };
      const askRequired = async (label) => {
        for (; ; ) {
          const answer = await ask(`${label}\uFF08\u5FC5\u586B\uFF09\uFF1A`);
          if (answer !== "") {
            return answer;
          }
          console.log("  \u6B64\u6B04\u4F4D\u4E0D\u53EF\u7A7A\u767D\uFF0C\u8ACB\u91CD\u65B0\u8F38\u5165\u3002");
        }
      };
      const askSecret = (label) => ask(label, { secret: true });
      const askYesNo = async (label) => {
        for (; ; ) {
          const answer = (await ask(`${label} (y/N)\uFF1A`)).toLowerCase();
          if (answer === "y" || answer === "yes") {
            return true;
          }
          if (answer === "" || answer === "n" || answer === "no") {
            return false;
          }
        }
      };
      return {
        ask,
        askWithDefault,
        askRequired,
        askSecret,
        askYesNo,
        close: () => rl.close()
      };
    };
  }
});

// src/manifestSnapshot.json
var manifestSnapshot_default;
var init_manifestSnapshot = __esm({
  "src/manifestSnapshot.json"() {
    manifestSnapshot_default = {
      schema: 1,
      generatedAt: "2026-11-20T07:12:00Z",
      channels: {
        stable: "0.0.0"
      },
      releases: {
        "0.0.0": {
          status: "supported",
          flutter: {
            baseline: "3.50.0"
          },
          dart: ">=3.14.0 <4.0.0",
          shell: {
            url: "https://github.com/Aqutter/aqutter.git",
            path: "shell",
            ref: "e39621f6692c8b56e1102618ddebd6f5379dbfba"
          },
          core: {
            url: "https://github.com/Aqutter/aqutter_core.git",
            ref: "89ef85e3b6afa8d3ae50b5bc39012d60a668f024"
          },
          client: {
            spec: "github:Aqutter/aqutter-js#a4ad50629db4ae1eaa42f6c5862ae827d2919477"
          },
          cli: {
            min: "0.0.0"
          }
        }
      }
    };
  }
});

// src/manifest.ts
import { mkdirSync as mkdirSync2, readFileSync as readFileSync3, statSync as statSync2, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join as join3 } from "node:path";
var DEFAULT_MANIFEST_URL, MANIFEST_URL_ENV, SUPPORTED_SCHEMA, DEFAULT_TTL_MS, DEFAULT_TIMEOUT_MS, MAX_BYTES, ManifestError, ManifestTooNewError, VERSION, SHA, GITHUB_GIT_URL, DART_CONSTRAINT, STATUSES, isRecord2, triple, compareVersions, parseManifest, parseText, formatAge, describeSource, parseManifestFlags, readManifestFlags, loadManifest, resolveRelease, assertCliSupports, defaultCacheDir, createFileIo, manifestUrl, loadConfiguredManifest;
var init_manifest = __esm({
  "src/manifest.ts"() {
    "use strict";
    init_manifestSnapshot();
    DEFAULT_MANIFEST_URL = "https://raw.githubusercontent.com/Aqutter/aqutter/main/manifest/releases.json";
    MANIFEST_URL_ENV = "AQUTTER_MANIFEST_URL";
    SUPPORTED_SCHEMA = 1;
    DEFAULT_TTL_MS = 24 * 60 * 60 * 1e3;
    DEFAULT_TIMEOUT_MS = 15e3;
    MAX_BYTES = 1024 * 1024;
    ManifestError = class extends Error {
      constructor(message) {
        super(message);
        this.name = "ManifestError";
      }
    };
    ManifestTooNewError = class extends Error {
      constructor(schema) {
        super(`release manifest \u7684\u683C\u5F0F\u7248\u672C\u662F ${schema}\uFF0C\u9019\u652F aqutter-cli \u53EA\u652F\u63F4\u5230 ${SUPPORTED_SCHEMA}\u3002\u8ACB\u5347\u7D1A aqutter-cli\u3002`);
        this.name = "ManifestTooNewError";
      }
    };
    VERSION = /^\d+\.\d+\.\d+$/;
    SHA = /^[0-9a-f]{40}$/;
    GITHUB_GIT_URL = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\.git$/;
    DART_CONSTRAINT = /^(>=|<=|>|<)?\d+\.\d+\.\d+( (>=|<=|>|<)\d+\.\d+\.\d+)*$/;
    STATUSES = ["supported", "deprecated", "yanked"];
    isRecord2 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
    triple = (version) => {
      const match = /^(\d+)\.(\d+)\.(\d+)/.exec(version);
      return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
    };
    compareVersions = (a, b) => {
      const left = triple(a);
      const right = triple(b);
      if (!left || !right) {
        return Number.NaN;
      }
      for (let i = 0; i < 3; i += 1) {
        if (left[i] !== right[i]) {
          return left[i] - right[i];
        }
      }
      return 0;
    };
    parseManifest = (raw) => {
      if (!isRecord2(raw)) {
        throw new ManifestError("manifest \u5FC5\u9808\u662F JSON \u7269\u4EF6");
      }
      if (typeof raw.schema !== "number" || !Number.isInteger(raw.schema) || raw.schema < 1) {
        throw new ManifestError("schema \u5FC5\u9808\u662F\u6B63\u6574\u6578");
      }
      if (raw.schema > SUPPORTED_SCHEMA) {
        throw new ManifestTooNewError(raw.schema);
      }
      const problems = [];
      const text = (value, pattern, where) => {
        if (typeof value !== "string" || !pattern.test(value)) {
          problems.push(`${where} \u683C\u5F0F\u4E0D\u7B26`);
          return "";
        }
        return value;
      };
      if (typeof raw.generatedAt !== "string") {
        problems.push("generatedAt \u5FC5\u9808\u662F\u5B57\u4E32");
      }
      const channels = {};
      if (!isRecord2(raw.channels)) {
        problems.push("channels \u5FC5\u9808\u662F\u7269\u4EF6");
      } else {
        for (const [name, version] of Object.entries(raw.channels)) {
          channels[name] = text(version, VERSION, `channels.${name}`);
        }
        if (channels.stable === void 0) {
          problems.push("channels \u5FC5\u9808\u542B stable");
        }
      }
      const releases = {};
      if (!isRecord2(raw.releases) || Object.keys(raw.releases).length === 0) {
        problems.push("releases \u5FC5\u9808\u662F\u81F3\u5C11\u4E00\u7B46\u7684\u7269\u4EF6");
      } else {
        for (const [version, entry] of Object.entries(raw.releases)) {
          const where = `releases.${version}`;
          if (!VERSION.test(version)) {
            problems.push(`${where} \u7684\u9375\u4E0D\u662F X.Y.Z`);
            continue;
          }
          if (!isRecord2(entry)) {
            problems.push(`${where} \u5FC5\u9808\u662F\u7269\u4EF6`);
            continue;
          }
          const flutter = isRecord2(entry.flutter) ? entry.flutter : {};
          const shell = isRecord2(entry.shell) ? entry.shell : {};
          const core = isRecord2(entry.core) ? entry.core : {};
          const client = isRecord2(entry.client) ? entry.client : {};
          const cli = isRecord2(entry.cli) ? entry.cli : {};
          if (!STATUSES.includes(entry.status)) {
            problems.push(`${where}.status \u5FC5\u9808\u662F ${STATUSES.join("\uFF0F")}`);
          }
          if (entry.notes !== void 0 && (typeof entry.notes !== "string" || !/^https:\/\/.+/.test(entry.notes))) {
            problems.push(`${where}.notes \u5FC5\u9808\u662F https \u7DB2\u5740\uFF08\u6C92\u6709\u5C31\u7701\u7565\u8A72\u9375\uFF09`);
          }
          if (typeof client.spec !== "string" || client.spec === "") {
            problems.push(`${where}.client.spec \u5FC5\u9808\u662F\u975E\u7A7A\u5B57\u4E32`);
          }
          if (shell.path !== "shell") {
            problems.push(`${where}.shell.path \u5FC5\u9808\u662F shell`);
          }
          releases[version] = {
            status: entry.status,
            flutter: { baseline: text(flutter.baseline, VERSION, `${where}.flutter.baseline`) },
            dart: text(entry.dart, DART_CONSTRAINT, `${where}.dart`),
            shell: {
              url: text(shell.url, GITHUB_GIT_URL, `${where}.shell.url`),
              path: "shell",
              ref: text(shell.ref, SHA, `${where}.shell.ref`)
            },
            core: {
              url: text(core.url, GITHUB_GIT_URL, `${where}.core.url`),
              ref: text(core.ref, SHA, `${where}.core.ref`)
            },
            client: { spec: typeof client.spec === "string" ? client.spec : "" },
            cli: { min: text(cli.min, VERSION, `${where}.cli.min`) },
            ...typeof entry.notes === "string" ? { notes: entry.notes } : {}
          };
        }
      }
      for (const [name, version] of Object.entries(channels)) {
        if (version !== "" && releases[version] === void 0) {
          problems.push(`channels.${name} \u6307\u5411\u4E0D\u5B58\u5728\u7684 release ${version}`);
        }
      }
      if (channels.stable && releases[channels.stable] && releases[channels.stable].status !== "supported") {
        problems.push("channels.stable \u5FC5\u9808\u6307\u5411 status \u70BA supported \u7684 release");
      }
      if (problems.length > 0) {
        throw new ManifestError(problems.join("\uFF1B"));
      }
      return {
        schema: raw.schema,
        generatedAt: raw.generatedAt,
        channels,
        releases
      };
    };
    parseText = (text) => {
      let raw;
      try {
        raw = JSON.parse(text);
      } catch {
        throw new ManifestError("manifest \u4E0D\u662F\u5408\u6CD5\u7684 JSON");
      }
      return parseManifest(raw);
    };
    formatAge = (ms) => {
      const minutes = Math.floor(ms / 6e4);
      if (minutes < 1) {
        return "\u4E0D\u5230 1 \u5206\u9418";
      }
      if (minutes < 60) {
        return `${minutes} \u5206\u9418`;
      }
      const hours = Math.floor(minutes / 60);
      if (hours < 48) {
        return `${hours} \u5C0F\u6642`;
      }
      return `${Math.floor(hours / 24)} \u5929`;
    };
    describeSource = (loaded) => {
      const when = loaded.ageMs === void 0 ? null : loaded.ageMs < 6e4 ? "\u4E0D\u5230 1 \u5206\u9418\u524D\u53D6\u5F97" : `\u7D04 ${formatAge(loaded.ageMs)}\u524D\u53D6\u5F97`;
      if (loaded.source === "cache" && when !== null) {
        return `cache\uFF08${when}\uFF1B--refresh \u53EF\u5F37\u5236\u91CD\u65B0\u53D6\u5F97\uFF09`;
      }
      if (loaded.source === "stale-cache" && when !== null) {
        return `stale-cache\uFF08${when}\uFF09`;
      }
      return loaded.source;
    };
    parseManifestFlags = (argv) => {
      const offline = argv.includes("--offline");
      const refresh = argv.includes("--refresh");
      return { offline, refresh, conflict: offline && refresh };
    };
    readManifestFlags = (argv) => {
      const flags = parseManifestFlags(argv);
      if (flags.conflict) {
        console.error("[manifest] --offline \u8207 --refresh \u4E0D\u80FD\u540C\u6642\u4F7F\u7528\uFF1A--offline \u4E0D\u9023\u7DB2\uFF0C--refresh \u5F37\u5236\u9023\u7DB2\u3002");
        process.exit(1);
      }
      return { offline: flags.offline, refresh: flags.refresh };
    };
    loadManifest = async (options) => {
      const ttlMs = options.ttlMs ?? DEFAULT_TTL_MS;
      const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
      const warnings = [];
      const cached = () => {
        const entry = options.io.readCache();
        if (!entry) {
          return null;
        }
        try {
          return { manifest: parseText(entry.text), mtimeMs: entry.mtimeMs };
        } catch (error) {
          if (error instanceof ManifestTooNewError) {
            throw error;
          }
          return null;
        }
      };
      const fromSnapshot = (reason) => {
        try {
          const manifest = parseManifest(options.snapshot);
          return { manifest, source: "snapshot", warnings: [...warnings, `${reason}\uFF0C\u6539\u7528\u5167\u5EFA\u7684 release manifest \u5FEB\u7167\uFF08\u53EF\u80FD\u4E0D\u662F\u6700\u65B0\uFF09\u3002`] };
        } catch (error) {
          if (error instanceof ManifestTooNewError) {
            throw error;
          }
          throw new ManifestError(`${reason}\uFF0C\u800C\u4E14\u5167\u5EFA\u5FEB\u7167\u4E5F\u4E0D\u53EF\u7528\uFF1A${error.message}`);
        }
      };
      const cache = cached();
      const ageOf = (entry) => Math.max(0, options.io.now() - entry.mtimeMs);
      if (options.offline) {
        if (cache) {
          return { manifest: cache.manifest, source: "cache", warnings, ageMs: ageOf(cache) };
        }
        return fromSnapshot("\u96E2\u7DDA\u4E14\u6C92\u6709\u5FEB\u53D6");
      }
      if (!options.refresh && cache && options.io.now() - cache.mtimeMs < ttlMs) {
        return { manifest: cache.manifest, source: "cache", warnings, ageMs: ageOf(cache) };
      }
      let failure;
      try {
        const text = await options.io.fetchText(options.url, timeoutMs);
        const manifest = parseText(text);
        options.io.writeCache(text);
        return { manifest, source: "network", warnings };
      } catch (error) {
        if (error instanceof ManifestTooNewError) {
          throw error;
        }
        failure = `\u7121\u6CD5\u53D6\u5F97 release manifest\uFF08${error.message}\uFF09`;
      }
      if (cache) {
        warnings.push(`${failure}\uFF0C\u6539\u7528\u904E\u671F\u7684\u672C\u6A5F\u5FEB\u53D6\u3002`);
        return { manifest: cache.manifest, source: "stale-cache", warnings, ageMs: ageOf(cache) };
      }
      return fromSnapshot(failure);
    };
    resolveRelease = (manifest, requested) => {
      const version = requested ?? manifest.channels.stable;
      const release = manifest.releases[version];
      if (!release) {
        throw new ManifestError(`\u627E\u4E0D\u5230\u7248\u672C ${version}\u3002\u53EF\u7528\u7248\u672C\uFF1A${Object.keys(manifest.releases).join("\u3001")}`);
      }
      if (release.status === "yanked") {
        throw new ManifestError(`\u7248\u672C ${version} \u5DF2\u64A4\u56DE\uFF08yanked\uFF09\uFF0C\u4E0D\u80FD\u4F7F\u7528\u3002${release.notes ? `\u8AAA\u660E\uFF1A${release.notes}` : ""}`.trim());
      }
      return { version, release };
    };
    assertCliSupports = (release, cliVersion) => {
      if (compareVersions(cliVersion, release.cli.min) < 0) {
        throw new ManifestError(`\u9019\u500B\u6846\u67B6\u7248\u672C\u9700\u8981 aqutter-cli ${release.cli.min} \u4EE5\u4E0A\uFF08\u76EE\u524D ${cliVersion}\uFF09\u3002\u8ACB\u5347\u7D1A aqutter-cli\u3002`);
      }
    };
    defaultCacheDir = (env = process.env, platform = process.platform) => {
      if (platform === "win32") {
        return join3(env.LOCALAPPDATA ?? join3(homedir(), "AppData", "Local"), "aqutter");
      }
      return join3(env.XDG_CACHE_HOME ?? join3(homedir(), ".cache"), "aqutter");
    };
    createFileIo = (cacheDir = defaultCacheDir()) => {
      const file = join3(cacheDir, "releases.json");
      return {
        now: () => Date.now(),
        fetchText: async (url, timeoutMs) => {
          if (!url.startsWith("https://")) {
            throw new Error("\u53EA\u63A5\u53D7 https \u7DB2\u5740");
          }
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), timeoutMs);
          try {
            const response = await fetch(url, { signal: controller.signal, headers: { accept: "application/json" } });
            if (!response.ok) {
              throw new Error(`HTTP ${response.status}`);
            }
            const text = await response.text();
            if (text.length > MAX_BYTES) {
              throw new Error("\u5167\u5BB9\u904E\u5927");
            }
            return text;
          } catch (error) {
            if (controller.signal.aborted) {
              throw new Error(`\u903E\u6642\uFF08${timeoutMs / 1e3} \u79D2\uFF09`);
            }
            throw error;
          } finally {
            clearTimeout(timer);
          }
        },
        readCache: () => {
          try {
            return { text: readFileSync3(file, "utf8"), mtimeMs: statSync2(file).mtimeMs };
          } catch {
            return null;
          }
        },
        writeCache: (text) => {
          try {
            mkdirSync2(cacheDir, { recursive: true });
            writeFileSync(file, text);
          } catch {
          }
        }
      };
    };
    manifestUrl = (env = process.env, projectConfig) => {
      const candidates = [env[MANIFEST_URL_ENV]];
      if (isRecord2(projectConfig) && isRecord2(projectConfig.manifest)) {
        candidates.push(projectConfig.manifest.url);
      }
      const found = candidates.find((value) => typeof value === "string" && value.startsWith("https://"));
      return found ?? DEFAULT_MANIFEST_URL;
    };
    loadConfiguredManifest = async (options) => {
      const loaded = await loadManifest({
        url: manifestUrl(process.env, options.projectConfig),
        offline: options.offline,
        refresh: options.refresh,
        snapshot: manifestSnapshot_default,
        io: createFileIo()
      });
      for (const warning of loaded.warnings) {
        console.warn(`[manifest] ${warning}`);
      }
      return loaded;
    };
  }
});

// src/native.ts
import { existsSync as existsSync3, readFileSync as readFileSync4 } from "node:fs";
import { join as join4 } from "node:path";
var selectFeatures, collectRequirements, readIfExists, escapeRegExp, plistHasKey, manifestHasPermission, findNativeGaps;
var init_native = __esm({
  "src/native.ts"() {
    "use strict";
    selectFeatures = (descriptor, requested) => {
      const available = Object.keys(descriptor.native?.features ?? {});
      if (requested === void 0) {
        return available;
      }
      if (available.length === 0) {
        throw new Error(`plugin\u300C${descriptor.id}\u300D\u6C92\u6709\u5BA3\u544A\u4EFB\u4F55\u539F\u751F\u529F\u80FD\uFF0C\u4E0D\u80FD\u6307\u5B9A --features\u3002`);
      }
      const unknown = requested.filter((name) => !available.includes(name));
      if (unknown.length > 0) {
        throw new Error(`plugin\u300C${descriptor.id}\u300D\u6C92\u6709\u529F\u80FD\uFF1A${unknown.join("\u3001")}\u3002\u53EF\u7528\u7684\u529F\u80FD\uFF1A${available.join("\u3001")}\u3002`);
      }
      return requested;
    };
    collectRequirements = (descriptor, features) => {
      const result = { permissions: [], ios: {}, macos: {}, notes: [] };
      for (const name of features) {
        const feature = descriptor.native?.features[name];
        if (feature === void 0) {
          continue;
        }
        for (const permission of feature.android?.permissions ?? []) {
          const existing = result.permissions.find((item) => item.name === permission.name);
          if (existing === void 0) {
            result.permissions.push({ ...permission });
          } else if (permission.maxSdkVersion === void 0 || existing.maxSdkVersion === void 0) {
            delete existing.maxSdkVersion;
          } else {
            existing.maxSdkVersion = Math.max(existing.maxSdkVersion, permission.maxSdkVersion);
          }
        }
        Object.assign(result.ios, feature.ios?.infoPlist);
        Object.assign(result.macos, feature.macos?.infoPlist);
        if (feature.note !== void 0) {
          result.notes.push(feature.note);
        }
      }
      return result;
    };
    readIfExists = (file) => existsSync3(file) ? readFileSync4(file, "utf8") : null;
    escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    plistHasKey = (plist, key) => {
      return new RegExp(`<key>${escapeRegExp(key)}</key>\\s*<string>\\s*[^<\\s][^<]*</string>`).test(plist);
    };
    manifestHasPermission = (manifest, name) => {
      return new RegExp(`<uses-permission[^>]*android:name\\s*=\\s*"${escapeRegExp(name)}"`).test(manifest);
    };
    findNativeGaps = (project, requirements) => {
      const gaps = [];
      const manifest = readIfExists(join4(project.appDir, "android", "app", "src", "main", "AndroidManifest.xml"));
      if (manifest !== null) {
        for (const permission of requirements.permissions) {
          if (!manifestHasPermission(manifest, permission.name)) {
            const max2 = permission.maxSdkVersion === void 0 ? "" : ` android:maxSdkVersion="${permission.maxSdkVersion}"`;
            gaps.push({ text: `AndroidManifest.xml \u7F3A <uses-permission android:name="${permission.name}"${max2} />` });
          }
        }
      }
      for (const platform of ["ios", "macos"]) {
        const plist = readIfExists(join4(project.appDir, platform, "Runner", "Info.plist"));
        if (plist === null) {
          continue;
        }
        for (const [key, text] of Object.entries(requirements[platform])) {
          if (!plistHasKey(plist, key)) {
            gaps.push({ text: `${platform}/Runner/Info.plist \u7F3A ${key}\uFF08\u5EFA\u8B70\u6587\u5B57\uFF1A${text}\uFF09` });
          }
        }
      }
      return gaps;
    };
  }
});

// src/versioning.ts
var SHELL_PACKAGE, LOCKED_PACKAGES, NPM_PACKAGES, eolOf, splitLines, indentOf, bodyRange, findLine, scalar, valueOf, parsePubspec, rewritePubspec, parseFvmrc, rewriteFvmrc, LEGACY_CLI_SPEC, CURRENT_CLI_SPEC, CLIENT_GITHUB_SPEC, classifyCliSpec, isClientGithubSpec, cliInstallSpec, readNpmSpecs, rewritePackageJson, parseLock, lowerBound, satisfies, detectDowngrades;
var init_versioning = __esm({
  "src/versioning.ts"() {
    "use strict";
    init_manifest();
    SHELL_PACKAGE = "aqutter";
    LOCKED_PACKAGES = ["aqutter", "aqutter_core"];
    NPM_PACKAGES = ["@aqutter/aqutter", "@aqutter/aqutter-cli"];
    eolOf = (text) => text.includes("\r\n") ? "\r\n" : "\n";
    splitLines = (text) => text.split(/\r?\n/);
    indentOf = (line) => /^ */.exec(line)[0].length;
    bodyRange = (lines, start) => {
      const indent = indentOf(lines[start]);
      let end = start + 1;
      while (end < lines.length && (lines[end].trim() === "" || indentOf(lines[end]) > indent)) {
        end += 1;
      }
      return [start + 1, end];
    };
    findLine = (lines, pattern, from = 0, to = lines.length) => {
      for (let i = from; i < to; i += 1) {
        if (pattern.test(lines[i])) {
          return i;
        }
      }
      return -1;
    };
    scalar = (raw) => {
      const noComment = raw.replace(/\s+#.*$/, "").trim();
      return noComment.replace(/^(['"])(.*)\1$/, "$2");
    };
    valueOf = (line) => scalar(line.slice(line.indexOf(":") + 1));
    parsePubspec = (text) => {
      const lines = splitLines(text);
      const info = { sdk: null, flutter: null, shell: null };
      const env = findLine(lines, /^environment:\s*$/);
      if (env !== -1) {
        const [from, to] = bodyRange(lines, env);
        const sdk = findLine(lines, /^ {2}sdk:/, from, to);
        const flutter = findLine(lines, /^ {2}flutter:/, from, to);
        info.sdk = sdk === -1 ? null : valueOf(lines[sdk]);
        info.flutter = flutter === -1 ? null : valueOf(lines[flutter]);
      }
      const deps = findLine(lines, /^dependencies:\s*$/);
      if (deps !== -1) {
        const [from, to] = bodyRange(lines, deps);
        const shell = findLine(lines, new RegExp(`^ {2}${SHELL_PACKAGE}:\\s*$`), from, to);
        if (shell !== -1) {
          const [sFrom, sTo] = bodyRange(lines, shell);
          const path = findLine(lines, /^ {4}path:/, sFrom, sTo);
          const git = findLine(lines, /^ {4}git:\s*$/, sFrom, sTo);
          if (path !== -1) {
            info.shell = { kind: "path", ref: null, url: null, path: valueOf(lines[path]) };
          } else if (git !== -1) {
            const [gFrom, gTo] = bodyRange(lines, git);
            const ref = findLine(lines, /^ {6}ref:/, gFrom, gTo);
            const url = findLine(lines, /^ {6}url:/, gFrom, gTo);
            info.shell = {
              kind: "git",
              ref: ref === -1 ? null : valueOf(lines[ref]),
              url: url === -1 ? null : valueOf(lines[url]),
              path: null
            };
          }
        }
      }
      return info;
    };
    rewritePubspec = (text, target) => {
      const eol = eolOf(text);
      const lines = splitLines(text);
      const changes = [];
      const quoted = (value) => `'${value}'`;
      const setEnv = (key, value) => {
        const env = findLine(lines, /^environment:\s*$/);
        if (env === -1) {
          return;
        }
        const [from, to] = bodyRange(lines, env);
        const at = findLine(lines, new RegExp(`^ {2}${key}:`), from, to);
        const wanted = `  ${key}: ${quoted(value)}`;
        if (at === -1) {
          let last = to - 1;
          while (last > from && lines[last].trim() === "") {
            last -= 1;
          }
          lines.splice(last + 1, 0, wanted);
          changes.push(`environment.${key}: \uFF08\u65B0\u589E\uFF09\u2192 ${value}`);
          return;
        }
        const current = valueOf(lines[at]);
        if (current !== value) {
          lines[at] = wanted;
          changes.push(`environment.${key}: ${current} \u2192 ${value}`);
        }
      };
      setEnv("sdk", target.sdk);
      setEnv("flutter", target.flutter);
      if (target.shellRef !== null) {
        const deps = findLine(lines, /^dependencies:\s*$/);
        if (deps !== -1) {
          const [from, to] = bodyRange(lines, deps);
          const shell = findLine(lines, new RegExp(`^ {2}${SHELL_PACKAGE}:\\s*$`), from, to);
          if (shell !== -1) {
            const [sFrom, sTo] = bodyRange(lines, shell);
            const git = findLine(lines, /^ {4}git:\s*$/, sFrom, sTo);
            if (git !== -1) {
              const [gFrom, gTo] = bodyRange(lines, git);
              const ref = findLine(lines, /^ {6}ref:/, gFrom, gTo);
              if (ref !== -1) {
                const current = valueOf(lines[ref]);
                if (current !== target.shellRef && current !== target.shellTag) {
                  lines[ref] = `      ref: ${target.shellRef}`;
                  changes.push(`${SHELL_PACKAGE} ref: ${current} \u2192 ${target.shellRef}`);
                }
              }
            }
          }
        }
      }
      return { text: lines.join(eol), changes };
    };
    parseFvmrc = (text) => {
      try {
        const value = JSON.parse(text).flutter;
        return typeof value === "string" && value !== "" ? value : null;
      } catch {
        return null;
      }
    };
    rewriteFvmrc = (text, version) => {
      let data = {};
      if (text !== null && text.trim() !== "") {
        try {
          const parsed = JSON.parse(text);
          if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
            return null;
          }
          data = parsed;
        } catch {
          return null;
        }
      }
      if (data.flutter === version) {
        return { text, changed: false };
      }
      return { text: `${JSON.stringify({ ...data, flutter: version }, null, 2)}
`, changed: true };
    };
    LEGACY_CLI_SPEC = /^github:Aqutter\/aqutter#[^&]+&path:\/cli$/;
    CURRENT_CLI_SPEC = /^github:Aqutter\/aqutter-cli(#.+)?$/;
    CLIENT_GITHUB_SPEC = /^github:Aqutter\/aqutter-js#[^&\s]+$/;
    classifyCliSpec = (spec) => {
      if (LEGACY_CLI_SPEC.test(spec)) {
        return "legacy";
      }
      return CURRENT_CLI_SPEC.test(spec) ? "current" : "other";
    };
    isClientGithubSpec = (spec) => CLIENT_GITHUB_SPEC.test(spec);
    cliInstallSpec = (version) => `github:Aqutter/aqutter-cli#${version}`;
    readNpmSpecs = (text) => {
      let json;
      try {
        json = JSON.parse(text);
      } catch {
        return [];
      }
      const specs = [];
      for (const group of [json.dependencies, json.devDependencies]) {
        for (const name of NPM_PACKAGES) {
          const spec = group?.[name];
          if (typeof spec === "string") {
            specs.push({ name, spec });
          }
        }
      }
      return specs;
    };
    rewritePackageJson = (text, target) => {
      const changes = [];
      const replaceValue = (name, decide) => {
        const pattern = new RegExp(`("${name}"\\s*:\\s*")([^"]*)(")`, "g");
        text = text.replace(pattern, (whole, head, current, tail) => {
          const next = decide(current);
          if (next === null || next === current) {
            return whole;
          }
          changes.push(`${name}: ${current} \u2192 ${next}`);
          return `${head}${next}${tail}`;
        });
      };
      replaceValue("@aqutter/aqutter", (current) => isClientGithubSpec(current) ? target.clientSpec : null);
      replaceValue("@aqutter/aqutter-cli", (current) => classifyCliSpec(current) === "legacy" ? target.cliSpec : null);
      return { text, changes };
    };
    parseLock = (text) => {
      const lines = splitLines(text);
      const result = {};
      const packages = findLine(lines, /^packages:\s*$/);
      if (packages === -1) {
        return result;
      }
      const [from, to] = bodyRange(lines, packages);
      for (let i = from; i < to; i += 1) {
        const header = /^ {2}([A-Za-z0-9_]+):\s*$/.exec(lines[i]);
        if (!header) {
          continue;
        }
        const [bFrom, bTo] = bodyRange(lines, i);
        const read = (key) => {
          const at = findLine(lines, new RegExp(`^ {6}${key}:`), bFrom, bTo);
          return at === -1 ? null : valueOf(lines[at]);
        };
        const resolvedRef = read("resolved-ref");
        const url = read("url");
        const ref = read("ref");
        if (resolvedRef && url && ref) {
          result[header[1]] = { url, ref, resolvedRef };
        }
      }
      return result;
    };
    lowerBound = (constraint) => {
      const match = />=(\d+\.\d+\.\d+)/.exec(constraint);
      return match ? match[1] : null;
    };
    satisfies = (version, constraint) => {
      const parse = (value) => {
        const match = /^(\d+)\.(\d+)\.(\d+)/.exec(value);
        return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
      };
      const compare = (a, b) => {
        for (let i = 0; i < 3; i += 1) {
          if (a[i] !== b[i]) {
            return a[i] - b[i];
          }
        }
        return 0;
      };
      const v = parse(version);
      if (!v) {
        return null;
      }
      const parts = constraint.trim().split(/\s+/);
      let ok = true;
      for (const part of parts) {
        const match = /^(>=|<=|>|<|=)?(\d+\.\d+\.\d+)$/.exec(part);
        if (!match) {
          return null;
        }
        const bound = parse(match[2]);
        const cmp = compare(v, bound);
        const op = match[1] ?? "=";
        const pass = op === ">=" ? cmp >= 0 : op === "<=" ? cmp <= 0 : op === ">" ? cmp > 0 : op === "<" ? cmp < 0 : cmp === 0;
        ok = ok && pass;
      }
      return ok;
    };
    detectDowngrades = (input, expected) => {
      const found = [];
      const check = (what, from, to) => {
        if (from !== null && to !== null && compareVersions(to, from) < 0) {
          found.push({ what, from, to });
        }
      };
      const info = parsePubspec(input.pubspec);
      check("pubspec.yaml environment.flutter", info.flutter === null ? null : lowerBound(info.flutter), lowerBound(expected.flutter));
      check("pubspec.yaml environment.sdk", info.sdk === null ? null : lowerBound(info.sdk), lowerBound(expected.sdk));
      if (input.fvmrc !== null) {
        check(".fvmrc flutter", parseFvmrc(input.fvmrc), expected.flutterVersion);
      }
      return found;
    };
  }
});

// src/semverRange.ts
var RANGE, rangeToConstraint, satisfiesRange;
var init_semverRange = __esm({
  "src/semverRange.ts"() {
    "use strict";
    init_versioning();
    RANGE = /^([\^~])?(\d+)\.(\d+)\.(\d+)$/;
    rangeToConstraint = (range) => {
      const match = RANGE.exec(range.trim());
      if (!match) {
        return null;
      }
      const [, op, major, minor, patch] = match;
      const [a, b, c] = [Number(major), Number(minor), Number(patch)];
      const base = `${a}.${b}.${c}`;
      if (op === void 0) {
        return `=${base}`;
      }
      if (op === "~") {
        return `>=${base} <${a}.${b + 1}.0`;
      }
      if (a > 0) {
        return `>=${base} <${a + 1}.0.0`;
      }
      return b > 0 ? `>=${base} <0.${b + 1}.0` : `>=${base} <0.0.${c + 1}`;
    };
    satisfiesRange = (version, range) => {
      const constraint = rangeToConstraint(range);
      return constraint === null ? null : satisfies(version, constraint);
    };
  }
});

// src/plugins.ts
import { existsSync as existsSync4, mkdirSync as mkdirSync3, readFileSync as readFileSync5, writeFileSync as writeFileSync2 } from "node:fs";
import { join as join5, relative } from "node:path";
var PLUGIN_DESCRIPTOR_FILE, PLUGIN_ID_PATTERN, PUBSPEC_BEGIN, PUBSPEC_END, PLUGINS_DART_FILE, DART_PACKAGE_PATTERN, DART_CLASS_PATTERN, parseDescriptor, parseRequires, FEATURE_PATTERN, parseInfoPlist, parseNative, importOf, pluginFileName, pluginFactoryName, renderPluginFile, renderPluginsDart, pluginsDir, pluginFilePath, scaffoldPluginFiles, renderPubspecBlock, applyPubspecBlock, syncPlugins, updateConfigPlugins, readInstalledDescriptor, readInstalledVersion, findRequireProblems;
var init_plugins = __esm({
  "src/plugins.ts"() {
    "use strict";
    init_config();
    init_semverRange();
    PLUGIN_DESCRIPTOR_FILE = "aqutter-plugin.json";
    PLUGIN_ID_PATTERN = /^[a-z][a-z0-9-]*$/;
    PUBSPEC_BEGIN = "  # aqutter-plugins:begin\uFF08\u7531 `aqutter plugin` \u7DAD\u8B77\uFF0C\u8ACB\u52FF\u624B\u6539\uFF09";
    PUBSPEC_END = "  # aqutter-plugins:end";
    PLUGINS_DART_FILE = "aqutter_plugins.dart";
    DART_PACKAGE_PATTERN = /^[a-z][a-z0-9_]*$/;
    DART_CLASS_PATTERN = /^[A-Z][A-Za-z0-9_]*$/;
    parseDescriptor = (raw, source) => {
      const fail11 = (reason) => {
        throw new Error(`${source} \u4E0D\u5408\u6CD5\uFF1A${reason}`);
      };
      if (typeof raw !== "object" || raw === null) {
        return fail11("\u5FC5\u9808\u662F JSON \u7269\u4EF6");
      }
      const value = raw;
      if (value.schema !== 1) {
        fail11("schema \u5FC5\u9808\u70BA 1");
      }
      if (typeof value.id !== "string" || !PLUGIN_ID_PATTERN.test(value.id)) {
        fail11(`id \u5FC5\u9808\u7B26\u5408 ${PLUGIN_ID_PATTERN}`);
      }
      const dart = value.dart;
      if (typeof dart !== "object" || dart === null) {
        return fail11("\u7F3A\u5C11 dart \u5340\u584A");
      }
      if (typeof dart.package !== "string" || !DART_PACKAGE_PATTERN.test(dart.package)) {
        fail11("dart.package \u5FC5\u9808\u662F Dart \u5957\u4EF6\u540D\uFF08\u5C0F\u5BEB snake_case\uFF09");
      }
      if (typeof dart.class !== "string" || !DART_CLASS_PATTERN.test(dart.class)) {
        fail11("dart.class \u5FC5\u9808\u662F Dart \u985E\u5225\u540D");
      }
      if (dart.import !== void 0 && typeof dart.import !== "string") {
        fail11("dart.import \u5FC5\u9808\u662F\u5B57\u4E32");
      }
      return {
        schema: 1,
        id: value.id,
        dart: {
          package: dart.package,
          class: dart.class,
          ...dart.import === void 0 ? {} : { import: dart.import }
        },
        ...value.native === void 0 ? {} : { native: parseNative(value.native, fail11) },
        ...value.requires === void 0 ? {} : { requires: parseRequires(value.requires, fail11) }
      };
    };
    parseRequires = (raw, fail11) => {
      if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
        return fail11("requires \u5FC5\u9808\u662F\u7269\u4EF6\uFF08npm \u5957\u4EF6\u540D \u2192 \u7248\u672C\u7BC4\u570D\uFF09");
      }
      for (const [name, range] of Object.entries(raw)) {
        if (name.length === 0) {
          fail11("requires \u7684\u5957\u4EF6\u540D\u4E0D\u53EF\u70BA\u7A7A");
        }
        if (typeof range !== "string" || rangeToConstraint(range) === null) {
          fail11(`requires.${name} \u5FC5\u9808\u662F ^x.y.z\u3001~x.y.z \u6216\u7CBE\u78BA\u7684 x.y.z`);
        }
      }
      return raw;
    };
    FEATURE_PATTERN = /^[a-z][a-z0-9-]*$/;
    parseInfoPlist = (raw, where, fail11) => {
      if (raw === void 0) {
        return void 0;
      }
      if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
        return fail11(`${where}.infoPlist \u5FC5\u9808\u662F\u7269\u4EF6`);
      }
      for (const [key, text] of Object.entries(raw)) {
        if (typeof text !== "string") {
          fail11(`${where}.infoPlist.${key} \u5FC5\u9808\u662F\u5B57\u4E32`);
        }
      }
      return raw;
    };
    parseNative = (raw, fail11) => {
      const features = typeof raw === "object" && raw !== null ? raw.features : void 0;
      if (typeof features !== "object" || features === null || Array.isArray(features) || Object.keys(features).length === 0) {
        return fail11("native.features \u5FC5\u9808\u662F\u81F3\u5C11\u4E00\u500B\u529F\u80FD\u7684\u7269\u4EF6");
      }
      const result = {};
      for (const [name, rawFeature] of Object.entries(features)) {
        const where = `native.features.${name}`;
        if (!FEATURE_PATTERN.test(name)) {
          fail11(`\u529F\u80FD\u540D\u300C${name}\u300D\u5FC5\u9808\u7B26\u5408 ${FEATURE_PATTERN}`);
        }
        if (typeof rawFeature !== "object" || rawFeature === null) {
          return fail11(`${where} \u5FC5\u9808\u662F\u7269\u4EF6`);
        }
        const feature = rawFeature;
        const out = {};
        const android = feature.android;
        if (android !== void 0) {
          const list = android.permissions ?? [];
          if (!Array.isArray(list)) {
            return fail11(`${where}.android.permissions \u5FC5\u9808\u662F\u9663\u5217`);
          }
          out.android = {
            permissions: list.map((item, index) => {
              const entry = item;
              if (typeof entry !== "object" || entry === null || typeof entry.name !== "string" || !entry.name.includes(".")) {
                return fail11(`${where}.android.permissions[${index}].name \u5FC5\u9808\u662F\u5B8C\u6574\u7684\u6B0A\u9650\u540D\u7A31`);
              }
              if (entry.maxSdkVersion !== void 0 && !Number.isInteger(entry.maxSdkVersion)) {
                fail11(`${where}.android.permissions[${index}].maxSdkVersion \u5FC5\u9808\u662F\u6574\u6578`);
              }
              return { name: entry.name, ...entry.maxSdkVersion === void 0 ? {} : { maxSdkVersion: entry.maxSdkVersion } };
            })
          };
        }
        for (const platform of ["ios", "macos"]) {
          const block = feature[platform];
          if (block !== void 0) {
            const infoPlist = parseInfoPlist(block.infoPlist, `${where}.${platform}`, fail11);
            out[platform] = infoPlist === void 0 ? {} : { infoPlist };
          }
        }
        if (feature.note !== void 0) {
          if (typeof feature.note !== "string") {
            fail11(`${where}.note \u5FC5\u9808\u662F\u5B57\u4E32`);
          }
          out.note = feature.note;
        }
        result[name] = out;
      }
      return { features: result };
    };
    importOf = (entry) => entry.dart.import ?? `package:${entry.dart.package}/${entry.dart.package}.dart`;
    pluginFileName = (id) => `${id.replace(/-/g, "_")}_plugin.dart`;
    pluginFactoryName = (dartClass) => `build${dartClass}`;
    renderPluginFile = (entry) => {
      return [
        "import 'dart:async';",
        "",
        "import 'package:aqutter/aqutter.dart';",
        `import '${importOf(entry)}';`,
        "",
        "/// \u8981\u7D66 plugin \u5E36\u53C3\u6578\u5C31\u6539\u9019\u88E1\uFF1Baqutter CLI \u4E4B\u5F8C\u4E0D\u6703\u8986\u84CB\u9019\u500B\u6A94\u6848\u3002",
        `FutureOr<AqutterPlugin> ${pluginFactoryName(entry.dart.class)}(AqutterBootContext context) => ${entry.dart.class}();`,
        ""
      ].join("\n");
    };
    renderPluginsDart = (plugins) => {
      const imports = plugins.map((entry) => `plugins/${pluginFileName(entry.id)}`).sort();
      const lines = [
        "// \u7531 `aqutter plugin` \u7522\u751F\uFF0C\u8ACB\u52FF\u624B\u6539\uFF1B\u8981\u589E\u6E1B plugin \u8ACB\u7528 `aqutter plugin add/remove`\uFF0C",
        "// \u8981\u7D66 plugin \u5E36\u53C3\u6578\u8ACB\u6539 lib/plugins/ \u5167\u5404 plugin \u7684\u6A94\u6848\u3002",
        "import 'package:aqutter/aqutter.dart';",
        ...imports.map((path) => `import '${path}';`),
        "",
        "/// \u50B3\u7D66 `runAqutter(plugins: aqutterPlugins)`\u3002",
        plugins.length === 0 ? "final List<AqutterPluginEntry> aqutterPlugins = <AqutterPluginEntry>[];" : `final List<AqutterPluginEntry> aqutterPlugins = <AqutterPluginEntry>[
${plugins.map((entry) => `  AqutterPluginBuilder('${entry.id}', ${pluginFactoryName(entry.dart.class)}),`).join("\n")}
];`,
        ""
      ];
      return lines.join("\n");
    };
    pluginsDir = (project) => join5(project.appDir, "lib", "plugins");
    pluginFilePath = (project, id) => join5(pluginsDir(project), pluginFileName(id));
    scaffoldPluginFiles = (project, plugins) => {
      const missing = [];
      for (const entry of plugins) {
        const file = pluginFilePath(project, entry.id);
        if (!existsSync4(file)) {
          missing.push(entry);
          continue;
        }
        const factory = pluginFactoryName(entry.dart.class);
        if (!new RegExp(`\\b${factory}\\s*\\(`).test(readFileSync5(file, "utf8"))) {
          throw new Error(`${file} \u5DF2\u5B58\u5728\u4F46\u6C92\u6709\u9810\u671F\u7684\u51FD\u5F0F ${factory}\uFF1B\u8ACB\u88DC\u4E0A ${factory}(AqutterBootContext context)\uFF0C\u6216\u522A\u9664\u8A72\u6A94\u5F8C\u91CD\u65B0\u57F7\u884C aqutter plugin sync\u3002`);
        }
      }
      return missing.map((entry) => {
        const file = pluginFilePath(project, entry.id);
        mkdirSync3(pluginsDir(project), { recursive: true });
        writeFileSync2(file, renderPluginFile(entry));
        return file;
      });
    };
    renderPubspecBlock = (plugins, projectRoot, appDir) => {
      return plugins.flatMap((entry) => {
        const path = relative(appDir, join5(projectRoot, "node_modules", entry.npm)).split("\\").join("/");
        return [`  ${entry.dart.package}:`, `    path: ${path}`];
      });
    };
    applyPubspecBlock = (pubspec, block) => {
      const begin = pubspec.indexOf(PUBSPEC_BEGIN);
      const end = pubspec.indexOf(PUBSPEC_END);
      if (begin === -1 || end === -1 || end < begin) {
        throw new Error(`pubspec.yaml \u7F3A\u5C11 plugin \u53D7\u7BA1\u5340\u584A\u6A19\u8A18\uFF08${PUBSPEC_BEGIN.trim()} \u2026 ${PUBSPEC_END.trim()}\uFF09\uFF0C\u8ACB\u5728 dependencies: \u5167\u88DC\u4E0A\u9019\u5169\u884C\u3002`);
      }
      const middle = block.length === 0 ? "" : `${block.join("\n")}
`;
      return `${pubspec.slice(0, begin)}${PUBSPEC_BEGIN}
${middle}${pubspec.slice(end)}`;
    };
    syncPlugins = (project) => {
      const plugins = project.config.plugins;
      const pubspecPath = join5(project.appDir, "pubspec.yaml");
      const original = readFileSync5(pubspecPath, "utf8");
      const next = applyPubspecBlock(original, renderPubspecBlock(plugins, project.root, project.appDir));
      const created = scaffoldPluginFiles(project, plugins);
      if (next !== original) {
        writeFileSync2(pubspecPath, next);
      }
      writeFileSync2(join5(project.appDir, "lib", PLUGINS_DART_FILE), renderPluginsDart(plugins));
      return created;
    };
    updateConfigPlugins = (project, update) => {
      const previous = project.config.plugins;
      const next = update([...previous]);
      project.config.plugins = next;
      let created;
      try {
        created = syncPlugins(project);
      } catch (error) {
        project.config.plugins = previous;
        throw error;
      }
      const file = join5(project.root, CONFIG_FILE);
      const raw = JSON.parse(readFileSync5(file, "utf8"));
      if (next.length === 0) {
        delete raw.plugins;
      } else {
        raw.plugins = next;
      }
      writeFileSync2(file, `${JSON.stringify(raw, null, 2)}
`);
      return created;
    };
    readInstalledDescriptor = (projectRoot, npmName) => {
      const file = join5(projectRoot, "node_modules", npmName, PLUGIN_DESCRIPTOR_FILE);
      if (!existsSync4(file)) {
        throw new Error(`${npmName} \u5167\u627E\u4E0D\u5230 ${PLUGIN_DESCRIPTOR_FILE}\uFF0C\u5B83\u4E0D\u662F Aqutter plugin\u3002`);
      }
      return parseDescriptor(JSON.parse(readFileSync5(file, "utf8")), `${npmName}/${PLUGIN_DESCRIPTOR_FILE}`);
    };
    readInstalledVersion = (projectRoot, npmName) => {
      const file = join5(projectRoot, "node_modules", npmName, "package.json");
      if (!existsSync4(file)) {
        return null;
      }
      const version = JSON.parse(readFileSync5(file, "utf8")).version;
      return typeof version === "string" ? version : null;
    };
    findRequireProblems = (owner, descriptor, registered, installedVersion) => {
      const problems = [];
      for (const [name, range] of Object.entries(descriptor.requires ?? {})) {
        if (!registered.some((entry) => entry.npm === name)) {
          problems.push(`${owner} \u9700\u8981 ${name}\uFF08${range}\uFF09\uFF0C\u4F46\u5B83\u9084\u6C92\u767B\u8A18`);
          continue;
        }
        const version = installedVersion(name);
        if (version === null) {
          problems.push(`${owner} \u9700\u8981 ${name}\uFF08${range}\uFF09\uFF0C\u4F46\u8B80\u4E0D\u5230\u5B83\u7684\u5DF2\u5B89\u88DD\u7248\u672C`);
        } else if (satisfiesRange(version, range) !== true) {
          problems.push(`${owner} \u8981\u6C42 ${name} ${range}\uFF0C\u5DF2\u5B89\u88DD ${version}`);
        }
      }
      return problems;
    };
  }
});

// src/commands/doctor.ts
var doctor_exports = {};
__export(doctor_exports, {
  WINDOWS_APP_DIR_MAX_LENGTH: () => WINDOWS_APP_DIR_MAX_LENGTH,
  detectFlutterVersion: () => detectFlutterVersion,
  diagnose: () => diagnose,
  expectedProfile: () => expectedProfile,
  gatherFacts: () => gatherFacts,
  loadExpectedProfile: () => loadExpectedProfile,
  runDoctor: () => runDoctor
});
import { spawnSync as spawnSync2 } from "node:child_process";
import { existsSync as existsSync5, readFileSync as readFileSync6 } from "node:fs";
import { join as join6, resolve as resolve2 } from "node:path";
var TAG, expectedProfile, WINDOWS_APP_DIR_MAX_LENGTH, UPGRADE_HINT, short, diagnose, readIfExists2, detectFlutterVersion, gatherFacts, gatherRequireProblems, gatherNativeGaps, LABEL, runDoctor, loadExpectedProfile;
var init_doctor = __esm({
  "src/commands/doctor.ts"() {
    "use strict";
    init_package();
    init_manifest();
    init_native();
    init_plugins();
    init_shared();
    init_versioning();
    TAG = "doctor";
    expectedProfile = (version, release) => ({
      version,
      sdk: release.dart,
      flutter: `>=${release.flutter.baseline}`,
      flutterVersion: release.flutter.baseline,
      shellRef: release.shell.ref,
      coreRef: release.core.ref,
      clientSpec: release.client.spec,
      cliMin: release.cli.min
    });
    WINDOWS_APP_DIR_MAX_LENGTH = 100;
    UPGRADE_HINT = "\u57F7\u884C `aqutter upgrade`";
    short = (sha) => sha.slice(0, 7);
    diagnose = (facts) => {
      const { expected } = facts;
      const findings = [];
      const add2 = (finding) => {
        findings.push(finding);
      };
      if (compareVersions(facts.cliVersion, expected.cliMin) < 0) {
        add2({
          level: "error",
          title: `aqutter-cli ${facts.cliVersion} \u592A\u820A\uFF1A\u6846\u67B6\u7248\u672C ${expected.version} \u9700\u8981 ${expected.cliMin} \u4EE5\u4E0A`,
          fix: "\u5347\u7D1A aqutter-cli\uFF08\u6539 package.json \u7684\u4F9D\u8CF4\u4E26\u91CD\u65B0\u5B89\u88DD\uFF09\u3002"
        });
      }
      if (facts.installedFlutter === null) {
        add2({ level: "error", title: "\u627E\u4E0D\u5230 flutter \u6307\u4EE4", fix: `\u5B89\u88DD Flutter ${expected.flutterVersion}\uFF0C\u4E26\u78BA\u8A8D flutter \u5728 PATH \u4E0A\u3002` });
      } else {
        const within = satisfies(facts.installedFlutter, expected.flutter);
        if (within === false) {
          add2({
            level: "error",
            title: `Flutter \u7248\u672C\u4E0D\u7B26\uFF1A\u5DF2\u5B89\u88DD ${facts.installedFlutter}\uFF0C\u6846\u67B6\u8981\u6C42 ${expected.flutter}`,
            fix: `\u6539\u7528 Flutter ${expected.flutterVersion}\uFF08\u7528\u54EA\u7A2E\u5DE5\u5177\u5207\u63DB\u7248\u672C\u7531\u4F60\u6C7A\u5B9A\uFF0CFVM \u53EA\u662F\u9078\u9805\u4E4B\u4E00\uFF09\u3002`
          });
        } else if (facts.installedFlutter !== expected.flutterVersion) {
          add2({
            level: "warn",
            title: `Flutter ${facts.installedFlutter} \u6BD4\u6846\u67B6\u9A57\u8B49\u904E\u7684\u7248\u672C\uFF08${expected.flutterVersion}\uFF09\u65B0`,
            detail: "\u6846\u67B6\u5C1A\u672A\u5728\u6B64\u7248\u672C\u4E0A\u9A57\u8B49\uFF0C\u53EF\u4EE5\u5617\u8A66\uFF1B\u9047\u5230\u7DE8\u8B6F\u932F\u8AA4\u6642\uFF0C\u5148\u6539\u56DE\u57FA\u6E96\u7248\u672C\u78BA\u8A8D\u662F\u5426\u70BA\u7248\u672C\u5DEE\u7570\u9020\u6210\u3002"
          });
        } else {
          add2({ level: "ok", title: `Flutter ${facts.installedFlutter}` });
        }
      }
      if (facts.pubspec === null) {
        add2({ level: "error", title: "\u627E\u4E0D\u5230 App \u7684 pubspec.yaml", fix: "\u78BA\u8A8D aqutter.config.json \u7684 appDir\uFF0C\u6216\u57F7\u884C `aqutter init`\u3002" });
      } else {
        const { pubspec } = facts;
        if (pubspec.flutter === expected.flutter && pubspec.sdk === expected.sdk) {
          add2({ level: "ok", title: `pubspec environment\uFF08flutter ${pubspec.flutter}\uFF09` });
        } else {
          add2({
            level: "warn",
            title: `pubspec environment \u8207\u6846\u67B6\u4E0D\u4E00\u81F4\uFF1Aflutter ${pubspec.flutter ?? "\uFF08\u672A\u8A2D\u5B9A\uFF09"}\u3001sdk ${pubspec.sdk ?? "\uFF08\u672A\u8A2D\u5B9A\uFF09"}`,
            detail: `\u6846\u67B6\u8981\u6C42 flutter ${expected.flutter}\u3001sdk ${expected.sdk}`,
            fix: UPGRADE_HINT
          });
        }
        if (pubspec.shell === null) {
          add2({ level: "warn", title: `pubspec \u6C92\u6709 ${SHELL_PACKAGE} \u4F9D\u8CF4`, fix: "\u78BA\u8A8D\u9019\u662F aqutter \u7522\u751F\u7684 App \u76EE\u9304\u3002" });
        } else if (pubspec.shell.kind === "path") {
          add2({ level: "ok", title: `\u6BBC\u4F9D\u8CF4\u6307\u5411\u672C\u6A5F\u8DEF\u5F91\uFF08${pubspec.shell.path}\uFF09\uFF0C\u7565\u904E ref \u6AA2\u67E5` });
        } else if (pubspec.shell.ref === expected.shellRef) {
          add2({ level: "ok", title: `\u6BBC ref ${short(pubspec.shell.ref)}` });
        } else if (pubspec.shell.ref === expected.version) {
          add2({ level: "ok", title: `\u6BBC ref ${pubspec.shell.ref}\uFF08\u6846\u67B6\u7248\u672C tag\uFF09` });
        } else {
          add2({
            level: "warn",
            title: `\u6BBC ref \u662F ${pubspec.shell.ref ?? "\uFF08\u672A\u8A2D\u5B9A\uFF09"}\uFF0C\u6846\u67B6\u7248\u672C ${expected.version} \u5C0D\u61C9 ${short(expected.shellRef)}`,
            fix: UPGRADE_HINT
          });
        }
      }
      if (facts.fvmrc !== null) {
        if (facts.fvmrc.version === null) {
          add2({ level: "warn", title: ".fvmrc \u4E0D\u662F\u5408\u6CD5\u7684 JSON \u6216\u7F3A\u5C11 flutter \u6B04\u4F4D", fix: `\u6539\u70BA { "flutter": "${expected.flutterVersion}" }\uFF0C\u6216\u522A\u9664\u8A72\u6A94\u3002` });
        } else if (facts.fvmrc.version === expected.flutterVersion) {
          add2({ level: "ok", title: `.fvmrc ${facts.fvmrc.version}` });
        } else {
          add2({ level: "warn", title: `.fvmrc \u662F ${facts.fvmrc.version}\uFF0C\u6846\u67B6\u57FA\u6E96\u662F ${expected.flutterVersion}`, fix: UPGRADE_HINT });
        }
      }
      const cliSpec = facts.npmSpecs.find((entry) => entry.name === "@aqutter/aqutter-cli");
      const clientSpec = facts.npmSpecs.find((entry) => entry.name === "@aqutter/aqutter");
      if (cliSpec === void 0 && clientSpec === void 0) {
        add2({ level: "ok", title: "package.json \u6C92\u6709 Aqutter \u7684\u4F9D\u8CF4\uFF0C\u7565\u904E" });
      }
      if (cliSpec !== void 0) {
        if (classifyCliSpec(cliSpec.spec) === "legacy") {
          add2({
            level: "warn",
            title: `@aqutter/aqutter-cli \u4ECD\u7528\u820A\u7684\u5B50\u76EE\u9304\u5B89\u88DD\u8A9E\u6CD5\uFF08${cliSpec.spec}\uFF09`,
            detail: "\u9019\u500B\u8A9E\u6CD5\u53EA\u6709 pnpm \u80FD\u5B89\u88DD\uFF0Cnpm\u3001yarn\u3001bun \u90FD\u6703\u5931\u6557\u3002",
            fix: `${UPGRADE_HINT}\uFF0C\u518D\u91CD\u65B0\u5B89\u88DD\u4F9D\u8CF4\u3002`
          });
        } else {
          add2({ level: "ok", title: `@aqutter/aqutter-cli \u4F9D\u8CF4 ${cliSpec.spec}` });
        }
      }
      if (clientSpec !== void 0 && isClientGithubSpec(clientSpec.spec)) {
        if (clientSpec.spec === expected.clientSpec || clientSpec.spec === `github:Aqutter/aqutter-js#${expected.version}`) {
          add2({ level: "ok", title: "@aqutter/aqutter \u8207\u6846\u67B6\u7248\u672C\u4E00\u81F4" });
        } else {
          add2({
            level: "warn",
            title: `@aqutter/aqutter \u8207\u6846\u67B6\u7248\u672C ${expected.version} \u4E0D\u4E00\u81F4\uFF1A${clientSpec.spec}`,
            detail: `\u6846\u67B6\u7248\u672C\u8981\u6C42 ${expected.clientSpec}`,
            fix: `${UPGRADE_HINT}\uFF0C\u518D\u91CD\u65B0\u5B89\u88DD\u4F9D\u8CF4\u3002`
          });
        }
      }
      if (facts.lock === null) {
        add2({ level: "warn", title: "\u6C92\u6709 pubspec.lock", fix: "\u5728 App \u76EE\u9304\u57F7\u884C `flutter pub get`\u3002" });
      } else {
        const wanted = { [SHELL_PACKAGE]: expected.shellRef, aqutter_core: expected.coreRef };
        for (const name of LOCKED_PACKAGES) {
          const entry = facts.lock[name];
          if (!entry) {
            continue;
          }
          if (entry.resolvedRef === wanted[name]) {
            add2({ level: "ok", title: `${name} lock \u8207\u6846\u67B6\u7248\u672C\u4E00\u81F4\uFF08${short(entry.resolvedRef)}\uFF09` });
          } else if (name === SHELL_PACKAGE && facts.pubspec?.shell?.kind !== "path" && facts.pubspec?.shell?.ref === expected.version) {
            add2({ level: "ok", title: `${name} lock \u9396\u5728 ${short(entry.resolvedRef)}\uFF08\u6BBC ref \u7528\u6846\u67B6\u7248\u672C tag\uFF0C\u4E0D\u6BD4\u5C0D manifest \u7684 sha\uFF09` });
          } else {
            add2({
              level: "warn",
              title: `${name} \u7684 lock \u8207\u6846\u67B6\u7248\u672C ${expected.version} \u4E0D\u4E00\u81F4\uFF1A\u9396\u5728 ${short(entry.resolvedRef)}\uFF0C\u6846\u67B6\u8A18\u8F09 ${short(wanted[name])}`,
              fix: "\u5728 App \u76EE\u9304\u57F7\u884C `flutter pub upgrade aqutter aqutter_core`\uFF08`aqutter upgrade` \u4E5F\u6703\u505A\uFF09\u3002"
            });
          }
        }
      }
      if (facts.platform === "win32" && facts.appDirPath !== void 0) {
        const length = facts.appDirPath.length;
        if (length > WINDOWS_APP_DIR_MAX_LENGTH) {
          add2({
            level: "warn",
            title: `App \u76EE\u9304\u8DEF\u5F91\u6709 ${length} \u500B\u5B57\u5143\uFF08\u8D85\u904E ${WINDOWS_APP_DIR_MAX_LENGTH}\uFF09\uFF1AWindows \u5EFA\u7F6E\u53EF\u80FD\u56E0\u8DEF\u5F91\u904E\u9577\u800C\u5931\u6557`,
            detail: `${facts.appDirPath}
         \u5EFA\u7F6E\u7522\u7269\u7684\u8DEF\u5F91\u6703\u518D\u52A0\u4E0A\u7D04 160 \u500B\u5B57\u5143\uFF0C\u53EF\u80FD\u8D85\u904E Windows \u7684 260 \u5B57\u5143\u9650\u5236\uFF08\u5373\u4F7F\u7CFB\u7D71\u5DF2\u958B\u555F\u9577\u8DEF\u5F91\u4E5F\u53EF\u80FD\u767C\u751F\uFF09\u3002`,
            fix: "\u628A\u5C08\u6848\u642C\u5230\u8F03\u77ED\u7684\u8DEF\u5F91\uFF08\u4F8B\u5982 C:\\proj\\app\uFF09\u518D\u5EFA\u7F6E\u3002"
          });
        } else {
          add2({ level: "ok", title: `App \u76EE\u9304\u8DEF\u5F91\u9577\u5EA6 ${length}` });
        }
      }
      for (const item of facts.nativeGaps ?? []) {
        add2({
          level: "warn",
          title: `plugin\u300C${item.plugin}\u300D\u9700\u8981\u7684\u539F\u751F\u8A2D\u5B9A\u9084\u6C92\u88DC\u4E0A`,
          detail: item.gaps.join("\uFF1B"),
          fix: "\u4F9D\u4E0A\u5217\u88DC\u5230 App \u7684 AndroidManifest.xml\uFF0FInfo.plist\uFF08CLI \u4E0D\u6703\u66FF\u4F60\u6539\uFF09\uFF1B\u4E0D\u9700\u8981\u67D0\u500B\u529F\u80FD\u6642\u7528 `aqutter plugin add \u2026 --features=` \u7E2E\u5C0F\u7BC4\u570D\u3002"
        });
      }
      for (const item of facts.requireProblems ?? []) {
        add2({
          level: "error",
          title: `plugin\u300C${item.plugin}\u300D\u9700\u8981\u7684\u5176\u4ED6 plugin \u6C92\u6709\u6EFF\u8DB3`,
          detail: item.problems.join("\uFF1B"),
          fix: "\u7528 `aqutter plugin add` \u88DC\u88DD\u88AB\u9700\u8981\u7684 plugin\uFF1B\u7248\u672C\u885D\u7A81\u6642\u8ABF\u6574\u5176\u4E2D\u4E00\u500B plugin \u7684\u7248\u672C\uFF08\u4E00\u500B App \u6BCF\u500B plugin \u53EA\u80FD\u6709\u4E00\u500B\u7248\u672C\uFF09\u3002"
        });
      }
      return findings;
    };
    readIfExists2 = (file) => existsSync5(file) ? readFileSync6(file, "utf8") : null;
    detectFlutterVersion = (cwd) => {
      const result = spawnSync2("flutter", ["--version", "--machine"], { cwd, encoding: "utf8", shell: IS_WIN });
      const out = result.stdout ?? "";
      const start = out.indexOf("{");
      const end = out.lastIndexOf("}");
      if (start === -1 || end <= start) {
        return null;
      }
      try {
        const version = JSON.parse(out.slice(start, end + 1)).frameworkVersion;
        return typeof version === "string" ? version : null;
      } catch {
        return null;
      }
    };
    gatherFacts = (project, expected) => {
      const pubspecText = readIfExists2(join6(project.appDir, "pubspec.yaml"));
      const fvmrcText = readIfExists2(join6(project.appDir, ".fvmrc"));
      const packageText = readIfExists2(join6(project.root, "package.json"));
      const lockText = readIfExists2(join6(project.appDir, "pubspec.lock"));
      return {
        expected,
        cliVersion: package_default.version,
        installedFlutter: detectFlutterVersion(project.appDir),
        pubspec: pubspecText === null ? null : parsePubspec(pubspecText),
        fvmrc: fvmrcText === null ? null : { version: parseFvmrc(fvmrcText) },
        npmSpecs: packageText === null ? [] : readNpmSpecs(packageText),
        lock: lockText === null ? null : parseLock(lockText),
        nativeGaps: gatherNativeGaps(project),
        requireProblems: gatherRequireProblems(project),
        appDirPath: resolve2(project.appDir),
        platform: process.platform
      };
    };
    gatherRequireProblems = (project) => {
      const result = [];
      for (const entry of project.config.plugins) {
        try {
          const problems = findRequireProblems(entry.id, readInstalledDescriptor(project.root, entry.npm), project.config.plugins, (name) => readInstalledVersion(project.root, name));
          if (problems.length > 0) {
            result.push({ plugin: entry.id, problems });
          }
        } catch {
        }
      }
      return result;
    };
    gatherNativeGaps = (project) => {
      const result = [];
      for (const entry of project.config.plugins) {
        try {
          const descriptor = readInstalledDescriptor(project.root, entry.npm);
          if (descriptor.native === void 0) {
            continue;
          }
          const requirements = collectRequirements(descriptor, selectFeatures(descriptor, entry.features));
          const gaps = findNativeGaps(project, requirements).map((gap) => gap.text);
          if (gaps.length > 0) {
            result.push({ plugin: entry.id, gaps });
          }
        } catch {
        }
      }
      return result;
    };
    LABEL = { ok: "[ok]  ", warn: "[\u8B66\u544A]", error: "[\u932F\u8AA4]" };
    runDoctor = async (project, argv) => {
      const { offline, refresh } = readManifestFlags(argv);
      console.log(`[${TAG}] \u5C08\u6848\uFF1A${project.root}\uFF08CLI ${package_default.version}\uFF09`);
      const loaded = await loadConfiguredManifest({ offline, refresh, projectConfig: project.config });
      const { version, release } = resolveRelease(loaded.manifest);
      console.log(`[${TAG}] \u6846\u67B6\u7248\u672C\uFF1A${version}\uFF08manifest \u4F86\u6E90\uFF1A${describeSource(loaded)}\uFF09`);
      const findings = diagnose(gatherFacts(project, expectedProfile(version, release)));
      for (const finding of findings) {
        console.log(`${LABEL[finding.level]} ${finding.title}`);
        if (finding.detail) {
          console.log(`         ${finding.detail}`);
        }
        if (finding.fix && finding.level !== "ok") {
          console.log(`         \u2192 ${finding.fix}`);
        }
      }
      const errors = findings.filter((f) => f.level === "error").length;
      const warnings = findings.filter((f) => f.level === "warn").length;
      console.log(`
[${TAG}] ${errors} \u500B\u932F\u8AA4\u3001${warnings} \u500B\u8B66\u544A\u3002`);
      if (errors > 0) {
        process.exit(1);
      }
    };
    loadExpectedProfile = async (options) => {
      const loaded = await loadConfiguredManifest({ offline: options.offline, refresh: options.refresh, projectConfig: options.projectConfig });
      const { version, release } = resolveRelease(loaded.manifest, options.requested);
      assertCliSupports(release, package_default.version);
      return { expected: expectedProfile(version, release), release, source: describeSource(loaded) };
    };
  }
});

// src/template.ts
import { existsSync as existsSync6, mkdirSync as mkdirSync4, readFileSync as readFileSync7, readdirSync as readdirSync2, statSync as statSync3, writeFileSync as writeFileSync3, copyFileSync } from "node:fs";
import { dirname as dirname2, join as join7, resolve as resolve3 } from "node:path";
import { fileURLToPath } from "node:url";
var GITIGNORE_STORED_NAME, BINARY_EXTENSIONS, isBinary, substitute, findTemplateRoot, renderTree;
var init_template = __esm({
  "src/template.ts"() {
    "use strict";
    GITIGNORE_STORED_NAME = "_gitignore";
    BINARY_EXTENSIONS = /* @__PURE__ */ new Set([
      ".png",
      ".jpg",
      ".jpeg",
      ".gif",
      ".webp",
      ".ico",
      ".icns",
      ".jar",
      ".so",
      ".dll",
      ".a",
      ".ttf",
      ".otf",
      ".woff",
      ".woff2",
      ".keystore",
      ".jks",
      ".zip",
      ".gz",
      ".pdf"
    ]);
    isBinary = (path, content) => {
      const dot = path.lastIndexOf(".");
      if (dot !== -1 && BINARY_EXTENSIONS.has(path.slice(dot).toLowerCase())) {
        return true;
      }
      return content.includes(0);
    };
    substitute = (text, variables) => {
      return text.replace(/\{\{(\w+)\}\}/g, (whole, key) => variables[key] ?? whole);
    };
    findTemplateRoot = () => {
      let dir = dirname2(fileURLToPath(import.meta.url));
      for (let depth = 0; depth < 6; depth += 1) {
        const candidate = join7(dir, "template");
        if (existsSync6(join7(candidate, "app"))) {
          return candidate;
        }
        dir = resolve3(dir, "..");
      }
      throw new Error("\u627E\u4E0D\u5230 Aqutter \u7BC4\u672C\u76EE\u9304\uFF08template/\uFF09\u3002CLI \u5B89\u88DD\u662F\u5426\u5B8C\u6574\uFF1F");
    };
    renderTree = (source, target, variables, { overwrite = false } = {}) => {
      const written = [];
      const skipped = [];
      const walk2 = (from, to) => {
        for (const name of readdirSync2(from)) {
          const src = join7(from, name);
          const outName = name === GITIGNORE_STORED_NAME ? ".gitignore" : substitute(name, variables);
          const dst = join7(to, outName);
          if (statSync3(src).isDirectory()) {
            walk2(src, dst);
            continue;
          }
          if (existsSync6(dst) && !overwrite) {
            skipped.push(dst);
            continue;
          }
          mkdirSync4(dirname2(dst), { recursive: true });
          const content = readFileSync7(src);
          if (isBinary(src, content)) {
            copyFileSync(src, dst);
          } else {
            writeFileSync3(dst, substitute(content.toString("utf8"), variables));
          }
          written.push(dst);
        }
      };
      walk2(source, target);
      return { written, skipped };
    };
  }
});

// src/web.ts
import { existsSync as existsSync7, readFileSync as readFileSync8 } from "node:fs";
import { join as join8 } from "node:path";
var parseEnvFile, detectPackageManager, EXEC_PREFIX, execPrefixOf, execPrefix, installCommandOf, addArgs, withExec, envFromFile, shellInvocation, fill, nuxtAdapter, viteAdapter, nextAdapter, commandDev, commandGenerate, createWebAdapter;
var init_web = __esm({
  "src/web.ts"() {
    "use strict";
    init_config();
    init_shared();
    parseEnvFile = (path) => {
      const result = {};
      for (const rawLine of readFileSync8(path, "utf8").split(/\r?\n/)) {
        const line = rawLine.trim();
        if (line === "" || line.startsWith("#")) {
          continue;
        }
        const match = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
        if (!match) {
          continue;
        }
        let value = match[2];
        const quote = value[0];
        if ((quote === '"' || quote === "'") && value.endsWith(quote) && value.length >= 2) {
          value = value.slice(1, -1);
        } else {
          value = value.replace(/\s+#.*$/, "");
        }
        result[match[1]] = value;
      }
      return result;
    };
    detectPackageManager = (root) => {
      if (existsSync7(join8(root, "pnpm-lock.yaml"))) {
        return "pnpm";
      }
      if (existsSync7(join8(root, "yarn.lock"))) {
        return "yarn";
      }
      if (existsSync7(join8(root, "bun.lock")) || existsSync7(join8(root, "bun.lockb"))) {
        return "bun";
      }
      return "npm";
    };
    EXEC_PREFIX = {
      pnpm: { command: "pnpm", args: ["exec"] },
      yarn: { command: "yarn", args: [] },
      bun: { command: "bunx", args: [] },
      npm: { command: "npx", args: ["--no-install"] }
    };
    execPrefixOf = (manager) => EXEC_PREFIX[manager];
    execPrefix = (project) => execPrefixOf(detectPackageManager(project.root));
    installCommandOf = (manager) => `${manager} install`;
    addArgs = (manager, source) => manager === "npm" ? ["install", source] : ["add", source];
    withExec = (project, bin, args, env) => {
      const prefix = execPrefix(project);
      return { command: prefix.command, args: [...prefix.args, bin, ...args], env };
    };
    envFromFile = (project, envFile) => parseEnvFile(join8(project.root, envFile));
    shellInvocation = (command) => {
      return IS_WIN ? { command: "cmd", args: ["/c", command] } : { command: "sh", args: ["-c", command] };
    };
    fill = (template, values) => {
      return template.replace(/\{(envFile|port|host)\}/g, (_, key) => values[key] ?? "");
    };
    nuxtAdapter = (project, web) => ({
      outputDir: web.outputDir ?? ".output/public",
      cleanDirs: web.cleanDirs ?? [".nuxt", ".output"],
      // nuxi 需以等號綁值（`--dotenv=<file>`），否則值會被當成 rootDir 位置參數；
      // `--host` 的值是選填的、會吃掉緊接其後的參數，故必須放在最後。
      dev: ({ envFile, port, devHost }) => withExec(project, "nuxt", ["dev", `--dotenv=${envFile}`, `--port=${port}`, "--host"], {
        ...devHost ? { DEV_HOST: devHost } : {},
        // 設定檔讀不到 CLI 參數，故以 env 交棒——CSP 的 connect-src 與 HMR 的 websocket 埠都要跟著動
        DEV_PORT: String(port)
      }),
      generate: ({ envFile }) => [
        // 清掉 .nuxt 後 `nuxt generate` 不會自行補回 .nuxt/tsconfig.json，需先 prepare
        { label: "nuxt prepare", ...withExec(project, "nuxt", ["prepare"]) },
        { label: "nuxt generate", ...withExec(project, "nuxt", ["generate", `--dotenv=${envFile}`]) }
      ]
    });
    viteAdapter = (project, web) => ({
      outputDir: web.outputDir ?? "dist",
      cleanDirs: web.cleanDirs ?? ["dist"],
      dev: ({ envFile, port, devHost }) => withExec(project, "vite", ["--port", String(port), "--strictPort", "--host"], {
        ...envFromFile(project, envFile),
        ...devHost ? { DEV_HOST: devHost } : {},
        DEV_PORT: String(port)
      }),
      generate: ({ envFile }) => [
        { label: "vite build", ...withExec(project, "vite", ["build"], envFromFile(project, envFile)) }
      ]
    });
    nextAdapter = (project, web) => ({
      outputDir: web.outputDir ?? "out",
      cleanDirs: web.cleanDirs ?? [".next", "out"],
      dev: ({ envFile, port, devHost }) => withExec(project, "next", ["dev", "-p", String(port), "-H", "0.0.0.0"], {
        ...envFromFile(project, envFile),
        ...devHost ? { DEV_HOST: devHost } : {},
        DEV_PORT: String(port)
      }),
      // 需在 next.config 設 `output: 'export'`，build 才會產出 out/
      generate: ({ envFile }) => [
        { label: "next build", ...withExec(project, "next", ["build"], envFromFile(project, envFile)) }
      ]
    });
    commandDev = (project, command) => ({ envFile, port, devHost }) => ({
      ...shellInvocation(fill(command, { envFile, port: String(port), host: devHost ?? "" })),
      env: {
        ...envFromFile(project, envFile),
        ...devHost ? { DEV_HOST: devHost } : {},
        DEV_PORT: String(port)
      }
    });
    commandGenerate = (project, prepare, build) => ({ envFile }) => {
      const env = envFromFile(project, envFile);
      const values = { envFile, port: "", host: "" };
      const steps = [];
      if (prepare) {
        steps.push({ label: "prepare", ...shellInvocation(fill(prepare, values)), env });
      }
      steps.push({ label: "build", ...shellInvocation(fill(build, values)), env });
      return steps;
    };
    createWebAdapter = (project, web = project.config.web) => {
      validateWebFramework(web, "web");
      const devCommand = web.devCommand ?? web.custom?.dev;
      const buildCommand = web.buildCommand ?? web.custom?.generate;
      const prepareCommand = web.prepareCommand ?? web.custom?.prepare;
      const base = (() => {
        switch (web.framework) {
          case "nuxt":
            return nuxtAdapter(project, web);
          case "vite":
            return viteAdapter(project, web);
          case "next":
            return nextAdapter(project, web);
          case "custom":
            return { outputDir: web.outputDir, cleanDirs: web.cleanDirs ?? [], dev: commandDev(project, devCommand), generate: commandGenerate(project, prepareCommand, buildCommand) };
        }
      })();
      return {
        // 沒有框架預設可用時（custom，或明寫指令卻沒寫 framework），產物目錄已由 validateWebFramework 要求必填
        outputDir: web.outputDir ?? base.outputDir,
        cleanDirs: web.cleanDirs ?? base.cleanDirs,
        dev: devCommand ? commandDev(project, devCommand) : base.dev,
        generate: buildCommand ? commandGenerate(project, prepareCommand, buildCommand) : base.generate
      };
    };
  }
});

// src/commands/init.ts
var init_exports = {};
__export(init_exports, {
  detectFramework: () => detectFramework,
  hasClientDependency: () => hasClientDependency,
  installClientPackage: () => installClientPackage,
  runInit: () => runInit,
  toAppName: () => toAppName,
  toCamel: () => toCamel,
  toDisplayName: () => toDisplayName,
  usePathDependency: () => usePathDependency
});
import { spawnSync as spawnSync3 } from "node:child_process";
import { appendFileSync, existsSync as existsSync8, mkdirSync as mkdirSync5, readFileSync as readFileSync9, writeFileSync as writeFileSync4 } from "node:fs";
import { basename as basename2, isAbsolute as isAbsolute2, join as join9, relative as relative2, resolve as resolve4 } from "node:path";
var TAG2, CLIENT_PACKAGE, fail, toAppName, toCamel, toDisplayName, detectFramework, GITIGNORE_ENTRIES, appendGitignore, usePathDependency, isRecord3, hasClientDependency, defaultInstallRunner, installClientPackage, runInit;
var init_init = __esm({
  "src/commands/init.ts"() {
    "use strict";
    init_package();
    init_config();
    init_shared();
    init_manifest();
    init_doctor();
    init_template();
    init_web();
    TAG2 = "init";
    CLIENT_PACKAGE = "@aqutter/aqutter";
    fail = (message) => {
      console.error(`[${TAG2}] ${message}`);
      process.exit(1);
    };
    toAppName = (raw) => {
      const cleaned = raw.replace(/^@[^/]+\//, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "").toLowerCase();
      const name = /^[a-z]/.test(cleaned) ? cleaned : `app_${cleaned}`;
      return name === "app_" ? "app" : name;
    };
    toCamel = (snake) => snake.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
    toDisplayName = (snake) => snake.split("_").filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
    detectFramework = (root) => {
      const has = (prefix) => ["ts", "js", "mjs", "mts"].some((ext) => existsSync8(join9(root, `${prefix}.config.${ext}`)));
      if (has("nuxt")) {
        return "nuxt";
      }
      if (has("next")) {
        return "next";
      }
      if (has("vite")) {
        return "vite";
      }
      return null;
    };
    GITIGNORE_ENTRIES = [
      "# Aqutter",
      "/artifacts/",
      ".env/.env.*",
      "!.env/.env.example"
    ];
    appendGitignore = (root, appDir) => {
      const file = join9(root, ".gitignore");
      const current = existsSync8(file) ? readFileSync9(file, "utf8") : "";
      const wanted = [
        ...GITIGNORE_ENTRIES,
        `/${appDir}/assets/seed/*`,
        `!/${appDir}/assets/seed/.gitkeep`,
        `/${appDir}/signing/signing.*.json`,
        `!/${appDir}/signing/signing.example.json`
      ];
      const missing = wanted.filter((line) => line.startsWith("#") ? !current.includes(line) : !current.split("\n").includes(line));
      if (missing.length === 0) {
        return;
      }
      appendFileSync(file, `${current === "" || current.endsWith("\n") ? "" : "\n"}
${missing.join("\n")}
`);
    };
    usePathDependency = (pubspec, shellPath) => {
      return pubspec.replace(/ {2}aqutter:\n {4}git:\n(?: {6}.*\n)+/, `  aqutter:
    path: ${shellPath}
`);
    };
    isRecord3 = (value) => typeof value === "object" && value !== null;
    hasClientDependency = (packageJsonPath) => {
      if (!existsSync8(packageJsonPath)) {
        return false;
      }
      try {
        const parsed = JSON.parse(readFileSync9(packageJsonPath, "utf8"));
        if (!isRecord3(parsed)) {
          return false;
        }
        const deps = isRecord3(parsed.dependencies) ? parsed.dependencies : void 0;
        const devDeps = isRecord3(parsed.devDependencies) ? parsed.devDependencies : void 0;
        return Boolean(deps?.[CLIENT_PACKAGE] || devDeps?.[CLIENT_PACKAGE]);
      } catch {
        return false;
      }
    };
    defaultInstallRunner = (pm, args, cwd) => {
      const result = spawnSync3(pm, [...args], { cwd, stdio: "inherit", shell: IS_WIN });
      return result.status;
    };
    installClientPackage = (options) => {
      if (options.skipInstall) {
        console.log(`[${TAG2}] \u4F9D --no-install \u7565\u904E\u5B89\u88DD ${CLIENT_PACKAGE}\u3002`);
        return "skipped-flag";
      }
      const packageJsonPath = join9(options.root, "package.json");
      if (!existsSync8(packageJsonPath)) {
        console.log(`[${TAG2}] \u672A\u5075\u6E2C\u5230 package.json\uFF0C\u7565\u904E\u5B89\u88DD ${CLIENT_PACKAGE}\u3002`);
        return "no-package-json";
      }
      if (hasClientDependency(packageJsonPath)) {
        console.log(`[${TAG2}] package.json \u5DF2\u542B ${CLIENT_PACKAGE}\uFF0C\u7565\u904E\u5B89\u88DD\u3002`);
        return "already-installed";
      }
      const pm = detectPackageManager(options.root);
      const args = addArgs(pm, options.clientSpec);
      const runner = options.runner ?? defaultInstallRunner;
      console.log(`[${TAG2}] \u5B89\u88DD ${CLIENT_PACKAGE}\uFF1A${pm} ${args.join(" ")}`);
      const status = runner(pm, args, options.root);
      if (status !== 0) {
        fail(`${pm} ${args.join(" ")} \u5931\u6557\uFF08exit ${status ?? "signal"}\uFF09\u3002`);
      }
      return "installed";
    };
    runInit = async (cwd, argv) => {
      const { flags } = parseArgs(argv.filter((arg) => arg !== "--force" && arg !== "--offline" && arg !== "--refresh" && arg !== "--no-install"));
      const force = argv.includes("--force");
      const noInstall = argv.includes("--no-install");
      const root = resolve4(cwd);
      let packageName = basename2(root);
      const packageJson = join9(root, "package.json");
      if (existsSync8(packageJson)) {
        try {
          packageName = JSON.parse(readFileSync9(packageJson, "utf8")).name ?? packageName;
        } catch {
        }
      }
      const appName = toAppName(flags.name ?? packageName);
      const orgId = flags.org ?? "com.example";
      if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(orgId)) {
        fail(`--org \u9700\u70BA\u5C0F\u5BEB\u7684\u53CD\u5411\u7DB2\u57DF\uFF08\u4F8B\u5982 com.example\uFF09\uFF0C\u6536\u5230\u300C${orgId}\u300D\u3002`);
      }
      if (!/^[a-z][a-z0-9_]*$/.test(appName)) {
        fail(`--name \u9700\u70BA\u5C0F\u5BEB snake_case\uFF08Dart \u5957\u4EF6\u540D\uFF09\uFF0C\u6536\u5230\u300C${appName}\u300D\u3002`);
      }
      const framework = flags.framework ?? detectFramework(root) ?? "vite";
      if (!FRAMEWORKS.includes(framework)) {
        fail(`--framework \u9700\u70BA ${FRAMEWORKS.join(" / ")}\uFF0C\u6536\u5230\u300C${framework}\u300D\u3002`);
      }
      const appDirName = flags["app-dir"] ?? DEFAULT_CONFIG.appDir;
      const appDir = resolve4(root, appDirName);
      const needProfile = !flags["shell-ref"] && !flags["shell-path"] || !noInstall;
      const profile = needProfile ? (await loadExpectedProfile(readManifestFlags(argv))).expected : void 0;
      const shellRef = flags["shell-ref"] ?? (flags["shell-path"] ? package_default.version : profile?.version ?? package_default.version);
      const configFile = join9(root, CONFIG_FILE);
      if (existsSync8(configFile) && !force) {
        fail(`${CONFIG_FILE} \u5DF2\u5B58\u5728\u3002\u8981\u91CD\u65B0\u5C55\u958B\u8ACB\u52A0 --force\u3002`);
      }
      const config = {
        ...appDirName === DEFAULT_CONFIG.appDir ? {} : { appDir: appDirName },
        web: { framework }
      };
      const shellConfig = flags["shell-path"] ? { path: flags["shell-path"] } : void 0;
      writeFileSync4(configFile, `${JSON.stringify(shellConfig ? { ...config, shell: shellConfig } : config, null, 2)}
`);
      console.log(`[${TAG2}] \u5BEB\u5165 ${CONFIG_FILE}\uFF08framework=${framework}\uFF09`);
      const variables = {
        appName,
        appNameCamel: toCamel(appName),
        orgId,
        orgPath: orgId.split(".").join("/"),
        displayName: flags["display-name"] ?? toDisplayName(appName),
        shellRef
      };
      const templateRoot = findTemplateRoot();
      const { written, skipped } = renderTree(join9(templateRoot, "app"), appDir, variables, { overwrite: force });
      console.log(`[${TAG2}] \u5C55\u958B ${relative2(root, appDir) || "."}/\uFF08${written.length} \u500B\u6A94\u6848\uFF0C\u7565\u904E\u5DF2\u5B58\u5728 ${skipped.length} \u500B\uFF09`);
      if (flags["shell-path"]) {
        const pubspecPath = join9(appDir, "pubspec.yaml");
        const shellFlag = flags["shell-path"];
        const rel = isAbsolute2(shellFlag) ? shellFlag : relative2(appDir, resolve4(root, shellFlag)).split("\\").join("/");
        writeFileSync4(pubspecPath, usePathDependency(readFileSync9(pubspecPath, "utf8"), rel));
        console.log(`[${TAG2}] \u6BBC\u4F9D\u8CF4\u6539\u6307\u5411\u672C\u6A5F\u8DEF\u5F91\uFF1A${rel}`);
      }
      const envDir = join9(root, DEFAULT_CONFIG.envDir);
      mkdirSync5(envDir, { recursive: true });
      const envResult = renderTree(join9(templateRoot, "env"), envDir, variables);
      if (envResult.written.length > 0) {
        console.log(`[${TAG2}] \u5BEB\u5165 ${DEFAULT_CONFIG.envDir}/.env.example\uFF1B\u8ACB\u8907\u88FD\u70BA ${DEFAULT_CONFIG.envDir}/.env.dev \u4E26\u586B\u503C\u3002`);
      }
      appendGitignore(root, appDirName);
      installClientPackage({
        root,
        clientSpec: profile?.clientSpec ?? "",
        skipInstall: noInstall
      });
      console.log(`
[${TAG2}] \u5B8C\u6210\u3002\u4E0B\u4E00\u6B65\uFF1A`);
      console.log(`  cp ${DEFAULT_CONFIG.envDir}/.env.example ${DEFAULT_CONFIG.envDir}/.env.dev`);
      console.log(`  cd ${appDirName} && flutter pub get && cd ..`);
      console.log("  aqutter dev macos");
    };
  }
});

// node_modules/.pnpm/fflate@0.8.3/node_modules/fflate/esm/index.mjs
import { createRequire } from "module";
function deflateSync(data, opts) {
  return dopt(data, opts || {}, 0, 0);
}
function inflateSync(data, opts) {
  return inflt(data, { i: 2 }, opts && opts.out, opts && opts.dictionary);
}
function strToU8(str, latin1) {
  if (latin1) {
    var ar_1 = new u8(str.length);
    for (var i = 0; i < str.length; ++i)
      ar_1[i] = str.charCodeAt(i);
    return ar_1;
  }
  if (te)
    return te.encode(str);
  var l = str.length;
  var ar = new u8(str.length + (str.length >> 1));
  var ai = 0;
  var w = function(v) {
    ar[ai++] = v;
  };
  for (var i = 0; i < l; ++i) {
    if (ai + 5 > ar.length) {
      var n = new u8(ai + 8 + (l - i << 1));
      n.set(ar);
      ar = n;
    }
    var c = str.charCodeAt(i);
    if (c < 128 || latin1)
      w(c);
    else if (c < 2048)
      w(192 | c >> 6), w(128 | c & 63);
    else if (c > 55295 && c < 57344)
      c = 65536 + (c & 1023 << 10) | str.charCodeAt(++i) & 1023, w(240 | c >> 18), w(128 | c >> 12 & 63), w(128 | c >> 6 & 63), w(128 | c & 63);
    else
      w(224 | c >> 12), w(128 | c >> 6 & 63), w(128 | c & 63);
  }
  return slc(ar, 0, ai);
}
function strFromU8(dat, latin1) {
  if (latin1) {
    var r = "";
    for (var i = 0; i < dat.length; i += 16384)
      r += String.fromCharCode.apply(null, dat.subarray(i, i + 16384));
    return r;
  } else if (td) {
    return td.decode(dat);
  } else {
    var _a2 = dutf8(dat), s = _a2.s, r = _a2.r;
    if (r.length)
      err(8);
    return s;
  }
}
function zipSync(data, opts) {
  if (!opts)
    opts = {};
  var r = {};
  var files = [];
  fltn(data, "", r, opts);
  var o = 0;
  var tot = 0;
  for (var fn in r) {
    var _a2 = r[fn], file = _a2[0], p = _a2[1];
    var compression = p.level == 0 ? 0 : 8;
    var f = strToU8(fn), s = f.length;
    var com = p.comment, m = com && strToU8(com), ms = m && m.length;
    var exl = exfl(p.extra);
    if (s > 65535)
      err(11);
    var d = compression ? deflateSync(file, p) : file, l = d.length;
    var c = crc();
    c.p(file);
    files.push(mrg(p, {
      size: file.length,
      crc: c.d(),
      c: d,
      f,
      m,
      u: s != fn.length || m && com.length != ms,
      o,
      compression
    }));
    o += 30 + s + exl + l;
    tot += 76 + 2 * (s + exl) + (ms || 0) + l;
  }
  var out = new u8(tot + 22), oe = o, cdl = tot - o;
  for (var i = 0; i < files.length; ++i) {
    var f = files[i];
    wzh(out, f.o, f, f.f, f.u, f.c.length);
    var badd = 30 + f.f.length + exfl(f.extra);
    out.set(f.c, f.o + badd);
    wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m), o += 16 + badd + (f.m ? f.m.length : 0);
  }
  wzf(out, o, files.length, cdl, oe);
  return out;
}
function unzipSync(data, opts) {
  var files = {};
  var e = data.length - 22;
  for (; b4(data, e) != 101010256; --e) {
    if (!e || data.length - e > 65558)
      err(13);
  }
  ;
  var c = b2(data, e + 8);
  if (!c)
    return {};
  var o = b4(data, e + 16);
  var z = b4(data, e - 20) == 117853008;
  if (z) {
    var ze = b4(data, e - 12);
    z = b4(data, ze) == 101075792;
    if (z) {
      c = b4(data, ze + 32);
      o = b4(data, ze + 48);
    }
  }
  var fltr = opts && opts.filter;
  for (var i = 0; i < c; ++i) {
    var _a2 = zh(data, o, z), c_2 = _a2[0], sc = _a2[1], su = _a2[2], fn = _a2[3], no = _a2[4], off = _a2[5], b = slzh(data, off);
    o = no;
    if (!fltr || fltr({
      name: fn,
      size: sc,
      originalSize: su,
      compression: c_2
    })) {
      if (!c_2)
        files[fn] = slc(data, b, b + sc);
      else if (c_2 == 8)
        files[fn] = inflateSync(data.subarray(b, b + sc), { out: new u8(su) });
      else
        err(14, "unknown compression type " + c_2);
    }
  }
  return files;
}
var require2, _a, Worker, isMarkedAsUntransferable, u8, u16, i32, fleb, fdeb, clim, freb, _a, fl, revfl, _b, fd, revfd, rev, x, i, hMap, flt, i, i, i, i, fdt, i, flm, flrm, fdm, fdrm, max, bits, bits16, shft, slc, ec, err, inflt, wbits, wbits16, hTree, ln, lc, clen, wfblk, wblk, deo, et, dflt, crct, crc, dopt, mrg, b2, b4, b8, wbytes, fltn, te, td, tds, dutf8, slzh, zh, z64hs, exfl, wzh, wzf;
var init_esm = __esm({
  "node_modules/.pnpm/fflate@0.8.3/node_modules/fflate/esm/index.mjs"() {
    require2 = createRequire("/");
    try {
      _a = require2("worker_threads"), Worker = _a.Worker, isMarkedAsUntransferable = _a.isMarkedAsUntransferable;
    } catch (e) {
    }
    u8 = Uint8Array;
    u16 = Uint16Array;
    i32 = Int32Array;
    fleb = new u8([
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      1,
      1,
      1,
      2,
      2,
      2,
      2,
      3,
      3,
      3,
      3,
      4,
      4,
      4,
      4,
      5,
      5,
      5,
      5,
      0,
      /* unused */
      0,
      0,
      /* impossible */
      0
    ]);
    fdeb = new u8([
      0,
      0,
      0,
      0,
      1,
      1,
      2,
      2,
      3,
      3,
      4,
      4,
      5,
      5,
      6,
      6,
      7,
      7,
      8,
      8,
      9,
      9,
      10,
      10,
      11,
      11,
      12,
      12,
      13,
      13,
      /* unused */
      0,
      0
    ]);
    clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
    freb = function(eb, start) {
      var b = new u16(31);
      for (var i = 0; i < 31; ++i) {
        b[i] = start += 1 << eb[i - 1];
      }
      var r = new i32(b[30]);
      for (var i = 1; i < 30; ++i) {
        for (var j = b[i]; j < b[i + 1]; ++j) {
          r[j] = j - b[i] << 5 | i;
        }
      }
      return { b, r };
    };
    _a = freb(fleb, 2);
    fl = _a.b;
    revfl = _a.r;
    fl[28] = 258, revfl[258] = 28;
    _b = freb(fdeb, 0);
    fd = _b.b;
    revfd = _b.r;
    rev = new u16(32768);
    for (i = 0; i < 32768; ++i) {
      x = (i & 43690) >> 1 | (i & 21845) << 1;
      x = (x & 52428) >> 2 | (x & 13107) << 2;
      x = (x & 61680) >> 4 | (x & 3855) << 4;
      rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
    }
    hMap = (function(cd, mb, r) {
      var s = cd.length;
      var i = 0;
      var l = new u16(mb);
      for (; i < s; ++i) {
        if (cd[i])
          ++l[cd[i] - 1];
      }
      var le = new u16(mb);
      for (i = 1; i < mb; ++i) {
        le[i] = le[i - 1] + l[i - 1] << 1;
      }
      var co;
      if (r) {
        co = new u16(1 << mb);
        var rvb = 15 - mb;
        for (i = 0; i < s; ++i) {
          if (cd[i]) {
            var sv = i << 4 | cd[i];
            var r_1 = mb - cd[i];
            var v = le[cd[i] - 1]++ << r_1;
            for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
              co[rev[v] >> rvb] = sv;
            }
          }
        }
      } else {
        co = new u16(s);
        for (i = 0; i < s; ++i) {
          if (cd[i]) {
            co[i] = rev[le[cd[i] - 1]++] >> 15 - cd[i];
          }
        }
      }
      return co;
    });
    flt = new u8(288);
    for (i = 0; i < 144; ++i)
      flt[i] = 8;
    for (i = 144; i < 256; ++i)
      flt[i] = 9;
    for (i = 256; i < 280; ++i)
      flt[i] = 7;
    for (i = 280; i < 288; ++i)
      flt[i] = 8;
    fdt = new u8(32);
    for (i = 0; i < 32; ++i)
      fdt[i] = 5;
    flm = /* @__PURE__ */ hMap(flt, 9, 0);
    flrm = /* @__PURE__ */ hMap(flt, 9, 1);
    fdm = /* @__PURE__ */ hMap(fdt, 5, 0);
    fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);
    max = function(a) {
      var m = a[0];
      for (var i = 1; i < a.length; ++i) {
        if (a[i] > m)
          m = a[i];
      }
      return m;
    };
    bits = function(d, p, m) {
      var o = p / 8 | 0;
      return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
    };
    bits16 = function(d, p) {
      var o = p / 8 | 0;
      return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
    };
    shft = function(p) {
      return (p + 7) / 8 | 0;
    };
    slc = function(v, s, e) {
      if (s == null || s < 0)
        s = 0;
      if (e == null || e > v.length)
        e = v.length;
      return new u8(v.subarray(s, e));
    };
    ec = [
      "unexpected EOF",
      "invalid block type",
      "invalid length/literal",
      "invalid distance",
      "stream finished",
      "no stream handler",
      ,
      // determined by compression function
      "no callback",
      "invalid UTF-8 data",
      "extra field too long",
      "date not in range 1980-2099",
      "filename too long",
      "stream finishing",
      "invalid zip data"
      // determined by unknown compression method
    ];
    err = function(ind, msg, nt) {
      var e = new Error(msg || ec[ind]);
      e.code = ind;
      if (Error.captureStackTrace)
        Error.captureStackTrace(e, err);
      if (!nt)
        throw e;
      return e;
    };
    inflt = function(dat, st, buf, dict) {
      var sl = dat.length, dl = dict ? dict.length : 0;
      if (!sl || st.f && !st.l)
        return buf || new u8(0);
      var noBuf = !buf;
      var resize = noBuf || st.i != 2;
      var noSt = st.i;
      if (noBuf)
        buf = new u8(sl * 3);
      var cbuf = function(l2) {
        var bl = buf.length;
        if (l2 > bl) {
          var nbuf = new u8(Math.max(bl * 2, l2));
          nbuf.set(buf);
          buf = nbuf;
        }
      };
      var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
      var tbts = sl * 8;
      do {
        if (!lm) {
          final = bits(dat, pos, 1);
          var type = bits(dat, pos + 1, 3);
          pos += 3;
          if (!type) {
            var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
            if (t > sl) {
              if (noSt)
                err(0);
              break;
            }
            if (resize)
              cbuf(bt + l);
            buf.set(dat.subarray(s, t), bt);
            st.b = bt += l, st.p = pos = t * 8, st.f = final;
            continue;
          } else if (type == 1)
            lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
          else if (type == 2) {
            var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
            var tl = hLit + bits(dat, pos + 5, 31) + 1;
            pos += 14;
            var ldt = new u8(tl);
            var clt = new u8(19);
            for (var i = 0; i < hcLen; ++i) {
              clt[clim[i]] = bits(dat, pos + i * 3, 7);
            }
            pos += hcLen * 3;
            var clb = max(clt), clbmsk = (1 << clb) - 1;
            var clm = hMap(clt, clb, 1);
            for (var i = 0; i < tl; ) {
              var r = clm[bits(dat, pos, clbmsk)];
              pos += r & 15;
              var s = r >> 4;
              if (s < 16) {
                ldt[i++] = s;
              } else {
                var c = 0, n = 0;
                if (s == 16)
                  n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i - 1];
                else if (s == 17)
                  n = 3 + bits(dat, pos, 7), pos += 3;
                else if (s == 18)
                  n = 11 + bits(dat, pos, 127), pos += 7;
                while (n--)
                  ldt[i++] = c;
              }
            }
            var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
            lbt = max(lt);
            dbt = max(dt);
            lm = hMap(lt, lbt, 1);
            dm = hMap(dt, dbt, 1);
          } else
            err(1);
          if (pos > tbts) {
            if (noSt)
              err(0);
            break;
          }
        }
        if (resize)
          cbuf(bt + 131072);
        var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
        var lpos = pos;
        for (; ; lpos = pos) {
          var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
          pos += c & 15;
          if (pos > tbts) {
            if (noSt)
              err(0);
            break;
          }
          if (!c)
            err(2);
          if (sym < 256)
            buf[bt++] = sym;
          else if (sym == 256) {
            lpos = pos, lm = null;
            break;
          } else {
            var add2 = sym - 254;
            if (sym > 264) {
              var i = sym - 257, b = fleb[i];
              add2 = bits(dat, pos, (1 << b) - 1) + fl[i];
              pos += b;
            }
            var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
            if (!d)
              err(3);
            pos += d & 15;
            var dt = fd[dsym];
            if (dsym > 3) {
              var b = fdeb[dsym];
              dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
            }
            if (pos > tbts) {
              if (noSt)
                err(0);
              break;
            }
            if (resize)
              cbuf(bt + 131072);
            var end = bt + add2;
            if (bt < dt) {
              var shift = dl - dt, dend = Math.min(dt, end);
              if (shift + bt < 0)
                err(3);
              for (; bt < dend; ++bt)
                buf[bt] = dict[shift + bt];
            }
            for (; bt < end; ++bt)
              buf[bt] = buf[bt - dt];
          }
        }
        st.l = lm, st.p = lpos, st.b = bt, st.f = final;
        if (lm)
          final = 1, st.m = lbt, st.d = dm, st.n = dbt;
      } while (!final);
      return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
    };
    wbits = function(d, p, v) {
      v <<= p & 7;
      var o = p / 8 | 0;
      d[o] |= v;
      d[o + 1] |= v >> 8;
    };
    wbits16 = function(d, p, v) {
      v <<= p & 7;
      var o = p / 8 | 0;
      d[o] |= v;
      d[o + 1] |= v >> 8;
      d[o + 2] |= v >> 16;
    };
    hTree = function(d, mb) {
      var t = [];
      for (var i = 0; i < d.length; ++i) {
        if (d[i])
          t.push({ s: i, f: d[i] });
      }
      var s = t.length;
      var t2 = t.slice();
      if (!s)
        return { t: et, l: 0 };
      if (s == 1) {
        var v = new u8(t[0].s + 1);
        v[t[0].s] = 1;
        return { t: v, l: 1 };
      }
      t.sort(function(a, b) {
        return a.f - b.f;
      });
      t.push({ s: -1, f: 25001 });
      var l = t[0], r = t[1], i0 = 0, i1 = 1, i2 = 2;
      t[0] = { s: -1, f: l.f + r.f, l, r };
      while (i1 != s - 1) {
        l = t[t[i0].f < t[i2].f ? i0++ : i2++];
        r = t[i0 != i1 && t[i0].f < t[i2].f ? i0++ : i2++];
        t[i1++] = { s: -1, f: l.f + r.f, l, r };
      }
      var maxSym = t2[0].s;
      for (var i = 1; i < s; ++i) {
        if (t2[i].s > maxSym)
          maxSym = t2[i].s;
      }
      var tr = new u16(maxSym + 1);
      var mbt = ln(t[i1 - 1], tr, 0);
      if (mbt > mb) {
        var i = 0, dt = 0;
        var lft = mbt - mb, cst = 1 << lft;
        t2.sort(function(a, b) {
          return tr[b.s] - tr[a.s] || a.f - b.f;
        });
        for (; i < s; ++i) {
          var i2_1 = t2[i].s;
          if (tr[i2_1] > mb) {
            dt += cst - (1 << mbt - tr[i2_1]);
            tr[i2_1] = mb;
          } else
            break;
        }
        dt >>= lft;
        while (dt > 0) {
          var i2_2 = t2[i].s;
          if (tr[i2_2] < mb)
            dt -= 1 << mb - tr[i2_2]++ - 1;
          else
            ++i;
        }
        for (; i >= 0 && dt; --i) {
          var i2_3 = t2[i].s;
          if (tr[i2_3] == mb) {
            --tr[i2_3];
            ++dt;
          }
        }
        mbt = mb;
      }
      return { t: new u8(tr), l: mbt };
    };
    ln = function(n, l, d) {
      return n.s == -1 ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1)) : l[n.s] = d;
    };
    lc = function(c) {
      var s = c.length;
      while (s && !c[--s])
        ;
      var cl = new u16(++s);
      var cli = 0, cln = c[0], cls = 1;
      var w = function(v) {
        cl[cli++] = v;
      };
      for (var i = 1; i <= s; ++i) {
        if (c[i] == cln && i != s)
          ++cls;
        else {
          if (!cln && cls > 2) {
            for (; cls > 138; cls -= 138)
              w(32754);
            if (cls > 2) {
              w(cls > 10 ? cls - 11 << 5 | 28690 : cls - 3 << 5 | 12305);
              cls = 0;
            }
          } else if (cls > 3) {
            w(cln), --cls;
            for (; cls > 6; cls -= 6)
              w(8304);
            if (cls > 2)
              w(cls - 3 << 5 | 8208), cls = 0;
          }
          while (cls--)
            w(cln);
          cls = 1;
          cln = c[i];
        }
      }
      return { c: cl.subarray(0, cli), n: s };
    };
    clen = function(cf, cl) {
      var l = 0;
      for (var i = 0; i < cl.length; ++i)
        l += cf[i] * cl[i];
      return l;
    };
    wfblk = function(out, pos, dat) {
      var s = dat.length;
      var o = shft(pos + 2);
      out[o] = s & 255;
      out[o + 1] = s >> 8;
      out[o + 2] = out[o] ^ 255;
      out[o + 3] = out[o + 1] ^ 255;
      for (var i = 0; i < s; ++i)
        out[o + i + 4] = dat[i];
      return (o + 4 + s) * 8;
    };
    wblk = function(dat, out, final, syms, lf, df, eb, li, bs, bl, p) {
      wbits(out, p++, final);
      ++lf[256];
      var _a2 = hTree(lf, 15), dlt = _a2.t, mlb = _a2.l;
      var _b2 = hTree(df, 15), ddt = _b2.t, mdb = _b2.l;
      var _c = lc(dlt), lclt = _c.c, nlc = _c.n;
      var _d = lc(ddt), lcdt = _d.c, ndc = _d.n;
      var lcfreq = new u16(19);
      for (var i = 0; i < lclt.length; ++i)
        ++lcfreq[lclt[i] & 31];
      for (var i = 0; i < lcdt.length; ++i)
        ++lcfreq[lcdt[i] & 31];
      var _e = hTree(lcfreq, 7), lct = _e.t, mlcb = _e.l;
      var nlcc = 19;
      for (; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc)
        ;
      var flen = bl + 5 << 3;
      var ftlen = clen(lf, flt) + clen(df, fdt) + eb;
      var dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + 2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18];
      if (bs >= 0 && flen <= ftlen && flen <= dtlen)
        return wfblk(out, p, dat.subarray(bs, bs + bl));
      var lm, ll, dm, dl;
      wbits(out, p, 1 + (dtlen < ftlen)), p += 2;
      if (dtlen < ftlen) {
        lm = hMap(dlt, mlb, 0), ll = dlt, dm = hMap(ddt, mdb, 0), dl = ddt;
        var llm = hMap(lct, mlcb, 0);
        wbits(out, p, nlc - 257);
        wbits(out, p + 5, ndc - 1);
        wbits(out, p + 10, nlcc - 4);
        p += 14;
        for (var i = 0; i < nlcc; ++i)
          wbits(out, p + 3 * i, lct[clim[i]]);
        p += 3 * nlcc;
        var lcts = [lclt, lcdt];
        for (var it = 0; it < 2; ++it) {
          var clct = lcts[it];
          for (var i = 0; i < clct.length; ++i) {
            var len = clct[i] & 31;
            wbits(out, p, llm[len]), p += lct[len];
            if (len > 15)
              wbits(out, p, clct[i] >> 5 & 127), p += clct[i] >> 12;
          }
        }
      } else {
        lm = flm, ll = flt, dm = fdm, dl = fdt;
      }
      for (var i = 0; i < li; ++i) {
        var sym = syms[i];
        if (sym > 255) {
          var len = sym >> 18 & 31;
          wbits16(out, p, lm[len + 257]), p += ll[len + 257];
          if (len > 7)
            wbits(out, p, sym >> 23 & 31), p += fleb[len];
          var dst = sym & 31;
          wbits16(out, p, dm[dst]), p += dl[dst];
          if (dst > 3)
            wbits16(out, p, sym >> 5 & 8191), p += fdeb[dst];
        } else {
          wbits16(out, p, lm[sym]), p += ll[sym];
        }
      }
      wbits16(out, p, lm[256]);
      return p + ll[256];
    };
    deo = /* @__PURE__ */ new i32([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]);
    et = /* @__PURE__ */ new u8(0);
    dflt = function(dat, lvl, plvl, pre, post, st) {
      var s = st.z || dat.length;
      var o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7e3)) + post);
      var w = o.subarray(pre, o.length - post);
      var lst = st.l;
      var pos = (st.r || 0) & 7;
      if (lvl) {
        if (pos)
          w[0] = st.r >> 3;
        var opt = deo[lvl - 1];
        var n = opt >> 13, c = opt & 8191;
        var msk_1 = (1 << plvl) - 1;
        var prev = st.p || new u16(32768), head = st.h || new u16(msk_1 + 1);
        var bs1_1 = Math.ceil(plvl / 3), bs2_1 = 2 * bs1_1;
        var hsh = function(i2) {
          return (dat[i2] ^ dat[i2 + 1] << bs1_1 ^ dat[i2 + 2] << bs2_1) & msk_1;
        };
        var syms = new i32(25e3);
        var lf = new u16(288), df = new u16(32);
        var lc_1 = 0, eb = 0, i = st.i || 0, li = 0, wi = st.w || 0, bs = 0;
        for (; i + 2 < s; ++i) {
          var hv = hsh(i);
          var imod = i & 32767, pimod = head[hv];
          prev[imod] = pimod;
          head[hv] = imod;
          if (wi <= i) {
            var rem = s - i;
            if ((lc_1 > 7e3 || li > 24576) && (rem > 423 || !lst)) {
              pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i - bs, pos);
              li = lc_1 = eb = 0, bs = i;
              for (var j = 0; j < 286; ++j)
                lf[j] = 0;
              for (var j = 0; j < 30; ++j)
                df[j] = 0;
            }
            var l = 2, d = 0, ch_1 = c, dif = imod - pimod & 32767;
            if (rem > 2 && hv == hsh(i - dif)) {
              var maxn = Math.min(n, rem) - 1;
              var maxd = Math.min(32767, i);
              var ml = Math.min(258, rem);
              while (dif <= maxd && --ch_1 && imod != pimod) {
                if (dat[i + l] == dat[i + l - dif]) {
                  var nl = 0;
                  for (; nl < ml && dat[i + nl] == dat[i + nl - dif]; ++nl)
                    ;
                  if (nl > l) {
                    l = nl, d = dif;
                    if (nl > maxn)
                      break;
                    var mmd = Math.min(dif, nl - 2);
                    var md = 0;
                    for (var j = 0; j < mmd; ++j) {
                      var ti = i - dif + j & 32767;
                      var pti = prev[ti];
                      var cd = ti - pti & 32767;
                      if (cd > md)
                        md = cd, pimod = ti;
                    }
                  }
                }
                imod = pimod, pimod = prev[imod];
                dif += imod - pimod & 32767;
              }
            }
            if (d) {
              syms[li++] = 268435456 | revfl[l] << 18 | revfd[d];
              var lin = revfl[l] & 31, din = revfd[d] & 31;
              eb += fleb[lin] + fdeb[din];
              ++lf[257 + lin];
              ++df[din];
              wi = i + l;
              ++lc_1;
            } else {
              syms[li++] = dat[i];
              ++lf[dat[i]];
            }
          }
        }
        for (i = Math.max(i, wi); i < s; ++i) {
          syms[li++] = dat[i];
          ++lf[dat[i]];
        }
        pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i - bs, pos);
        if (!lst) {
          st.r = pos & 7 | w[pos / 8 | 0] << 3;
          pos -= 7;
          st.h = head, st.p = prev, st.i = i, st.w = wi;
        }
      } else {
        for (var i = st.w || 0; i < s + lst; i += 65535) {
          var e = i + 65535;
          if (e >= s) {
            w[pos / 8 | 0] = lst;
            e = s;
          }
          pos = wfblk(w, pos + 1, dat.subarray(i, e));
        }
        st.i = s;
      }
      return slc(o, 0, pre + shft(pos) + post);
    };
    crct = /* @__PURE__ */ (function() {
      var t = new Int32Array(256);
      for (var i = 0; i < 256; ++i) {
        var c = i, k = 9;
        while (--k)
          c = (c & 1 && -306674912) ^ c >>> 1;
        t[i] = c;
      }
      return t;
    })();
    crc = function() {
      var c = -1;
      return {
        p: function(d) {
          var cr = c;
          for (var i = 0; i < d.length; ++i)
            cr = crct[cr & 255 ^ d[i]] ^ cr >>> 8;
          c = cr;
        },
        d: function() {
          return ~c;
        }
      };
    };
    dopt = function(dat, opt, pre, post, st) {
      if (!st) {
        st = { l: 1 };
        if (opt.dictionary) {
          var dict = opt.dictionary.subarray(-32768);
          var newDat = new u8(dict.length + dat.length);
          newDat.set(dict);
          newDat.set(dat, dict.length);
          dat = newDat;
          st.w = dict.length;
        }
      }
      return dflt(dat, opt.level == null ? 6 : opt.level, opt.mem == null ? st.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : 20 : 12 + opt.mem, pre, post, st);
    };
    mrg = function(a, b) {
      var o = {};
      for (var k in a)
        o[k] = a[k];
      for (var k in b)
        o[k] = b[k];
      return o;
    };
    b2 = function(d, b) {
      return d[b] | d[b + 1] << 8;
    };
    b4 = function(d, b) {
      return (d[b] | d[b + 1] << 8 | d[b + 2] << 16 | d[b + 3] << 24) >>> 0;
    };
    b8 = function(d, b) {
      return b4(d, b) + b4(d, b + 4) * 4294967296;
    };
    wbytes = function(d, b, v) {
      for (; v; ++b)
        d[b] = v, v >>>= 8;
    };
    fltn = function(d, p, t, o) {
      for (var k in d) {
        var val = d[k], n = p + k, op = o;
        if (Array.isArray(val))
          op = mrg(o, val[1]), val = val[0];
        if (ArrayBuffer.isView(val))
          t[n] = [val, op];
        else {
          t[n += "/"] = [new u8(0), op];
          fltn(val, n, t, o);
        }
      }
    };
    te = typeof TextEncoder != "undefined" && /* @__PURE__ */ new TextEncoder();
    td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
    tds = 0;
    try {
      td.decode(et, { stream: true });
      tds = 1;
    } catch (e) {
    }
    dutf8 = function(d) {
      for (var r = "", i = 0; ; ) {
        var c = d[i++];
        var eb = (c > 127) + (c > 223) + (c > 239);
        if (i + eb > d.length)
          return { s: r, r: slc(d, i - 1) };
        if (!eb)
          r += String.fromCharCode(c);
        else if (eb == 3) {
          c = ((c & 15) << 18 | (d[i++] & 63) << 12 | (d[i++] & 63) << 6 | d[i++] & 63) - 65536, r += String.fromCharCode(55296 | c >> 10, 56320 | c & 1023);
        } else if (eb & 1)
          r += String.fromCharCode((c & 31) << 6 | d[i++] & 63);
        else
          r += String.fromCharCode((c & 15) << 12 | (d[i++] & 63) << 6 | d[i++] & 63);
      }
    };
    slzh = function(d, b) {
      return b + 30 + b2(d, b + 26) + b2(d, b + 28);
    };
    zh = function(d, b, z) {
      var fnl = b2(d, b + 28), efl = b2(d, b + 30), fn = strFromU8(d.subarray(b + 46, b + 46 + fnl), !(b2(d, b + 8) & 2048)), es = b + 46 + fnl;
      var _a2 = z64hs(d, es, efl, z, b4(d, b + 20), b4(d, b + 24), b4(d, b + 42)), sc = _a2[0], su = _a2[1], off = _a2[2];
      return [b2(d, b + 10), sc, su, fn, es + efl + b2(d, b + 32), off];
    };
    z64hs = function(d, b, l, z, sc, su, off) {
      var nsc = sc == 4294967295, nsu = su == 4294967295, noff = off == 4294967295, e = b + l;
      var nf = nsc + nsu + noff;
      if (z && nf) {
        for (; b + 4 < e; b += 4 + b2(d, b + 2)) {
          if (b2(d, b) == 1) {
            return [
              nsc ? b8(d, b + 4 + 8 * nsu) : sc,
              nsu ? b8(d, b + 4) : su,
              noff ? b8(d, b + 4 + 8 * (nsu + nsc)) : off,
              1
            ];
          }
        }
        if (z < 2)
          err(13);
      }
      return [sc, su, off, 0];
    };
    exfl = function(ex) {
      var le = 0;
      if (ex) {
        for (var k in ex) {
          var l = ex[k].length;
          if (l > 65535)
            err(9);
          le += l + 4;
        }
      }
      return le;
    };
    wzh = function(d, b, f, fn, u, c, ce, co) {
      var fl2 = fn.length, ex = f.extra, col = co && co.length;
      var exl = exfl(ex);
      wbytes(d, b, ce != null ? 33639248 : 67324752), b += 4;
      if (ce != null)
        d[b++] = 20, d[b++] = f.os;
      d[b] = 20, b += 2;
      d[b++] = f.flag << 1 | (c < 0 && 8), d[b++] = u && 8;
      d[b++] = f.compression & 255, d[b++] = f.compression >> 8;
      var dt = new Date(f.mtime == null ? Date.now() : f.mtime), y = dt.getFullYear() - 1980;
      if (y < 0 || y > 119)
        err(10);
      wbytes(d, b, y << 25 | dt.getMonth() + 1 << 21 | dt.getDate() << 16 | dt.getHours() << 11 | dt.getMinutes() << 5 | dt.getSeconds() >> 1), b += 4;
      if (c != -1) {
        wbytes(d, b, f.crc);
        wbytes(d, b + 4, c < 0 ? -c - 2 : c);
        wbytes(d, b + 8, f.size);
      }
      wbytes(d, b + 12, fl2);
      wbytes(d, b + 14, exl), b += 16;
      if (ce != null) {
        wbytes(d, b, col);
        wbytes(d, b + 6, f.attrs);
        wbytes(d, b + 10, ce), b += 14;
      }
      d.set(fn, b);
      b += fl2;
      if (exl) {
        for (var k in ex) {
          var exf = ex[k], l = exf.length;
          wbytes(d, b, +k);
          wbytes(d, b + 2, l);
          d.set(exf, b + 4), b += 4 + l;
        }
      }
      if (col)
        d.set(co, b), b += col;
      return b;
    };
    wzf = function(o, b, c, d, e) {
      wbytes(o, b, 101010256);
      wbytes(o, b + 8, c);
      wbytes(o, b + 10, c);
      wbytes(o, b + 12, d);
      wbytes(o, b + 16, e);
    };
  }
});

// src/commands/bundle.ts
var bundle_exports = {};
__export(bundle_exports, {
  BUNDLE_SIGNATURE_PREFIX: () => BUNDLE_SIGNATURE_PREFIX,
  DEFAULT_KEY_DIR: () => DEFAULT_KEY_DIR,
  PRIVATE_KEY_FILE: () => PRIVATE_KEY_FILE,
  SIGNING_KEY_ENV: () => SIGNING_KEY_ENV,
  bundleSignatureMessage: () => bundleSignatureMessage,
  generateSigningKey: () => generateSigningKey,
  publicKeyBase64: () => publicKeyBase64,
  readBundleVersion: () => readBundleVersion,
  runBundle: () => runBundle,
  runKeygen: () => runKeygen,
  runSign: () => runSign,
  signBundle: () => signBundle
});
import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, sign } from "node:crypto";
import { existsSync as existsSync9, mkdirSync as mkdirSync6, readFileSync as readFileSync10, writeFileSync as writeFileSync5 } from "node:fs";
import { join as join10, resolve as resolve5 } from "node:path";
var BUNDLE_SIGNATURE_PREFIX, DEFAULT_KEY_DIR, PRIVATE_KEY_FILE, SIGNING_KEY_ENV, VERSION_ENTRY, bundleSignatureMessage, publicKeyBase64, generateSigningKey, readBundleVersion, signBundle, parseBundleArgs, USAGE, runKeygen, loadPrivateKey, runSign, runBundle;
var init_bundle = __esm({
  "src/commands/bundle.ts"() {
    "use strict";
    init_esm();
    init_config();
    BUNDLE_SIGNATURE_PREFIX = "aqutter-bundle-v1";
    DEFAULT_KEY_DIR = ".aqutter-keys";
    PRIVATE_KEY_FILE = "bundle-signing.key";
    SIGNING_KEY_ENV = "AQUTTER_BUNDLE_SIGNING_KEY";
    VERSION_ENTRY = "version.json";
    bundleSignatureMessage = (version, sha256Hex) => {
      return Buffer.from(`${BUNDLE_SIGNATURE_PREFIX}
${version}
${sha256Hex.toLowerCase()}
`, "utf8");
    };
    publicKeyBase64 = (privateKeyPem) => {
      const spki = createPublicKey(createPrivateKey(privateKeyPem)).export({ format: "der", type: "spki" });
      return spki.subarray(spki.length - 32).toString("base64");
    };
    generateSigningKey = () => {
      const { privateKey } = generateKeyPairSync("ed25519");
      const privatePem = privateKey.export({ format: "pem", type: "pkcs8" }).toString();
      return { privatePem, publicKey: publicKeyBase64(privatePem) };
    };
    readBundleVersion = (zip) => {
      let entries;
      try {
        entries = unzipSync(zip, { filter: (file) => file.name === VERSION_ENTRY });
      } catch {
        throw new ConfigError("\u4E0D\u662F\u5408\u6CD5\u7684 zip \u6A94");
      }
      const raw = entries[VERSION_ENTRY];
      if (raw === void 0) {
        throw new ConfigError(`\u7DB2\u9801\u5305\u5167\u6C92\u6709 ${VERSION_ENTRY}`);
      }
      let parsed;
      try {
        parsed = JSON.parse(new TextDecoder().decode(raw));
      } catch {
        throw new ConfigError(`\u7DB2\u9801\u5305\u5167\u7684 ${VERSION_ENTRY} \u4E0D\u662F\u5408\u6CD5\u7684 JSON`);
      }
      const version = parsed?.version;
      if (typeof version !== "string" || version === "") {
        throw new ConfigError(`\u7DB2\u9801\u5305\u5167\u7684 ${VERSION_ENTRY} \u7F3A\u5C11\u5B57\u4E32\u7684 version`);
      }
      return version;
    };
    signBundle = (zip, privateKeyPem) => {
      const version = readBundleVersion(zip);
      const sha256 = createHash("sha256").update(zip).digest("hex");
      let key;
      try {
        key = createPrivateKey(privateKeyPem);
      } catch {
        throw new ConfigError("\u79C1\u9470\u4E0D\u662F\u5408\u6CD5\u7684 PEM");
      }
      if (key.asymmetricKeyType !== "ed25519") {
        throw new ConfigError("\u79C1\u9470\u5FC5\u9808\u662F Ed25519");
      }
      const signature = sign(null, bundleSignatureMessage(version, sha256), key).toString("base64");
      return { version, sha256, size: zip.length, signature };
    };
    parseBundleArgs = (argv) => {
      const positional = [];
      const flags = {};
      let printJson = false;
      for (let index = 0; index < argv.length; index++) {
        const arg = argv[index];
        if (arg === "--print-json") {
          printJson = true;
          continue;
        }
        const withValue = /^--(key|out)(?:=(.*))?$/.exec(arg);
        if (withValue) {
          const next = argv[index + 1];
          if (withValue[2] !== void 0) {
            flags[withValue[1]] = withValue[2];
          } else if (next !== void 0 && !next.startsWith("--")) {
            flags[withValue[1]] = next;
            index += 1;
          } else {
            throw new ConfigError(`--${withValue[1]} \u9700\u8981\u503C`);
          }
          continue;
        }
        if (arg.startsWith("--")) {
          throw new ConfigError(`\u672A\u77E5\u65D7\u6A19\u300C${arg}\u300D`);
        }
        positional.push(arg);
      }
      return { positional, flags, printJson };
    };
    USAGE = `\u7528\u6CD5\uFF1A
  aqutter bundle keygen [--out=<\u8CC7\u6599\u593E>]
  aqutter bundle sign <bundle.zip> --key=<\u79C1\u9470.pem> [--print-json]`;
    runKeygen = (cwd, args) => {
      if (args.positional.length > 0) {
        throw new ConfigError(USAGE);
      }
      const dir = resolve5(cwd, args.flags.out ?? DEFAULT_KEY_DIR);
      const keyFile = join10(dir, PRIVATE_KEY_FILE);
      if (existsSync9(keyFile)) {
        throw new ConfigError(`${keyFile} \u5DF2\u5B58\u5728\uFF0C\u4E0D\u8986\u84CB\u3002\u8981\u7522\u751F\u65B0\u7684\u91D1\u9470\u8ACB\u63DB\u4E00\u500B\u8CC7\u6599\u593E\uFF08--out\uFF09\u6216\u5148\u81EA\u884C\u8655\u7406\u820A\u6A94\u3002`);
      }
      const { privatePem, publicKey } = generateSigningKey();
      mkdirSync6(dir, { recursive: true });
      writeFileSync5(keyFile, privatePem, { flag: "wx", mode: 384 });
      console.log(`\u5DF2\u7522\u751F\u79C1\u9470\uFF1A${keyFile}`);
      console.log("\u79C1\u9470\u53EA\u7559\u5728\u7C3D\u7F72\u7AEF\uFF1A\u4E0D\u8981\u63D0\u4EA4\u9032\u7248\u63A7\u3001\u4E0D\u8981\u653E\u9032 App \u6216\u7DE8\u8B6F\u671F env\u3002\u5EFA\u8B70\u628A\u8CC7\u6599\u593E\u52A0\u5165 .gitignore\uFF0C\u4E26\u53E6\u5916\u5099\u4EFD\u5230\u5BC6\u78BC\u7BA1\u7406\u5668\u3002");
      console.log("");
      console.log("\u516C\u9470\uFF08\u4E0D\u662F\u6A5F\u5BC6\uFF09\uFF0C\u586B\u9032\u5404\u74B0\u5883 env \u6A94\u5F8C\u91CD\u7DE8 App\uFF1A");
      console.log(`AQUTTER_UPDATE_PUBLIC_KEYS=${publicKey}`);
    };
    loadPrivateKey = (cwd, keyFlag) => {
      if (keyFlag !== void 0) {
        const file = resolve5(cwd, keyFlag);
        if (!existsSync9(file)) {
          throw new ConfigError(`\u627E\u4E0D\u5230\u79C1\u9470\u6A94\uFF1A${file}`);
        }
        return readFileSync10(file, "utf8");
      }
      const fromEnv = process.env[SIGNING_KEY_ENV];
      if (fromEnv !== void 0 && fromEnv.trim() !== "") {
        return fromEnv;
      }
      throw new ConfigError(`\u9700\u8981\u79C1\u9470\uFF1A\u7528 --key=<\u79C1\u9470.pem>\uFF0C\u6216\u8A2D\u5B9A\u74B0\u5883\u8B8A\u6578 ${SIGNING_KEY_ENV}\uFF08PEM \u5167\u5BB9\uFF09\u3002`);
    };
    runSign = (cwd, args) => {
      if (args.positional.length !== 1) {
        throw new ConfigError(USAGE);
      }
      const zipFile = resolve5(cwd, args.positional[0]);
      if (!existsSync9(zipFile)) {
        throw new ConfigError(`\u627E\u4E0D\u5230\u7DB2\u9801\u5305\uFF1A${zipFile}`);
      }
      const result = signBundle(new Uint8Array(readFileSync10(zipFile)), loadPrivateKey(cwd, args.flags.key));
      const fields = { version: result.version, sha256: result.sha256, signature: result.signature, size: result.size };
      if (args.printJson) {
        console.log(JSON.stringify(fields));
        return;
      }
      console.log("\u628A\u4E0B\u9762\u7684\u6B04\u4F4D\u653E\u9032\u66F4\u65B0\u4F3A\u670D\u5668\u7684 version.json\uFF08\u8207 url \u4E26\u5217\uFF09\uFF1A");
      console.log(JSON.stringify(fields, null, 2));
    };
    runBundle = (cwd, argv) => {
      const [sub, ...rest] = argv;
      if (sub === "keygen") {
        runKeygen(cwd, parseBundleArgs(rest));
        return;
      }
      if (sub === "sign") {
        runSign(cwd, parseBundleArgs(rest));
        return;
      }
      throw new ConfigError(USAGE);
    };
  }
});

// src/commands/plugin.ts
var plugin_exports = {};
__export(plugin_exports, {
  pickInstalledName: () => pickInstalledName,
  runPlugin: () => runPlugin,
  toClassName: () => toClassName,
  toSnake: () => toSnake
});
import { spawnSync as spawnSync4 } from "node:child_process";
import { existsSync as existsSync10, readFileSync as readFileSync11, rmSync, writeFileSync as writeFileSync6 } from "node:fs";
import { isAbsolute as isAbsolute3, join as join11, relative as relative3, resolve as resolve6 } from "node:path";
var TAG3, fail2, capitalize, toClassName, toSnake, runPm, readDependencySpecs, pickInstalledName, clientRefOf, create, ensureRequires, add, reportNativeGaps, reportCreated, findDependents, remove, runPlugin;
var init_plugin = __esm({
  "src/commands/plugin.ts"() {
    "use strict";
    init_config();
    init_native();
    init_shared();
    init_template();
    init_plugins();
    init_web();
    init_manifest();
    init_doctor();
    init_init();
    TAG3 = "plugin";
    fail2 = (message) => {
      console.error(`[${TAG3}] ${message}`);
      process.exit(1);
    };
    capitalize = (word) => word.charAt(0).toUpperCase() + word.slice(1);
    toClassName = (id) => id.split("-").map(capitalize).join("");
    toSnake = (id) => id.replace(/-/g, "_");
    runPm = (pm, args, cwd) => {
      console.log(`[${TAG3}] ${pm} ${args.join(" ")}`);
      const result = spawnSync4(pm, args, { cwd, stdio: "inherit", shell: IS_WIN });
      if (result.status !== 0) {
        fail2(`${pm} ${args.join(" ")} \u5931\u6557\uFF08exit ${result.status ?? "signal"}\uFF09\u3002`);
      }
    };
    readDependencySpecs = (root) => {
      const file = join11(root, "package.json");
      if (!existsSync10(file)) {
        return /* @__PURE__ */ new Map();
      }
      const json = JSON.parse(readFileSync11(file, "utf8"));
      return new Map(Object.entries({ ...json.devDependencies, ...json.dependencies }));
    };
    pickInstalledName = (before, after, source) => {
      const added = [...after.keys()].find((name) => !before.has(name));
      if (added !== void 0) {
        return added;
      }
      const changed = [...after].find(([name, spec]) => before.has(name) && before.get(name) !== spec);
      if (changed !== void 0) {
        return changed[0];
      }
      if (after.has(source)) {
        return source;
      }
      return [...after].find(([, spec]) => spec === source)?.[0];
    };
    clientRefOf = (spec) => /^github:Aqutter\/aqutter-js#([^&\s]+)$/.exec(spec)?.[1] ?? null;
    create = async (cwd, argv) => {
      const { positional, flags } = parseArgs(argv.filter((arg) => arg !== "--offline" && arg !== "--refresh"));
      const id = positional[0];
      if (!id || !PLUGIN_ID_PATTERN.test(id)) {
        return fail2(`\u7528\u6CD5\uFF1Aaqutter plugin create <id>\uFF08id \u70BA\u5C0F\u5BEB\u5B57\u6BCD\u958B\u982D\u3001\u50C5\u542B\u5C0F\u5BEB\u5B57\u6BCD / \u6578\u5B57 / \u9023\u5B57\u865F\uFF0C\u4F8B\u5982 haptics\uFF09`);
      }
      const dirName = flags.dir ?? `aqutter-plugin-${id}`;
      const target = resolve6(cwd, dirName);
      if (existsSync10(target)) {
        return fail2(`${dirName} \u5DF2\u5B58\u5728\u3002`);
      }
      let refs;
      if (flags["shell-ref"] !== void 0) {
        refs = { shellRef: flags["shell-ref"], clientRef: flags["shell-ref"] };
      } else {
        const { expected } = await loadExpectedProfile(readManifestFlags(argv));
        const clientRef = clientRefOf(expected.clientSpec);
        if (clientRef === null) {
          return fail2(`\u6846\u67B6\u7248\u672C ${expected.version} \u7684 client \u4E0D\u662F GitHub \u4F9D\u8CF4\uFF08${expected.clientSpec}\uFF09\uFF0Cplugin create \u9084\u4E0D\u652F\u63F4\uFF1B\u8ACB\u7528 --shell-ref \u6307\u5B9A\u3002`);
        }
        refs = { shellRef: expected.version, clientRef };
      }
      const variables = {
        id,
        idSnake: toSnake(id),
        className: toClassName(id),
        dartPackage: `aqutter_plugin_${toSnake(id)}`,
        npmName: flags["npm-name"] ?? `aqutter-plugin-${id}`,
        shellRef: refs.shellRef,
        clientRef: refs.clientRef
      };
      const { written } = renderTree(join11(findTemplateRoot(), "plugin"), target, variables);
      if (flags["shell-path"]) {
        const shellFlag = flags["shell-path"];
        const rel = isAbsolute3(shellFlag) ? shellFlag : relative3(target, resolve6(cwd, shellFlag)).split("\\").join("/");
        const pubspec = join11(target, "pubspec.yaml");
        writeFileSync6(pubspec, usePathDependency(readFileSync11(pubspec, "utf8"), rel));
      }
      console.log(`[${TAG3}] \u5DF2\u5EFA\u7ACB ${dirName}/\uFF08${written.length} \u500B\u6A94\u6848\uFF09`);
      console.log("\n\u4E0B\u4E00\u6B65\uFF1A");
      console.log(`  cd ${dirName} && pnpm install && flutter pub get && flutter test`);
      console.log(`  \u4E4B\u5F8C\u5728 App \u5C08\u6848\uFF1Aaqutter plugin add file:../${dirName}`);
    };
    ensureRequires = (cwd, ownerNpm, descriptor, seen) => {
      const project = loadProject(cwd);
      for (const [name, range] of Object.entries(descriptor.requires ?? {})) {
        if (seen.has(name)) {
          fail2(`plugin \u7684 requires \u5F62\u6210\u5FAA\u74B0\uFF1A${[...seen, name].join(" \u2192 ")}`);
        }
        if (!project.config.plugins.some((entry) => entry.npm === name)) {
          const source = readDependencySpecs(join11(project.root, "node_modules", ownerNpm)).get(name);
          if (source === void 0) {
            fail2(`${ownerNpm} \u7684 requires \u5217\u4E86 ${name}\uFF0C\u4F46\u5B83\u7684 package.json dependencies \u6C92\u6709\uFF0C\u7121\u6CD5\u5224\u65B7\u8981\u5F9E\u54EA\u88E1\u5B89\u88DD\u3002`);
          }
          console.log(`[${TAG3}] ${descriptor.id} \u9700\u8981 ${name}\uFF08${range}\uFF09\uFF0C\u4E00\u4F75\u5B89\u88DD\u3002`);
          add(cwd, [source], /* @__PURE__ */ new Set([...seen, name]));
        }
      }
      const after = loadProject(cwd);
      const problems = findRequireProblems(descriptor.id, descriptor, after.config.plugins, (name) => readInstalledVersion(after.root, name));
      if (problems.length > 0) {
        fail2(`${problems.join("\uFF1B")}\u3002\u300C${descriptor.id}\u300D\u672A\u767B\u8A18\uFF1B\u5DF2\u4E00\u4F75\u5B89\u88DD\u7684 plugin \u4ECD\u6703\u4FDD\u7559\uFF0C\u8981\u9084\u539F\u8ACB\u7528 aqutter plugin remove\u3002`);
      }
    };
    add = (cwd, argv, seen = /* @__PURE__ */ new Set()) => {
      const merged = [];
      for (let index = 0; index < argv.length; index++) {
        merged.push(argv[index] === "--features" && argv[index + 1] !== void 0 ? `--features=${argv[++index]}` : argv[index]);
      }
      const { positional, flags } = parseArgs(merged.filter((arg) => arg !== "--no-install"));
      const source = positional[0];
      if (!source) {
        return fail2("\u7528\u6CD5\uFF1Aaqutter plugin add <\u4F86\u6E90>\uFF08\u5957\u4EF6\u540D\u3001github:owner/repo \u6216 file:\u8DEF\u5F91\uFF09");
      }
      const project = loadProject(cwd);
      const pm = detectPackageManager(project.root);
      const before = readDependencySpecs(project.root);
      const alreadyInstalled = [...before].some(([name, spec]) => spec === source && existsSync10(join11(project.root, "node_modules", name, "aqutter-plugin.json")));
      if (!argv.includes("--no-install") && !alreadyInstalled) {
        runPm(pm, addArgs(pm, source), project.root);
      }
      const after = readDependencySpecs(project.root);
      const npmName = pickInstalledName(before, after, source);
      if (!npmName) {
        return fail2("\u7121\u6CD5\u5224\u65B7\u5B89\u88DD\u7684 npm \u5957\u4EF6\u540D\uFF1B\u8ACB\u78BA\u8A8D\u5B89\u88DD\u6210\u529F\uFF08\u6216\u5957\u4EF6\u5DF2\u5B58\u5728\u6642\uFF0C\u7528\u5957\u4EF6\u540D\u7576\u4F86\u6E90\uFF09\u3002");
      }
      const descriptor = readInstalledDescriptor(project.root, npmName);
      if (project.config.plugins.some((entry) => entry.id === descriptor.id && entry.npm !== npmName)) {
        return fail2(`plugin id\u300C${descriptor.id}\u300D\u5DF2\u88AB\u53E6\u4E00\u500B\u5957\u4EF6\u4F7F\u7528\u3002`);
      }
      ensureRequires(cwd, npmName, descriptor, /* @__PURE__ */ new Set([...seen, npmName]));
      const latest = loadProject(cwd);
      let features;
      try {
        features = flags.features === void 0 ? void 0 : selectFeatures(descriptor, flags.features.split(",").map((name) => name.trim()).filter(Boolean));
      } catch (error) {
        return fail2(error.message);
      }
      const created = updateConfigPlugins(latest, (plugins) => [
        ...plugins.filter((entry) => entry.id !== descriptor.id),
        { id: descriptor.id, npm: npmName, dart: descriptor.dart, ...features === void 0 ? {} : { features } }
      ].sort((a, b) => a.id.localeCompare(b.id)));
      console.log(`[${TAG3}] \u5DF2\u52A0\u5165 plugin\u300C${descriptor.id}\u300D\uFF08${npmName}\uFF09\u3002\u8ACB\u5728 ${latest.config.appDir}/ \u57F7\u884C flutter pub get\u3002`);
      reportCreated(latest, created);
      reportNativeGaps(latest, descriptor, features);
    };
    reportNativeGaps = (project, descriptor, features) => {
      if (descriptor.native === void 0) {
        return;
      }
      const requirements = collectRequirements(descriptor, selectFeatures(descriptor, features));
      const gaps = findNativeGaps(project, requirements);
      if (gaps.length === 0 && requirements.notes.length === 0) {
        return;
      }
      console.log(`[${TAG3}] \u300C${descriptor.id}\u300D\u9700\u8981\u4F60\u5728\u539F\u751F\u5C08\u6848\u88DC\u7684\u8A2D\u5B9A\uFF08CLI \u4E0D\u6703\u66FF\u4F60\u6539\uFF09\uFF1A`);
      for (const gap of gaps) {
        console.log(`  - ${gap.text}`);
      }
      for (const note of requirements.notes) {
        console.log(`  - ${note}`);
      }
    };
    reportCreated = (project, created) => {
      for (const file of created) {
        console.log(`[${TAG3}] \u5DF2\u5EFA\u7ACB ${relative3(project.root, file).split("\\").join("/")}\uFF08\u8981\u7D66 plugin \u5E36\u53C3\u6578\u5C31\u6539\u9019\u500B\u6A94\uFF0C\u4E4B\u5F8C\u4E0D\u6703\u88AB\u8986\u84CB\uFF09\u3002`);
      }
    };
    findDependents = (project, entry) => {
      const names = [];
      for (const other of project.config.plugins) {
        if (other.id === entry.id) {
          continue;
        }
        try {
          if (readInstalledDescriptor(project.root, other.npm).requires?.[entry.npm] !== void 0) {
            names.push(other.id);
          }
        } catch {
        }
      }
      return names;
    };
    remove = (cwd, argv) => {
      const { positional } = parseArgs(argv.filter((arg) => arg !== "--purge" && arg !== "--force"));
      const purge = argv.includes("--purge");
      const id = positional[0];
      if (!id) {
        return fail2("\u7528\u6CD5\uFF1Aaqutter plugin remove <id> [--purge] [--force]");
      }
      const project = loadProject(cwd);
      const entry = project.config.plugins.find((plugin) => plugin.id === id);
      if (!entry) {
        return fail2(`\u5C08\u6848\u5167\u6C92\u6709 plugin\u300C${id}\u300D\u3002`);
      }
      const dependents = findDependents(project, entry);
      if (dependents.length > 0 && !argv.includes("--force")) {
        return fail2(`\u300C${id}\u300D\u4ECD\u88AB ${dependents.map((name) => `\u300C${name}\u300D`).join("\u3001")} \u7684 requires \u9700\u8981\uFF1B\u5148\u79FB\u9664\u5B83\u5011\uFF0C\u6216\u52A0 --force \u5F37\u5236\u79FB\u9664\u3002`);
      }
      updateConfigPlugins(project, (plugins) => plugins.filter((plugin) => plugin.id !== id));
      const pm = detectPackageManager(project.root);
      runPm(pm, ["remove", entry.npm], project.root);
      console.log(`[${TAG3}] \u5DF2\u79FB\u9664 plugin\u300C${id}\u300D\u3002`);
      const file = pluginFilePath(project, id);
      if (!existsSync10(file)) {
        return;
      }
      const shown = relative3(project.root, file).split("\\").join("/");
      if (purge) {
        rmSync(file);
        console.log(`[${TAG3}] \u5DF2\u522A\u9664 ${shown}\u3002`);
      } else {
        console.log(`[${TAG3}] \u5DF2\u4FDD\u7559 ${shown}\uFF08\u5167\u6709\u4F60\u7684\u5BA2\u88FD\uFF09\uFF1B\u4E0D\u9700\u8981\u6642\u8ACB\u81EA\u884C\u522A\u9664\uFF0C\u6216\u6539\u7528 --purge\u3002`);
      }
    };
    runPlugin = async (cwd, argv) => {
      const [sub, ...rest] = argv;
      switch (sub) {
        case "create":
          return await create(cwd, rest);
        case "add":
          return add(cwd, rest);
        case "remove":
          return remove(cwd, rest);
        case "sync": {
          const project = loadProject(cwd);
          const created = syncPlugins(project);
          console.log(`[${TAG3}] \u5DF2\u540C\u6B65 ${project.config.plugins.length} \u500B plugin\u3002`);
          reportCreated(project, created);
          return;
        }
        case "list": {
          const project = loadProject(cwd);
          for (const entry of project.config.plugins) {
            console.log(`${entry.id}	${entry.npm}	${entry.dart.package}`);
          }
          return;
        }
        default:
          return fail2("\u7528\u6CD5\uFF1Aaqutter plugin <create|add|remove|sync|list>");
      }
    };
  }
});

// src/environments.ts
import { existsSync as existsSync11 } from "node:fs";
import { join as join12 } from "node:path";
var normalize, defaultEnvFileOf, envFileOf, fromConfig, listConfigured, resolveEnvironment;
var init_environments = __esm({
  "src/environments.ts"() {
    "use strict";
    init_config();
    init_shared();
    normalize = (path) => path.replace(/^\.\//, "").replace(/\\/g, "/");
    defaultEnvFileOf = (project, name) => `${project.config.envDir}/.env.${name}`;
    envFileOf = (project, name, environment) => environment.envFile ?? defaultEnvFileOf(project, name);
    fromConfig = (project, name, environment, envFile) => ({
      name,
      envFile,
      flavor: environment.flavor ?? null,
      signing: environment.signing ?? null,
      web: effectiveWeb(project.config, name),
      source: "config"
    });
    listConfigured = (project) => {
      const names = Object.keys(project.config.environments);
      return names.length > 0 ? `\u5DF2\u8A2D\u5B9A\u7684\u74B0\u5883\uFF1A${names.join("\u3001")}\u3002` : "\u8A2D\u5B9A\u6A94\u9084\u6C92\u6709 environments\uFF1B\u53EF\u7528 `aqutter env add <\u540D\u7A31>` \u65B0\u589E\u3002";
    };
    resolveEnvironment = (project, value) => {
      if (value === "") {
        return { ok: false, error: "`--env` / `-e` \u9700\u8981\u503C\uFF08\u74B0\u5883\u540D\uFF0C\u6216\u76F8\u5C0D\u5C08\u6848\u6839\u7684 env \u6A94\u8DEF\u5F91\uFF09\u3002" };
      }
      const environments = project.config.environments;
      const configured = Object.hasOwn(environments, value) ? environments[value] : void 0;
      if (configured) {
        const envFile2 = envFileOf(project, value, configured);
        if (!existsSync11(join12(project.root, envFile2))) {
          return {
            ok: false,
            error: `\u74B0\u5883\u300C${value}\u300D\u7684 env \u6A94 \`${envFile2}\` \u4E0D\u5B58\u5728\u3002\u8ACB\u7531 ${project.config.envDir}/.env.example \u8907\u88FD\u4E00\u4EFD\uFF0C\u6216\u4FEE\u6B63 aqutter.config.json \u7684 environments.${value}.envFile\u3002`
          };
        }
        return { ok: true, value: fromConfig(project, value, configured, envFile2) };
      }
      const envFile = resolveEnvFile(project, value);
      if (envFile) {
        const match = Object.entries(environments).find(([name, environment]) => normalize(envFileOf(project, name, environment)) === normalize(envFile));
        if (match) {
          return { ok: true, value: fromConfig(project, match[0], match[1], envFile) };
        }
        return {
          ok: true,
          value: { name: envNameOf(envFile), envFile, flavor: null, signing: null, web: project.config.web, source: "path" }
        };
      }
      const dir = project.config.envDir;
      const conventional = ENVIRONMENT_NAME.test(value) && existsSync11(join12(project.root, `${dir}/.env.${value}`)) ? `${dir}/.env.${value}` : null;
      const hint = conventional ? `\u5075\u6E2C\u5230 \`${conventional}\` \u5B58\u5728\uFF0C\u4F46\u300C${value}\u300D\u4E0D\u5728\u8A2D\u5B9A\u6A94\u88E1\uFF1A\u7528 \`aqutter env add ${value}\` \u767B\u8A18\u5B83\uFF0C\u6216\u6539\u7528 -e ${conventional}\u3002` : `\u4E5F\u53EF\u4EE5\u7D66\u76F8\u5C0D\u5C08\u6848\u6839\u7684 env \u6A94\u8DEF\u5F91\uFF08\u4F8B\u5982 ${dir}/.env.uat\uFF09\u3002`;
      return { ok: false, error: `\u627E\u4E0D\u5230\u74B0\u5883\u6216 env \u6A94\u300C${value}\u300D\u3002${listConfigured(project)}${hint}` };
    };
  }
});

// src/menu.ts
import { existsSync as existsSync12, readFileSync as readFileSync12, readdirSync as readdirSync3 } from "node:fs";
import { join as join13 } from "node:path";
var ENV_PREFIX, SIGNING_FILE, EXAMPLE_MARK, isExample, SIGNING_PLATFORMS, envPathOf, signingPathOf, listDir, listEnvFiles, readIfExists3, listFlavors, listSigningConfigs, resolveXEnv, printOptions, chooseOne, chooseMany;
var init_menu = __esm({
  "src/menu.ts"() {
    "use strict";
    ENV_PREFIX = ".env.";
    SIGNING_FILE = /^signing\.(.+)\.json$/;
    EXAMPLE_MARK = ".example";
    isExample = (name) => name.includes(EXAMPLE_MARK);
    SIGNING_PLATFORMS = ["ios", "macos", "windows"];
    envPathOf = (project, name) => `${project.config.envDir}/${ENV_PREFIX}${name}`;
    signingPathOf = (name) => `signing/signing.${name}.json`;
    listDir = (dir) => existsSync12(dir) ? readdirSync3(dir) : [];
    listEnvFiles = (project) => {
      return listDir(join13(project.root, project.config.envDir)).filter((name) => name.startsWith(ENV_PREFIX) && !isExample(name)).sort().map((name) => ({
        path: `${project.config.envDir}/${name}`,
        name: name.slice(ENV_PREFIX.length)
      }));
    };
    readIfExists3 = (path) => existsSync12(path) ? readFileSync12(path, "utf8") : "";
    listFlavors = (project) => {
      const found = /* @__PURE__ */ new Map();
      const add2 = (name, platform) => {
        const platforms = found.get(name) ?? /* @__PURE__ */ new Set();
        platforms.add(platform);
        found.set(name, platforms);
      };
      const gradle = readIfExists3(join13(project.appDir, "android", "app", "build.gradle.kts"));
      for (const match of gradle.matchAll(/create\("([a-z][a-z0-9]*)"\)/g)) {
        add2(match[1], "android");
      }
      for (const platform of ["ios", "macos"]) {
        const pbxproj = readIfExists3(join13(project.appDir, platform, "Runner.xcodeproj", "project.pbxproj"));
        for (const match of pbxproj.matchAll(/name = "Release-([a-z][a-z0-9]*)";/g)) {
          add2(match[1], platform);
        }
      }
      return [...found.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([name, platforms]) => ({
        name,
        platforms: [...platforms]
      }));
    };
    listSigningConfigs = (project) => {
      const dir = join13(project.appDir, "signing");
      return listDir(dir).filter((name) => SIGNING_FILE.test(name) && !isExample(name)).sort().map((name) => {
        let platforms = [];
        try {
          platforms = Object.keys(JSON.parse(readFileSync12(join13(dir, name), "utf8"))).filter((key) => SIGNING_PLATFORMS.includes(key));
        } catch {
        }
        return {
          path: `signing/${name}`,
          name: SIGNING_FILE.exec(name)[1],
          platforms
        };
      });
    };
    resolveXEnv = (project, flags, {
      tag,
      withSigning
    }) => {
      const xEnv = flags["x-env"] ?? null;
      const configured = xEnv !== null && Object.hasOwn(project.config.environments, xEnv);
      const envPath = flags.env ?? (xEnv ? configured ? xEnv : envPathOf(project, xEnv) : null);
      let flavor = flags.flavor ?? null;
      if (configured) {
        return { envPath, flavor, signingPath: flags.signing ?? null };
      }
      if (flavor === null && xEnv) {
        if (listFlavors(project).some((entry) => entry.name === xEnv)) {
          flavor = xEnv;
        } else {
          console.log(`[${tag}] --x-env=${xEnv}\uFF1A\u672A\u5EFA flavor\u300C${xEnv}\u300D\uFF0C\u4E0D\u5E36 --flavor\u3002`);
        }
      }
      let signingPath = flags.signing ?? null;
      if (withSigning && signingPath === null && xEnv) {
        const candidate = signingPathOf(xEnv);
        if (existsSync12(join13(project.appDir, candidate))) {
          signingPath = candidate;
        } else {
          console.log(`[${tag}] --x-env=${xEnv}\uFF1A\u627E\u4E0D\u5230 ${candidate}\uFF0C\u4E0D\u5E36 --signing\u3002`);
        }
      }
      return {
        envPath,
        flavor,
        signingPath
      };
    };
    printOptions = (title, options) => {
      console.log(`
${title}`);
      options.forEach((option, index) => console.log(`  ${index + 1}) ${option.label}`));
    };
    chooseOne = async (prompter, title, options, defaultIndex = null) => {
      printOptions(title, options);
      const hint = defaultIndex === null ? "" : ` [${defaultIndex + 1}]`;
      for (; ; ) {
        const answer = await prompter.ask(`\u8F38\u5165\u7DE8\u865F${hint}\uFF1A`);
        if (answer === "" && defaultIndex !== null) {
          return options[defaultIndex];
        }
        const index = Number.parseInt(answer, 10) - 1;
        if (Number.isInteger(index) && index >= 0 && index < options.length) {
          return options[index];
        }
        console.log("  \u7121\u6548\u7684\u9078\u64C7\uFF0C\u8ACB\u91CD\u65B0\u8F38\u5165\u3002");
      }
    };
    chooseMany = async (prompter, title, options) => {
      printOptions(title, options);
      for (; ; ) {
        const answer = (await prompter.ask("\u8F38\u5165\u7DE8\u865F\uFF08\u53EF\u591A\u9078\uFF0C\u9017\u865F\u6216\u7A7A\u767D\u5206\u9694\uFF1Ball\uFF1D\u5168\u90E8\uFF09\uFF1A")).toLowerCase();
        if (answer === "all") {
          return [...options];
        }
        const tokens = answer.split(/[\s,]+/).filter(Boolean);
        const indexes = tokens.map((token) => Number.parseInt(token, 10) - 1);
        const valid = tokens.length > 0 && indexes.every((index) => Number.isInteger(index) && index >= 0 && index < options.length);
        if (valid) {
          const picked = new Set(indexes);
          return options.filter((_, index) => picked.has(index));
        }
        console.log("  \u7121\u6548\u7684\u9078\u64C7\uFF0C\u8ACB\u91CD\u65B0\u8F38\u5165\u3002");
      }
    };
  }
});

// src/commands/dev.ts
var dev_exports = {};
__export(dev_exports, {
  runDev: () => runDev
});
import { spawn, spawnSync as spawnSync5 } from "node:child_process";
import { existsSync as existsSync13 } from "node:fs";
import { networkInterfaces } from "node:os";
import { join as join14 } from "node:path";
var TAG4, DEV_SERVER_WAIT_MS, fail3, sleep, isIos, isAndroid, DESKTOP_PLATFORMS, isDesktop, deviceKind, findAdb, lanIp, DESKTOP_TARGETS, runDev;
var init_dev = __esm({
  "src/commands/dev.ts"() {
    "use strict";
    init_shared();
    init_environments();
    init_menu();
    init_web();
    TAG4 = "flutter:dev";
    DEV_SERVER_WAIT_MS = 18e4;
    fail3 = (message) => {
      console.error(`[${TAG4}] ${message}`);
      process.exit(1);
    };
    sleep = (ms) => new Promise((resolve7) => setTimeout(resolve7, ms));
    isIos = (device) => device.targetPlatform?.startsWith("ios") ?? false;
    isAndroid = (device) => device.targetPlatform?.startsWith("android") ?? false;
    DESKTOP_PLATFORMS = /* @__PURE__ */ new Set(["darwin", "windows-x64", "linux-x64"]);
    isDesktop = (device) => DESKTOP_PLATFORMS.has(device.targetPlatform ?? "");
    deviceKind = (device) => {
      if (isDesktop(device)) {
        return "desktop";
      }
      if (isAndroid(device)) {
        return "android";
      }
      if (isIos(device)) {
        return device.emulator ? "sim" : "ios-device";
      }
      return "other";
    };
    findAdb = () => {
      const candidates = [
        join14(process.env.HOME ?? "", "Library/Android/sdk/platform-tools/adb"),
        join14(process.env.HOME ?? "", "Android/Sdk/platform-tools/adb")
      ];
      return candidates.find((path) => existsSync13(path)) ?? "adb";
    };
    lanIp = () => {
      for (const infos of Object.values(networkInterfaces())) {
        for (const info of infos ?? []) {
          if (info.family === "IPv4" && !info.internal) {
            return info.address;
          }
        }
      }
      return null;
    };
    DESKTOP_TARGETS = /* @__PURE__ */ new Set(["macos", "windows", "linux"]);
    runDev = async (project, argv) => {
      const appDir = project.appDir;
      const config = project.config;
      const listDevices = () => {
        const result = spawnSync5("flutter", ["devices", "--machine"], {
          cwd: appDir,
          encoding: "utf8",
          shell: IS_WIN
        });
        try {
          return JSON.parse(result.stdout);
        } catch {
          return [];
        }
      };
      const listEmulators = () => {
        const output = spawnSync5("flutter", ["emulators"], {
          cwd: appDir,
          encoding: "utf8",
          shell: IS_WIN
        }).stdout ?? "";
        return output.split("\n").filter((line) => line.includes("\u2022")).map((line) => line.split("\u2022").map((col) => col.trim())).map((cols) => ({
          id: cols[0],
          platform: cols[cols.length - 1]?.toLowerCase()
        })).filter((emu) => emu.id && emu.id.toLowerCase() !== "id");
      };
      const runningAndroidAvdNames = () => {
        const adb2 = findAdb();
        const names = [];
        for (const device of listDevices().filter(isAndroid)) {
          const output = spawnSync5(adb2, ["-s", device.id, "emu", "avd", "name"], { encoding: "utf8" }).stdout ?? "";
          const name = output.split("\n")[0]?.trim();
          if (name) {
            names.push(name);
          }
        }
        return names;
      };
      const bootableAndroidEmulators = () => {
        const running = new Set(runningAndroidAvdNames());
        return listEmulators().filter((emu) => emu.platform === "android" && !running.has(emu.id)).map((emu) => ({
          label: `${emu.id} [Android \u6A21\u64EC\u5668\xB7\u53EF\u958B\u6A5F]`,
          kind: "android",
          boot: {
            type: "emu",
            id: emu.id
          }
        }));
      };
      const bootableIosSimulators = () => {
        const output = spawnSync5("xcrun", ["simctl", "list", "devices", "available", "--json"], { encoding: "utf8" }).stdout ?? "";
        let data;
        try {
          data = JSON.parse(output);
        } catch {
          return [];
        }
        const sims = [];
        for (const [runtime, devices] of Object.entries(data.devices ?? {})) {
          if (!runtime.includes("iOS")) {
            continue;
          }
          const version = (runtime.split(".").pop() ?? "").replace("iOS-", "iOS ").replace(/-/g, ".");
          for (const device of devices) {
            if (device.state !== "Booted" && device.isAvailable !== false) {
              sims.push({
                label: `${device.name} \xB7 ${version} [iOS \u6A21\u64EC\u5668\xB7\u53EF\u958B\u6A5F]`,
                kind: "sim",
                boot: {
                  type: "sim",
                  udid: device.udid
                }
              });
            }
          }
        }
        return sims;
      };
      const runningTargets = (scope) => {
        return listDevices().filter((device) => device.id !== "chrome" && device.targetPlatform !== "web-javascript").filter((device) => {
          if (scope === "ios") {
            return isIos(device);
          }
          if (scope === "android") {
            return isAndroid(device);
          }
          return true;
        }).map((device) => {
          const kind = deviceKind(device);
          const tag = kind === "desktop" ? "\u684C\u9762" : device.emulator ? "\u6A21\u64EC\u5668" : "\u5BE6\u6A5F";
          return {
            label: `${device.name} (${device.id}) [${tag}\xB7\u57F7\u884C\u4E2D]`,
            deviceId: device.id,
            kind,
            boot: null
          };
        });
      };
      const buildOptions = (scope) => {
        const options = runningTargets(scope);
        if (scope === "all" || scope === "ios") {
          options.push(...bootableIosSimulators());
        }
        if (scope === "all" || scope === "android") {
          options.push(...bootableAndroidEmulators());
        }
        return options;
      };
      let prompter = null;
      const getPrompter = () => {
        prompter ??= createPrompter({
          onClose: () => fail3("\u8F38\u5165\u5DF2\u7D50\u675F\uFF0C\u672A\u555F\u52D5\u4EFB\u4F55\u7A0B\u5E8F\u3002")
        });
        return prompter;
      };
      const closePrompter = () => {
        prompter?.close();
        prompter = null;
      };
      const promptChoice = (options) => chooseOne(getPrompter(), "\u8ACB\u9078\u64C7\u76EE\u6A19\u88DD\u7F6E\uFF1A", options);
      const promptEnvAndFlavor = async (preset2) => {
        let envPath2 = preset2.envPath;
        if (envPath2 === null) {
          const envFiles = listEnvFiles(project);
          if (envFiles.length === 0) {
            envPath2 = config.defaultDevEnv;
          } else {
            const defaultIndex = Math.max(0, envFiles.findIndex((env) => env.path === config.defaultDevEnv));
            envPath2 = (await chooseOne(
              getPrompter(),
              "\u8ACB\u9078\u64C7 env \u6A94\uFF1A",
              envFiles.map((env) => ({
                label: `${env.name.padEnd(12)}${env.path}`,
                path: env.path
              })),
              defaultIndex
            )).path;
          }
        }
        let flavor2 = preset2.flavor;
        if (flavor2 === null) {
          const flavors = listFlavors(project);
          if (flavors.length > 0) {
            flavor2 = (await chooseOne(
              getPrompter(),
              "\u8ACB\u9078\u64C7 flavor\uFF1A",
              [
                {
                  label: "\uFF08\u4E0D\u7528 flavor\uFF09",
                  name: null
                },
                ...flavors.map((entry) => ({
                  label: `${entry.name.padEnd(12)}\u5DF2\u5EFA\u65BC ${entry.platforms.join(" / ")}`,
                  name: entry.name
                }))
              ],
              0
            )).name;
          }
        }
        return {
          envPath: envPath2,
          flavor: flavor2
        };
      };
      const waitForDevice = async (predicate) => {
        for (let attempt = 0; attempt < 30; attempt += 1) {
          const device = listDevices().find(predicate);
          if (device) {
            return device;
          }
          await sleep(4e3);
        }
        return null;
      };
      const ensureBooted = async (choice) => {
        const boot = choice.boot;
        if (!boot) {
          return choice.deviceId;
        }
        if (boot.type === "sim") {
          console.log(`[${TAG4}] \u958B\u6A5F iOS \u6A21\u64EC\u5668\u2026`);
          spawnSync5("xcrun", ["simctl", "boot", boot.udid], { stdio: "inherit" });
          spawnSync5("open", ["-a", "Simulator"], { stdio: "ignore" });
          const device2 = await waitForDevice((d) => d.id === boot.udid);
          if (!device2) {
            return fail3("iOS \u6A21\u64EC\u5668\u555F\u52D5\u903E\u6642\u3002");
          }
          return device2.id;
        }
        console.log(`[${TAG4}] \u555F\u52D5 Android \u6A21\u64EC\u5668 ${boot.id}\u2026`);
        spawnSync5("flutter", ["emulators", "--launch", boot.id], {
          cwd: appDir,
          stdio: "inherit",
          shell: IS_WIN
        });
        const device = await waitForDevice(isAndroid);
        if (!device) {
          return fail3("Android \u6A21\u64EC\u5668\u555F\u52D5\u903E\u6642\u3002");
        }
        return device.id;
      };
      const pickInteractive = async (scope) => {
        const options = buildOptions(scope);
        if (options.length === 0) {
          fail3(`\u627E\u4E0D\u5230 ${scope} \u76EE\u6A19\u88DD\u7F6E\uFF08\u53EF\u5148\u555F\u52D5\u6A21\u64EC\u5668\u6216\u9023\u4E0A\u5BE6\u6A5F\uFF09\u3002`);
        }
        const choice = options.length === 1 ? options[0] : await promptChoice(options);
        const deviceId = await ensureBooted(choice);
        return {
          deviceId,
          kind: choice.kind
        };
      };
      const resolveTarget = async (target2) => {
        if (DESKTOP_TARGETS.has(target2)) {
          return {
            deviceId: target2,
            kind: "desktop"
          };
        }
        if (target2 === "ios-device") {
          const device2 = listDevices().find((d) => isIos(d) && !d.emulator);
          if (!device2) {
            return fail3("\u627E\u4E0D\u5230\u5DF2\u9023\u63A5\u7684 iOS \u5BE6\u6A5F\uFF08\u5BE6\u6A5F\u7121\u6CD5\u81EA\u52D5\u555F\u52D5\uFF0C\u8ACB\u63D2\u4E0A\u4E26\u89E3\u9396\uFF09\u3002");
          }
          return {
            deviceId: device2.id,
            kind: "ios-device"
          };
        }
        if (target2 === "pick" || target2 === "all") {
          return pickInteractive("all");
        }
        if (target2 === "ios") {
          return pickInteractive("ios");
        }
        if (target2 === "android" || target2 === "android-device") {
          return pickInteractive("android");
        }
        const device = listDevices().find((d) => d.id === target2);
        if (!device) {
          return fail3(`\u672A\u77E5 target\u300C${target2}\u300D\uFF0C\u4E14\u975E\u57F7\u884C\u4E2D\u7684 device id\u3002\u53EF\u7528\uFF1A\u7701\u7565(\u4E92\u52D5) / ios / android / macos / windows / linux / ios-device / <device id>\u3002`);
        }
        return {
          deviceId: device.id,
          kind: deviceKind(device)
        };
      };
      const setupConnectivity = ({ deviceId, kind, port: port2 }) => {
        if (kind === "android") {
          const adb2 = findAdb();
          spawnSync5(adb2, ["-s", deviceId, "reverse", `tcp:${port2}`, `tcp:${port2}`], { stdio: "inherit" });
          return {
            devUrl: `http://localhost:${port2}`,
            devHost: null,
            adb: adb2
          };
        }
        if (kind === "ios-device") {
          const ip = lanIp();
          if (!ip) {
            fail3("\u7121\u6CD5\u5075\u6E2C\u958B\u767C\u6A5F\u5340\u7DB2 IP\uFF08iOS \u5BE6\u6A5F dev \u9700\u8981\uFF09\u3002\u8ACB\u78BA\u8A8D\u5DF2\u9023\u4E0A\u7DB2\u8DEF\u3002");
          }
          return {
            devUrl: `http://${ip}:${port2}`,
            devHost: ip,
            adb: null
          };
        }
        return {
          devUrl: `http://localhost:${port2}`,
          devHost: null,
          adb: null
        };
      };
      const { positional, flags } = parseArgs(argv);
      const target = positional[0] ?? "pick";
      const preset = resolveXEnv(project, flags, {
        tag: TAG4,
        withSigning: false
      });
      const { envPath, flavor: selectedFlavor } = target === "pick" ? await promptEnvAndFlavor(preset) : {
        envPath: preset.envPath ?? config.defaultDevEnv,
        flavor: preset.flavor
        // Flutter flavor（對應 iOS scheme + Android productFlavor）
      };
      const port = resolvePort(project, flags);
      if (port === null) {
        return fail3(`--port \u9700\u70BA 1-65535 \u7684\u6574\u6578\uFF0C\u6536\u5230\u300C${flags.port}\u300D\u3002`);
      }
      if (await isPortInUse(port)) {
        return fail3(`\u57E0 ${port} \u5DF2\u6709\u7A0B\u5F0F\u5728\u4F7F\u7528\uFF0C\u8ACB\u6539\u7528 --port=<n>\uFF08\u6216\u5148\u95DC\u9589\u5360\u7528\u8005\uFF09\u3002`);
      }
      if (positional.length > 1) {
        console.warn(`[${TAG4}] \u5FFD\u7565\u591A\u9918\u4F4D\u7F6E\u53C3\u6578\uFF1A${positional.slice(1).join(" ")}\uFF08\u74B0\u5883\u8ACB\u7528 -e <\u74B0\u5883\u540D\u6216 env \u6A94\u8DEF\u5F91>\uFF09`);
      }
      const resolvedEnvironment = resolveEnvironment(project, envPath);
      if (!resolvedEnvironment.ok) {
        return fail3(resolvedEnvironment.error);
      }
      const environment = resolvedEnvironment.value;
      const envFile = environment.envFile;
      const flavor = selectedFlavor ?? environment.flavor;
      const resolved = await resolveTarget(target);
      closePrompter();
      const { devUrl, devHost, adb } = setupConnectivity({
        ...resolved,
        port
      });
      console.log(
        `[${TAG4}] device=${resolved.deviceId} kind=${resolved.kind} env=${envFile}${flavor ? ` flavor=${flavor}` : ""} AQUTTER_DEV_URL=${devUrl}${devHost ? ` DEV_HOST=${devHost}` : ""}`
      );
      const children = [];
      let shuttingDown = false;
      const terminate = (child) => {
        if (!IS_WIN) {
          child.kill("SIGTERM");
          return;
        }
        if (!child.pid) {
          return;
        }
        spawnSync5("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
      };
      const shutdown = (code) => {
        if (shuttingDown) {
          return;
        }
        shuttingDown = true;
        if (adb) {
          spawnSync5(adb, ["-s", resolved.deviceId, "reverse", "--remove", `tcp:${port}`], { stdio: "ignore" });
        }
        for (const child of children) {
          try {
            terminate(child);
          } catch {
          }
        }
        process.exit(code);
      };
      const run = (command, args, options) => {
        const child = spawn(command, args, {
          stdio: "inherit",
          shell: IS_WIN,
          ...options
        });
        children.push(child);
        child.on("exit", (code) => shutdown(code ?? 0));
        return child;
      };
      process.on("SIGINT", () => shutdown(0));
      process.on("SIGTERM", () => shutdown(0));
      const web = createWebAdapter(project, environment.web);
      const devServer = web.dev({
        envFile,
        port,
        devHost: devHost ?? void 0
      });
      run(devServer.command, devServer.args, {
        cwd: project.root,
        env: {
          ...process.env,
          ...devServer.env
        }
      });
      ensureSeedDir(project);
      let lastNotice = 0;
      const ready = await waitForHttpReady([`http://localhost:${port}/`, `http://127.0.0.1:${port}/`], {
        timeoutMs: DEV_SERVER_WAIT_MS,
        intervalMs: 500,
        onWait: (waited) => {
          if (waited - lastNotice >= 5e3) {
            lastNotice = waited;
            console.log(`[${TAG4}] \u7B49\u5F85\u7DB2\u9801 dev server \u5C31\u7DD2\u2026\uFF08${Math.round(waited / 1e3)}s\uFF09`);
          }
        }
      });
      if (!ready) {
        console.error(`[${TAG4}] \u7B49\u4E86 ${DEV_SERVER_WAIT_MS / 1e3}s\uFF0C\u7DB2\u9801 dev server \u4ECD\u672A\u56DE\u61C9\uFF08http://localhost:${port}/\uFF09\u3002\u8ACB\u770B\u4E0A\u65B9 dev server \u7684\u8F38\u51FA\u3002`);
        shutdown(1);
      }
      const flutterArgs = [
        "run",
        "-d",
        resolved.deviceId,
        "--dart-define-from-file",
        join14(project.root, envFile),
        "--dart-define",
        `AQUTTER_DEV_URL=${devUrl}`
      ];
      if (flavor) {
        flutterArgs.push("--flavor", flavor);
      }
      if (resolved.kind === "android") {
        flutterArgs.push("--enable-hcpp");
      }
      run("flutter", flutterArgs, { cwd: appDir });
    };
  }
});

// src/syncSeed.ts
import { readFileSync as readFileSync13, writeFileSync as writeFileSync7 } from "node:fs";
import { join as join15, relative as relative4 } from "node:path";
var VERSION_ENTRY2, FONT_EXTENSIONS, assertNoFonts, buildVersion, packSeed;
var init_syncSeed = __esm({
  "src/syncSeed.ts"() {
    "use strict";
    init_esm();
    init_shared();
    VERSION_ENTRY2 = "version.json";
    FONT_EXTENSIONS = [".woff2", ".woff", ".ttf", ".otf"];
    assertNoFonts = (entryNames) => {
      const fonts = entryNames.filter((name) => FONT_EXTENSIONS.some((ext) => name.toLowerCase().endsWith(ext)));
      if (fonts.length === 0) {
        return;
      }
      throw new Error(
        `[syncSeed] \u7DB2\u9801\u5305\u5167\u4E0D\u61C9\u51FA\u73FE\u5B57\u578B\u6A94\uFF08\u5B57\u578B\u7531 Aqutter \u6BBC\u63D0\u4F9B\uFF0C\u898B /_flutter/fonts/\uFF09\uFF1A
  ${fonts.join("\n  ")}`
      );
    };
    buildVersion = (now = /* @__PURE__ */ new Date()) => {
      const pad = (value) => String(value).padStart(2, "0");
      return [
        pad(now.getUTCFullYear() % 100),
        pad(now.getUTCMonth() + 1),
        pad(now.getUTCDate()),
        pad(now.getUTCHours()),
        pad(now.getUTCMinutes()),
        pad(now.getUTCSeconds())
      ].join("");
    };
    packSeed = (project, sourceRelative) => {
      const sourceDir = join15(project.root, sourceRelative);
      const files = collectFiles(sourceDir);
      if (files.length === 0) {
        throw new Error(`[syncSeed] \u627E\u4E0D\u5230\u7522\u7269\uFF0C\u8ACB\u5148\u7522\u751F\u975C\u614B\u7DB2\u9801\uFF08${sourceDir} \u70BA\u7A7A\uFF09`);
      }
      const zipEntries = {};
      for (const file of files) {
        const name = relative4(sourceDir, file).split("\\").join("/");
        zipEntries[name] = new Uint8Array(readFileSync13(file));
      }
      assertNoFonts(Object.keys(zipEntries));
      const version = buildVersion();
      const versionJson = `${JSON.stringify({ version }, null, 2)}
`;
      zipEntries[VERSION_ENTRY2] = new TextEncoder().encode(versionJson);
      ensureSeedDir(project);
      writeFileSync7(project.seedBundle, zipSync(zipEntries));
      writeFileSync7(project.seedVersion, versionJson);
      console.log(`[syncSeed] \u5DF2\u6253\u5305 ${Object.keys(zipEntries).length} \u500B\u6A94\u6848\uFF08\u7248\u672C ${version}\uFF09\u2192 ${project.seedBundle}`);
      return version;
    };
  }
});

// src/commands/seed.ts
var seed_exports = {};
__export(seed_exports, {
  runSeed: () => runSeed
});
import { spawnSync as spawnSync6 } from "node:child_process";
import { copyFileSync as copyFileSync2, mkdirSync as mkdirSync7, readFileSync as readFileSync14, rmSync as rmSync2 } from "node:fs";
import { join as join16, relative as relative5 } from "node:path";
var TAG5, WEB_ARTIFACT_NAME, fail4, runSeed;
var init_seed = __esm({
  "src/commands/seed.ts"() {
    "use strict";
    init_shared();
    init_environments();
    init_syncSeed();
    init_web();
    TAG5 = "flutter:seed";
    WEB_ARTIFACT_NAME = "web";
    fail4 = (message) => {
      console.error(`[${TAG5}] ${message}`);
      process.exit(1);
    };
    runSeed = async (project, argv) => {
      const { flags } = parseArgs(argv);
      const envPath = flags.env ?? project.config.defaultDevEnv;
      const resolvedEnvironment = resolveEnvironment(project, envPath);
      if (!resolvedEnvironment.ok) {
        return fail4(resolvedEnvironment.error);
      }
      const environment = resolvedEnvironment.value;
      const envFile = environment.envFile;
      const envName = environment.name;
      if (!envName) {
        return fail4(`\u7121\u6CD5\u7531 env \u6A94 \`${envFile}\` \u63A8\u5C0E\u74B0\u5883\u540D\uFF08\u6A94\u540D\u9808\u70BA .env.<\u74B0\u5883> \u5F62\u5F0F\uFF0C\u4F8B\u5982 ${project.config.envDir}/.env.uat\uFF0C\u6216\u5728 aqutter.config.json \u7684 environments \u547D\u540D\uFF09\u3002`);
      }
      console.log(`[${TAG5}] env=${envFile}`);
      const web = createWebAdapter(project, environment.web);
      if (web.cleanDirs.length > 0) {
        console.log(`[${TAG5}] clean: ${web.cleanDirs.join(" / ")}\uFF08\u907F\u514D\u6CBF\u7528\u524D\u4E00\u4EFD env \u7684\u8A2D\u5B9A\u503C\uFF09`);
      }
      for (const dir of web.cleanDirs) {
        rmSync2(join16(project.root, dir), {
          recursive: true,
          force: true
        });
      }
      for (const stepSpec of web.generate({ envFile })) {
        console.log(`[${TAG5}] ${stepSpec.label}: ${stepSpec.command} ${stepSpec.args.join(" ")}`);
        const result = spawnSync6(stepSpec.command, stepSpec.args, {
          cwd: project.root,
          stdio: "inherit",
          shell: IS_WIN,
          env: {
            ...process.env,
            ...stepSpec.env
          }
        });
        if (result.status !== 0) {
          fail4(`\u6B65\u9A5F\u5931\u6557\uFF1A${stepSpec.label}\uFF08exit ${result.status ?? "signal"}\uFF09\u3002`);
        }
      }
      console.log(`[${TAG5}] pack seed`);
      packSeed(project, web.outputDir);
      const { version } = JSON.parse(readFileSync14(project.seedVersion, "utf8"));
      mkdirSync7(project.artifactsDir, { recursive: true });
      const artifact = join16(project.artifactsDir, `${WEB_ARTIFACT_NAME}_${envName}_${version}.zip`);
      copyFileSync2(project.seedBundle, artifact);
      console.log(`[${TAG5}] \u5B8C\u6210\uFF08env=${envFile}\uFF09\u2192 ${relative5(project.root, artifact)}`);
    };
  }
});

// src/signing.ts
import { existsSync as existsSync14, mkdirSync as mkdirSync8, readFileSync as readFileSync15, readdirSync as readdirSync4, writeFileSync as writeFileSync8 } from "node:fs";
import { join as join17 } from "node:path";
function signingSectionOf(config, signingPath, platformKey) {
  const section = config[platformKey];
  if (!section || typeof section !== "object") {
    return null;
  }
  const missing = REQUIRED_FIELDS[platformKey].filter((key) => !section[key]);
  if (platformKey === "windows" && !section.pfx && !section.thumbprint) {
    missing.push("pfx \u6216 thumbprint\uFF08\u4E8C\u64C7\u4E00\uFF09");
  }
  if (missing.length > 0) {
    fail5(`\u7C3D\u7AE0\u8A2D\u5B9A\u6A94 \`${signingPath}\` \u7684 \`${platformKey}\` \u5340\u584A\u7F3A\u6B04\u4F4D\uFF1A${missing.join("\u3001")}\u3002`);
  }
  return section;
}
var TAG6, fail5, step, REQUIRED_FIELDS, DEFAULT_TIMESTAMP_URL, iosPaths, readSigningConfig, xmlEscape, renderExportOptions, archiveAndExportIpa, signMacosApp, signWindowsExe;
var init_signing = __esm({
  "src/signing.ts"() {
    "use strict";
    init_shared();
    TAG6 = "sign";
    fail5 = (message) => {
      console.error(`[${TAG6}] ${message}`);
      process.exit(1);
    };
    step = createStep(TAG6);
    REQUIRED_FIELDS = {
      ios: ["method", "teamId", "certificate", "profile", "bundleId"],
      macos: ["identity"],
      windows: []
    };
    DEFAULT_TIMESTAMP_URL = "http://timestamp.digicert.com";
    iosPaths = (project) => {
      const buildDir = join17(project.appDir, "build", "ios");
      return {
        buildDir,
        archive: join17(buildDir, "archive", "Runner.xcarchive"),
        exportDir: join17(buildDir, "ipa"),
        exportOptions: join17(buildDir, "ExportOptions.plist")
      };
    };
    readSigningConfig = (project, signingPath) => {
      const file = join17(project.appDir, signingPath);
      if (!existsSync14(file)) {
        return fail5(`\u627E\u4E0D\u5230\u7C3D\u7AE0\u8A2D\u5B9A\u6A94 \`${signingPath}\`\uFF08\`--signing=\` \u5403\u7684\u662F\u76F8\u5C0D ${project.config.appDir}/ \u7684\u8DEF\u5F91\uFF0C\u7BC4\u672C\u898B ${project.config.appDir}/signing/signing.example.json\uFF09\u3002`);
      }
      try {
        return JSON.parse(readFileSync15(file, "utf8"));
      } catch (error) {
        return fail5(`\u7C3D\u7AE0\u8A2D\u5B9A\u6A94 \`${signingPath}\` \u4E0D\u662F\u5408\u6CD5 JSON\uFF1A${error.message}`);
      }
    };
    xmlEscape = (value) => {
      return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    };
    renderExportOptions = (ios) => {
      return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>destination</key>
  <string>export</string>
  <key>method</key>
  <string>${xmlEscape(ios.method)}</string>
  <key>signingStyle</key>
  <string>manual</string>
  <key>teamID</key>
  <string>${xmlEscape(ios.teamId)}</string>
  <key>signingCertificate</key>
  <string>${xmlEscape(ios.certificate)}</string>
  <key>provisioningProfiles</key>
  <dict>
    <key>${xmlEscape(ios.bundleId)}</key>
    <string>${xmlEscape(ios.profile)}</string>
  </dict>
  <key>stripSwiftSymbols</key>
  <true/>
  <key>thinning</key>
  <string>&lt;none&gt;</string>
</dict>
</plist>
`;
    };
    archiveAndExportIpa = (project, ios, {
      flavor,
      exportOptionsPath
    }) => {
      const paths = iosPaths(project);
      const scheme = flavor ?? "Runner";
      const configuration = flavor ? `Release-${flavor}` : "Release";
      step("xcodebuild archive", "xcodebuild", [
        "-workspace",
        join17(project.appDir, "ios", "Runner.xcworkspace"),
        "-scheme",
        scheme,
        "-configuration",
        configuration,
        "-archivePath",
        paths.archive,
        "archive",
        "CODE_SIGN_STYLE=Manual",
        `DEVELOPMENT_TEAM=${ios.teamId}`,
        `PROVISIONING_PROFILE_SPECIFIER=${ios.profile}`,
        `CODE_SIGN_IDENTITY=${ios.certificate}`
      ], project.appDir);
      let exportOptions = paths.exportOptions;
      if (exportOptionsPath) {
        exportOptions = join17(project.appDir, exportOptionsPath);
      } else {
        mkdirSync8(paths.buildDir, { recursive: true });
        writeFileSync8(exportOptions, renderExportOptions(ios));
        console.log(`[${TAG6}] \u5DF2\u7531\u7C3D\u7AE0\u8A2D\u5B9A\u7522\u751F ${exportOptions}`);
      }
      step("xcodebuild -exportArchive", "xcodebuild", [
        "-exportArchive",
        "-archivePath",
        paths.archive,
        "-exportOptionsPlist",
        exportOptions,
        "-exportPath",
        paths.exportDir
      ], project.appDir);
    };
    signMacosApp = (project, macos, appPath) => {
      step("codesign", "codesign", [
        "--force",
        "--deep",
        "--options",
        "runtime",
        "--timestamp",
        "--entitlements",
        join17(project.appDir, "macos", "Runner", "Release.entitlements"),
        "--sign",
        macos.identity,
        appPath
      ], project.appDir);
      if (!macos.notaryProfile) {
        return;
      }
      const notaryZip = `${appPath}.notary.zip`;
      step("ditto\uFF08\u516C\u8B49\u7528 zip\uFF09", "ditto", ["-c", "-k", "--keepParent", appPath, notaryZip], project.appDir);
      step("notarytool submit", "xcrun", ["notarytool", "submit", notaryZip, "--keychain-profile", macos.notaryProfile, "--wait"], project.appDir);
      step("stapler staple", "xcrun", ["stapler", "staple", appPath], project.appDir);
    };
    signWindowsExe = (project, windows, releaseDir) => {
      const executables = readdirSync4(releaseDir).filter((name) => name.toLowerCase().endsWith(".exe"));
      if (executables.length === 0) {
        fail5(`Release \u76EE\u9304\u6C92\u6709\u53EF\u7C3D\u7684 .exe\uFF1A${releaseDir}`);
      }
      const certificateArgs = [];
      if (windows.pfx) {
        const password = process.env.WIN_PFX_PASSWORD;
        if (!password) {
          fail5("\u7C3D\u7AE0\u8A2D\u5B9A\u4F7F\u7528 pfx\uFF0C\u4F46 process env \u6C92\u6709 WIN_PFX_PASSWORD\u3002");
        }
        certificateArgs.push("/f", join17(project.appDir, windows.pfx), "/p", password);
      } else {
        certificateArgs.push("/sha1", windows.thumbprint);
      }
      const secrets = process.env.WIN_PFX_PASSWORD ? [process.env.WIN_PFX_PASSWORD] : [];
      for (const name of executables) {
        step(`signtool sign ${name}`, "signtool", [
          "sign",
          "/fd",
          "SHA256",
          "/td",
          "SHA256",
          "/tr",
          windows.timestampUrl ?? DEFAULT_TIMESTAMP_URL,
          ...certificateArgs,
          join17(releaseDir, name)
        ], project.appDir, secrets);
      }
    };
  }
});

// src/commands/build.ts
var build_exports = {};
__export(build_exports, {
  BuildError: () => BuildError,
  FLUTTER_TARGET: () => FLUTTER_TARGET,
  HOST_PLATFORMS: () => HOST_PLATFORMS,
  PLATFORM_LABEL: () => PLATFORM_LABEL,
  SIGNING_SECTION: () => SIGNING_SECTION,
  artifactStem: () => artifactStem,
  locateProduct: () => locateProduct,
  runBuild: () => runBuild
});
import { copyFileSync as copyFileSync3, existsSync as existsSync15, mkdirSync as mkdirSync9, readFileSync as readFileSync16, readdirSync as readdirSync5, readlinkSync, writeFileSync as writeFileSync9 } from "node:fs";
import { basename as basename3, join as join18, relative as relative6 } from "node:path";
var TAG7, FLUTTER_TARGET, fail6, BuildError, DESKTOP_ARCH, findSingle, locateProduct, artifactStem, ZIP_OS_UNIX, UNIX_MODE_SHIFT, UNIX_TYPE_FILE, UNIX_TYPE_SYMLINK, UNIX_PERMISSION_MASK, SYMLINK_PERMISSION, unixAttrs, zipEntryOf, zipDirectory, publishArtifact, step2, SIGNING_SECTION, HOST_PLATFORMS, PLATFORM_LABEL, buildOne, promptSelections, runBuild;
var init_build = __esm({
  "src/commands/build.ts"() {
    "use strict";
    init_esm();
    init_menu();
    init_shared();
    init_environments();
    init_signing();
    init_seed();
    TAG7 = "build";
    FLUTTER_TARGET = {
      apk: "apk",
      aab: "appbundle",
      ios: "ios",
      ipa: "ipa",
      macos: "macos",
      windows: "windows",
      linux: "linux"
    };
    fail6 = (message) => {
      console.error(`[${TAG7}] ${message}`);
      process.exit(1);
    };
    BuildError = class extends Error {
      constructor(message) {
        super(`[${TAG7}] ${message}`);
        this.name = "BuildError";
      }
    };
    DESKTOP_ARCH = process.arch === "arm64" ? "arm64" : "x64";
    findSingle = (dir, extension) => {
      if (!existsSync15(dir)) {
        return null;
      }
      const matches = readdirSync5(dir).filter((entry) => entry.endsWith(extension));
      return matches.length === 1 ? join18(dir, matches[0]) : null;
    };
    locateProduct = (project, target, flavorName) => {
      const buildDir = join18(project.appDir, "build");
      switch (target) {
        case "apk": {
          const file = join18(buildDir, "app", "outputs", "flutter-apk", flavorName ? `app-${flavorName}-release.apk` : "app-release.apk");
          return {
            kind: "file",
            path: existsSync15(file) ? file : null,
            expected: file
          };
        }
        case "aab": {
          const file = flavorName ? join18(buildDir, "app", "outputs", "bundle", `${flavorName}Release`, `app-${flavorName}-release.aab`) : join18(buildDir, "app", "outputs", "bundle", "release", "app-release.aab");
          return {
            kind: "file",
            path: existsSync15(file) ? file : null,
            expected: file
          };
        }
        case "ipa": {
          const dir = join18(buildDir, "ios", "ipa");
          return {
            kind: "file",
            path: findSingle(dir, ".ipa"),
            expected: join18(dir, "*.ipa")
          };
        }
        case "ios": {
          const dir = join18(buildDir, "ios", "iphoneos", "Runner.app");
          return {
            kind: "dir",
            path: existsSync15(dir) ? dir : null,
            expected: dir
          };
        }
        case "macos": {
          const dir = join18(buildDir, "macos", "Build", "Products", flavorName ? `Release-${flavorName}` : "Release");
          return {
            kind: "dir",
            path: findSingle(dir, ".app"),
            expected: join18(dir, "*.app")
          };
        }
        case "windows": {
          const dir = join18(buildDir, "windows", DESKTOP_ARCH, ...flavorName ? [flavorName] : [], "runner", "Release");
          return {
            kind: "dir",
            path: existsSync15(dir) ? dir : null,
            expected: dir
          };
        }
        case "linux": {
          const dir = join18(buildDir, "linux", DESKTOP_ARCH, ...flavorName ? [flavorName] : [], "release", "bundle");
          return {
            kind: "dir",
            path: existsSync15(dir) ? dir : null,
            expected: dir
          };
        }
        default:
          return {
            kind: "file",
            path: null,
            expected: `(\u672A\u77E5\u5E73\u53F0 ${target})`
          };
      }
    };
    artifactStem = (name, envName, flavorName, version) => {
      return [name, envName, flavorName, version].filter(Boolean).join("_");
    };
    ZIP_OS_UNIX = 3;
    UNIX_MODE_SHIFT = 16;
    UNIX_TYPE_FILE = 32768;
    UNIX_TYPE_SYMLINK = 40960;
    UNIX_PERMISSION_MASK = 4095;
    SYMLINK_PERMISSION = 493;
    unixAttrs = (mode) => {
      return mode << UNIX_MODE_SHIFT >>> 0;
    };
    zipEntryOf = (entry) => {
      if (IS_WIN) {
        return new Uint8Array(readFileSync16(entry.path));
      }
      if (entry.kind === ENTRY_KIND.symlink) {
        return [
          new TextEncoder().encode(readlinkSync(entry.path)),
          {
            os: ZIP_OS_UNIX,
            attrs: unixAttrs(UNIX_TYPE_SYMLINK | SYMLINK_PERMISSION),
            level: 0
          }
        ];
      }
      return [
        new Uint8Array(readFileSync16(entry.path)),
        {
          os: ZIP_OS_UNIX,
          attrs: unixAttrs(UNIX_TYPE_FILE | entry.mode & UNIX_PERMISSION_MASK)
        }
      ];
    };
    zipDirectory = (dir, destination) => {
      const rootName = basename3(dir);
      const entries = {};
      for (const entry of collectEntries(dir)) {
        const name = `${rootName}/${relative6(dir, entry.path).split("\\").join("/")}`;
        entries[name] = zipEntryOf(entry);
      }
      writeFileSync9(destination, zipSync(entries));
    };
    publishArtifact = (project, target, envName, flavorName, version) => {
      const product = locateProduct(project, target, flavorName);
      if (!product.path) {
        throw new BuildError(`\u6253\u5305\u5B8C\u6210\u4F46\u627E\u4E0D\u5230\u7522\u7269\uFF1A${product.expected}`);
      }
      mkdirSync9(project.artifactsDir, { recursive: true });
      const stem = artifactStem(project.config.artifactName, envName, flavorName, version);
      if (product.kind === "file") {
        const destination2 = join18(project.artifactsDir, `${stem}.${target}`);
        copyFileSync3(product.path, destination2);
        return destination2;
      }
      const destination = join18(project.artifactsDir, `${stem}_${target}.zip`);
      zipDirectory(product.path, destination);
      return destination;
    };
    step2 = createStep(TAG7);
    SIGNING_SECTION = {
      ipa: "ios",
      macos: "macos",
      windows: "windows"
    };
    HOST_PLATFORMS = {
      darwin: ["apk", "aab", "ios", "ipa", "macos"],
      win32: ["apk", "aab", "windows"],
      linux: ["apk", "aab", "linux"]
    };
    PLATFORM_LABEL = {
      apk: "Android APK",
      aab: "Android App Bundle",
      ios: "iOS .app\uFF08\u4E0D\u7C3D\u3001\u975E\u4EA4\u4ED8\u5F62\u614B\uFF09",
      ipa: "iOS IPA",
      macos: "macOS .app",
      windows: "Windows",
      linux: "Linux"
    };
    buildOne = (project, {
      platform,
      envFile,
      envName,
      appVersion,
      flavor,
      signingPath,
      exportOptions
    }) => {
      let signing = null;
      if (signingPath) {
        const section = SIGNING_SECTION[platform];
        if (section) {
          signing = signingSectionOf(readSigningConfig(project, signingPath), signingPath, section);
        } else {
          console.warn(`[${TAG7}] \u5E73\u53F0 ${platform} \u4E0D\u5957\u7528 --signing\uFF08\u50C5 ipa / macos / windows\uFF09\uFF0C\u5DF2\u5FFD\u7565\u3002`);
        }
      }
      const signedIpa = signing !== null && platform === "ipa";
      const buildTarget = signedIpa ? "ios" : FLUTTER_TARGET[platform];
      const buildArgs = ["build", buildTarget, "--release", `--dart-define-from-file=${join18(project.root, envFile)}`];
      if (flavor) {
        buildArgs.push("--flavor", flavor);
      }
      if (signedIpa) {
        buildArgs.push("--no-codesign");
      } else if (exportOptions) {
        buildArgs.push(`--export-options-plist=${join18(project.appDir, exportOptions)}`);
      }
      step2(`flutter build ${buildTarget}`, "flutter", buildArgs, project.appDir);
      if (signedIpa) {
        archiveAndExportIpa(project, signing, {
          flavor,
          exportOptionsPath: exportOptions
        });
      } else if (signing !== null) {
        const product = locateProduct(project, platform, flavor);
        if (!product.path) {
          throw new BuildError(`\u6253\u5305\u5B8C\u6210\u4F46\u627E\u4E0D\u5230\u8981\u7C3D\u7AE0\u7684\u7522\u7269\uFF1A${product.expected}`);
        }
        if (platform === "macos") {
          signMacosApp(project, signing, product.path);
        } else {
          signWindowsExe(project, signing, product.path);
        }
      }
      return publishArtifact(project, platform, envName, flavor, appVersion);
    };
    promptSelections = async (project, preset) => {
      const prompter = createPrompter({
        onClose: () => fail6("\u8F38\u5165\u5DF2\u7D50\u675F\uFF0C\u672A\u57F7\u884C\u4EFB\u4F55\u5EFA\u7F6E\u3002")
      });
      const hostPlatforms = HOST_PLATFORMS[process.platform] ?? ["apk", "aab"];
      const platforms = (await chooseMany(
        prompter,
        `\u8ACB\u9078\u64C7\u8981\u5EFA\u7F6E\u7684\u5E73\u53F0\uFF08\u672C\u6A5F ${process.platform} \u53EF\u5EFA\uFF09\uFF1A`,
        hostPlatforms.map((platform) => ({
          label: `${platform.padEnd(8)}${PLATFORM_LABEL[platform]}`,
          platform
        }))
      )).map((option) => option.platform);
      let envPath = preset.envPath;
      if (envPath === null) {
        const envFiles = listEnvFiles(project);
        if (envFiles.length === 0) {
          fail6(`${project.config.envDir}/ \u4E0B\u6C92\u6709\u4EFB\u4F55 env \u6A94\uFF08.env.example \u9664\u5916\uFF09\uFF0C\u8ACB\u7531 ${project.config.envDir}/.env.example \u8907\u88FD\u4E00\u4EFD\u3002`);
        }
        const defaultIndex = Math.max(0, envFiles.findIndex((env) => env.path === project.config.defaultProdEnv));
        envPath = (await chooseOne(
          prompter,
          "\u8ACB\u9078\u64C7 env \u6A94\uFF1A",
          envFiles.map((env) => ({
            label: `${env.name.padEnd(12)}${env.path}`,
            path: env.path
          })),
          defaultIndex
        )).path;
      }
      let flavor = preset.flavor;
      if (flavor === null) {
        const flavors = listFlavors(project);
        if (flavors.length > 0) {
          flavor = (await chooseOne(
            prompter,
            "\u8ACB\u9078\u64C7 flavor\uFF1A",
            [
              {
                label: "\uFF08\u4E0D\u7528 flavor\uFF09",
                name: null
              },
              ...flavors.map((entry) => ({
                label: `${entry.name.padEnd(12)}\u5DF2\u5EFA\u65BC ${entry.platforms.join(" / ")}`,
                name: entry.name
              }))
            ],
            0
          )).name;
        }
      }
      let signingPath = preset.signingPath;
      const signable = platforms.some((platform) => SIGNING_SECTION[platform]);
      if (signingPath === null && signable) {
        const configs = listSigningConfigs(project);
        if (configs.length > 0) {
          signingPath = (await chooseOne(
            prompter,
            "\u8ACB\u9078\u64C7\u7C3D\u7AE0\u8A2D\u5B9A\u6A94\uFF08ipa / macos / windows \u9069\u7528\uFF09\uFF1A",
            [
              {
                label: "\uFF08\u4E0D\u7C3D\u7AE0\uFF09",
                path: null
              },
              ...configs.map((entry) => ({
                label: `${entry.path.padEnd(28)}\u6DB5\u84CB ${entry.platforms.join(" / ") || "\uFF08\u7121\u5E73\u53F0\u5340\u584A\uFF09"}`,
                path: entry.path
              }))
            ],
            0
          )).path;
        }
      }
      console.log("\n\u5C07\u4F9D\u5E8F\u5EFA\u7F6E\uFF1A");
      console.log(`  \u5E73\u53F0   : ${platforms.join(", ")}`);
      console.log(`  env    : ${envPath}`);
      console.log(`  flavor : ${flavor ?? "\uFF08\u7121\uFF09"}`);
      console.log(`  \u7C3D\u7AE0   : ${signingPath ?? "\uFF08\u7121\uFF09"}`);
      if (!await prompter.askYesNo("\u78BA\u8A8D\u958B\u59CB\uFF1F")) {
        fail6("\u5DF2\u53D6\u6D88\uFF0C\u672A\u57F7\u884C\u4EFB\u4F55\u5EFA\u7F6E\u3002");
      }
      prompter.close();
      return {
        platforms,
        envPath,
        flavor,
        signingPath
      };
    };
    runBuild = async (project, argv) => {
      const {
        positional,
        flags
      } = parseArgs(argv);
      const exportOptions = flags["export-options"] ?? null;
      const requested = [...new Set(positional.flatMap((arg) => arg.split(",")).filter(Boolean))];
      const unknown = requested.filter((platform) => !FLUTTER_TARGET[platform]);
      if (unknown.length > 0) {
        fail6(`\u672A\u77E5\u5E73\u53F0\u300C${unknown.join("\u300D\u300C")}\u300D\uFF1A${Object.keys(FLUTTER_TARGET).join(" | ")}\uFF08\u7701\u7565\u5373\u9032\u4E92\u52D5\u9078\u55AE\uFF09\u3002`);
      }
      const preset = resolveXEnv(project, flags, {
        tag: TAG7,
        withSigning: true
      });
      const selection = requested.length > 0 ? {
        platforms: requested,
        envPath: preset.envPath ?? project.config.defaultProdEnv,
        // 環境一律用 --env=<env 檔路徑> 或 --x-env=<name>
        flavor: preset.flavor,
        // Flutter flavor（iOS scheme + Android productFlavor）
        signingPath: preset.signingPath
        // 簽章設定檔（相對 App 目錄）；見 signing.ts
      } : await promptSelections(project, preset);
      const {
        platforms,
        envPath
      } = selection;
      const resolvedEnvironment = resolveEnvironment(project, envPath);
      if (!resolvedEnvironment.ok) {
        return fail6(resolvedEnvironment.error);
      }
      const environment = resolvedEnvironment.value;
      const envFile = environment.envFile;
      const flavor = selection.flavor ?? environment.flavor;
      const signingPath = selection.signingPath ?? environment.signing;
      const envName = environment.name;
      if (!envName) {
        return fail6(`\u7121\u6CD5\u7531 env \u6A94 \`${envFile}\` \u63A8\u5C0E\u74B0\u5883\u540D\uFF08\u6A94\u540D\u9808\u70BA .env.<\u74B0\u5883> \u5F62\u5F0F\uFF0C\u4F8B\u5982 ${project.config.envDir}/.env.uat\uFF0C\u6216\u5728 aqutter.config.json \u7684 environments \u547D\u540D\uFF09\u3002`);
      }
      const appVersion = readAppVersion(project);
      if (!appVersion) {
        return fail6(`${project.config.appDir}/pubspec.yaml \u627E\u4E0D\u5230 \`version:\`\uFF0C\u7121\u6CD5\u7D44\u51FA\u7522\u7269\u6A94\u540D\u3002`);
      }
      console.log(
        `[${TAG7}] platform=${platforms.join(",")} env=${envFile}${flavor ? ` flavor=${flavor}` : ""}${exportOptions ? ` export-options=${exportOptions}` : ""}${signingPath ? ` signing=${signingPath}` : ""}`
      );
      if (signingPath) {
        const signable = platforms.filter((entry) => SIGNING_SECTION[entry]);
        const config = readSigningConfig(project, signingPath);
        const unsigned = signable.filter((platform) => signingSectionOf(config, signingPath, SIGNING_SECTION[platform]) === null);
        for (const platform of unsigned) {
          console.warn(`[${TAG7}] \u7C3D\u7AE0\u8A2D\u5B9A\u6A94 \`${signingPath}\` \u6C92\u6709 \`${SIGNING_SECTION[platform]}\` \u5340\u584A\uFF0C\u5E73\u53F0 ${platform} \u4E0D\u7C3D\u7AE0\u3002`);
        }
        if (signable.length > 0 && unsigned.length === signable.length) {
          fail6(`\u7C3D\u7AE0\u8A2D\u5B9A\u6A94 \`${signingPath}\` \u6C92\u6709\u4EFB\u4F55\u9078\u5230\u5E73\u53F0\u7684\u5340\u584A\uFF08${signable.map((platform) => SIGNING_SECTION[platform]).join(" / ")}\uFF09\u3002`);
        }
      }
      try {
        await runSeed(project, [`--env=${environment.source === "config" ? envName : envFile}`]);
      } catch (error) {
        if (error instanceof StepFailure) {
          process.exit(1);
        }
        throw error;
      }
      const results = [];
      for (const platform of platforms) {
        console.log(`
[${TAG7}] ===== ${platform} =====`);
        try {
          const artifact = buildOne(project, {
            platform,
            envFile,
            envName,
            appVersion,
            flavor,
            signingPath,
            exportOptions
          });
          results.push({
            platform,
            artifact: relative6(project.root, artifact)
          });
        } catch (error) {
          if (!(error instanceof StepFailure) && !(error instanceof BuildError)) {
            throw error;
          }
          console.error(error.message);
          results.push({
            platform,
            error: error.message
          });
        }
      }
      const failed = results.filter((result) => result.error);
      if (platforms.length === 1 && failed.length === 0) {
        console.log(`
[${TAG7}] \u5B8C\u6210\uFF1A${platforms[0]}\uFF08env=${envFile}${flavor ? `, flavor=${flavor}` : ""}\uFF09\u2192 ${results[0].artifact}`);
        return;
      }
      console.log(`
[${TAG7}] \u7D50\u679C\uFF08env=${envFile}${flavor ? `, flavor=${flavor}` : ""}\uFF09\uFF1A`);
      for (const result of results) {
        console.log(result.error ? `  \u274C ${result.platform.padEnd(8)}${result.error}` : `  \u2705 ${result.platform.padEnd(8)}${result.artifact}`);
      }
      if (failed.length > 0) {
        process.exit(1);
      }
    };
  }
});

// src/commands/upgrade.ts
var upgrade_exports = {};
__export(upgrade_exports, {
  planUpgrade: () => planUpgrade,
  runUpgrade: () => runUpgrade
});
import { spawnSync as spawnSync7 } from "node:child_process";
import { existsSync as existsSync16, readFileSync as readFileSync17, writeFileSync as writeFileSync10 } from "node:fs";
import { join as join19 } from "node:path";
var TAG8, fail7, planUpgrade, runUpgrade;
var init_upgrade = __esm({
  "src/commands/upgrade.ts"() {
    "use strict";
    init_package();
    init_manifest();
    init_shared();
    init_versioning();
    init_web();
    init_doctor();
    TAG8 = "upgrade";
    fail7 = (message) => {
      console.error(`[${TAG8}] ${message}`);
      process.exit(1);
    };
    planUpgrade = (input, expected) => {
      const info = parsePubspec(input.pubspec);
      const shellIsGit = info.shell?.kind === "git";
      const pubspec = rewritePubspec(input.pubspec, {
        sdk: expected.sdk,
        flutter: expected.flutter,
        shellRef: shellIsGit && !input.keepShellRef ? expected.shellRef : null,
        shellTag: expected.version
      });
      const fvmrc = input.fvmrc === null ? null : rewriteFvmrc(input.fvmrc, expected.flutterVersion) ?? "invalid";
      const packageJson = input.packageJson === null ? null : rewritePackageJson(input.packageJson, { clientSpec: expected.clientSpec, cliSpec: cliInstallSpec(package_default.version) });
      return { pubspec, fvmrc, packageJson, needsPubUpgrade: shellIsGit };
    };
    runUpgrade = async (project, argv) => {
      const booleans = ["--dry-run", "--skip-pub", "--offline", "--refresh", "--allow-downgrade"];
      const dryRun = argv.includes("--dry-run");
      const skipPub = argv.includes("--skip-pub");
      const allowDowngrade = argv.includes("--allow-downgrade");
      const { flags } = parseArgs(argv.filter((arg) => !booleans.includes(arg)));
      const { offline, refresh } = readManifestFlags(argv);
      const { expected, source } = await loadExpectedProfile({
        offline,
        refresh,
        projectConfig: project.config,
        requested: flags.to
      });
      const pubspecFile = join19(project.appDir, "pubspec.yaml");
      const fvmrcFile = join19(project.appDir, ".fvmrc");
      const packageFile = join19(project.root, "package.json");
      if (!existsSync16(pubspecFile)) {
        return fail7(`\u627E\u4E0D\u5230 ${pubspecFile}\u3002\u8ACB\u78BA\u8A8D aqutter.config.json \u7684 appDir\u3002`);
      }
      const originalPubspec = readFileSync17(pubspecFile, "utf8");
      const originalPackage = existsSync16(packageFile) ? readFileSync17(packageFile, "utf8") : null;
      const plan = planUpgrade(
        {
          pubspec: originalPubspec,
          fvmrc: existsSync16(fvmrcFile) ? readFileSync17(fvmrcFile, "utf8") : null,
          packageJson: originalPackage,
          keepShellRef: project.config.shell.path !== void 0
        },
        expected
      );
      console.log(`[${TAG8}] \u5C0D\u9F4A\u5230\u6846\u67B6\u7248\u672C ${expected.version}\uFF08Flutter ${expected.flutterVersion}\u3001\u6BBC ${expected.shellRef.slice(0, 7)}\uFF1Bmanifest \u4F86\u6E90\uFF1A${source}\uFF09${dryRun ? "\uFF08dry-run\uFF0C\u4E0D\u5BEB\u6A94\uFF09" : ""}`);
      const downgrades = detectDowngrades({ pubspec: originalPubspec, fvmrc: existsSync16(fvmrcFile) ? readFileSync17(fvmrcFile, "utf8") : null }, expected);
      if (downgrades.length > 0) {
        const lines = downgrades.map((item) => `  ${item.what}\uFF1A${item.from} \u2192 ${item.to}`);
        if (!allowDowngrade) {
          console.error(`[${TAG8}] \u76EE\u6A19\u6BD4\u73FE\u6CC1\u820A\uFF0C\u5DF2\u62D2\u7D55\uFF08\u6C92\u6709\u6539\u4EFB\u4F55\u6A94\uFF09\uFF1A`);
          for (const line of lines) {
            console.error(line);
          }
          console.error(`[${TAG8}] \u76EE\u6A19\u6BD4\u73FE\u6CC1\u820A\u3002\u5E38\u898B\u539F\u56E0\u662F manifest \u4F86\u81EA\u904E\u671F\u5FEB\u53D6\uFF0C\u53EF\u52A0 --refresh \u91CD\u65B0\u53D6\u5F97\uFF1B\u78BA\u5B9A\u8981\u964D\u7D1A\u624D\u52A0 --allow-downgrade\u3002`);
          process.exit(1);
        }
        console.warn(`[${TAG8}] \u8B66\u544A\uFF1A\u76EE\u6A19\u6BD4\u73FE\u6CC1\u820A\uFF0C\u56E0\u70BA\u6709 --allow-downgrade \u4ECD\u7167\u505A\uFF1A`);
        for (const line of lines) {
          console.warn(line);
        }
      }
      let changed = false;
      const report = (file, changes) => {
        for (const change of changes) {
          console.log(`  ${file}  ${change}`);
        }
        changed = changed || changes.length > 0;
      };
      report("pubspec.yaml", plan.pubspec.changes);
      if (plan.pubspec.changes.length > 0 && !dryRun) {
        writeFileSync10(pubspecFile, plan.pubspec.text);
      }
      if (plan.fvmrc === "invalid") {
        console.warn(`  .fvmrc  \u4E0D\u662F\u5408\u6CD5 JSON\uFF0C\u5DF2\u7565\u904E\uFF08\u8ACB\u624B\u52D5\u4FEE\u6B63\uFF1A{ "flutter": "${expected.flutterVersion}" }\uFF0C\u6216\u522A\u9664\u8A72\u6A94\uFF09`);
      } else if (plan.fvmrc !== null && plan.fvmrc.changed) {
        report(".fvmrc", [`flutter \u2192 ${expected.flutterVersion}`]);
        if (!dryRun) {
          writeFileSync10(fvmrcFile, plan.fvmrc.text);
        }
      }
      const npmChanged = plan.packageJson !== null && plan.packageJson.changes.length > 0;
      if (plan.packageJson !== null) {
        report("package.json", plan.packageJson.changes);
        if (npmChanged && !dryRun) {
          writeFileSync10(packageFile, plan.packageJson.text);
        }
      }
      if (!changed) {
        console.log(`[${TAG8}] \u6A94\u6848\u5DF2\u662F\u6700\u65B0\uFF0C\u4E0D\u9700\u8981\u4FEE\u6539\u3002`);
      }
      if (!dryRun && !skipPub && plan.needsPubUpgrade) {
        console.log(`
[${TAG8}] flutter pub upgrade ${LOCKED_PACKAGES.join(" ")}\uFF08\u8B93 pubspec.lock \u8DDF\u4E0A\uFF09`);
        const result = spawnSync7("flutter", ["pub", "upgrade", ...LOCKED_PACKAGES], {
          cwd: project.appDir,
          stdio: "inherit",
          shell: IS_WIN
        });
        if (result.status !== 0) {
          return fail7("flutter pub upgrade \u5931\u6557\uFF1Bpubspec / .fvmrc / package.json \u5DF2\u66F4\u65B0\uFF0C\u8ACB\u6392\u9664\u554F\u984C\u5F8C\u5728 App \u76EE\u9304\u91CD\u8DD1\u8A72\u6307\u4EE4\u3002");
        }
      }
      console.log(`
[${TAG8}] \u5B8C\u6210\u3002\u5F8C\u7E8C\uFF1A`);
      if (npmChanged && !dryRun) {
        console.log(`  ${installCommandOf(detectPackageManager(project.root))}    # package.json \u7684 Aqutter \u4F9D\u8CF4\u5DF2\u6539\uFF0C\u91CD\u65B0\u5B89\u88DD`);
      }
      console.log("  aqutter doctor    # \u78BA\u8A8D\u4E00\u81F4");
      console.log("  \u6CE8\u610F\uFF1Aandroid/\u3001ios/\u3001windows/ \u7B49\u539F\u751F\u6A94\u6848\u662F init \u6642\u5C55\u958B\u3001\u5C6C\u65BC\u5C08\u6848\u81EA\u5DF1\u7684\uFF0C\u672C\u6307\u4EE4\u4E0D\u6703\u6539\u52D5\u3002");
    };
  }
});

// src/commands/env.ts
var env_exports = {};
__export(env_exports, {
  addEnvironment: () => addEnvironment,
  listEnvironments: () => listEnvironments,
  removeEnvironment: () => removeEnvironment,
  runEnv: () => runEnv
});
import { copyFileSync as copyFileSync4, existsSync as existsSync17, mkdirSync as mkdirSync10, readFileSync as readFileSync18, writeFileSync as writeFileSync11 } from "node:fs";
import { dirname as dirname3, join as join20 } from "node:path";
var TAG9, readRawConfig, writeRawConfig, isEmptyObject, addEnvironment, removeEnvironment, describeWeb, listEnvironments, fail8, USAGE2, runEnv;
var init_env = __esm({
  "src/commands/env.ts"() {
    "use strict";
    init_config();
    init_environments();
    init_menu();
    init_shared();
    TAG9 = "env";
    readRawConfig = (project) => {
      return JSON.parse(readFileSync18(join20(project.root, CONFIG_FILE), "utf8"));
    };
    writeRawConfig = (project, raw) => {
      writeFileSync11(join20(project.root, CONFIG_FILE), `${JSON.stringify(raw, null, 2)}
`);
    };
    isEmptyObject = (value) => Object.keys(value).length === 0;
    addEnvironment = (project, options) => {
      const { name } = options;
      if (!ENVIRONMENT_NAME.test(name)) {
        throw new ConfigError(`\u74B0\u5883\u540D\u300C${name}\u300D\u4E0D\u5408\u6CD5\uFF1A\u9808\u70BA\u5C0F\u5BEB\u5B57\u6BCD\u958B\u982D\uFF0C\u5176\u5F8C\u70BA\u5C0F\u5BEB\u5B57\u6BCD\u3001\u6578\u5B57\u6216\u9023\u5B57\u865F\uFF08\u4F8B\u5982 uat\u3001staging-2\uFF09\u3002`);
      }
      if (Object.hasOwn(project.config.environments, name)) {
        throw new ConfigError(`\u74B0\u5883\u300C${name}\u300D\u5DF2\u5B58\u5728\u65BC ${CONFIG_FILE}\u3002\u8981\u4FEE\u6539\u8ACB\u76F4\u63A5\u7DE8\u8F2F\u8A2D\u5B9A\u6A94\uFF1B\u4E0D\u6703\u8986\u5BEB\u3002`);
      }
      const envFile = options.envFile ?? defaultEnvFileOf(project, name);
      const target = join20(project.root, envFile);
      const createdEnvFile = !existsSync17(target);
      if (createdEnvFile) {
        let source;
        if (options.from !== void 0) {
          const resolved = resolveEnvironment(project, options.from);
          if (!resolved.ok) {
            throw new ConfigError(`--from \u89E3\u6790\u5931\u6557\uFF1A${resolved.error}`);
          }
          source = join20(project.root, resolved.value.envFile);
        } else {
          source = join20(project.root, project.config.envDir, ".env.example");
        }
        mkdirSync10(dirname3(target), { recursive: true });
        if (existsSync17(source)) {
          copyFileSync4(source, target);
        } else if (options.from !== void 0) {
          throw new ConfigError(`--from \u7684\u4F86\u6E90 \`${source}\` \u4E0D\u5B58\u5728\u3002`);
        } else {
          writeFileSync11(target, `# ${name} \u74B0\u5883\u7684\u8A2D\u5B9A\u3002\u7531 aqutter env add \u5EFA\u7ACB\uFF1B\u9375\u7684\u8AAA\u660E\u898B docs/environment.md\u3002
`);
        }
      }
      const raw = readRawConfig(project);
      const environments = typeof raw.environments === "object" && raw.environments !== null ? raw.environments : {};
      const entry = {};
      if (envFile !== defaultEnvFileOf(project, name)) {
        entry.envFile = envFile;
      }
      if (options.flavor) {
        entry.flavor = options.flavor;
      }
      if (options.signing) {
        entry.signing = options.signing;
      }
      if (options.web && !isEmptyObject(options.web)) {
        entry.web = options.web;
      }
      environments[name] = entry;
      raw.environments = environments;
      writeRawConfig(project, raw);
      project.config.environments[name] = entry;
      return {
        envFile,
        createdEnvFile,
        missingFlavor: Boolean(options.flavor) && !listFlavors(project).some((flavor) => flavor.name === options.flavor)
      };
    };
    removeEnvironment = (project, name) => {
      if (!Object.hasOwn(project.config.environments, name)) {
        throw new ConfigError(`\u8A2D\u5B9A\u6A94\u6C92\u6709\u74B0\u5883\u300C${name}\u300D\u3002\u5DF2\u8A2D\u5B9A\u7684\u74B0\u5883\uFF1A${Object.keys(project.config.environments).join("\u3001") || "\uFF08\u7121\uFF09"}\u3002`);
      }
      const envFile = project.config.environments[name].envFile ?? defaultEnvFileOf(project, name);
      const raw = readRawConfig(project);
      const environments = raw.environments ?? {};
      delete environments[name];
      if (isEmptyObject(environments)) {
        delete raw.environments;
      } else {
        raw.environments = environments;
      }
      writeRawConfig(project, raw);
      delete project.config.environments[name];
      return envFile;
    };
    describeWeb = (web) => {
      if (!web) {
        return "-";
      }
      const keys = Object.keys(web);
      return keys.length > 0 ? keys.join(",") : "-";
    };
    listEnvironments = (project) => {
      const lines = [];
      for (const [name, environment] of Object.entries(project.config.environments)) {
        const envFile = environment.envFile ?? defaultEnvFileOf(project, name);
        lines.push(
          `${name}  env=${envFile}${existsSync17(join20(project.root, envFile)) ? "" : "\uFF08\u6A94\u6848\u4E0D\u5B58\u5728\uFF09"}  flavor=${environment.flavor ?? "-"}  signing=${environment.signing ?? "-"}  web\u8986\u84CB=${describeWeb(environment.web)}`
        );
      }
      return lines;
    };
    fail8 = (message) => {
      console.error(`[${TAG9}] ${message}`);
      process.exit(1);
    };
    USAGE2 = "\u7528\u6CD5\uFF1Aaqutter env add <\u540D\u7A31> [--flavor=<\u540D>] [--signing=<\u8DEF\u5F91>] [--from=<\u74B0\u5883\u540D\u6216 env \u6A94>] [--dev-command=<\u6307\u4EE4>] [--build-command=<\u6307\u4EE4>] | aqutter env list | aqutter env remove <\u540D\u7A31>";
    runEnv = async (project, argv) => {
      const { positional, flags } = parseArgs(argv);
      const [subcommand, name] = positional;
      try {
        switch (subcommand) {
          case "add": {
            if (!name) {
              return fail8(USAGE2);
            }
            const web = {};
            if (flags["dev-command"] !== void 0) {
              web.devCommand = flags["dev-command"];
            }
            if (flags["build-command"] !== void 0) {
              web.buildCommand = flags["build-command"];
            }
            if (flags["prepare-command"] !== void 0) {
              web.prepareCommand = flags["prepare-command"];
            }
            if (flags["output-dir"] !== void 0) {
              web.outputDir = flags["output-dir"];
            }
            const result = addEnvironment(project, {
              name,
              flavor: flags.flavor,
              signing: flags.signing,
              envFile: flags["env-file"],
              from: flags.from,
              web
            });
            console.log(`[${TAG9}] \u5DF2\u65B0\u589E\u74B0\u5883\u300C${name}\u300D\uFF08${CONFIG_FILE}\uFF09\u3002`);
            console.log(`[${TAG9}] env \u6A94\uFF1A${result.envFile}${result.createdEnvFile ? "\uFF08\u5DF2\u5EFA\u7ACB\uFF0C\u8ACB\u586B\u5165\u9019\u500B\u74B0\u5883\u7684\u503C\uFF09" : "\uFF08\u5DF2\u5B58\u5728\uFF0C\u6CBF\u7528\uFF09"}`);
            if (result.missingFlavor) {
              console.log(`[${TAG9}] flavor\u300C${flags.flavor}\u300D\u9084\u6C92\u5EFA\u7ACB\uFF1A\u57F7\u884C \`aqutter flavor add ${flags.flavor}\`\u3002`);
            }
            console.log(`[${TAG9}] \u4F7F\u7528\uFF1Aaqutter dev -e ${name} <target> \uFF0F aqutter build -e ${name} <platform>`);
            return;
          }
          case "list": {
            const lines = listEnvironments(project);
            console.log(lines.length > 0 ? lines.join("\n") : `[${TAG9}] \u8A2D\u5B9A\u6A94\u9084\u6C92\u6709 environments\u3002\u7528 \`aqutter env add <\u540D\u7A31>\` \u65B0\u589E\u3002`);
            return;
          }
          case "remove": {
            if (!name) {
              return fail8(USAGE2);
            }
            const envFile = removeEnvironment(project, name);
            console.log(`[${TAG9}] \u5DF2\u5F9E ${CONFIG_FILE} \u79FB\u9664\u74B0\u5883\u300C${name}\u300D\uFF1Benv \u6A94 ${envFile}\u3001flavor \u8207\u7C3D\u7AE0\u6A94\u90FD\u4FDD\u7559\u3002`);
            return;
          }
          default:
            return fail8(USAGE2);
        }
      } catch (error) {
        if (error instanceof ConfigError) {
          return fail8(error.message);
        }
        throw error;
      }
    };
  }
});

// src/commands/flavorAdd.ts
var flavorAdd_exports = {};
__export(flavorAdd_exports, {
  FLAVOR_NAME_PATTERN: () => FLAVOR_NAME_PATTERN,
  FlavorAddError: () => FlavorAddError,
  addGradleFlavor: () => addGradleFlavor,
  addXcodeConfigurations: () => addXcodeConfigurations,
  listBuildConfigurations: () => listBuildConfigurations,
  newPbxId: () => newPbxId,
  pbxName: () => pbxName,
  readAndroidApplicationId: () => readAndroidApplicationId,
  readAndroidLabel: () => readAndroidLabel,
  readBuildSetting: () => readBuildSetting,
  readPlistDisplayName: () => readPlistDisplayName,
  readXcodeIdentity: () => readXcodeIdentity,
  renderGradleFlavor: () => renderGradleFlavor,
  renderXcodeScheme: () => renderXcodeScheme,
  runFlavorAdd: () => runFlavorAdd,
  runnerConfigurationIds: () => runnerConfigurationIds,
  setBuildSetting: () => setBuildSetting,
  wireAndroidLabel: () => wireAndroidLabel,
  wireDisplayName: () => wireDisplayName
});
import { randomBytes } from "node:crypto";
import { existsSync as existsSync18, readFileSync as readFileSync19, writeFileSync as writeFileSync12 } from "node:fs";
import { join as join21, relative as relative7 } from "node:path";
var TAG10, FlavorAddError, fail9, FLAVOR_NAME_PATTERN, XCODE_MODES, GRADLE_DIMENSION, ANDROID_LABEL_RESOURCE, PBX_ID_BYTES, PBX_INDENT, BUILD_SETTING_INDENT, PLIST_INDENT, GRADLE_FILE_LABEL, kotlinEscape, pbxEscape, readAndroidApplicationId, readAndroidLabel, wireAndroidLabel, renderGradleFlavor, addGradleFlavor, newPbxId, PBX_BARE_NAME, pbxName, listBuildConfigurations, readBuildSetting, setBuildSetting, runnerConfigurationIds, readXcodeIdentity, readPlistDisplayName, wireDisplayName, addXcodeConfigurations, renderXcodeScheme, PLATFORMS, createPaths, askFlavorName, runFlavorAdd;
var init_flavorAdd = __esm({
  "src/commands/flavorAdd.ts"() {
    "use strict";
    init_shared();
    TAG10 = "flavor add";
    FlavorAddError = class extends Error {
      constructor(message) {
        super(message);
        this.name = "FlavorAddError";
      }
    };
    fail9 = (message) => {
      console.error(`[${TAG10}] ${message}`);
      process.exit(1);
    };
    FLAVOR_NAME_PATTERN = /^[a-z][a-z0-9]*$/;
    XCODE_MODES = ["Debug", "Release", "Profile"];
    GRADLE_DIMENSION = "env";
    ANDROID_LABEL_RESOURCE = "@string/app_name";
    PBX_ID_BYTES = 12;
    PBX_INDENT = "		";
    BUILD_SETTING_INDENT = "				";
    PLIST_INDENT = "	";
    GRADLE_FILE_LABEL = "android/app/build.gradle.kts";
    kotlinEscape = (value) => value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    pbxEscape = (value) => value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    readAndroidApplicationId = (gradle) => {
      const match = /^\s*applicationId\s*=\s*"([^"]+)"/m.exec(gradle);
      return match ? match[1] : null;
    };
    readAndroidLabel = (manifest) => {
      const match = /<application[^>]*\sandroid:label="([^"]*)"/s.exec(manifest);
      if (!match || match[1].startsWith("@")) {
        return null;
      }
      return match[1];
    };
    wireAndroidLabel = (gradle, manifest, gradleFile = GRADLE_FILE_LABEL) => {
      const label = readAndroidLabel(manifest);
      if (label === null) {
        return {
          gradle,
          manifest,
          changed: false
        };
      }
      const wiredManifest = manifest.replace(
        /(<application[^>]*\sandroid:label=")[^"]*(")/s,
        `$1${ANDROID_LABEL_RESOURCE}$2`
      );
      let wiredGradle = gradle;
      if (!/resValues\s*=\s*true/.test(wiredGradle)) {
        const before = wiredGradle;
        wiredGradle = wiredGradle.replace(
          /\n {4}buildTypes \{/,
          "\n    buildFeatures {\n        resValues = true\n    }\n\n    buildTypes {"
        );
        if (wiredGradle === before) {
          throw new FlavorAddError(`\u5728 ${gradleFile} \u627E\u4E0D\u5230 buildTypes { \u2026 }\uFF0C\u7121\u6CD5\u63D2\u5165 buildFeatures\u3002`);
        }
      }
      if (!/resValue\("string",\s*"app_name"/.test(wiredGradle)) {
        const before = wiredGradle;
        wiredGradle = wiredGradle.replace(
          /(\n {4}defaultConfig \{\n[\s\S]*?)(\n {4}\})/,
          `$1
        resValue("string", "app_name", "${kotlinEscape(label)}")$2`
        );
        if (wiredGradle === before) {
          throw new FlavorAddError(`\u5728 ${gradleFile} \u627E\u4E0D\u5230 defaultConfig { \u2026 } \u5340\u584A\uFF0C\u7121\u6CD5\u63A5\u7DDA app_name\u3002`);
        }
      }
      return {
        gradle: wiredGradle,
        manifest: wiredManifest,
        changed: true
      };
    };
    renderGradleFlavor = ({
      name,
      applicationId,
      displayName
    }) => `        create("${name}") {
            dimension = "${GRADLE_DIMENSION}"
            applicationId = "${kotlinEscape(applicationId)}"
            resValue("string", "app_name", "${kotlinEscape(displayName)}")
        }
`;
    addGradleFlavor = (gradle, flavor, gradleFile = GRADLE_FILE_LABEL) => {
      if (new RegExp(`create\\("${flavor.name}"\\)`).test(gradle)) {
        throw new FlavorAddError(`Android \u5DF2\u6709 flavor "${flavor.name}"\uFF08${gradleFile}\uFF09\uFF0C\u672A\u8B8A\u66F4\u4EFB\u4F55\u6A94\u6848\u3002`);
      }
      const block = renderGradleFlavor(flavor);
      if (/\n {4}productFlavors \{/.test(gradle)) {
        const updated = gradle.replace(/(\n {4}productFlavors \{\n[\s\S]*?)(\n {4}\})/, `$1
${block.trimEnd()}$2`);
        if (updated === gradle) {
          throw new FlavorAddError(`\u5728 ${gradleFile} \u627E\u5230 productFlavors \u4F46\u89E3\u6790\u4E0D\u51FA\u5340\u584A\u7D50\u5C3E\u3002`);
        }
        return updated;
      }
      const inserted = gradle.replace(
        /\n {4}buildTypes \{/,
        `
    flavorDimensions += "${GRADLE_DIMENSION}"
    productFlavors {
${block}    }

    buildTypes {`
      );
      if (inserted === gradle) {
        throw new FlavorAddError(`\u5728 ${gradleFile} \u627E\u4E0D\u5230 buildTypes { \u2026 }\uFF0C\u7121\u6CD5\u6C7A\u5B9A productFlavors \u7684\u63D2\u5165\u9EDE\u3002`);
      }
      return inserted;
    };
    newPbxId = (pbxproj) => {
      for (; ; ) {
        const id = randomBytes(PBX_ID_BYTES).toString("hex").toUpperCase();
        if (!pbxproj.includes(id)) {
          return id;
        }
      }
    };
    PBX_BARE_NAME = /^[A-Za-z0-9_.]+$/;
    pbxName = (name) => {
      return PBX_BARE_NAME.test(name) ? name : `"${pbxEscape(name)}"`;
    };
    listBuildConfigurations = (pbxproj) => {
      const begin = pbxproj.indexOf("/* Begin XCBuildConfiguration section */");
      const end = pbxproj.indexOf("/* End XCBuildConfiguration section */");
      if (begin < 0 || end < 0) {
        throw new FlavorAddError("pbxproj \u7F3A\u5C11 XCBuildConfiguration \u5340\u6BB5\u3002");
      }
      const section = pbxproj.slice(begin, end);
      const pattern = /^\t\t([0-9A-F]{24}) \/\* (.+?) \*\/ = \{\n[\s\S]*?\n\t\t\};\n/gm;
      const blocks = [];
      for (const match of section.matchAll(pattern)) {
        blocks.push({
          id: match[1],
          name: match[2],
          text: match[0]
        });
      }
      return blocks;
    };
    readBuildSetting = (blockText, key) => {
      const match = new RegExp(`^\\t\\t\\t\\t${key} = (.*);$`, "m").exec(blockText);
      if (!match) {
        return null;
      }
      const raw = match[1];
      return raw.startsWith('"') ? raw.slice(1, -1).replace(/\\(.)/g, "$1") : raw;
    };
    setBuildSetting = (blockText, key, value) => {
      const line = `${BUILD_SETTING_INDENT}${key} = ${value};`;
      const existing = new RegExp(`^\\t\\t\\t\\t${key} = .*;$`, "m");
      if (existing.test(blockText)) {
        return blockText.replace(existing, line);
      }
      const lines = blockText.split("\n");
      const start = lines.findIndex((entry) => entry === "			buildSettings = {");
      if (start < 0) {
        throw new FlavorAddError("pbxproj \u7684 XCBuildConfiguration \u5340\u584A\u7F3A buildSettings\u3002");
      }
      let insertAt = lines.findIndex((entry, index) => index > start && entry === "			};");
      for (let index = start + 1; index < insertAt; index += 1) {
        const match = /^\t\t\t\t([A-Z_][A-Z0-9_]*) = /.exec(lines[index]);
        if (match && match[1] > key) {
          insertAt = index;
          break;
        }
      }
      lines.splice(insertAt, 0, line);
      return lines.join("\n");
    };
    runnerConfigurationIds = (pbxproj) => {
      const match = /\/\* Build configuration list for PBXNativeTarget "Runner" \*\/ = \{\n\t\t\tisa = XCConfigurationList;\n\t\t\tbuildConfigurations = \(\n([\s\S]*?)\t\t\t\);/.exec(pbxproj);
      if (!match) {
        throw new FlavorAddError('pbxproj \u627E\u4E0D\u5230 PBXNativeTarget "Runner" \u7684 configuration list\u3002');
      }
      return new Set([...match[1].matchAll(/^\t\t\t\t([0-9A-F]{24}) /gm)].map((entry) => entry[1]));
    };
    readXcodeIdentity = (pbxproj, appInfoXcconfig) => {
      const runnerIds = runnerConfigurationIds(pbxproj);
      const release = listBuildConfigurations(pbxproj).find((block) => block.name === "Release" && runnerIds.has(block.id));
      if (!release) {
        throw new FlavorAddError("pbxproj \u627E\u4E0D\u5230 Runner target \u7684 Release configuration\u3002");
      }
      let bundleId = readBuildSetting(release.text, "PRODUCT_BUNDLE_IDENTIFIER");
      if (bundleId === null && appInfoXcconfig !== null) {
        const match = /^PRODUCT_BUNDLE_IDENTIFIER = (.+)$/m.exec(appInfoXcconfig);
        bundleId = match ? match[1].trim() : null;
      }
      return {
        bundleId,
        displayName: readBuildSetting(release.text, "APP_DISPLAY_NAME")
      };
    };
    readPlistDisplayName = (plist) => {
      const match = /<key>CFBundleDisplayName<\/key>\n\t<string>([^<]*)<\/string>/.exec(plist);
      return match ? match[1] : null;
    };
    wireDisplayName = (pbxproj, plist, fallbackDisplayName) => {
      const current = readPlistDisplayName(plist);
      if (current === "$(APP_DISPLAY_NAME)") {
        return {
          pbxproj,
          plist,
          changed: false
        };
      }
      const original = current ?? fallbackDisplayName;
      const entry = `${PLIST_INDENT}<key>CFBundleDisplayName</key>
${PLIST_INDENT}<string>$(APP_DISPLAY_NAME)</string>`;
      const wiredPlist = current === null ? plist.replace(
        /(\t<key>CFBundleDevelopmentRegion<\/key>\n\t<string>[^<]*<\/string>\n)/,
        (_whole, region) => `${region}${entry}
`
      ) : plist.replace(
        /\t<key>CFBundleDisplayName<\/key>\n\t<string>[^<]*<\/string>/,
        () => entry
      );
      if (wiredPlist === plist) {
        throw new FlavorAddError("Info.plist \u627E\u4E0D\u5230\u53EF\u63A5\u7DDA CFBundleDisplayName \u7684\u4F4D\u7F6E\u3002");
      }
      let wiredPbxproj = pbxproj;
      const runnerIds = runnerConfigurationIds(pbxproj);
      for (const block of listBuildConfigurations(pbxproj)) {
        if (!XCODE_MODES.includes(block.name) || !runnerIds.has(block.id)) {
          continue;
        }
        if (readBuildSetting(block.text, "APP_DISPLAY_NAME") !== null) {
          continue;
        }
        const wiredBlock = setBuildSetting(block.text, "APP_DISPLAY_NAME", `"${pbxEscape(original)}"`);
        wiredPbxproj = wiredPbxproj.replace(block.text, () => wiredBlock);
      }
      return {
        pbxproj: wiredPbxproj,
        plist: wiredPlist,
        changed: true
      };
    };
    addXcodeConfigurations = (pbxproj, flavor, generateId = newPbxId) => {
      const blocks = listBuildConfigurations(pbxproj);
      if (blocks.some((block) => block.name === `Release-${flavor.name}`)) {
        throw new FlavorAddError(`Xcode \u5C08\u6848\u5DF2\u6709 configuration "Release-${flavor.name}"\uFF0C\u672A\u8B8A\u66F4\u4EFB\u4F55\u6A94\u6848\u3002`);
      }
      const sources = blocks.filter((block) => XCODE_MODES.includes(block.name));
      if (sources.length === 0) {
        throw new FlavorAddError("pbxproj \u627E\u4E0D\u5230 Debug / Release / Profile configuration\u3002");
      }
      let updated = pbxproj;
      const runnerIds = runnerConfigurationIds(pbxproj);
      const clones = /* @__PURE__ */ new Map();
      let appended = "";
      for (const source of sources) {
        const name = `${source.name}-${flavor.name}`;
        const id = generateId(updated + appended);
        let text = source.text.replace(`${PBX_INDENT}${source.id} /* ${source.name} */ = {`, `${PBX_INDENT}${id} /* ${name} */ = {`).replace(/^\t\t\tname = .*;$/m, `			name = ${pbxName(name)};`);
        if (runnerIds.has(source.id)) {
          text = setBuildSetting(text, "PRODUCT_BUNDLE_IDENTIFIER", flavor.bundleId);
          text = setBuildSetting(text, "APP_DISPLAY_NAME", `"${pbxEscape(flavor.displayName)}"`);
        }
        appended += text;
        clones.set(source.id, {
          id,
          name
        });
      }
      updated = updated.replace("/* End XCBuildConfiguration section */", () => `${appended}/* End XCBuildConfiguration section */`);
      updated = updated.replace(
        /(\t\t\tbuildConfigurations = \(\n)([\s\S]*?)(\t\t\t\);)/g,
        (_whole, open, body, close) => {
          const additions = [...body.matchAll(/^\t\t\t\t([0-9A-F]{24}) \/\* .+? \*\/,$/gm)].map((match) => clones.get(match[1])).filter((clone) => clone !== void 0).map((clone) => `				${clone.id} /* ${clone.name} */,
`).join("");
          return `${open}${body}${additions}${close}`;
        }
      );
      return updated;
    };
    renderXcodeScheme = (template, name) => {
      return template.replace(
        /buildConfiguration = "(Debug|Release|Profile)"/g,
        `buildConfiguration = "$1-${name}"`
      );
    };
    PLATFORMS = ["android", "ios", "macos"];
    createPaths = (project) => ({
      androidGradle: join21(project.appDir, "android", "app", "build.gradle.kts"),
      androidManifest: join21(project.appDir, "android", "app", "src", "main", "AndroidManifest.xml"),
      xcodeProject: (platform) => join21(project.appDir, platform, "Runner.xcodeproj", "project.pbxproj"),
      xcodeSchemeDir: (platform) => join21(project.appDir, platform, "Runner.xcodeproj", "xcshareddata", "xcschemes"),
      infoPlist: (platform) => join21(project.appDir, platform, "Runner", "Info.plist"),
      appInfoXcconfig: (platform) => join21(project.appDir, platform, "Runner", "Configs", "AppInfo.xcconfig")
    });
    askFlavorName = async (initial, askWithDefault) => {
      let name = initial ?? "";
      for (; ; ) {
        if (name === "") {
          name = await askWithDefault("flavor \u540D\u7A31\uFF08\u5C0F\u5BEB\u82F1\u6578\uFF0C\u4F8B\uFF1Auat\uFF09", "uat");
        }
        if (FLAVOR_NAME_PATTERN.test(name)) {
          return name;
        }
        console.log(`  "${name}" \u4E0D\u5408\u6CD5\uFF1A\u9808\u4EE5\u5C0F\u5BEB\u5B57\u6BCD\u958B\u982D\u3001\u53EA\u542B\u5C0F\u5BEB\u5B57\u6BCD\u8207\u6578\u5B57\uFF08\u5B83\u540C\u6642\u662F Gradle flavor \u540D\u3001Xcode scheme \u540D\u8207 <Mode>-<name> \u7684\u5F8C\u7DB4\uFF09\u3002`);
        name = "";
      }
    };
    runFlavorAdd = async (project, argv) => {
      const paths = createPaths(project);
      const appDirName = project.config.appDir;
      const rel = (path) => relative7(project.root, path);
      const readText = (path) => {
        if (!existsSync18(path)) {
          throw new FlavorAddError(`\u627E\u4E0D\u5230 ${rel(path)}\u3002`);
        }
        return readFileSync19(path, "utf8");
      };
      const readIdentity = (platform) => {
        const appInfo = paths.appInfoXcconfig(platform);
        return readXcodeIdentity(
          readText(paths.xcodeProject(platform)),
          existsSync18(appInfo) ? readFileSync19(appInfo, "utf8") : null
        );
      };
      const applyAndroid = (flavor) => {
        const gradleLabel = rel(paths.androidGradle);
        const wired = wireAndroidLabel(readText(paths.androidGradle), readText(paths.androidManifest), gradleLabel);
        const gradle = addGradleFlavor(wired.gradle, flavor, gradleLabel);
        writeFileSync12(paths.androidGradle, gradle);
        if (wired.changed) {
          writeFileSync12(paths.androidManifest, wired.manifest);
        }
        return [gradleLabel, ...wired.changed ? [rel(paths.androidManifest)] : []];
      };
      const writeXcodeScheme = (platform, flavor) => {
        const dir = paths.xcodeSchemeDir(platform);
        const template = join21(dir, "Runner.xcscheme");
        const target = join21(dir, `${flavor.name}.xcscheme`);
        if (existsSync18(target)) {
          throw new FlavorAddError(`\u5DF2\u6709 scheme ${rel(target)}\uFF0C\u672A\u8B8A\u66F4\u4EFB\u4F55\u6A94\u6848\u3002`);
        }
        writeFileSync12(target, renderXcodeScheme(readText(template), flavor.name));
        return rel(target);
      };
      const applyXcode = (platform, flavor, fallbackDisplayName) => {
        const projectPath = paths.xcodeProject(platform);
        const plistPath = paths.infoPlist(platform);
        const original = readText(projectPath);
        if (listBuildConfigurations(original).some((block) => block.name === `Release-${flavor.name}`)) {
          throw new FlavorAddError(`${platform} \u5DF2\u6709 configuration "Release-${flavor.name}"\uFF0C\u672A\u8B8A\u66F4\u4EFB\u4F55\u6A94\u6848\u3002`);
        }
        if (existsSync18(join21(paths.xcodeSchemeDir(platform), `${flavor.name}.xcscheme`))) {
          throw new FlavorAddError(`${platform} \u5DF2\u6709 scheme ${flavor.name}.xcscheme\uFF0C\u672A\u8B8A\u66F4\u4EFB\u4F55\u6A94\u6848\u3002`);
        }
        const wired = wireDisplayName(original, readText(plistPath), fallbackDisplayName);
        const pbxproj = addXcodeConfigurations(wired.pbxproj, flavor);
        writeFileSync12(projectPath, pbxproj);
        if (wired.changed) {
          writeFileSync12(plistPath, wired.plist);
        }
        const schemePath = writeXcodeScheme(platform, flavor);
        return [rel(projectPath), ...wired.changed ? [rel(plistPath)] : [], schemePath];
      };
      const {
        askWithDefault,
        askYesNo,
        close: closePrompter
      } = createPrompter({
        onClose: () => fail9("\u8F38\u5165\u5DF2\u7D50\u675F\uFF0C\u672A\u8B8A\u66F4\u4EFB\u4F55\u6A94\u6848\u3002")
      });
      try {
        const { positional } = parseArgs(argv);
        const available = {
          android: existsSync18(paths.androidGradle),
          ios: existsSync18(paths.xcodeProject("ios")),
          macos: existsSync18(paths.xcodeProject("macos"))
        };
        if (!available.android && !available.ios && !available.macos) {
          throw new FlavorAddError(`${appDirName}/ \u5167\u6C92\u6709 android/\u3001ios/ \u6216 macos/ \u539F\u751F\u5C08\u6848\uFF0C\u7121\u4E8B\u53EF\u505A\u3002`);
        }
        console.log("=== \u5EFA\u7ACB Flutter flavor\uFF08Android / iOS / macOS\uFF09===");
        console.log("Windows / Linux \u81EA Flutter 3.47 \u8D77\u5167\u5EFA flavor\uFF0C\u4E0D\u9700\u8A2D\u5B9A\u3002\n");
        const name = await askFlavorName(positional[0] ?? null, askWithDefault);
        const upper = name.toUpperCase();
        const iosIdentity = available.ios ? readIdentity("ios") : null;
        const iosPlistName = available.ios ? readPlistDisplayName(readText(paths.infoPlist("ios"))) : null;
        const baseDisplayName = iosIdentity?.displayName ?? (iosPlistName === "$(APP_DISPLAY_NAME)" ? null : iosPlistName) ?? "App";
        const displayName = await askWithDefault("\u986F\u793A\u540D\u7A31\uFF08App \u5716\u793A\u4E0B\u7684\u540D\u5B57\uFF09", `${baseDisplayName} ${upper}`);
        const platforms = [];
        for (const platform of PLATFORMS) {
          if (available[platform] && await askYesNo(`\u5957\u7528\u5230 ${platform}\uFF1F`) === false) {
            console.log(`  \u7565\u904E ${platform}\u3002`);
            continue;
          }
          if (available[platform]) {
            platforms.push(platform);
          }
        }
        if (platforms.length === 0) {
          throw new FlavorAddError("\u6C92\u6709\u9078\u64C7\u4EFB\u4F55\u5E73\u53F0\uFF0C\u672A\u8B8A\u66F4\u4EFB\u4F55\u6A94\u6848\u3002");
        }
        let applicationId = "";
        let bundleId = "";
        if (platforms.includes("android")) {
          const base = readAndroidApplicationId(readText(paths.androidGradle)) ?? "com.example.app";
          applicationId = await askWithDefault("Android applicationId", `${base}.${name}`);
        }
        if (platforms.includes("ios") || platforms.includes("macos")) {
          const base = iosIdentity?.bundleId ?? readIdentity("macos").bundleId ?? "com.example.app";
          bundleId = await askWithDefault("Apple bundle id\uFF08iOS / macOS \u5171\u7528\uFF09", `${base}.${name}`);
        }
        const touched = [];
        if (platforms.includes("android")) {
          touched.push(...applyAndroid({ name, displayName, applicationId }));
        }
        for (const platform of ["ios", "macos"]) {
          if (platforms.includes(platform)) {
            touched.push(...applyXcode(platform, { name, displayName, bundleId }, baseDisplayName));
          }
        }
        console.log(`
\u5B8C\u6210\uFF1Aflavor "${name}" \u5DF2\u5BEB\u5165`);
        for (const path of touched) {
          console.log(`  ${path}`);
        }
        console.log("\n\u63A5\u4E0B\u4F86\uFF1A");
        console.log(`  aqutter dev --flavor=${name}            # \u6216 aqutter build <platform> --flavor=${name}`);
        console.log(`  aqutter build ipa --flavor=${name} --signing=signing/${name}.json   # iOS/macOS manual \u7C3D\u7AE0\u7531 --signing \u5E36\u5165\uFF0C\u672C\u6307\u4EE4\u4E0D\u5BEB\u7C3D\u7AE0\u6B04\u4F4D`);
        if (platforms.includes("android")) {
          console.log("  Android release \u7684 signingConfig \u4ECD\u5F85\u63A5\u7DDA\u3002");
        }
        closePrompter();
      } catch (error) {
        if (error instanceof FlavorAddError) {
          return fail9(error.message);
        }
        throw error;
      }
    };
  }
});

// src/commands/genJks.ts
var genJks_exports = {};
__export(genJks_exports, {
  MIN_PASSWORD_LENGTH: () => MIN_PASSWORD_LENGTH,
  buildDistinguishedName: () => buildDistinguishedName,
  buildKeyProperties: () => buildKeyProperties,
  buildKeytoolArgs: () => buildKeytoolArgs,
  escapeDnValue: () => escapeDnValue,
  isValidPassword: () => isValidPassword,
  keytoolCandidates: () => keytoolCandidates,
  normalizeJksName: () => normalizeJksName,
  parseValidityYears: () => parseValidityYears,
  runGenJks: () => runGenJks
});
import { spawnSync as spawnSync8 } from "node:child_process";
import { existsSync as existsSync19, unlinkSync, writeFileSync as writeFileSync13 } from "node:fs";
import { join as join22, relative as relative8 } from "node:path";
var TAG11, fail10, STORE_FILE_PREFIX_FROM_APP_MODULE, JKS_EXTENSION, DEFAULT_JKS_NAME, DEFAULT_ALIAS, DEFAULT_VALIDITY_YEARS, DEFAULT_LOCALITY, DEFAULT_COUNTRY, DAYS_PER_YEAR, MIN_PASSWORD_LENGTH, PASSWORD_ENV_KEY, KEY_ALGORITHM, KEY_SIZE, STORE_TYPE, KEYTOOL_BIN, keytoolCandidates, locateKeytool, isValidPassword, parseValidityYears, normalizeJksName, escapeDnValue, buildDistinguishedName, buildKeyProperties, buildKeytoolArgs, runGenJks;
var init_genJks = __esm({
  "src/commands/genJks.ts"() {
    "use strict";
    init_shared();
    TAG11 = "android:gen-jks";
    fail10 = (message) => {
      console.error(`[${TAG11}] ${message}`);
      process.exit(1);
    };
    STORE_FILE_PREFIX_FROM_APP_MODULE = "../";
    JKS_EXTENSION = ".jks";
    DEFAULT_JKS_NAME = "app-release";
    DEFAULT_ALIAS = "app";
    DEFAULT_VALIDITY_YEARS = 99;
    DEFAULT_LOCALITY = "Taipei";
    DEFAULT_COUNTRY = "TW";
    DAYS_PER_YEAR = 365;
    MIN_PASSWORD_LENGTH = 6;
    PASSWORD_ENV_KEY = "KS_PASS";
    KEY_ALGORITHM = "RSA";
    KEY_SIZE = "2048";
    STORE_TYPE = "JKS";
    KEYTOOL_BIN = IS_WIN ? "keytool.exe" : "keytool";
    keytoolCandidates = (javaHome, keytoolBin = KEYTOOL_BIN) => {
      const candidates = [keytoolBin];
      if (javaHome) {
        candidates.push(join22(javaHome, "bin", keytoolBin));
      }
      return candidates;
    };
    locateKeytool = () => {
      return keytoolCandidates(process.env.JAVA_HOME).find((candidate) => {
        const probe = spawnSync8(candidate, ["-help"], { stdio: "ignore" });
        return probe.error === void 0;
      }) ?? null;
    };
    isValidPassword = (password) => password.length >= MIN_PASSWORD_LENGTH;
    parseValidityYears = (answer) => {
      const years = Number(answer);
      return Number.isInteger(years) && years > 0 ? years : null;
    };
    normalizeJksName = (name) => {
      return name.toLowerCase().endsWith(JKS_EXTENSION) ? name : `${name}${JKS_EXTENSION}`;
    };
    escapeDnValue = (value) => {
      return value.replace(/([,+"\\<>;])/g, "\\$1");
    };
    buildDistinguishedName = (dn) => {
      return [
        `CN=${escapeDnValue(dn.commonName)}`,
        `OU=${escapeDnValue(dn.organizationalUnit)}`,
        `O=${escapeDnValue(dn.organization)}`,
        `L=${escapeDnValue(dn.locality)}`,
        `C=${escapeDnValue(dn.country)}`
      ].join(", ");
    };
    buildKeyProperties = ({ jksName, alias, password }) => {
      return [
        "# \u7531 aqutter android gen-jks \u7522\u751F\uFF1B\u5DF2\u88AB .gitignore \u5FFD\u7565\uFF0C\u52FF\u63D0\u4EA4\u3002",
        `storePassword=${password}`,
        `keyPassword=${password}`,
        `keyAlias=${alias}`,
        `storeFile=${STORE_FILE_PREFIX_FROM_APP_MODULE}${jksName}`,
        ""
      ].join("\n");
    };
    buildKeytoolArgs = (options) => [
      "-genkeypair",
      "-v",
      "-keystore",
      options.jksPath,
      "-alias",
      options.alias,
      "-keyalg",
      KEY_ALGORITHM,
      "-keysize",
      KEY_SIZE,
      "-validity",
      String(options.validityDays),
      "-storetype",
      STORE_TYPE,
      "-dname",
      options.distinguishedName,
      "-storepass:env",
      PASSWORD_ENV_KEY,
      "-keypass:env",
      PASSWORD_ENV_KEY
    ];
    runGenJks = async (project, argv) => {
      void argv;
      const androidDir = join22(project.appDir, "android");
      const keyPropertiesFile = join22(androidDir, "key.properties");
      const gitignoreLabel = `${project.config.appDir}/android/.gitignore`;
      const {
        askWithDefault,
        askRequired,
        askSecret,
        askYesNo,
        close: closePrompter
      } = createPrompter({
        onClose: () => fail10("\u8F38\u5165\u5DF2\u7D50\u675F\uFF0C\u672A\u8B8A\u66F4\u4EFB\u4F55\u6A94\u6848\u3002")
      });
      const askPassword = async () => {
        for (; ; ) {
          const first = await askSecret(`keystore \u5BC6\u78BC\uFF08\u81F3\u5C11 ${MIN_PASSWORD_LENGTH} \u5B57\u5143\uFF0Cstore \u8207 key \u5171\u7528\uFF09\uFF1A`);
          if (!isValidPassword(first)) {
            console.log(`  \u5BC6\u78BC\u9577\u5EA6\u4E0D\u8DB3 ${MIN_PASSWORD_LENGTH} \u5B57\u5143\uFF0C\u8ACB\u91CD\u65B0\u8F38\u5165\u3002`);
            continue;
          }
          const second = await askSecret("\u518D\u8F38\u5165\u4E00\u6B21\u78BA\u8A8D\uFF1A");
          if (first === second) {
            return first;
          }
          console.log("  \u5169\u6B21\u8F38\u5165\u4E0D\u4E00\u81F4\uFF0C\u8ACB\u91CD\u65B0\u8F38\u5165\u3002");
        }
      };
      const askValidityYears = async () => {
        for (; ; ) {
          const years = parseValidityYears(await askWithDefault("\u6191\u8B49\u6709\u6548\u5E74\u6578", String(DEFAULT_VALIDITY_YEARS)));
          if (years !== null) {
            return years;
          }
          console.log("  \u8ACB\u8F38\u5165\u6B63\u6574\u6578\u5E74\u6578\u3002");
        }
      };
      const askDistinguishedName = async () => {
        console.log("\n--- \u6191\u8B49\u4E3B\u9AD4\u8CC7\u8A0A\uFF08\u6703\u5BEB\u9032\u6191\u8B49\uFF0C\u5B89\u88DD\u5F8C\u4E0D\u53EF\u66F4\u6539\uFF09---");
        const commonName = await askRequired("\u6191\u8B49\u64C1\u6709\u8005\u540D\u7A31\uFF08CN\uFF0C\u516C\u53F8\u540D\u6216\u7522\u54C1\u540D\uFF0C\u4F8B\uFF1AMyCompany\uFF09");
        const organizationalUnit = await askRequired("\u90E8\u9580 / \u55AE\u4F4D\u540D\u7A31\uFF08OU\uFF0C\u4F8B\uFF1AMobile\uFF09");
        const organization = await askRequired("\u516C\u53F8 / \u7D44\u7E54\u540D\u7A31\uFF08O\uFF0C\u4F8B\uFF1AMy Company Ltd.\uFF09");
        const locality = await askWithDefault("\u6240\u5728\u57CE\u5E02\uFF08L\uFF09", DEFAULT_LOCALITY);
        const country = await askWithDefault("\u570B\u5BB6\u4EE3\u78BC\uFF08C\uFF0C\u5169\u78BC\uFF09", DEFAULT_COUNTRY);
        return buildDistinguishedName({
          commonName,
          organizationalUnit,
          organization,
          locality,
          country
        });
      };
      const ensureCanWrite = async (filePath, label) => {
        if (!existsSync19(filePath)) {
          return;
        }
        const overwrite = await askYesNo(`${label} \u5DF2\u5B58\u5728\uFF08${relative8(project.root, filePath)}\uFF09\uFF0C\u662F\u5426\u8986\u5BEB\uFF1F`);
        if (!overwrite) {
          fail10("\u5DF2\u53D6\u6D88\uFF0C\u672A\u8B8A\u66F4\u4EFB\u4F55\u6A94\u6848\u3002");
        }
        unlinkSync(filePath);
      };
      const runKeytool = (keytool2, options) => {
        const result = spawnSync8(keytool2, buildKeytoolArgs(options), {
          stdio: "inherit",
          env: {
            ...process.env,
            [PASSWORD_ENV_KEY]: options.password
          }
        });
        if (result.status !== 0) {
          fail10(`keytool \u57F7\u884C\u5931\u6557\uFF08exit ${result.status ?? "signal"}\uFF09\u3002`);
        }
      };
      const keytool = locateKeytool();
      if (keytool === null) {
        return fail10("\u627E\u4E0D\u5230 keytool\u3002\u8ACB\u5B89\u88DD JDK \u4E26\u78BA\u4FDD keytool \u5728 PATH \u4E0A\uFF0C\u6216\u8A2D\u5B9A JAVA_HOME\u3002");
      }
      console.log("=== \u7522\u751F Android release keystore ===");
      console.log(`\u7522\u51FA\u76EE\u9304\uFF1A${relative8(project.root, androidDir)}
`);
      const jksName = normalizeJksName(await askWithDefault("keystore \u6A94\u540D", `${DEFAULT_JKS_NAME}${JKS_EXTENSION}`));
      const alias = await askWithDefault("\u91D1\u9470\u5225\u540D\uFF08alias\uFF09", DEFAULT_ALIAS);
      const password = await askPassword();
      const validityYears = await askValidityYears();
      const distinguishedName = await askDistinguishedName();
      const jksPath = join22(androidDir, jksName);
      await ensureCanWrite(jksPath, "keystore");
      await ensureCanWrite(keyPropertiesFile, "key.properties");
      console.log(`
\u57F7\u884C keytool\uFF08\u6709\u6548\u671F ${validityYears} \u5E74\uFF0C\u4E3B\u9AD4 ${distinguishedName}\uFF09\u2026
`);
      runKeytool(keytool, {
        jksPath,
        alias,
        validityDays: validityYears * DAYS_PER_YEAR,
        distinguishedName,
        password
      });
      writeFileSync13(keyPropertiesFile, buildKeyProperties({ jksName, alias, password }), "utf8");
      console.log("\n\u5B8C\u6210\uFF1A");
      console.log(`  keystore       \u2192 ${relative8(project.root, jksPath)}`);
      console.log(`  key.properties \u2192 ${relative8(project.root, keyPropertiesFile)}`);
      console.log(`\u5169\u500B\u6A94\u6848\u7686\u5DF2\u88AB ${gitignoreLabel} \u5FFD\u7565\uFF0C\u8ACB\u81EA\u884C\u5099\u4EFD keystore \u8207\u5BC6\u78BC\uFF1B\u907A\u5931\u5373\u7121\u6CD5\u518D\u66F4\u65B0\u5DF2\u4E0A\u67B6\u7684 App\u3002`);
      closePrompter();
    };
  }
});

// src/main.ts
init_config();
init_package();
var HELP = `aqutter ${package_default.version}

\u7528\u6CD5\uFF1Aaqutter <\u6307\u4EE4> [\u53C3\u6578]

\u6307\u4EE4\uFF1A
  init                 \u5728\u65E2\u6709\u7DB2\u9801\u5C08\u6848\u52A0\u5165 Aqutter\uFF08\u7522\u751F aqutter.config.json\u3001Flutter App \u76EE\u9304\u4E26\u5B89\u88DD @aqutter/aqutter\uFF1B--no-install \u53EF\u7565\u904E\u5B89\u88DD\uFF09
  dev [target]         \u540C\u8DD1\u7DB2\u9801 dev server \u8207 flutter run\uFF08target: macos|windows|linux|ios|ios-device|android|<device id>\uFF09
  seed                 \u7522\u751F\u975C\u614B\u7DB2\u9801\u4E26\u6253\u5305\u7A2E\u5B50\u7DB2\u9801\u5305\uFF08\u540C\u6642\u4EA4\u4ED8 web_<env>_<\u7248\u672C>.zip\uFF09
  build <platform>     \u6253\u5305 App\uFF08apk|aab|ios|ipa|macos|windows|linux\uFF09\uFF0C\u542B\u7A2E\u5B50\u3001\u7C3D\u7AE0\u3001\u4EA4\u4ED8
  bundle keygen|sign   \u7DB2\u9801\u5305\u7C3D\u7AE0\uFF1A\u7522\u751F\u7C3D\u7F72\u91D1\u9470\uFF1B\u5C0D seed \u7522\u51FA\u7684 web_<env>_<\u7248\u672C>.zip \u7C3D\u7AE0\uFF08\u8A2D\u4E86\u516C\u9470\u7684 App \u624D\u6703\u63A5\u53D7\u66F4\u65B0\uFF09
  env add|list|remove\u7BA1\u7406\u8A2D\u5B9A\u6A94\u88E1\u7684\u547D\u540D\u74B0\u5883\uFF08env \u6A94\u3001flavor\u3001\u7C3D\u7AE0\u3001\u7DB2\u9801\u6307\u4EE4\u8986\u84CB\uFF09
  flavor add [<name>]  \u70BA Android / iOS / macOS \u65B0\u589E flavor
  android gen-jks      \u7522\u751F Android \u7C3D\u7AE0\u7528 keystore \u8207 key.properties
  plugin create <name> \u7522\u751F Aqutter plugin \u5C08\u6848
  plugin add <pkg>     \u628A plugin \u52A0\u5165\u76EE\u524D\u5C08\u6848
  doctor [--offline|--refresh]  \u6AA2\u67E5\u5C08\u6848\u8207\u6846\u67B6 release manifest \u7684\u7248\u672C\u662F\u5426\u4E00\u81F4\uFF08Flutter\u3001\u6BBC ref\u3001.fvmrc\u3001npm \u4F9D\u8CF4\u3001lock\uFF09
  upgrade [--to=<\u7248\u672C>] [--dry-run] [--allow-downgrade]  \u628A\u5C08\u6848\u5C0D\u9F4A\u5230 manifest \u7684\u6846\u67B6\u7248\u672C\uFF08pubspec / .fvmrc / package.json\uFF0C\u4E26\u66F4\u65B0 lock\uFF09\uFF1B\u76EE\u6A19\u6BD4\u73FE\u6CC1\u820A\u6642\u9810\u8A2D\u62D2\u7D55

\u901A\u7528\u65D7\u6A19\uFF08dev / seed / build\uFF09\uFF1A-e <\u74B0\u5883\u540D\u6216 env \u6A94>\uFF08\u7B49\u540C --env=\u2026\uFF09--x-env=<\u540D\u7A31> --flavor=<\u540D\u7A31>\uFF1B\u8A73\u898B\u5404\u6307\u4EE4\u8AAA\u660E\u3002

release manifest\uFF08init / plugin create / doctor / upgrade \u6703\u8B80\uFF09\uFF1A--offline \u4E0D\u9023\u7DB2\uFF0C\u53EA\u7528\u672C\u6A5F\u5FEB\u53D6\u8207\u5167\u5EFA\u5FEB\u7167\uFF1B--refresh \u7565\u904E 24 \u5C0F\u6642\u5FEB\u53D6\u3001\u5F37\u5236\u9023\u7DB2\uFF08\u8207 --offline \u4E92\u65A5\uFF09\uFF1B
\u74B0\u5883\u8B8A\u6578 AQUTTER_MANIFEST_URL \u6216 aqutter.config.json \u7684 manifest.url \u53EF\u6539\u6210\u5225\u7684 https \u7DB2\u5740\u3002
`;
var main = async () => {
  const [command, ...rest] = process.argv.slice(2);
  if (command === void 0 || command === "-h" || command === "--help" || command === "help") {
    console.log(HELP);
    return;
  }
  if (command === "-v" || command === "--version") {
    console.log(package_default.version);
    return;
  }
  if (command === "init") {
    const { runInit: runInit2 } = await Promise.resolve().then(() => (init_init(), init_exports));
    await runInit2(process.cwd(), rest);
    return;
  }
  if (command === "bundle") {
    const { runBundle: runBundle2 } = await Promise.resolve().then(() => (init_bundle(), bundle_exports));
    runBundle2(process.cwd(), rest);
    return;
  }
  if (command === "plugin") {
    const { runPlugin: runPlugin2 } = await Promise.resolve().then(() => (init_plugin(), plugin_exports));
    await runPlugin2(process.cwd(), rest);
    return;
  }
  const project = loadProject(process.cwd());
  switch (command) {
    case "dev": {
      const { runDev: runDev2 } = await Promise.resolve().then(() => (init_dev(), dev_exports));
      await runDev2(project, rest);
      return;
    }
    case "seed": {
      const { runSeed: runSeed2 } = await Promise.resolve().then(() => (init_seed(), seed_exports));
      await runSeed2(project, rest);
      return;
    }
    case "build": {
      const { runBuild: runBuild2 } = await Promise.resolve().then(() => (init_build(), build_exports));
      await runBuild2(project, rest);
      return;
    }
    case "doctor": {
      const { runDoctor: runDoctor2 } = await Promise.resolve().then(() => (init_doctor(), doctor_exports));
      await runDoctor2(project, rest);
      return;
    }
    case "upgrade": {
      const { runUpgrade: runUpgrade2 } = await Promise.resolve().then(() => (init_upgrade(), upgrade_exports));
      await runUpgrade2(project, rest);
      return;
    }
    case "env": {
      const { runEnv: runEnv2 } = await Promise.resolve().then(() => (init_env(), env_exports));
      await runEnv2(project, rest);
      return;
    }
    case "flavor": {
      if (rest[0] !== "add") {
        throw new ConfigError("\u7528\u6CD5\uFF1Aaqutter flavor add [<name>]");
      }
      const { runFlavorAdd: runFlavorAdd2 } = await Promise.resolve().then(() => (init_flavorAdd(), flavorAdd_exports));
      await runFlavorAdd2(project, rest.slice(1));
      return;
    }
    case "android": {
      if (rest[0] !== "gen-jks") {
        throw new ConfigError("\u7528\u6CD5\uFF1Aaqutter android gen-jks");
      }
      const { runGenJks: runGenJks2 } = await Promise.resolve().then(() => (init_genJks(), genJks_exports));
      await runGenJks2(project, rest.slice(1));
      return;
    }
    default:
      throw new ConfigError(`\u672A\u77E5\u6307\u4EE4\u300C${command}\u300D\u3002\u57F7\u884C \`aqutter help\` \u67E5\u770B\u7528\u6CD5\u3002`);
  }
};
main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
