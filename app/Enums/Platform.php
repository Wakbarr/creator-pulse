<?php

namespace App\Enums;

enum Platform: string
{
    case TikTok = 'tiktok';
    case YouTube = 'youtube';
    case Instagram = 'instagram';

    public function label(): string
    {
        return match ($this) {
            self::TikTok => 'TikTok',
            self::YouTube => 'YouTube',
            self::Instagram => 'Instagram',
        };
    }

    /**
     * @return array<int, array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $platform) => ['value' => $platform->value, 'label' => $platform->label()],
            self::cases(),
        );
    }
}
