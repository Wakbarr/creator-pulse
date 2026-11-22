import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import VideoController from '@/actions/App/Http/Controllers/VideoController';
import { VideoLink } from '@/components/video-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    formatCompact,
    formatDate,
    formatNumber,
    formatPercent,
} from '@/lib/format';
import type { Paginated, PlatformOption, VideoSummary } from '@/types';

type Filters = {
    platform: string | null;
    search: string | null;
    sort: string;
};

const sortOptions = [
    { value: 'newest', label: 'Upload terbaru' },
    { value: 'oldest', label: 'Upload terlama' },
    { value: 'views', label: 'Views terbanyak' },
    { value: 'title', label: 'Judul A-Z' },
    { value: 'stale', label: 'Paling lama tidak diupdate' },
];

function engagement(latest: VideoSummary['latest']): string {
    if (!latest || latest.views === 0) {
        return '-';
    }

    const total = latest.likes + latest.comments + latest.shares + latest.saves;

    return formatPercent(Math.round((total / latest.views) * 10000) / 100);
}

export default function VideosIndex({
    videos,
    filters,
    platforms,
}: {
    videos: Paginated<VideoSummary>;
    filters: Filters;
    platforms: PlatformOption[];
}) {
    const [search, setSearch] = useState(filters.search ?? '');

    const apply = (next: Partial<Filters>) => {
        const params = { ...filters, search, ...next };

        router.get(
            VideoController.index.url(),
            Object.fromEntries(
                Object.entries(params).filter(
                    ([, v]) => v !== null && v !== '' && v !== 'all',
                ),
            ),
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Video" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight">
                            Video
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {videos.total} video tercatat
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={VideoController.create()}>
                            <Plus /> Tambah video
                        </Link>
                    </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                    <form
                        className="relative min-w-56 flex-1"
                        onSubmit={(e) => {
                            e.preventDefault();
                            apply({});
                        }}
                    >
                        <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari judul lalu Enter"
                            className="pl-8"
                        />
                    </form>
                    <Select
                        value={filters.platform ?? 'all'}
                        onValueChange={(v) => apply({ platform: v })}
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Semua platform</SelectItem>
                            {platforms.map((p) => (
                                <SelectItem key={p.value} value={p.value}>
                                    {p.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select
                        value={filters.sort}
                        onValueChange={(v) => apply({ sort: v })}
                    >
                        <SelectTrigger className="w-56">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {sortOptions.map((o) => (
                                <SelectItem key={o.value} value={o.value}>
                                    {o.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left text-xs text-muted-foreground uppercase">
                            <tr>
                                <th className="px-4 py-3 font-medium">Video</th>
                                <th className="px-4 py-3 font-medium">
                                    Upload
                                </th>
                                <th className="px-4 py-3 text-right font-medium">
                                    Views
                                </th>
                                <th className="px-4 py-3 text-right font-medium">
                                    Likes
                                </th>
                                <th className="px-4 py-3 text-right font-medium">
                                    Komentar
                                </th>
                                <th className="px-4 py-3 text-right font-medium">
                                    Engagement
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Update terakhir
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {videos.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-4 py-12 text-center text-muted-foreground"
                                    >
                                        Belum ada video. Klik "Tambah video"
                                        untuk mulai.
                                    </td>
                                </tr>
                            )}
                            {videos.data.map((video) => (
                                <tr
                                    key={video.id}
                                    className="hover:bg-muted/30"
                                >
                                    <td className="max-w-md px-4 py-3">
                                        <VideoLink video={video} />
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                        {formatDate(video.published_at)}
                                    </td>
                                    <td
                                        className="px-4 py-3 text-right font-medium tabular-nums"
                                        title={
                                            video.latest
                                                ? formatNumber(
                                                      video.latest.views,
                                                  )
                                                : undefined
                                        }
                                    >
                                        {video.latest
                                            ? formatCompact(video.latest.views)
                                            : '-'}
                                    </td>
                                    <td className="px-4 py-3 text-right tabular-nums">
                                        {video.latest
                                            ? formatCompact(video.latest.likes)
                                            : '-'}
                                    </td>
                                    <td className="px-4 py-3 text-right tabular-nums">
                                        {video.latest
                                            ? formatCompact(
                                                  video.latest.comments,
                                              )
                                            : '-'}
                                    </td>
                                    <td className="px-4 py-3 text-right tabular-nums">
                                        {engagement(video.latest)}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                        {video.latest
                                            ? formatDate(
                                                  video.latest.recorded_on,
                                              )
                                            : 'Belum ada'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {videos.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>
                            {videos.from}-{videos.to} dari {videos.total}
                        </span>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!videos.prev_page_url}
                                asChild={!!videos.prev_page_url}
                            >
                                {videos.prev_page_url ? (
                                    <Link
                                        href={videos.prev_page_url}
                                        preserveScroll
                                    >
                                        Sebelumnya
                                    </Link>
                                ) : (
                                    <span>Sebelumnya</span>
                                )}
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!videos.next_page_url}
                                asChild={!!videos.next_page_url}
                            >
                                {videos.next_page_url ? (
                                    <Link
                                        href={videos.next_page_url}
                                        preserveScroll
                                    >
                                        Berikutnya
                                    </Link>
                                ) : (
                                    <span>Berikutnya</span>
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

VideosIndex.layout = {
    breadcrumbs: [{ title: 'Video', href: VideoController.index() }],
};
