import { Form, Head, Link, router } from '@inertiajs/react';
import {
    Eye,
    ExternalLink,
    Heart,
    MessageCircle,
    Pencil,
    Trash2,
} from 'lucide-react';
import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import VideoController from '@/actions/App/Http/Controllers/VideoController';
import VideoStatController from '@/actions/App/Http/Controllers/VideoStatController';
import InputError from '@/components/input-error';
import { PlatformBadge } from '@/components/platform-badge';
import { StatCard } from '@/components/stat-card';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import {
    formatCompact,
    formatDate,
    formatNumber,
    formatPercent,
    formatShortDate,
    formatSigned,
    today,
} from '@/lib/format';
import { platformMeta } from '@/lib/platforms';
import type { StatHistoryRow, VideoSummary } from '@/types';

const counterFields = [
    { name: 'views', label: 'Views', required: true },
    { name: 'likes', label: 'Likes' },
    { name: 'comments', label: 'Komentar' },
    { name: 'shares', label: 'Share' },
    { name: 'saves', label: 'Simpan / Favorit' },
] as const;

export default function ShowVideo({
    video,
    history,
}: {
    video: VideoSummary;
    history: StatHistoryRow[];
}) {
    const latest = video.latest;
    const color = platformMeta[video.platform].color;
    const interactions = latest
        ? latest.likes + latest.comments + latest.shares + latest.saves
        : 0;
    const engagement =
        latest && latest.views > 0
            ? Math.round((interactions / latest.views) * 10000) / 100
            : 0;
    const lastDelta = history.at(-1)?.views_delta ?? null;

    return (
        <>
            <Head title={video.title} />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                            <PlatformBadge platform={video.platform} />
                            <span className="text-sm text-muted-foreground">
                                Upload {formatDate(video.published_at)}
                            </span>
                        </div>
                        <h1 className="text-xl font-semibold tracking-tight">
                            {video.title}
                        </h1>
                        <a
                            href={video.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex max-w-full items-center gap-1 truncate text-sm text-muted-foreground hover:text-foreground hover:underline"
                        >
                            <ExternalLink className="size-3.5 shrink-0" />
                            <span className="truncate">{video.url}</span>
                        </a>
                        {video.notes && (
                            <p className="pt-1 text-sm whitespace-pre-line">
                                {video.notes}
                            </p>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href={VideoController.edit(video.id)}>
                                <Pencil /> Edit
                            </Link>
                        </Button>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="outline">
                                    <Trash2 /> Hapus
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogTitle>Hapus video ini?</DialogTitle>
                                <DialogDescription>
                                    Video "{video.title}" dan {history.length}{' '}
                                    catatan statistiknya akan dihapus permanen
                                    dari aplikasi ini. Video di{' '}
                                    {platformMeta[video.platform].label} tidak
                                    terpengaruh.
                                </DialogDescription>
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button variant="secondary">
                                            Batal
                                        </Button>
                                    </DialogClose>
                                    <Button
                                        variant="destructive"
                                        onClick={() =>
                                            router.delete(
                                                VideoController.destroy.url(
                                                    video.id,
                                                ),
                                            )
                                        }
                                    >
                                        Hapus
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label="Views"
                        icon={Eye}
                        value={latest ? formatCompact(latest.views) : '-'}
                        hint={
                            lastDelta !== null
                                ? `${formatSigned(lastDelta)} sejak catatan sebelumnya`
                                : undefined
                        }
                        hintTone={lastDelta && lastDelta > 0 ? 'up' : 'muted'}
                    />
                    <StatCard
                        label="Likes"
                        icon={Heart}
                        value={latest ? formatCompact(latest.likes) : '-'}
                    />
                    <StatCard
                        label="Komentar"
                        icon={MessageCircle}
                        value={latest ? formatCompact(latest.comments) : '-'}
                    />
                    <StatCard
                        label="Engagement rate"
                        value={latest ? formatPercent(engagement) : '-'}
                        hint="(likes + komentar + share + simpan) / views"
                    />
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Perkembangan views</CardTitle>
                            <CardDescription>
                                Dari setiap catatan statistik
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {history.length < 2 ? (
                                <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                                    Butuh minimal 2 catatan untuk menampilkan
                                    grafik.
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height={256}>
                                    <LineChart data={history}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            className="stroke-border"
                                        />
                                        <XAxis
                                            dataKey="recorded_on"
                                            tickFormatter={formatShortDate}
                                            fontSize={12}
                                        />
                                        <YAxis
                                            tickFormatter={formatCompact}
                                            fontSize={12}
                                            width={48}
                                        />
                                        <Tooltip
                                            labelFormatter={(v) =>
                                                formatDate(
                                                    typeof v === 'string'
                                                        ? v
                                                        : null,
                                                )
                                            }
                                            formatter={(v) =>
                                                formatNumber(Number(v))
                                            }
                                            contentStyle={{
                                                background: 'var(--popover)',
                                                border: '1px solid var(--border)',
                                                borderRadius: 8,
                                            }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="views"
                                            name="Views"
                                            stroke={color}
                                            strokeWidth={2}
                                            dot={{ r: 3 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Catat statistik</CardTitle>
                            <CardDescription>
                                Salin angka dari aplikasi{' '}
                                {platformMeta[video.platform].label}. Tanggal
                                yang sama akan ditimpa.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Form
                                {...VideoStatController.store.form(video.id)}
                                options={{ preserveScroll: true }}
                                resetOnSuccess
                                className="grid grid-cols-2 gap-3"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="col-span-2 grid gap-1.5">
                                            <Label htmlFor="recorded_on">
                                                Tanggal
                                            </Label>
                                            <Input
                                                id="recorded_on"
                                                name="recorded_on"
                                                type="date"
                                                max={today()}
                                                defaultValue={today()}
                                                required
                                            />
                                            <InputError
                                                message={errors.recorded_on}
                                            />
                                        </div>
                                        {counterFields.map((f) => (
                                            <div
                                                key={f.name}
                                                className="grid gap-1.5"
                                            >
                                                <Label htmlFor={f.name}>
                                                    {f.label}
                                                </Label>
                                                <Input
                                                    id={f.name}
                                                    name={f.name}
                                                    type="number"
                                                    min={0}
                                                    inputMode="numeric"
                                                    required={
                                                        'required' in f &&
                                                        f.required
                                                    }
                                                    placeholder={
                                                        latest
                                                            ? String(
                                                                  latest[
                                                                      f.name
                                                                  ],
                                                              )
                                                            : '0'
                                                    }
                                                />
                                                <InputError
                                                    message={errors[f.name]}
                                                />
                                            </div>
                                        ))}
                                        <Button
                                            className="col-span-2 mt-1"
                                            disabled={processing}
                                        >
                                            {processing && <Spinner />}
                                            Simpan statistik
                                        </Button>
                                    </>
                                )}
                            </Form>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Riwayat statistik</CardTitle>
                    </CardHeader>
                    <CardContent className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-left text-xs text-muted-foreground uppercase">
                                <tr>
                                    <th className="py-2 pr-4 font-medium">
                                        Tanggal
                                    </th>
                                    <th className="py-2 pr-4 text-right font-medium">
                                        Views
                                    </th>
                                    <th className="py-2 pr-4 text-right font-medium">
                                        Naik
                                    </th>
                                    <th className="py-2 pr-4 text-right font-medium">
                                        Likes
                                    </th>
                                    <th className="py-2 pr-4 text-right font-medium">
                                        Komentar
                                    </th>
                                    <th className="py-2 pr-4 text-right font-medium">
                                        Share
                                    </th>
                                    <th className="py-2 pr-4 text-right font-medium">
                                        Simpan
                                    </th>
                                    <th />
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {history.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="py-8 text-center text-muted-foreground"
                                        >
                                            Belum ada catatan statistik.
                                        </td>
                                    </tr>
                                )}
                                {[...history].reverse().map((row) => (
                                    <tr key={row.id}>
                                        <td className="py-2 pr-4 whitespace-nowrap">
                                            {formatDate(row.recorded_on)}
                                        </td>
                                        <td className="py-2 pr-4 text-right font-medium tabular-nums">
                                            {formatNumber(row.views)}
                                        </td>
                                        <td className="py-2 pr-4 text-right text-emerald-600 tabular-nums dark:text-emerald-400">
                                            {row.views_delta !== null
                                                ? formatSigned(row.views_delta)
                                                : '-'}
                                        </td>
                                        <td className="py-2 pr-4 text-right tabular-nums">
                                            {formatNumber(row.likes)}
                                        </td>
                                        <td className="py-2 pr-4 text-right tabular-nums">
                                            {formatNumber(row.comments)}
                                        </td>
                                        <td className="py-2 pr-4 text-right tabular-nums">
                                            {formatNumber(row.shares)}
                                        </td>
                                        <td className="py-2 pr-4 text-right tabular-nums">
                                            {formatNumber(row.saves)}
                                        </td>
                                        <td className="py-2 text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                title="Hapus catatan"
                                                onClick={() => {
                                                    if (
                                                        confirm(
                                                            `Hapus catatan ${formatDate(row.recorded_on)}?`,
                                                        )
                                                    ) {
                                                        router.delete(
                                                            VideoStatController.destroy.url(
                                                                {
                                                                    video: video.id,
                                                                    stat: row.id,
                                                                },
                                                            ),
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        );
                                                    }
                                                }}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

ShowVideo.layout = {
    breadcrumbs: [
        { title: 'Video', href: VideoController.index() },
        { title: 'Detail', href: '#' },
    ],
};
