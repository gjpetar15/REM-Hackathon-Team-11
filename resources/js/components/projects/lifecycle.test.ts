import { describe, expect, it } from 'vitest';
import { LIFECYCLE, stageStates } from './lifecycle';

describe('REM Group lifecycle', () => {
    it('has the five stages of the project flow, in order', () => {
        expect(LIFECYCLE.map((step) => step.stage)).toEqual([
            'identification',
            'acquisition',
            'renovation_furnishing',
            'management_rental',
            'income_return',
        ]);
        expect(LIFECYCLE[2].companies).toEqual(['REM', 'REM China']);
    });

    it('marks earlier stages done and highlights the current one', () => {
        expect(stageStates('renovation_furnishing', false)).toEqual([
            'done',
            'done',
            'current',
            'upcoming',
            'upcoming',
        ]);
    });

    it('treats the stage of a completed project as finished', () => {
        expect(stageStates('income_return', true)).toEqual([
            'done',
            'done',
            'done',
            'done',
            'done',
        ]);
    });
});
