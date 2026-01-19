import * as fs from 'fs';
import { GasReport } from './runner';

/**
 * Save gas report to a JSON file
 */
export async function saveSnapshot(report: GasReport, filePath: string): Promise<void> {
    const content = JSON.stringify(report, null, 2);
    fs.writeFileSync(filePath, content, 'utf-8');
}

/**
 * Load gas report from a JSON file
 */
export async function loadSnapshot(filePath: string): Promise<GasReport> {
    if (!fs.existsSync(filePath)) {
        throw new Error(`Snapshot file not found: ${filePath}`);
    }
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
}
