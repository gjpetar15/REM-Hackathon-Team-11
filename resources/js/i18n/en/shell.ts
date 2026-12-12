import type mk from '../mk/shell';

const shell: typeof mk = {
    brand: 'REM INVEST',
    portalName: 'Private investor portal',
    greeting: 'Welcome, {name}',
    skipToContent: 'Skip to content',
    demoBadge: 'DEMO · Simulated data',
    demoBadgeHint:
        'All figures in the portal are simulated until real REM data is loaded.',
    notifications: 'Notifications',
    notificationsSoon: 'Notifications are coming soon',
    openProfile: 'Open your profile',
    openMenu: 'Open menu',
    logIn: 'Log in',
    signUp: 'Sign up',
    openPortal: 'Open the portal',
    tagline: "Follow your investments and REM's projects in one place.",
    logOut: 'Log out',
    language: 'Language',
    languages: {
        mk: 'Македонски',
        en: 'English',
    },
    nav: {
        label: 'Main navigation',
        home: 'Home',
        investments: 'Investments',
        projects: 'Projects',
        analytics: 'Analytics',
        profile: 'Profile',
    },
    admin: {
        label: 'Admin navigation',
        title: 'Admin panel',
        open: 'Admin panel',
        backToPortal: 'Back to the portal',
        overview: 'Overview',
        accessRequests: 'Access requests',
        pendingCount: '{count} pending',
        users: 'Users & plans',
        categories: 'Categories',
        projects: 'Projects',
        updates: 'Updates',
        auditLog: 'Audit log',
    },
    credit: {
        line: 'Built by Brainster Next students',
        logoAlt: 'Brainster Next',
    },
};

export default shell;
