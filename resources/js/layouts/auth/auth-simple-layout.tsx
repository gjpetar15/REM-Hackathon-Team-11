import { Link } from '@inertiajs/react';
import { BrainsterCredit } from '@/components/shell/brainster-credit';
import { LanguageSwitch } from '@/components/shell/language-switch';
import { RemLogo } from '@/components/shell/rem-logo';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col bg-background">
            <header className="flex justify-end p-4">
                <LanguageSwitch />
            </header>

            <main className="flex flex-1 flex-col items-center justify-center px-6 pb-6 md:px-10">
                <div className="w-full max-w-sm">
                    <div className="flex flex-col gap-8">
                        <div className="flex flex-col items-center gap-4">
                            <Link
                                href={home()}
                                className="rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                <RemLogo className="text-2xl" />
                            </Link>

                            <div className="space-y-2 text-center">
                                <h1 className="text-xl font-medium">{title}</h1>
                                <p className="text-center text-sm text-muted-foreground">
                                    {description}
                                </p>
                            </div>
                        </div>
                        {children}
                    </div>
                </div>
            </main>

            {/* Credit required by both briefs (login screen and Profile). */}
            <footer className="px-6 pt-4 pb-8">
                <BrainsterCredit />
            </footer>
        </div>
    );
}
