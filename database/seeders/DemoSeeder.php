<?php

namespace Database\Seeders;

use App\Enums\Platform;
use App\Models\Video;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;

/**
 * Fills the app with fake videos and growing stats so the dashboard has something to show.
 *
 *   php artisan db:seed --class=DemoSeeder
 */
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $today = CarbonImmutable::today();

        foreach (range(1, 12) as $i) {
            $published = $today->subDays(fake()->numberBetween(5, 75));
            $video = Video::factory()->create([
                'platform' => Platform::cases()[$i % 3],
                'published_at' => $published,
            ]);

            $views = 0;
            $ceiling = fake()->numberBetween(2_000, 250_000);

            for ($day = $published; $day->lte($today); $day = $day->addDays(fake()->numberBetween(2, 5))) {
                $ageDays = max(1, $published->diffInDays($day));
                $views = min($ceiling, $views + (int) ($ceiling / ($ageDays ** 0.9) * fake()->randomFloat(2, 0.2, 0.6)));

                $video->stats()->create([
                    'recorded_on' => $day,
                    'views' => $views,
                    'likes' => (int) ($views * 0.07),
                    'comments' => (int) ($views * 0.004),
                    'shares' => (int) ($views * 0.006),
                    'saves' => (int) ($views * 0.009),
                ]);
            }
        }
    }
}
