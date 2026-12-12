import { describe, expect, it } from 'vitest';
import {
    clampPercent,
    DEFAULT_SHARE,
    isSelected,
    parseCapital,
    plannedAllocations,
    safely,
    setPercent,
    toggleCategory,
} from './allocation';
import { MAX_CAPITAL_EUR } from './portfolio';

describe('parseCapital', () => {
    it('reads digits and ignores separators in both languages', () => {
        expect(parseCapital('200.000')).toBe(200000);
        expect(parseCapital('200,000 €')).toBe(200000);
        expect(parseCapital('  150000 ')).toBe(150000);
    });

    it('returns null for an empty field', () => {
        expect(parseCapital('')).toBeNull();
        expect(parseCapital('€')).toBeNull();
    });

    it('caps the amount at the supported maximum', () => {
        expect(parseCapital('999999999999')).toBe(MAX_CAPITAL_EUR);
    });
});

describe('clampPercent', () => {
    it('keeps shares between 0 and 100 in whole percent', () => {
        expect(clampPercent(-5)).toBe(0);
        expect(clampPercent(120)).toBe(100);
        expect(clampPercent(34.6)).toBe(35);
        expect(clampPercent(Number.NaN)).toBe(0);
    });
});

describe('selecting categories', () => {
    it('ticking adds the default share, unticking removes the category', () => {
        const ticked = toggleCategory([], 3, true);

        expect(ticked).toEqual([{ categoryId: 3, percent: DEFAULT_SHARE }]);
        expect(isSelected(ticked, 3)).toBe(true);
        expect(toggleCategory(ticked, 3, false)).toEqual([]);
    });

    it('changes only the share of the given category', () => {
        const allocations = [
            { categoryId: 1, percent: 20 },
            { categoryId: 2, percent: 35 },
        ];

        expect(setPercent(allocations, 2, 50)).toEqual([
            { categoryId: 1, percent: 20 },
            { categoryId: 2, percent: 50 },
        ]);
    });

    it('leaves ticked categories at 0% out of the plan', () => {
        expect(
            plannedAllocations([
                { categoryId: 1, percent: 0 },
                { categoryId: 2, percent: 40 },
            ]),
        ).toEqual([{ categoryId: 2, percent: 40 }]);
    });
});

describe('safely', () => {
    it('falls back when a calculation throws', () => {
        expect(
            safely(() => {
                throw new RangeError('out of range');
            }, 0),
        ).toBe(0);
        expect(safely(() => 42, 0)).toBe(42);
    });
});
