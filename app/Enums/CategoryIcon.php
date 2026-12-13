<?php

namespace App\Enums;

/**
 * Icons an admin can pick for a category (drawn by
 * resources/js/components/shared/category-icon.tsx, which knows each name).
 */
enum CategoryIcon: string
{
    case Building = 'building';
    case House = 'house';
    case Key = 'key';
    case Wrench = 'wrench';
    case Hammer = 'hammer';
    case ChartLine = 'chart-line';
    case TrendingUp = 'trending-up';
    case Briefcase = 'briefcase';
    case HardHat = 'hard-hat';
    case Sofa = 'sofa';

    /** English source text of the name under the icon (translated with __()). */
    public function label(): string
    {
        return match ($this) {
            self::Building => 'Building',
            self::House => 'House',
            self::Key => 'Key',
            self::Wrench => 'Tools',
            self::Hammer => 'Hammer',
            self::ChartLine => 'Chart',
            self::TrendingUp => 'Growth',
            self::Briefcase => 'Briefcase',
            self::HardHat => 'Hard hat',
            self::Sofa => 'Sofa',
        };
    }

    /**
     * For a picker: every icon with its label.
     *
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $icon): array => ['value' => $icon->value, 'label' => $icon->label()],
            self::cases(),
        );
    }
}
