<?php

namespace Tests\Unit;

use App\Domain\Portfolio\PortfolioCalculator;
use Tests\TestCase;

class PortfolioCalculatorTest extends TestCase
{
    public function test_shared_portfolio_examples_match_the_calculator(): void
    {
        $cases = json_decode(
            file_get_contents(base_path('tests/fixtures/portfolio-cases.json')),
            true,
            flags: JSON_THROW_ON_ERROR,
        );
        $example = $cases['videoExample'];

        $this->assertSame(
            $example['amounts'],
            array_column(PortfolioCalculator::allocationAmounts(
                $example['capital'],
                $example['allocations'],
            ), 'amountEur'),
        );
        $this->assertSame(100.0, PortfolioCalculator::allocationTotal($example['allocations']));
        $this->assertSame($example['weightedReturn'], PortfolioCalculator::weightedReturn(
            $example['allocations'],
            $example['categories'],
        ));
        $this->assertTrue(PortfolioCalculator::canConfirm($example['capital'], $example['allocations']));

        foreach ($cases['statusExamples'] as $statusExample) {
            $this->assertSame(
                $statusExample['expected'],
                PortfolioCalculator::allocationStatus(
                    PortfolioCalculator::allocationTotal($statusExample['allocations']),
                ),
            );
        }

        $this->assertSame(100.0, PortfolioCalculator::allocationTotal($cases['decimalAllocations']));
        $this->assertTrue(PortfolioCalculator::canConfirm(90000, $cases['decimalAllocations']));
        $this->assertSame(
            $cases['projectsSummary'],
            PortfolioCalculator::projectsSummary($cases['projects']),
        );
    }

    public function test_confirmation_requires_positive_capital_and_allocations(): void
    {
        $allocations = [['categoryId' => 'one', 'percent' => 100]];

        $this->assertFalse(PortfolioCalculator::canConfirm(0, $allocations));
        $this->assertFalse(PortfolioCalculator::canConfirm(1000, []));
        $this->assertFalse(PortfolioCalculator::canConfirm(1000, [
            ['categoryId' => 'one', 'percent' => 99],
        ]));
    }

    public function test_capital_and_percentages_are_bounded(): void
    {
        $allocation = [['categoryId' => 'one', 'percent' => 100]];

        $cases = json_decode(
            file_get_contents(base_path('tests/fixtures/portfolio-cases.json')),
            true,
            flags: JSON_THROW_ON_ERROR,
        );

        foreach ($cases['invalidCapitals'] as $capital) {
            try {
                PortfolioCalculator::allocationAmounts($capital, $allocation);
                $this->fail('Invalid capital was accepted.');
            } catch (\InvalidArgumentException) {
                $this->assertTrue(true);
            }
        }

        foreach ($cases['invalidPercentages'] as $percent) {
            try {
                PortfolioCalculator::allocationTotal([
                    ['categoryId' => 'one', 'percent' => $percent],
                ]);
                $this->fail('Invalid percentage was accepted.');
            } catch (\InvalidArgumentException) {
                $this->assertTrue(true);
            }
        }

        $this->expectException(\InvalidArgumentException::class);
        PortfolioCalculator::allocationAmounts('not-numeric', $allocation);
    }
}
