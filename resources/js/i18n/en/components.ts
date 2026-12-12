import type mk from '../mk/components';

const components: typeof mk = {
    figure: {
        actual: 'Actual',
        historical: 'Historical',
        target: 'Target',
        simulated: 'Simulated',
    },
    disclaimer: 'Historical returns are not a guarantee of future results.',
    progress: 'Progress',
    loading: 'Loading…',
    empty: {
        title: 'Nothing here yet',
        description: 'As soon as there is data, it will show up here.',
    },
    error: {
        title: 'Something went wrong',
        description:
            'The data could not be loaded. Please try again in a moment.',
        retry: 'Try again',
    },
    comingSoon: {
        title: 'This page is being built',
        description:
            'The navigation and the route are ready; the team that owns this feature adds the content.',
    },
};

export default components;
