<?php

namespace App\Http\Requests\Investments;

use App\Domain\Portfolio\PortfolioCalculator;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * The plan form (task 08): capital plus a percentage per selected category.
 * A draft may be saved at any total; the 100% rule is enforced on submit
 * by App\Actions\SubmitInvestmentPlan. Who may save is checked by the
 * InvestmentPlanPolicy inside App\Actions\SaveInvestmentPlan.
 */
class SaveInvestmentPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'total_capital_eur' => ['required', 'numeric', 'min:0', 'max:'.PortfolioCalculator::MAX_CAPITAL_EUR, 'decimal:0,2'],
            'allocations' => ['present', 'array', 'max:50'],
            'allocations.*.category_id' => [
                'required',
                'integer',
                'distinct',
                Rule::exists('categories', 'id')->where('is_active', true),
            ],
            'allocations.*.percent' => ['required', 'numeric', 'gt:0', 'max:100', 'decimal:0,2'],
        ];
    }

    public function capital(): string
    {
        return (string) $this->validated('total_capital_eur');
    }

    /**
     * @return list<array{category_id: int, percent: string}>
     */
    public function allocations(): array
    {
        /** @var list<array{category_id: int|string, percent: int|float|string}> $allocations */
        $allocations = $this->validated('allocations');

        return array_map(fn (array $allocation): array => [
            'category_id' => (int) $allocation['category_id'],
            'percent' => (string) $allocation['percent'],
        ], $allocations);
    }
}
