import { Head, Link, usePage } from '@inertiajs/react';
import { BrainsterCredit } from '@/components/shell/brainster-credit';
import { LanguageSwitch } from '@/components/shell/language-switch';
import { RemLogo } from '@/components/shell/rem-logo';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard, login, register } from '@/routes';

// Entry page of the portal ("/"). The public REM website itself is the design
// team's (GUX) scope; this page only leads investors to sign in or sign up.
export default function Welcome() {
    const { auth } = usePage().props;
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('shell.portalName')} />

            <div className="flex min-h-svh flex-col bg-background">
                <header className="flex justify-end p-4">
                    <LanguageSwitch />
                </header>

                <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 text-center">
                    <div className="grid justify-items-center gap-4">
                        <RemLogo className="text-4xl" />
                        <h1 className="font-display text-2xl text-navy-900 md:text-3xl">
                            {t('shell.portalName')}
                        </h1>
                        <p className="max-w-md text-ink-500">
                            {t('shell.tagline')}
                        </p>
                    </div>

                    <div className="flex flex-wrap justify-center gap-3">
                        {auth.user ? (
                            <Button asChild size="lg" className="min-h-11">
                                <Link href={dashboard()}>
                                    {t('shell.openPortal')}
                                </Link>
                            </Button>
                        ) : (
                            <>
                                <Button asChild size="lg" className="min-h-11">
                                    <Link href={login()}>
                                        {t('shell.logIn')}
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="min-h-11"
                                >
                                    <Link href={register()}>
                                        {t('shell.signUp')}
                                    </Link>
                                </Button>
                            </>
                        )}
                    </div>
                </main>

                <footer className="px-6 pt-4 pb-8">
                    <BrainsterCredit />
                </footer>
            </div>
        </>
    );
}
