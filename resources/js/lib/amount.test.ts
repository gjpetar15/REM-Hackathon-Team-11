import { describe, expect, it } from 'vitest';
import { amountInputValue, parseAmount } from '@/lib/amount';

describe('parseAmount', () => {
    it('reads plain numbers', () => {
        expect(parseAmount('30000', 'mk')).toBe(30000);
        expect(parseAmount(' 30 000 € ', 'mk')).toBe(30000);
    });

    it('reads Macedonian grouping and decimals', () => {
        expect(parseAmount('30.000', 'mk')).toBe(30000);
        expect(parseAmount('1.250.000', 'mk')).toBe(1250000);
        expect(parseAmount('30.000,50', 'mk')).toBe(30000.5);
    });

    it('reads English grouping and decimals', () => {
        expect(parseAmount('30,000', 'en')).toBe(30000);
        expect(parseAmount('30,000.75', 'en')).toBe(30000.75);
    });

    it('treats a short tail as decimals, whichever symbol was typed', () => {
        expect(parseAmount('30.5', 'mk')).toBe(30.5);
        expect(parseAmount('30,25', 'en')).toBe(30.25);
    });

    it('rejects text that is not an amount', () => {
        expect(parseAmount('', 'mk')).toBeNull();
        expect(parseAmount('abc', 'mk')).toBeNull();
        expect(parseAmount('-500', 'mk')).toBeNull();
        expect(parseAmount('10,123', 'mk')).toBeNull();
    });
});

describe('amountInputValue', () => {
    it('writes amounts without grouping', () => {
        expect(amountInputValue(30000)).toBe('30000');
        expect(amountInputValue(30000.5)).toBe('30000.50');
    });
});
