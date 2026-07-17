import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, sep } from "node:path";
import { parse } from "yaml";
import { runBenchmark } from "./runner.js";
import { printResults } from "./reporter.js";
import type { AgentConfig, TaskConfig } from "./types.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function parseArgs() {
  const args = process.argv.slice(2);
  const opts: { agent?: string; tasks?: string[] } = {};

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case "--agent":
        opts.agent = args[++i];
        break;
      case "--tasks": {
        const val = args[++i];
        opts.tasks = val.split(",").map((s) => s.trim());
        break;
      }
    }
  }
  return opts;
}

function loadAgent(path: string): AgentConfig {
  const raw = readFileSync(path, "utf-8");
  return parse(raw) as AgentConfig;
}

interface TaskWithDir extends TaskConfig {
  _dir: string;
}

function discoverTasks(filter?: string[]): TaskWithDir[] {
  const baseDir = join(__dirname, "..", "tasks");

  function walk(dir: string): string[] {
    let results: string[] = [];
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const e of entries) {
      const full = join(dir, e.name);
      if (e.isDirectory()) {
        results = results.concat(walk(full));
      } else if (e.name === "task.yaml") {
        results.push(full);
      }
    }
    return results;
  }

  let taskFiles = walk(baseDir);

  const tasks: TaskWithDir[] = taskFiles.map((f) => {
    const raw = readFileSync(f, "utf-8");
    const config = parse(raw) as TaskConfig;
    return { ...config, _dir: dirname(f) };
  });

  if (filter && filter.length > 0) {
    return tasks.filter((t) => filter.includes(t.name));
  }

  return tasks;
}

async function main() {
  const opts = parseArgs();
  if (!opts.agent) {
    console.error("Usage: opencode-agent-bench run --agent <agent-file> [--tasks <task-names>]");
    process.exit(1);
  }

  const agent = loadAgent(opts.agent);
  const tasks = discoverTasks(opts.tasks);

  if (tasks.length === 0) {
    console.error("No tasks found to run.");
    process.exit(1);
  }

  console.log(`Agent: ${agent.name}`);
  console.log(`Tasks: ${tasks.length}\n`);

  const results = await runBenchmark(agent, tasks);
  printResults(results);

  const passed = results.filter((r) => r.passed).length;
  const total = results.length;
  const avgDuration =
    results.reduce((s, r) => s + r.duration, 0) / total;
  const totalCost = results.reduce((s, r) => s + (r.tokens * 2) / 1_000_000 * 0.015, 0);

  console.log("");
  console.log(
    `Result: ${passed}/${total} passed | ${avgDuration.toFixed(1)}s avg | $${totalCost.toFixed(3)} total`
  );
  process.exit(passed === total ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
