import { Badge } from '@/components/ui/badge';
import { platformMeta } from '@/lib/platforms';
import { cn } from '@/lib/utils';
import type { PlatformValue } from '@/types';

export function PlatformBadge({
    platform,
    className,
}: {
    platform: PlatformValue;
    className?: string;
}) {
    const meta = platformMeta[platform];

    return (
        <Badge variant="outline" className={cn(meta.badgeClass, className)}>
            {meta.label}
        </Badge>
    );
}
