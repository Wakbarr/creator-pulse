import type { PlatformValue } from '@/types';

export const platformMeta: Record<
    PlatformValue,
    { label: string; color: string; badgeClass: string }
> = {
    tiktok: {
        label: 'TikTok',
        color: '#06b6d4',
        badgeClass:
            'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-900 dark:bg-cyan-950 dark:text-cyan-300',
    },
    youtube: {
        label: 'YouTube',
        color: '#ef4444',
        badgeClass:
            'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
    },
    instagram: {
        label: 'Instagram',
        color: '#d946ef',
        badgeClass:
            'border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700 dark:border-fuchsia-900 dark:bg-fuchsia-950 dark:text-fuchsia-300',
    },
};

export const platformOrder: PlatformValue[] = [
    'tiktok',
    'youtube',
    'instagram',
];
