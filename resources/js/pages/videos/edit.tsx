import { Head } from '@inertiajs/react';
import VideoController from '@/actions/App/Http/Controllers/VideoController';
import Heading from '@/components/heading';
import { VideoForm } from '@/components/video-form';
import type { PlatformOption, VideoFormData } from '@/types';

export default function EditVideo({
    video,
    platforms,
}: {
    video: VideoFormData & { id: number };
    platforms: PlatformOption[];
}) {
    return (
        <>
            <Head title={`Edit: ${video.title}`} />
            <div className="space-y-6 p-4">
                <Heading title="Edit video" description={video.title} />
                <VideoForm video={video} platforms={platforms} />
            </div>
        </>
    );
}

EditVideo.layout = {
    breadcrumbs: [
        { title: 'Video', href: VideoController.index() },
        { title: 'Edit', href: '#' },
    ],
};
