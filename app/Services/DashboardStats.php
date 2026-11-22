<?php

namespace App\Services;

use App\Enums\Platform;
use App\Models\Video;
use App\Models\VideoStat;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * Builds dashboard numbers from stat snapshots.
 *
 * Counters are cumulative, so "total views on day X" is the sum, over all
 * videos, of each video's most recent snapshot taken on or before day X.
 */
class DashboardStats
{
    private const METRICS = ['views', 'likes', 'comments', 'shares', 'saves'];

    /** @var Collection<int, Video> */
    private Collection $videos;

    /** @var Collection<int, Collection<int, VideoStat>> snapshots per video id, oldest first */
    private Collection $snapshots;

    public function __construct(
        private readonly CarbonImmutable $start,
        private readonly CarbonImmutable $end,
    ) {
        $this->videos = Video::query()->get(['id', 'title', 'platform', 'url', 'published_at'])->keyBy('id');

        $this->snapshots = VideoStat::query()
            ->whereDate('recorded_on', '<=', $end->toDateString())
            ->orderBy('recorded_on')
            ->get(['video_id', 'recorded_on', ...self::METRICS])
            ->groupBy('video_id');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $now = $this->totalsAt($this->end);
        $before = $this->totalsAt($this->start->subDay());

        return [
            'totals' => [
                'videos' => $this->videos->count(),
                ...$now,
                'engagement_rate' => $this->engagementRate($now),
                'views_gained' => $now['views'] - $before['views'],
                'likes_gained' => $now['likes'] - $before['likes'],
                'videos_published' => $this->videos
                    ->filter(fn (Video $v) => $v->published_at?->betweenIncluded($this->start, $this->end))
                    ->count(),
            ],
            'platforms' => $this->platformBreakdown(),
            'trend' => $this->trend(),
            'top_videos' => $this->topVideos(),
            'top_growers' => $this->topGrowers(),
            'stale_videos' => $this->staleVideos(),
        ];
    }

    /**
     * @return array<string, int>
     */
    private function totalsAt(CarbonImmutable $day, ?Platform $platform = null): array
    {
        $totals = array_fill_keys(self::METRICS, 0);

        foreach ($this->snapshots as $videoId => $stats) {
            if ($platform && $this->videos->get($videoId)?->platform !== $platform) {
                continue;
            }

            $latest = $this->latestOnOrBefore($stats, $day);

            if ($latest) {
                foreach (self::METRICS as $metric) {
                    $totals[$metric] += $latest->{$metric};
                }
            }
        }

        return $totals;
    }

    /**
     * @param  Collection<int, VideoStat>  $stats
     */
    private function latestOnOrBefore(Collection $stats, CarbonImmutable $day): ?VideoStat
    {
        return $stats->last(fn (VideoStat $s) => $s->recorded_on->lte($day->endOfDay()));
    }

    /**
     * @param  array<string, int>  $totals
     */
    private function engagementRate(array $totals): float
    {
        if ($totals['views'] === 0) {
            return 0.0;
        }

        $interactions = $totals['likes'] + $totals['comments'] + $totals['shares'] + $totals['saves'];

        return round($interactions / $totals['views'] * 100, 2);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function platformBreakdown(): array
    {
        return array_map(function (Platform $platform) {
            $now = $this->totalsAt($this->end, $platform);
            $before = $this->totalsAt($this->start->subDay(), $platform);

            return [
                'platform' => $platform->value,
                'label' => $platform->label(),
                'videos' => $this->videos->where('platform', $platform)->count(),
                ...$now,
                'views_gained' => $now['views'] - $before['views'],
                'engagement_rate' => $this->engagementRate($now),
            ];
        }, Platform::cases());
    }

    /**
     * Daily cumulative views, total and per platform.
     *
     * @return array<int, array<string, int|string>>
     */
    private function trend(): array
    {
        $points = [];

        for ($day = $this->start; $day->lte($this->end); $day = $day->addDay()) {
            $point = ['date' => $day->toDateString(), 'total' => 0];

            foreach (Platform::cases() as $platform) {
                $point[$platform->value] = 0;
            }

            foreach ($this->snapshots as $videoId => $stats) {
                $video = $this->videos->get($videoId);
                $latest = $video ? $this->latestOnOrBefore($stats, $day) : null;

                if ($latest) {
                    $point[$video->platform->value] += $latest->views;
                    $point['total'] += $latest->views;
                }
            }

            $points[] = $point;
        }

        return $points;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function topVideos(): array
    {
        return $this->snapshots
            ->map(fn (Collection $stats, int $videoId) => [$videoId, $stats->last()])
            ->sortByDesc(fn (array $row) => $row[1]->views)
            ->take(5)
            ->map(fn (array $row) => [
                ...$this->videoRow($row[0]),
                'views' => $row[1]->views,
                'likes' => $row[1]->likes,
                'engagement_rate' => $this->engagementRate($row[1]->only(self::METRICS)),
            ])
            ->values()
            ->all();
    }

    /**
     * Videos with the most views gained inside the selected range.
     *
     * @return array<int, array<string, mixed>>
     */
    private function topGrowers(): array
    {
        return $this->snapshots
            ->map(function (Collection $stats, int $videoId) {
                $now = $this->latestOnOrBefore($stats, $this->end)?->views ?? 0;
                $before = $this->latestOnOrBefore($stats, $this->start->subDay())?->views ?? 0;

                return [...$this->videoRow($videoId), 'views' => $now, 'gained' => $now - $before];
            })
            ->filter(fn (array $row) => $row['gained'] > 0)
            ->sortByDesc('gained')
            ->take(5)
            ->values()
            ->all();
    }

    /**
     * Videos whose stats were not updated in the last 7 days (or never).
     *
     * @return array<int, array<string, mixed>>
     */
    private function staleVideos(): array
    {
        $cutoff = CarbonImmutable::today()->subDays(7);

        return $this->videos
            ->map(fn (Video $video) => [
                ...$this->videoRow($video->id),
                'last_recorded_on' => $this->snapshots->get($video->id)?->last()?->recorded_on->toDateString(),
            ])
            ->filter(fn (array $row) => $row['last_recorded_on'] === null || $row['last_recorded_on'] < $cutoff->toDateString())
            ->sortBy(fn (array $row) => $row['last_recorded_on'] ?? '')
            ->take(8)
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function videoRow(int $videoId): array
    {
        $video = $this->videos[$videoId];

        return [
            'id' => $video->id,
            'title' => $video->title,
            'platform' => $video->platform->value,
            'url' => $video->url,
        ];
    }
}
