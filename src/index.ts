#!/usr/bin/env node
import { Command } from 'commander';
import { runTests } from './runner';
import { saveSnapshot, loadSnapshot } from './snapshot';
import { calculateDiff } from './diff';
import { generateReport } from './reporter';

const program = new Command();

program
    .name('tact-gas-profiler')
    .description('Gas profiling tool for Tact smart contracts')
    .version('1.0.0');

program
    .command('run')
    .description('Run Blueprint tests and capture gas metrics')
    .option('-o, --output <file>', 'Output file for gas report', 'gas-report.json')
    .action(async (options) => {
        console.log('Running Blueprint tests...');
        const report = await runTests();
        await saveSnapshot(report, options.output);
        console.log(`Gas report saved to ${options.output}`);
    });

program
    .command('snapshot')
    .description('Save current gas metrics as baseline')
    .option('-f, --file <file>', 'Gas report file', 'gas-report.json')
    .option('-o, --output <file>', 'Baseline output file', '.gas-baseline.json')
    .action(async (options) => {
        const report = await loadSnapshot(options.file);
        await saveSnapshot(report, options.output);
        console.log(`Baseline saved to ${options.output}`);
    });

program
    .command('diff')
    .description('Compare current gas metrics with baseline')
    .option('-c, --current <file>', 'Current gas report', 'gas-report.json')
    .option('-b, --baseline <file>', 'Baseline file', '.gas-baseline.json')
    .option('-t, --threshold <percent>', 'Warning threshold percentage', '10')
    .action(async (options) => {
        const current = await loadSnapshot(options.current);
        const baseline = await loadSnapshot(options.baseline);
        const diff = calculateDiff(baseline, current, parseFloat(options.threshold));
        const report = generateReport(diff);
        console.log(report);
    });

program
    .command('report')
    .description('Generate markdown report from gas metrics')
    .option('-f, --file <file>', 'Gas report file', 'gas-report.json')
    .action(async (options) => {
        const report = await loadSnapshot(options.file);
        const entries = [];
        for (const [contract, methods] of Object.entries(report)) {
            for (const [method, metrics] of Object.entries(methods as Record<string, any>)) {
                const m = metrics as { gasUsed: number; cells: number; bits: number };
                entries.push({
                    contract,
                    method,
                    before: m,
                    after: m,
                    changePercent: 0,
                    isWarning: false
                });
            }
        }
        console.log(generateReport({ entries, hasWarnings: false }));
    });

program.parse();
