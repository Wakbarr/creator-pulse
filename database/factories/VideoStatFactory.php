<?php

namespace Database\Factories;

use App\Models\Video;
use App\Models\VideoStat;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<VideoStat>
 */
class VideoStatFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $views = fake()->numberBetween(100, 50000);

        return [
            'video_id' => Video::factory(),
            'recorded_on' => now()->toDateString(),
            'views' => $views,
            'likes' => (int) ($views * fake()->randomFloat(3, 0.02, 0.12)),
            'comments' => (int) ($views * fake()->randomFloat(3, 0.001, 0.01)),
            'shares' => (int) ($views * fake()->randomFloat(3, 0.001, 0.02)),
            'saves' => (int) ($views * fake()->randomFloat(3, 0.001, 0.02)),
        ];
    }
}
