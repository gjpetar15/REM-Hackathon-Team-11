/**
 * The REM Group project flow (REM GROUP diagram), shown on property projects
 * (task 11). Stage names are English source text for t() (translated in
 * lang/mk.json); the companies are proper names and stay as they are.
 */
export type ProjectStage =
    | 'identification'
    | 'acquisition'
    | 'renovation_furnishing'
    | 'management_rental'
    | 'income_return';

export type StageState = 'done' | 'current' | 'upcoming';

export const LIFECYCLE: {
    stage: ProjectStage;
    name: string;
    companies: string[];
}[] = [
    {
        stage: 'identification',
        name: 'Identification of opportunity',
        companies: ['REM Invest'],
    },
    {
        stage: 'acquisition',
        name: 'Acquisition / rental',
        companies: ['REA', 'REM'],
    },
    {
        stage: 'renovation_furnishing',
        name: 'Renovation & furnishing',
        companies: ['REM', 'REM China'],
    },
    {
        stage: 'management_rental',
        name: 'Management & rental',
        companies: ['REM'],
    },
    {
        stage: 'income_return',
        name: 'Income & return',
        companies: ['REM Invest'],
    },
];

/**
 * Earlier stages are done and the project's stage is current. A completed
 * project has finished its stage too.
 */
export function stageStates(
    stage: ProjectStage,
    completed: boolean,
): StageState[] {
    const current = LIFECYCLE.findIndex((step) => step.stage === stage);

    return LIFECYCLE.map((_, index) => {
        if (index < current) {
            return 'done';
        }

        if (index === current) {
            return completed ? 'done' : 'current';
        }

        return 'upcoming';
    });
}
