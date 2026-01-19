import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

export interface GasMetrics {
    gasUsed: number;
    cells: number;
    bits: number;
}

export interface GasReport {
    [contract: string]: {
        [method: string]: GasMetrics;
    };
}

/**
 * Runs Blueprint tests with gas reporting enabled
 * @returns Parsed gas report
 */
export async function runTests(): Promise<GasReport> {
    try {
        // Run Blueprint tests with gas report flag
        execSync('npx blueprint test --gas-report', {
            stdio: 'pipe',
            encoding: 'utf-8'
        });

        // Blueprint outputs gas report to a known location
        const reportPath = path.join(process.cwd(), 'gas-report.json');

        if (fs.existsSync(reportPath)) {
            const content = fs.readFileSync(reportPath, 'utf-8');
            return JSON.parse(content);
        }

        // If Blueprint doesn't output JSON, we need to parse stdout
        // This is a fallback for older Blueprint versions
        console.warn('No gas-report.json found. Using empty report.');
        return {};

    } catch (error) {
        console.error('Failed to run Blueprint tests:', error);
        return {};
    }
}
