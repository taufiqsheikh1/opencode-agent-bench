import type { TaskResult } from "./types.js";

function formatDuration(seconds: number): string {
  return `${seconds.toFixed(1)}s`;
}

function formatTokens(tokens: number): string {
  if (tokens >= 1000) {
    return `${(tokens / 1000).toFixed(1)}k tok`;
  }
  return `${tokens} tok`;
}

function formatCost(tokens: number): string {
  const cost = (tokens * 2) / 1_000_000 * 0.015;
  return `$${cost.toFixed(3)}`;
}

export function printResults(results: TaskResult[]): void {
  const header = `  ${"Task".padEnd(22)} ${"Status".padEnd(8)} ${"Duration".padEnd(10)} ${"Tokens".padEnd(10)} ${"Cost".padEnd(8)}`;
  const sep = "  " + "─".repeat(58);

  console.log(header);
  console.log(sep);

  for (const r of results) {
    const status = r.passed ? "pass" : "FAIL";
    const statusColor = r.passed ? "✓" : "✗";
    const name = `${r.taskName}`;
    console.log(
      `  ${statusColor} ${name.padEnd(20)} ${status.padEnd(8)} ${formatDuration(r.duration).padEnd(10)} ${formatTokens(r.tokens).padEnd(10)} ${formatCost(r.tokens).padEnd(8)}`
    );
    if (r.error) {
      console.log(`     error: ${r.error}`);
    }
  }

  console.log(sep);
}
