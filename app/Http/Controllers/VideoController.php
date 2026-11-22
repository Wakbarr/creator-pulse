<?php

namespace App\Http\Controllers;

use App\Enums\Platform;
use App\Http\Requests\VideoRequest;
use App\Models\Video;
use App\Models\VideoStat;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class VideoController extends Controller
{
    private const SORTS = ['newest', 'oldest', 'views', 'title', 'stale'];

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'platform' => ['nullable', Rule::enum(Platform::class)],
            'search' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', Rule::in(self::SORTS)],
        ]);

        $sort = $filters['sort'] ?? 'newest';

        $latestViews = VideoStat::select('views')
            ->whereColumn('video_stats.video_id', 'videos.id')
            ->orderByDesc('recorded_on')
            ->limit(1);

        $latestRecordedOn = VideoStat::select('recorded_on')
            ->whereColumn('video_stats.video_id', 'videos.id')
            ->orderByDesc('recorded_on')
            ->limit(1);

        $videos = Video::query()
            ->with('latestStat')
            ->withCount('stats')
            ->when($filters['platform'] ?? null, fn ($q, $platform) => $q->where('platform', $platform))
            ->when($filters['search'] ?? null, fn ($q, $search) => $q->where('title', 'like', '%'.$search.'%'))
            ->when($sort === 'newest', fn ($q) => $q->orderByDesc('published_at')->orderByDesc('id'))
            ->when($sort === 'oldest', fn ($q) => $q->orderBy('published_at')->orderBy('id'))
            ->when($sort === 'title', fn ($q) => $q->orderBy('title'))
            ->when($sort === 'views', fn ($q) => $q->orderByDesc($latestViews))
            ->when($sort === 'stale', fn ($q) => $q->orderBy($latestRecordedOn))
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Video $video) => $this->summary($video));

        return Inertia::render('videos/index', [
            'videos' => $videos,
            'filters' => [
                'platform' => $filters['platform'] ?? null,
                'search' => $filters['search'] ?? null,
                'sort' => $sort,
            ],
            'platforms' => Platform::options(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('videos/create', [
            'platforms' => Platform::options(),
        ]);
    }

    public function store(VideoRequest $request): RedirectResponse
    {
        $video = Video::create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Video ditambahkan. Sekarang catat statistik pertamanya.']);

        return to_route('videos.show', $video);
    }

    public function show(Video $video): Response
    {
        $stats = $video->stats()->orderBy('recorded_on')->get();

        $history = $stats->values()->map(function (VideoStat $stat, int $i) use ($stats) {
            $previous = $i > 0 ? $stats[$i - 1] : null;

            return [
                'id' => $stat->id,
                'recorded_on' => $stat->recorded_on->toDateString(),
                'views' => $stat->views,
                'likes' => $stat->likes,
                'comments' => $stat->comments,
                'shares' => $stat->shares,
                'saves' => $stat->saves,
                'views_delta' => $previous ? $stat->views - $previous->views : null,
            ];
        });

        return Inertia::render('videos/show', [
            'video' => $this->summary($video->setRelation('latestStat', $stats->last())->loadCount('stats')),
            'history' => $history,
        ]);
    }

    public function edit(Video $video): Response
    {
        return Inertia::render('videos/edit', [
            'video' => [
                'id' => $video->id,
                'title' => $video->title,
                'platform' => $video->platform->value,
                'url' => $video->url,
                'published_at' => $video->published_at?->toDateString(),
                'notes' => $video->notes,
            ],
            'platforms' => Platform::options(),
        ]);
    }

    public function update(VideoRequest $request, Video $video): RedirectResponse
    {
        $video->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Video diperbarui.']);

        return to_route('videos.show', $video);
    }

    public function destroy(Video $video): RedirectResponse
    {
        $video->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Video dihapus.']);

        return to_route('videos.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function summary(Video $video): array
    {
        $latest = $video->latestStat;

        return [
            'id' => $video->id,
            'title' => $video->title,
            'platform' => $video->platform->value,
            'url' => $video->url,
            'published_at' => $video->published_at?->toDateString(),
            'notes' => $video->notes,
            'stats_count' => $video->stats_count ?? 0,
            'latest' => $latest ? [
                'recorded_on' => $latest->recorded_on->toDateString(),
                'views' => $latest->views,
                'likes' => $latest->likes,
                'comments' => $latest->comments,
                'shares' => $latest->shares,
                'saves' => $latest->saves,
            ] : null,
        ];
    }
}
