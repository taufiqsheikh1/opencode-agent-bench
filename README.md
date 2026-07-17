# opencode-agent-bench

Benchmark your OpenCode agents — test custom prompts, models, and configs against real coding tasks.

## Usage

```bash
# Install
npm install
npm run build

# Run benchmark with default agent
npm run bench

# Run with a custom agent
node dist/cli.js run --agent agents/my-reviewer.yaml

# Run specific tasks only
node dist/cli.js run --agent agents/opencode-default.yaml --tasks fizzbuzz,calculator
```

## Adding a Task

Create a folder under `tasks/` with a `task.yaml` and a `scaffold/<language>/` directory containing starter files and a test file.

## License

MIT
