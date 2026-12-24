#!/usr/bin/env node
/**
 * `npm run dev` — start exactly ONE Next.js dev server for this project.
 *
 * Why this exists
 * ---------------
 * Running `npm run dev` in a second terminal while the first is still alive
 * used to "work": Next silently moved to port 3001 while the browser kept
 * talking to the old server on 3000. Both instances then compiled into the
 * SAME `.next/dev` cache, which Turbopack does not support — the two fight
 * over the build artifacts, servers hang or crash mid-request, and the
 * browser shows a blank "This page isn't working" that seems to come and go.
 *
 * What it does
 * ------------
 *  1. Finds every Next.js dev process that belongs to THIS project (matched
 *     by absolute project path, then walked up the parent chain to include
 *     the `next dev` / `npm run dev` wrappers) and stops that tree only.
 *     Processes of other projects — and anything else holding the port — are
 *     never touched.
 *  2. Verifies the port is actually free before starting. If a foreign
 *     process owns it we stop with an actionable message instead of letting
 *     Next silently fall back to 3001.
 *  3. Launches `next dev` with the raised HTTP-header cap (see below),
 *     forwarding CLI arguments: `npm run dev -- -p 3100`.
 *
 * The header cap matters because the browser keeps ONE cookie jar per host,
 * so requests to localhost:3000 and localhost:5000 carry the same cookies;
 * past Node's 16 KiB default the server answers 431 with an empty body,
 * which Chrome renders as "This page isn't working".
 */
import { spawn, spawnSync } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT ?? 3000);
/** Matched case-insensitively against process command lines. */
const projectKey = root.replace(/\\/g, "/").toLowerCase();
/** Must stay in step with the API's MAX_HTTP_HEADER_SIZE (feastora-server). */
const MAX_HTTP_HEADER_SIZE = Number(process.env.MAX_HTTP_HEADER_SIZE ?? 131_072);

/** Windows and POSIX both list node processes; parse each into the same shape. */
function listNodeProcesses() {
  if (process.platform === "win32") {
    const ps =
      "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | " +
      "ForEach-Object { \"$($_.ProcessId)`t$($_.ParentProcessId)`t$($_.CommandLine)\" }";
    const { stdout } = spawnSync("powershell", ["-NoProfile", "-Command", ps], {
      encoding: "utf8",
      windowsHide: true,
    });
    return (stdout ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [pid, ppid, ...rest] = line.split("\t");
        return { pid: Number(pid), ppid: Number(ppid), cmdline: rest.join("\t") };
      })
      .filter((p) => Number.isFinite(p.pid));
  }

  const { stdout } = spawnSync("ps", ["-eo", "pid=,ppid=,args="], { encoding: "utf8" });
  return (stdout ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(\d+)\s+(\d+)\s+(.*)$/);
      return match
        ? { pid: Number(match[1]), ppid: Number(match[2]), cmdline: match[3] }
        : null;
    })
    .filter(Boolean);
}

const flatten = (cmdline) => cmdline.replace(/\\/g, "/").toLowerCase();
const isOurProject = (cmdline) => flatten(cmdline).includes(projectKey);
const isNextProcess = (cmdline) => {
  const c = flatten(cmdline);
  return (
    c.includes("next/dist/bin/next") ||
    c.includes(".next/dev/") ||
    c.includes("start-server.js") ||
    c.includes("next-server")
  );
};
const isLauncher = (cmdline) => {
  const c = flatten(cmdline);
  return c.includes("next dev") || /npm-cli\.js run dev/.test(c) || c.includes("npm run dev");
};

/**
 * Every dev-server process of this project: seeds are processes whose
 * command line names this project AND look like Next.js, then we walk up the
 * parent chain so the `next dev` wrapper (started with a relative path) and
 * the `npm run dev` shell are included too.
 */
function findProjectDevProcesses(all) {
  const byPid = new Map(all.map((p) => [p.pid, p]));
  const ours = new Set();

  for (const proc of all) {
    if (isOurProject(proc.cmdline) && isNextProcess(proc.cmdline)) ours.add(proc.pid);
  }
  if (ours.size === 0) return [];

  // Walk up from every seed, collecting launcher ancestors.
  for (const pid of [...ours]) {
    let current = byPid.get(pid);
    for (let depth = 0; current && depth < 6; depth += 1) {
      const parent = byPid.get(current.ppid);
      if (!parent) break;
      if (isLauncher(parent.cmdline) || (isOurProject(parent.cmdline) && isNextProcess(parent.cmdline))) {
        ours.add(parent.pid);
      }
      current = parent;
    }
  }

  // Never kill this script's own tree (we are the current `npm run dev`).
  const protectedPids = new Set();
  let walker = byPid.get(process.pid);
  for (let depth = 0; walker && depth < 8; depth += 1) {
    protectedPids.add(walker.pid);
    walker = byPid.get(walker.ppid);
  }
  return [...ours].filter((pid) => !protectedPids.has(pid));
}

function stopTree(pids) {
  if (process.platform === "win32") {
    // /T kills the whole subtree — the wrappers would otherwise respawn or linger.
    for (const pid of pids) {
      spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], {
        windowsHide: true,
        stdio: "ignore",
      });
    }
    return;
  }
  for (const pid of pids) {
    try {
      process.kill(pid, "SIGTERM");
    } catch {
      /* already gone */
    }
  }
}

/** True when nothing is listening on the port (both IPv4 and IPv6 binds). */
function isPortFree(target) {
  return new Promise((resolve) => {
    let pending = 2;
    let free = true;
    const done = () => {
      pending -= 1;
      if (pending === 0) resolve(free);
    };
    for (const host of ["0.0.0.0", "::"]) {
      const probe = net.createServer();
      probe.once("error", () => {
        free = false;
        done();
      });
      probe.listen({ port: target, host, exclusive: true }, () => probe.close(done));
    }
  });
}

const stale = findProjectDevProcesses(listNodeProcesses());
if (stale.length > 0) {
  console.log(
    `[dev] Stopping ${stale.length} existing Next.js dev process(es) for this project: ${stale.join(", ")}`,
  );
  stopTree(stale);
  // Give the OS a moment to release the port and the build cache.
  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (await isPortFree(port)) break;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

if (!(await isPortFree(port))) {
  console.error(`\n[dev] Port ${port} is already in use by another program.`);
  console.error("      Stop it, or start on a different port:");
  console.error(`        PORT=${port + 1} npm run dev\n`);
  console.error(`      Windows:  netstat -ano | findstr :${port}`);
  console.error(`      macOS:    lsof -nP -iTCP:${port} -sTCP:LISTEN\n`);
  process.exit(1);
}

const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
// The header cap is a *Node* flag, so it must come before the script path —
// exactly how the old `node --max-http-header-size=… next dev` script passed it.
const nodeArgs = [`--max-http-header-size=${MAX_HTTP_HEADER_SIZE}`, nextBin, "dev", ...process.argv.slice(2)];

console.log(
  `[dev] Starting Next.js dev on http://localhost:${port} ` +
    `(header cap ${MAX_HTTP_HEADER_SIZE} bytes)`,
);

const child = spawn(process.execPath, nodeArgs, {
  cwd: root,
  stdio: "inherit",
  env: process.env,
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    if (!child.killed) child.kill(signal);
  });
}

child.on("exit", (code, signal) => {
  process.exit(code ?? (signal ? 1 : 0));
});
