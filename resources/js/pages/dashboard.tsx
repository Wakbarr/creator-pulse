import { Head, Link, router } from '@inertiajs/react';
import { Eye, Heart, Plus, TrendingUp, Video } from 'lucide-react';
import { useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import VideoController from '@/actions/App/Http/Controllers/VideoController';
import { StatCard } from '@/components/stat-card';
import { VideoLink } from '@/components/video-link';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
    formatCompact,
    formatDate,
    formatNumber,
    formatPercent,
    formatShortDate,
    formatSigned,
} from '@/lib/format';
import { platformMeta, platformOrder } from '@/lib/platforms';
import { dashboard } from '@/routes';
import type { PlatformValue, StatCounters } from '@/types';

type VideoRef = {
    id: number;
    title: string;
    platform: PlatformValue;
    url: string;
};

type Props = {
    range: number;
    ranges: number[];
    totals: StatCounters & {
        videos: number;
        engagement_rate: number;
        views_gained: number;
        likes_gained: number;
        videos_published: number;
    };
    platforms: (StatCounters & {
        platform: PlatformValue;
        label: string;
        videos: number;
        views_gained: number;
        engagement_rate: number;
    })[];
    trend: ({ date: string; total: number } & Record<PlatformValue, number>)[];
    top_videos: (VideoRef & {
        views: number;
        likes: number;
        engagement_rate: number;
    })[];
    top_growers: (VideoRef & { views: number; gained: number })[];
    stale_videos: (VideoRef & { last_recorded_on: string | null })[];
};

const tooltipStyle = {
    background: 'var(--popover)',
    border: '1px solid var(--border)',
    borderRadius: 8,
};

function rangeLabel(days: number): string {
    return days === 365 ? '1 tahun' : `${days} hari`;
}

export default function Dashboard({
    range,
    ranges,
    totals,
    platforms,
    trend,
    top_videos,
    top_growers,
    stale_videos,
}: Props) {
    const [mode, setMode] = useState<'total' | 'platform'>('platform');

    if (totals.videos === 0) {
        return (
            <>
                <Head title="Dashboard" />
                <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                    <Video className="size-10 text-muted-foreground" />
                    <h1 className="text-xl font-semibold">
                        Belum ada video yang dipantau
                    </h1>
                    <p className="max-w-md text-sm text-muted-foreground">
                        Tambahkan link video TikTok, YouTube, atau Instagram
                        kamu, lalu catat views-nya secara berkala. Dashboard
                        akan menampilkan perkembangannya.
                    </p>
                    <Button asChild>
                        <Link href={VideoController.create()}>
                            <Plus /> Tambah video pertama
                        </Link>
                    </Button>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-semibold tracking-tight">
                            Dashboard
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Perkembangan konten {rangeLabel(range)} terakhir
                        </p>
                    </div>
                    <ToggleGroup
                        type="single"
                        variant="outline"
                        value={String(range)}
                        onValueChange={(v) =>
                            v &&
                            router.get(
                                dashboard.url(),
                                { range: v },
                                { preserveScroll: true, replace: true },
                            )
                        }
                    >
                        {ranges.map((r) => (
                            <ToggleGroupItem
                                key={r}
                                value={String(r)}
                                className="px-3"
                            >
                                {r === 365 ? '1T' : `${r}H`}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label="Total views"
                        icon={Eye}
                        value={formatCompact(totals.views)}
                        hint={`${formatSigned(totals.views_gained)} dalam ${rangeLabel(range)}`}
                        hintTone={totals.views_gained > 0 ? 'up' : 'muted'}
                    />
                    <StatCard
                        label="Total likes"
                        icon={Heart}
                        value={formatCompact(totals.likes)}
                        hint={`${formatSigned(totals.likes_gained)} dalam ${rangeLabel(range)}`}
                        hintTone={totals.likes_gained > 0 ? 'up' : 'muted'}
                    />
                    <StatCard
                        label="Engagement rate"
                        icon={TrendingUp}
                        value={formatPercent(totals.engagement_rate)}
                        hint={`${formatCompact(totals.comments)} komentar, ${formatCompact(totals.shares)} share`}
                    />
                    <StatCard
                        label="Video dipantau"
                        icon={Video}
                        value={formatNumber(totals.videos)}
                        hint={`${totals.videos_published} diupload dalam ${rangeLabel(range)}`}
                    />
                </div>

                <Card>
                    <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1.5">
                            <CardTitle>Perkembangan total views</CardTitle>
                            <CardDescription>
                                Akumulasi dari catatan statistik terakhir tiap
                                video per hari
                            </CardDescription>
                        </div>
                        <ToggleGroup
                            type="single"
                            size="sm"
                            variant="outline"
                            value={mode}
                            onValueChange={(v) =>
                                v && setMode(v as 'total' | 'platform')
                            }
                        >
                            <ToggleGroupItem value="platform" className="px-3">
                                Per platform
                            </ToggleGroupItem>
                            <ToggleGroupItem value="total" className="px-3">
                                Total
                            </ToggleGroupItem>
                        </ToggleGroup>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={trend}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    className="stroke-border"
                                />
                                <XAxis
                                    dataKey="date"
                                    tickFormatter={formatShortDate}
                                    fontSize={12}
                                    minTickGap={24}
                                />
                                <YAxis
                                    tickFormatter={formatCompact}
                                    fontSize={12}
                                    width={48}
                                />
                                <Tooltip
                                    labelFormatter={(v) =>
                                        formatDate(
                                            typeof v === 'string' ? v : null,
                                        )
                                    }
                                    formatter={(v) => formatNumber(Number(v))}
                                    contentStyle={tooltipStyle}
                                />
                                <Legend />
                                {mode === 'total' ? (
                                    <Line
                                        type="monotone"
                                        dataKey="total"
                                        name="Total"
                                        stroke="var(--primary)"
                                        strokeWidth={2}
                                        dot={false}
                                    />
                                ) : (
                                    platformOrder.map((p) => (
                                        <Line
                                            key={p}
                                            type="monotone"
                                            dataKey={p}
                                            name={platformMeta[p].label}
                                            stroke={platformMeta[p].color}
                                            strokeWidth={2}
                                            dot={false}
                                        />
                                    ))
                                )}
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <div className="grid gap-4 lg:grid-cols-3">
                    {platforms.map((p) => (
                        <Card key={p.platform} className="gap-3 py-4">
                            <CardHeader className="px-4">
                                <CardTitle className="flex items-center gap-2">
                                    <span
                                        className="size-2.5 rounded-full"
                                        style={{
                                            background:
                                                platformMeta[p.platform].color,
                                        }}
                                    />
                                    {p.label}
                                </CardTitle>
                                <CardDescription>
                                    {p.videos} video
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid grid-cols-3 gap-2 px-4 text-sm">
                                <div>
                                    <div className="text-muted-foreground">
                                        Views
                                    </div>
                                    <div className="text-lg font-semibold tabular-nums">
                                        {formatCompact(p.views)}
                                    </div>
                                    <div className="text-xs text-emerald-600 dark:text-emerald-400">
                                        {p.views_gained > 0
                                            ? `+${formatCompact(p.views_gained)}`
                                            : '-'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-muted-foreground">
                                        Likes
                                    </div>
                                    <div className="text-lg font-semibold tabular-nums">
                                        {formatCompact(p.likes)}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-muted-foreground">
                                        Engagement
                                    </div>
                                    <div className="text-lg font-semibold tabular-nums">
                                        {formatPercent(p.engagement_rate)}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Views naik paling banyak</CardTitle>
                            <CardDescription>
                                Dalam {rangeLabel(range)} terakhir
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {top_growers.length === 0 ? (
                                <p className="py-6 text-center text-sm text-muted-foreground">
                                    Belum ada kenaikan di periode ini. Catat
                                    statistik minimal 2 kali per video.
                                </p>
                            ) : (
                                <ResponsiveContainer
                                    width="100%"
                                    height={top_growers.length * 44 + 20}
                                >
                                    <BarChart
                                        data={top_growers}
                                        layout="vertical"
                                        margin={{ left: 8, right: 16 }}
                                    >
                                        <XAxis
                                            type="number"
                                            tickFormatter={formatCompact}
                                            fontSize={12}
                                        />
                                        <YAxis
                                            type="category"
                                            dataKey="title"
                                            width={140}
                                            fontSize={12}
                                            tickFormatter={(t: string) =>
                                                t.length > 20
                                                    ? `${t.slice(0, 19)}…`
                                                    : t
                                            }
                                        />
                                        <Tooltip
                                            formatter={(v) =>
                                                formatSigned(Number(v))
                                            }
                                            contentStyle={tooltipStyle}
                                            cursor={{ fill: 'var(--muted)' }}
                                        />
                                        <Bar
                                            dataKey="gained"
                                            name="Views naik"
                                            radius={4}
                                            shape={(props: {
                                                x?: number;
                                                y?: number;
                                                width?: number;
                                                height?: number;
                                                payload?: {
                                                    platform: PlatformValue;
                                                };
                                            }) => (
                                                <rect
                                                    x={props.x}
                                                    y={props.y}
                                                    width={props.width}
                                                    height={props.height}
                                                    rx={4}
                                                    fill={
                                                        props.payload
                                                            ? platformMeta[
                                                                  props.payload
                                                                      .platform
                                                              ].color
                                                            : 'var(--primary)'
                                                    }
                                                />
                                            )}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Top 5 video (total views)</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {top_videos.map((v, i) => (
                                <div
                                    key={v.id}
                                    className="flex items-center gap-3 text-sm"
                                >
                                    <span className="w-4 text-muted-foreground tabular-nums">
                                        {i + 1}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <VideoLink video={v} />
                                    </div>
                                    <div className="text-right">
                                        <div className="font-medium tabular-nums">
                                            {formatCompact(v.views)}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {formatPercent(v.engagement_rate)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                {stale_videos.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Perlu update statistik</CardTitle>
                            <CardDescription>
                                Belum dicatat lebih dari 7 hari
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {stale_videos.map((v) => (
                                <div
                                    key={v.id}
                                    className="flex items-center gap-3 text-sm"
                                >
                                    <div className="min-w-0 flex-1">
                                        <VideoLink video={v} />
                                    </div>
                                    <span className="shrink-0 text-muted-foreground">
                                        {v.last_recorded_on
                                            ? `Terakhir ${formatDate(v.last_recorded_on)}`
                                            : 'Belum pernah'}
                                    </span>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
