import { GasReport, GasMetrics } from './runner';

export interface DiffEntry {
    contract: string;
    method: string;
    before: GasMetrics;
    after: GasMetrics;
    changePercent: number;
    isWarning: boolean;
}

export interface DiffResult {
    entries: DiffEntry[];
    hasWarnings: boolean;
}

/**
 * Calculate the difference between baseline and current gas reports
 */
export function calculateDiff(
    baseline: GasReport,
    current: GasReport,
    warningThreshold: number = 10
): DiffResult {
    const entries: DiffEntry[] = [];
    let hasWarnings = false;

    // Iterate through all contracts and methods in current report
    for (const [contract, methods] of Object.entries(current)) {
        for (const [method, afterMetrics] of Object.entries(methods)) {
            const beforeMetrics = baseline[contract]?.[method] || { gasUsed: 0, cells: 0, bits: 0 };

            const changePercent = beforeMetrics.gasUsed === 0
                ? 100 // New method
                : ((afterMetrics.gasUsed - beforeMetrics.gasUsed) / beforeMetrics.gasUsed) * 100;

            const isWarning = changePercent > warningThreshold;
            if (isWarning) hasWarnings = true;

            entries.push({
                contract,
                method,
                before: beforeMetrics,
                after: afterMetrics,
                changePercent: Math.round(changePercent * 100) / 100,
                isWarning
            });
        }
    }

    // Check for removed methods (in baseline but not in current)
    for (const [contract, methods] of Object.entries(baseline)) {
        for (const [method, beforeMetrics] of Object.entries(methods)) {
            if (!current[contract]?.[method]) {
                entries.push({
                    contract,
                    method,
                    before: beforeMetrics,
                    after: { gasUsed: 0, cells: 0, bits: 0 },
                    changePercent: -100,
                    isWarning: false
                });
            }
        }
    }

    return { entries, hasWarnings };
}
