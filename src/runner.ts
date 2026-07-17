import { mkdtempSync, cpSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { runVerification } from "./verifier.js";
import type { AgentConfig, TaskConfig, TaskResult } from "./types.js";

interface TaskWithDir extends TaskConfig {
  _dir: string;
}

function runCommand(
  cmd: string,
  args: string[],
  cwd: string,
  timeoutMs: number
): Promise<{ stdout: string; stderr: string; exitCode: number | null }> {
  return new Promise((resolve) => {
    const proc = spawn(cmd, args, { cwd, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      proc.kill("SIGTERM");
    }, timeoutMs);

    proc.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    proc.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    proc.on("close", (code) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, exitCode: code });
    });
    proc.on("error", (err) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, exitCode: null });
    });
  });
}

async function runSingleTask(
  agent: AgentConfig,
  task: TaskWithDir,
  taskDir: string
): Promise<TaskResult> {
  const tmpDir = mkdtempSync(join(tmpdir(), "opencode-bench-"));
  const scaffoldDir = join(taskDir, "scaffold", "python");

  try {
    cpSync(scaffoldDir, tmpDir, { recursive: true });

    const prompt =
      agent.prompt
        ? `${agent.prompt}\n\n${task.prompt}`
        : task.prompt;

    const args: string[] = ["run"];
    if (agent.model) args.push("--model", agent.model);
    if (agent.temperature) args.push("--temperature", String(agent.temperature));
    args.push("--prompt", prompt);

    const start = performance.now();
    const opencodePath = "opencode";
    const result = await runCommand(opencodePath, args, tmpDir, 300_000);

    const duration = (performance.now() - start) / 1000;

    const stdout = result.stdout || "";
    const tokenMatch = stdout.match(/(\d+)\s*tokens?/i);
    const tokens = tokenMatch ? parseInt(tokenMatch[1], 10) : 0;

    const verificationResult = await runVerification(
      task.verification.command,
      task.verification.success_exit,
      task.verification.timeout,
      tmpDir
    );

    return {
      taskName: task.name,
      category: task.category,
      passed: verificationResult.passed,
      duration,
      tokens,
      error: verificationResult.error,
    };
  } catch (err) {
    return {
      taskName: task.name,
      category: task.category,
      passed: false,
      duration: 0,
      tokens: 0,
      error: String(err),
    };
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

export async function runBenchmark(
  agent: AgentConfig,
  tasks: TaskConfig[]
): Promise<TaskResult[]> {
  const results: TaskResult[] = [];

  for (const task of tasks as TaskWithDir[]) {
    const taskDir = task._dir || "";
    const result = await runSingleTask(agent, task, taskDir);

    const status = result.passed ? "pass" : "FAIL";
    const tokStr = `${result.tokens} tokens`;
    console.log(
      `  ${status}  ${result.taskName.padEnd(20)} (${result.duration.toFixed(1)}s, ${tokStr})`
    );

    results.push(result);
  }

  return results;
}
