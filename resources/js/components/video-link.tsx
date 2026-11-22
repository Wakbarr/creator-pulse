import { Link } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import VideoController from '@/actions/App/Http/Controllers/VideoController';
import { PlatformBadge } from '@/components/platform-badge';
import type { PlatformValue } from '@/types';

export function VideoLink({
    video,
}: {
    video: { id: number; title: string; platform: PlatformValue; url: string };
}) {
    return (
        <div className="flex min-w-0 items-center gap-2">
            <PlatformBadge platform={video.platform} className="shrink-0" />
            <Link
                href={VideoController.show(video.id)}
                className="truncate font-medium hover:underline"
            >
                {video.title}
            </Link>
            <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-muted-foreground hover:text-foreground"
                title="Buka di platform"
            >
                <ExternalLink className="size-3.5" />
            </a>
        </div>
    );
}
