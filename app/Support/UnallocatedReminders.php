<?php

namespace App\Support;

use App\Domain\Portfolio\InvestorBalance;
use App\Enums\AccountStatus;
use App\Enums\Role;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;

/**
 * When to remind an investor about money they have not allocated yet
 * (task 18). Reminders must help, not spam:
 *
 *  - the first one goes out FIRST_AFTER_DAYS after the money became free;
 *  - then at most one every REPEAT_EVERY_DAYS;
 *  - at most MAX_PER_EPISODE per "episode".
 *
 * An episode starts when new unallocated money appears (a payment, or a
 * declined or withdrawn allocation) and ends when nothing is unallocated.
 * The in-app banner is not limited: it shows whenever money is unallocated.
 */
final class UnallocatedReminders
{
    public const int FIRST_AFTER_DAYS = 3;

    public const int REPEAT_EVERY_DAYS = 7;

    public const int MAX_PER_EPISODE = 3;

    /**
     * New unallocated money appeared: start a fresh episode (or end it if,
     * after all, nothing is free).
     */
    public static function restart(User $investor): void
    {
        if (! InvestorBalance::for($investor)->hasUnallocated()) {
            self::clear($investor);

            return;
        }

        $investor->forceFill([
            'unallocated_since' => now(),
            'reminders_sent' => 0,
            'last_reminded_at' => null,
        ])->save();
    }

    /**
     * The unallocated amount went down (money allocated, a payment reduced):
     * end the episode once nothing is left, keep its timing otherwise.
     */
    public static function sync(User $investor): void
    {
        if (! InvestorBalance::for($investor)->hasUnallocated()) {
            self::clear($investor);

            return;
        }

        if ($investor->unallocated_since === null) {
            self::restart($investor);
        }
    }

    public static function recordSent(User $investor): void
    {
        $investor->forceFill([
            'reminders_sent' => $investor->reminders_sent + 1,
            'last_reminded_at' => now(),
        ])->save();
    }

    /**
     * Approved investors whose next reminder is due at $now.
     *
     * @return Builder<User>
     */
    public static function dueQuery(CarbonInterface $now): Builder
    {
        return User::query()
            ->where('role', Role::Investor)
            ->where('account_status', AccountStatus::Approved)
            ->whereNotNull('unallocated_since')
            ->where('reminders_sent', '<', self::MAX_PER_EPISODE)
            ->where(function (Builder $query) use ($now): void {
                $query
                    ->where(fn (Builder $first) => $first
                        ->whereNull('last_reminded_at')
                        ->where('unallocated_since', '<=', $now->copy()->subDays(self::FIRST_AFTER_DAYS)))
                    ->orWhere('last_reminded_at', '<=', $now->copy()->subDays(self::REPEAT_EVERY_DAYS));
            });
    }

    private static function clear(User $investor): void
    {
        if ($investor->unallocated_since === null && $investor->reminders_sent === 0) {
            return;
        }

        $investor->forceFill([
            'unallocated_since' => null,
            'reminders_sent' => 0,
            'last_reminded_at' => null,
        ])->save();
    }
}
