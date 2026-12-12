export type Role = 'investor' | 'admin';

export type AccountStatus = 'pending' | 'approved' | 'rejected' | 'deactivated';

/**
 * The signed-in user as shared by HandleInertiaRequests (an explicit
 * allow-list: add a field there before using it here).
 */
export type User = {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    role: Role;
    account_status: AccountStatus;
    visibility: 'anonymous' | 'visible';
    locale: 'mk' | 'en';
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
