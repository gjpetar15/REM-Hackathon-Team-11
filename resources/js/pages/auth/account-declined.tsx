import { Head } from '@inertiajs/react';
import TextLink from '@/components/text-link';
import { logout } from '@/routes';

// Functional placeholder for the approval gate (task 03); task 05 restyles it.
export default function AccountDeclined({ reason }: { reason: string | null }) {
    return (
        <>
            <Head title="Request declined" />

            <div className="space-y-6 text-center">
                <p className="text-sm text-muted-foreground">
                    REM has declined your request for access to the investor
                    portal.
                </p>

                {reason && (
                    <p className="rounded-lg bg-muted p-4 text-sm text-foreground">
                        {reason}
                    </p>
                )}

                <TextLink href={logout()} className="mx-auto block text-sm">
                    Log out
                </TextLink>
            </div>
        </>
    );
}

AccountDeclined.layout = {
    title: 'Request declined',
    description: 'Contact REM if you think this is a mistake.',
};
