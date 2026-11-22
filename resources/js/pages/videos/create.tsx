import { Head } from '@inertiajs/react';
import VideoController from '@/actions/App/Http/Controllers/VideoController';
import Heading from '@/components/heading';
import { VideoForm } from '@/components/video-form';
import type { PlatformOption } from '@/types';

export default function CreateVideo({
    platforms,
}: {
    platforms: PlatformOption[];
}) {
    return (
        <>
            <Head title="Tambah video" />
            <div className="space-y-6 p-4">
                <Heading
                    title="Tambah video"
                    description="Simpan link video yang sudah kamu upload. File videonya tidak disimpan di sini."
                />
                <VideoForm platforms={platforms} />
            </div>
        </>
    );
}

CreateVideo.layout = {
    breadcrumbs: [
        { title: 'Video', href: VideoController.index() },
        { title: 'Tambah', href: VideoController.create() },
    ],
};
