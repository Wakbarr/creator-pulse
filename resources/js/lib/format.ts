const compact = new Intl.NumberFormat('id-ID', {
    notation: 'compact',
    maximumFractionDigits: 1,
});
const full = new Intl.NumberFormat('id-ID');
const dateFmt = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});
const shortDateFmt = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
});

export function formatCompact(value: number): string {
    return compact.format(value);
}

export function formatNumber(value: number): string {
    return full.format(value);
}

export function formatPercent(value: number): string {
    return `${value.toLocaleString('id-ID', { maximumFractionDigits: 2 })}%`;
}

export function formatSigned(value: number): string {
    return `${value > 0 ? '+' : ''}${full.format(value)}`;
}

// Dates arrive as YYYY-MM-DD; parse as local midnight to avoid timezone shifts.
function parseDate(value: string): Date {
    const [y, m, d] = value.split('-').map(Number);

    return new Date(y, m - 1, d);
}

export function formatDate(value: string | null): string {
    return value ? dateFmt.format(parseDate(value)) : '-';
}

export function formatShortDate(value: string): string {
    return shortDateFmt.format(parseDate(value));
}

export function today(): string {
    const d = new Date();

    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
