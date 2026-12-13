<?php

namespace App\Actions\Investors;

use App\Models\User;
use Carbon\CarbonInterface;

/**
 * What the admin gets back after (re)sending an invitation: the link (to
 * copy when the email does not arrive), its expiry, and whether the email
 * actually went out.
 */
final readonly class InvitationResult
{
    public function __construct(
        public User $investor,
        public string $url,
        public CarbonInterface $expiresAt,
        public bool $emailSent,
    ) {}
}
