import { Head } from '@inertiajs/react';
import TextLink from '@/components/text-link';
import { logout } from '@/routes';

// Functional placeholder for the approval gate (task 03).
// Task 05 restyles it to the Figma screen "01b Request pending".
export default function AccountPending({ email }: { email: string }) {
    return (
        <>
            <Head title="Request pending" />

            <div className="space-y-6 text-center">
                <p className="text-sm text-muted-foreground">
                    Thank you for signing up. The REM team reviews every request
                    before access to the portal is granted. Sign in again at any
                    time to check the status of{' '}
                    <span className="font-medium text-foreground">{email}</span>
                    .
                </p>

                <TextLink href={logout()} className="mx-auto block text-sm">
                    Log out
                </TextLink>
            </div>
        </>
    );
}

AccountPending.layout = {
    title: 'Your request is under review',
    description: 'Access to the investor portal is approved by REM.',
};
