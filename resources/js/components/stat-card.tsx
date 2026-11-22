import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function StatCard({
    label,
    value,
    hint,
    icon: Icon,
    hintTone = 'muted',
}: {
    label: string;
    value: string;
    hint?: string;
    icon?: LucideIcon;
    hintTone?: 'muted' | 'up' | 'down';
}) {
    return (
        <Card className="gap-0 py-4">
            <CardContent className="space-y-1 px-4">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{label}</span>
                    {Icon && <Icon className="size-4" />}
                </div>
                <div className="text-2xl font-semibold tabular-nums">
                    {value}
                </div>
                {hint && (
                    <div
                        className={cn(
                            'text-xs',
                            hintTone === 'up' &&
                                'text-emerald-600 dark:text-emerald-400',
                            hintTone === 'down' &&
                                'text-red-600 dark:text-red-400',
                            hintTone === 'muted' && 'text-muted-foreground',
                        )}
                    >
                        {hint}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
