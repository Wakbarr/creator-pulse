export type PlatformValue = 'tiktok' | 'youtube' | 'instagram';

export type PlatformOption = {
    value: PlatformValue;
    label: string;
};

export type StatCounters = {
    views: number;
    likes: number;
    comments: number;
    shares: number;
    saves: number;
};

export type VideoSummary = {
    id: number;
    title: string;
    platform: PlatformValue;
    url: string;
    published_at: string | null;
    notes: string | null;
    stats_count: number;
    latest: (StatCounters & { recorded_on: string }) | null;
};

export type VideoFormData = {
    id?: number;
    title: string;
    platform: PlatformValue;
    url: string;
    published_at: string | null;
    notes: string | null;
};

export type StatHistoryRow = StatCounters & {
    id: number;
    recorded_on: string;
    views_delta: number | null;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};
