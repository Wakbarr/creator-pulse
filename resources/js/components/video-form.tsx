import { Form, Link } from '@inertiajs/react';
import VideoController from '@/actions/App/Http/Controllers/VideoController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { today } from '@/lib/format';
import type { PlatformOption, VideoFormData } from '@/types';

export function VideoForm({
    video,
    platforms,
}: {
    video?: VideoFormData;
    platforms: PlatformOption[];
}) {
    const action = video?.id
        ? VideoController.update.form(video.id)
        : VideoController.store.form();
    const cancelHref = video?.id
        ? VideoController.show(video.id)
        : VideoController.index();

    return (
        <Form {...action} className="max-w-2xl space-y-6">
            {({ processing, errors }) => (
                <>
                    <div className="grid gap-2">
                        <Label htmlFor="title">Judul video</Label>
                        <Input
                            id="title"
                            name="title"
                            defaultValue={video?.title}
                            required
                            autoFocus
                            placeholder="Contoh: Review kopi susu 10 ribu"
                        />
                        <InputError message={errors.title} />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="platform">Platform</Label>
                            <Select
                                name="platform"
                                defaultValue={video?.platform ?? 'tiktok'}
                            >
                                <SelectTrigger id="platform" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {platforms.map((p) => (
                                        <SelectItem
                                            key={p.value}
                                            value={p.value}
                                        >
                                            {p.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.platform} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="published_at">Tanggal upload</Label>
                            <Input
                                id="published_at"
                                name="published_at"
                                type="date"
                                max={today()}
                                defaultValue={video?.published_at ?? today()}
                            />
                            <InputError message={errors.published_at} />
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="url">Link video</Label>
                        <Input
                            id="url"
                            name="url"
                            type="url"
                            defaultValue={video?.url}
                            required
                            placeholder="https://www.tiktok.com/@kamu/video/..."
                        />
                        <InputError message={errors.url} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="notes">Catatan (opsional)</Label>
                        <textarea
                            id="notes"
                            name="notes"
                            rows={3}
                            defaultValue={video?.notes ?? ''}
                            placeholder="Ide, hook, jam upload, hashtag..."
                            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
                        />
                        <InputError message={errors.notes} />
                    </div>

                    <div className="flex items-center gap-3">
                        <Button disabled={processing}>
                            {processing && <Spinner />}
                            Simpan
                        </Button>
                        <Button variant="ghost" asChild>
                            <Link href={cancelHref}>Batal</Link>
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}
