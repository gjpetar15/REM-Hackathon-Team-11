/**
 * Shared components: figure labels, disclaimer, empty / error / loading states.
 */
const components = {
    figure: {
        actual: 'Реално',
        historical: 'Историско',
        target: 'Целно',
        simulated: 'Симулирано',
    },
    disclaimer: 'Историските приноси не се гаранција за идни резултати.',
    progress: 'Напредок',
    loading: 'Се вчитува…',
    empty: {
        title: 'Сè уште нема ништо тука',
        description: 'Штом има податоци, ќе се појават на ова место.',
    },
    error: {
        title: 'Нешто тргна наопаку',
        description:
            'Податоците не можеа да се вчитаат. Обидете се повторно за момент.',
        retry: 'Обиди се повторно',
    },
    comingSoon: {
        title: 'Оваа страница е во изработка',
        description:
            'Навигацијата и рутата се подготвени; содржината ја додава тимот задолжен за оваа функција.',
    },
};

export default components;
