<?php

namespace App\Http\Controllers;

use App\Services\DashboardStats;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public const RANGES = [7, 30, 90, 365];

    public function __invoke(Request $request): Response
    {
        $validated = $request->validate([
            'range' => ['nullable', 'integer', Rule::in(self::RANGES)],
        ]);

        $range = (int) ($validated['range'] ?? 30);
        $end = CarbonImmutable::today();
        $start = $end->subDays($range - 1);

        return Inertia::render('dashboard', [
            'range' => $range,
            'ranges' => self::RANGES,
            ...(new DashboardStats($start, $end))->toArray(),
        ]);
    }
}
