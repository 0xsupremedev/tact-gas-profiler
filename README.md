# Tact Gas Profiler ⛽

A CLI tool and GitHub Action for automated gas profiling of Tact smart contracts on TON blockchain.

## Features

- 📊 **Gas Metrics Extraction**: Automatically parses Blueprint test output for gas consumption
- 📈 **Baseline Comparison**: Save and compare gas metrics between versions
- 🔄 **GitHub Action**: Automatic gas diff comments on Pull Requests
- ⚠️ **Threshold Alerts**: Configurable warnings for gas regressions

## Installation

```bash
npm install -g tact-gas-profiler
```

## CLI Usage

### Run Tests and Capture Gas

```bash
tact-gas-profiler run
```

### Save Baseline

```bash
tact-gas-profiler snapshot
```

### Compare with Baseline

```bash
tact-gas-profiler diff
```

### Generate Report

```bash
tact-gas-profiler report
```

## GitHub Action Usage

Add to your workflow (`.github/workflows/gas-check.yml`):

```yaml
name: Gas Check

on: [pull_request]

jobs:
  gas-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Gas Profiler
        uses: 0xsupremedev/tact-gas-profiler@v1
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          threshold: '10'
```

## Output Example

```markdown
## ⛽ Gas Profiler Report

| Contract | Method | Before | After | Change |
|----------|--------|--------|-------|--------|
| Counter | increment | 1000 | 1200 | +20% ⚠️ |
| Counter | decrement | 1000 | 900 | -10% ✅ |
```

## Configuration

| Option | Default | Description |
|--------|---------|-------------|
| `threshold` | 10 | Warning threshold for gas increase (%) |
| `baseline-branch` | main | Branch to compare against |

## License

MIT
