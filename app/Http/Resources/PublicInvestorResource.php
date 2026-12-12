<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The ONLY shape in which an investor may ever be shown to another investor
 * (brief §03, Profile & privacy): an id and a display name. Never add capital,
 * plans, email, phone or documents here.
 *
 * @mixin User
 */
class PublicInvestorResource extends JsonResource
{
    /**
     * @return array{id: int, display_name: string}
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'display_name' => $this->publicDisplayName(),
        ];
    }
}
