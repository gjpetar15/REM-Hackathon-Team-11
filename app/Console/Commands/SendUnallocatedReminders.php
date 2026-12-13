<?php

namespace App\Console\Commands;

use App\Domain\Portfolio\InvestorBalance;
use App\Models\User;
use App\Notifications\UnallocatedFundsReminder;
use App\Support\Notify;
use App\Support\UnallocatedReminders;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

/**
 * Daily (routes/console.php): remind investors whose money has been
 * unallocated for a while (task 18). The schedule rules live in
 * App\Support\UnallocatedReminders: first after 3 days, then weekly, at most
 * 3 times per episode.
 */
#[Signature('reminders:unallocated')]
#[Description('Remind investors about money they have not allocated yet')]
class SendUnallocatedReminders extends Command
{
    public function handle(): int
    {
        $sent = 0;

        UnallocatedReminders::dueQuery(now())->chunkById(100, function ($investors) use (&$sent): void {
            /** @var User $investor */
            foreach ($investors as $investor) {
                $unallocated = InvestorBalance::for($investor)->unallocatedCents();

                if ($unallocated === 0) {
                    UnallocatedReminders::sync($investor);

                    continue;
                }

                Notify::send($investor, new UnallocatedFundsReminder($unallocated));
                UnallocatedReminders::recordSent($investor);
                $sent++;
            }
        });

        $this->info("Sent {$sent} reminder(s).");

        return self::SUCCESS;
    }
}
