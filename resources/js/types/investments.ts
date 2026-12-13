/** Task 18: payments, allocations and the investor balance, as sent by the controllers. */

export type AllocationStatus =
    | 'pending'
    | 'confirmed'
    | 'declined'
    | 'withdrawn';

/** InvestorBalance::toArray(): paid = confirmed + pending + unallocated. */
export type Balance = {
    paidEur: number;
    confirmedEur: number;
    pendingEur: number;
    unallocatedEur: number;
};

export type InvestorAllocation = {
    id: number;
    projectName: string;
    projectSlug: string;
    categoryName: string | null;
    amountEur: number;
    status: AllocationStatus;
    submittedAt: string | null;
    decidedAt: string | null;
    declineReason: string | null;
};

export type InvestorPayment = {
    id: number;
    amountEur: number;
    paidOn: string;
    reference: string | null;
};

export type AdminAllocation = InvestorAllocation & {
    investor?: { id: number; name: string; email: string };
    decidedBy: string | null;
};

export type AdminPayment = InvestorPayment & {
    note: string | null;
    createdBy: string | null;
    createdAt: string | null;
};

/** An open project offered on the allocation screen. */
export type AllocatableProject = {
    id: number;
    slug: string;
    name: string;
    location: string | null;
    targetReturnPct: number | null;
    coverImageUrl: string | null;
};

/** A category on the allocation screen, with its open projects. */
export type AllocatableCategory = {
    id: number;
    slug: string;
    name: string | null;
    icon: string | null;
    historicalReturnPct: number | null;
    figureType: string;
    projects: AllocatableProject[];
};
