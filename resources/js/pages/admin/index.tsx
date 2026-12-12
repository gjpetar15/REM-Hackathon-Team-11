import { Head } from '@inertiajs/react';
import { index } from '@/routes/admin';

// Entry point of the admin area, protected by the "admin" middleware (task 03).
// Task 14 (access requests, users, plans) and task 15 (content) build on it.
export default function AdminIndex() {
    return (
        <>
            <Head title="Admin" />
            <div className="flex flex-1 flex-col gap-2 p-6">
                <h1 className="font-display text-3xl text-navy-900">
                    Admin panel
                </h1>
                <p className="text-sm text-muted-foreground">
                    Access requests, users and plans (task 14) and categories,
                    projects and updates (task 15) will live here.
                </p>
            </div>
        </>
    );
}

AdminIndex.layout = {
    breadcrumbs: [
        {
            title: 'Admin',
            href: index(),
        },
    ],
};
