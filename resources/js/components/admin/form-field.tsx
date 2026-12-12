import type { ReactNode } from 'react';
import { Label } from '@/components/ui/label';

export function AdminFormField({
    id,
    label,
    error,
    children,
}: {
    id: string;
    label: string;
    error?: string;
    children: ReactNode;
}) {
    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            {children}
            {error && (
                <p className="text-sm text-danger-600" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
