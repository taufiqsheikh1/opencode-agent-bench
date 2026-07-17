import { spawn } from "node:child_process";

export interface VerificationResult {
  passed: boolean;
  error?: string;
}

export function runVerification(
  command: string,
  successExit: number,
  timeoutSec: number,
  cwd: string
): Promise<VerificationResult> {
  return new Promise((resolve) => {
    const parts = command.split(/\s+/);
    const cmd = parts[0];
    const args = parts.slice(1);

    const proc = spawn(cmd, args, { cwd, stdio: ["pipe", "pipe", "pipe"] });
    let stderr = "";
    const timer = setTimeout(() => {
      proc.kill("SIGTERM");
      resolve({ passed: false, error: `Timeout (${timeoutSec}s)` });
    }, timeoutSec * 1000);

    proc.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    proc.on("close", (code) => {
      clearTimeout(timer);
      if (code === successExit) {
        resolve({ passed: true });
      } else {
        resolve({ passed: false, error: stderr || `Exit code ${code}` });
      }
    });
    proc.on("error", (err) => {
      clearTimeout(timer);
      resolve({ passed: false, error: err.message });
    });
  });
}
