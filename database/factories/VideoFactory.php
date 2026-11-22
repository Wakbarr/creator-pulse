<?php

namespace Database\Factories;

use App\Enums\Platform;
use App\Models\Video;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Video>
 */
class VideoFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $platform = fake()->randomElement(Platform::cases());

        return [
            'title' => fake()->sentence(4),
            'platform' => $platform,
            'url' => match ($platform) {
                Platform::TikTok => 'https://www.tiktok.com/@kamu/video/'.fake()->numerify('###################'),
                Platform::YouTube => 'https://www.youtube.com/watch?v='.fake()->regexify('[A-Za-z0-9_-]{11}'),
                Platform::Instagram => 'https://www.instagram.com/reel/'.fake()->regexify('[A-Za-z0-9_-]{11}').'/',
            },
            'published_at' => fake()->dateTimeBetween('-60 days', '-1 day'),
            'notes' => null,
        ];
    }
}
