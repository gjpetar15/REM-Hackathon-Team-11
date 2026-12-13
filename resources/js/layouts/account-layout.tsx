import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AdminLayout from '@/layouts/admin-layout';
import InvestorLayout from '@/layouts/investor-layout';
import type { PageLayoutProps } from '@/types';

type Props = PageLayoutProps & {
    children: ReactNode;
};

/**
 * Account pages (settings/*: password, two-factor) are shared by investors
 * and admins: each sees them inside their own area, so an admin never lands
 * in the investor portal.
 */
export default function AccountLayout(props: Props) {
    const { auth } = usePage().props;

    return auth.user?.role === 'admin' ? (
        <AdminLayout {...props} />
    ) : (
        <InvestorLayout {...props} />
    );
}
