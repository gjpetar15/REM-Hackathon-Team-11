/**
 * App shell: header, navigation, language switch, credit line (task 06).
 * Macedonian is the source language: add a key here first, then in en/shell.ts.
 */
const shell = {
    brand: 'REM INVEST',
    portalName: 'Приватен портал за инвеститори',
    greeting: 'Добредојдовте, {name}',
    skipToContent: 'Скокни до содржината',
    demoBadge: 'ДЕМО · Симулирани податоци',
    demoBadgeHint:
        'Сите бројки во порталот се симулирани додека не се внесат вистинските податоци на REM.',
    notifications: 'Известувања',
    notificationsSoon: 'Известувањата наскоро',
    openProfile: 'Отвори го профилот',
    openMenu: 'Отвори мени',
    logIn: 'Најава',
    signUp: 'Регистрација',
    openPortal: 'Отвори го порталот',
    tagline: 'Следете ги вашите инвестиции и проектите на REM на едно место.',
    logOut: 'Одјави се',
    language: 'Јазик',
    languages: {
        mk: 'Македонски',
        en: 'English',
    },
    nav: {
        label: 'Главна навигација',
        home: 'Почетна',
        investments: 'Инвестиции',
        projects: 'Проекти',
        analytics: 'Аналитика',
        profile: 'Профил',
    },
    admin: {
        label: 'Админ навигација',
        title: 'Админ панел',
        open: 'Админ панел',
        backToPortal: 'Назад кон порталот',
        overview: 'Преглед',
        accessRequests: 'Барања за пристап',
        pendingCount: '{count} на чекање',
        users: 'Корисници и планови',
        categories: 'Категории',
        projects: 'Проекти',
        updates: 'Новости',
        auditLog: 'Дневник на активности',
    },
    credit: {
        line: 'Изработено од студенти на Brainster Next',
        logoAlt: 'Brainster Next',
    },
};

export default shell;
