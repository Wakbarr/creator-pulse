<?php

namespace App\Models;

use App\Enums\Platform;
use Database\Factories\VideoFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * A video published on an external platform. Only the link is stored, never the file.
 *
 * @property int $id
 * @property string $title
 * @property Platform $platform
 * @property string $url
 * @property Carbon|null $published_at
 * @property string|null $notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['title', 'platform', 'url', 'published_at', 'notes'])]
class Video extends Model
{
    /** @use HasFactory<VideoFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'platform' => Platform::class,
            'published_at' => 'date',
        ];
    }

    /**
     * @return HasMany<VideoStat, $this>
     */
    public function stats(): HasMany
    {
        return $this->hasMany(VideoStat::class);
    }

    /**
     * @return HasOne<VideoStat, $this>
     */
    public function latestStat(): HasOne
    {
        return $this->hasOne(VideoStat::class)->latestOfMany('recorded_on');
    }
}
