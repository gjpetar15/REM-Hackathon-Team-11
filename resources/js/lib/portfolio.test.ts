import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
    allocationAmounts,
    allocationStatus,
    allocationTotal,
    canConfirm,
    projectsSummary,
    weightedReturn,
} from './portfolio';

const cases = JSON.parse(
    readFileSync(
        new URL(
            '../../../tests/fixtures/portfolio-cases.json',
            import.meta.url,
        ),
        'utf8',
    ),
) as {
    videoExample: {
        capital: number;
        allocations: { categoryId: string; percent: number }[];
        categories: {
            categoryId: string;
            historicalReturnPct: number | null;
        }[];
        amounts: number[];
        weightedReturn: number;
    };
    statusExamples: {
        allocations: { categoryId: string; percent: number }[];
        expected: { state: 'under' | 'exact' | 'over'; diff: number };
    }[];
    decimalAllocations: { categoryId: string; percent: number }[];
    invalidCapitals: number[];
    invalidPercentages: number[];
    projects: {
        status: 'active' | 'completed';
        investedAmountEur: number;
        targetValueEur: number | null;
    }[];
    projectsSummary: {
        activeCount: number;
        completedCount: number;
        profitEur: number;
        simulated: true;
    };
};

describe('portfolio calculator', () => {
    it('matches the shared video example', () => {
        const {
            capital,
            allocations,
            categories,
            amounts,
            weightedReturn: expectedReturn,
        } = cases.videoExample;

        expect(
            allocationAmounts(capital, allocations).map(
                (item) => item.amountEur,
            ),
        ).toEqual(amounts);
        expect(allocationTotal(allocations)).toBe(100);
        expect(weightedReturn(allocations, categories)).toBe(expectedReturn);
        expect(canConfirm(capital, allocations)).toBe(true);
    });

    it('matches shared under, exact, and over totals', () => {
        for (const example of cases.statusExamples) {
            expect(
                allocationStatus(allocationTotal(example.allocations)),
            ).toEqual(example.expected);
        }
    });

    it('handles decimal shares and project summaries', () => {
        expect(allocationTotal(cases.decimalAllocations)).toBe(100);
        expect(canConfirm(90000, cases.decimalAllocations)).toBe(true);
        expect(projectsSummary(cases.projects)).toEqual(cases.projectsSummary);
    });

    it('rejects invalid capital and percentages', () => {
        for (const capital of cases.invalidCapitals) {
            expect(() => allocationAmounts(capital, [])).toThrow(RangeError);
        }

        for (const percent of cases.invalidPercentages) {
            expect(() =>
                allocationTotal([{ categoryId: 'one', percent }]),
            ).toThrow(RangeError);
        }

        expect(() => allocationAmounts(Number.NaN, [])).toThrow(RangeError);
    });
});
