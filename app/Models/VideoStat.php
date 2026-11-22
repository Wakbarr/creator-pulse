<?php

namespace App\Models;

use Database\Factories\VideoStatFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $video_id
 * @property Carbon $recorded_on
 * @property int $views
 * @property int $likes
 * @property int $comments
 * @property int $shares
 * @property int $saves
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['recorded_on', 'views', 'likes', 'comments', 'shares', 'saves'])]
class VideoStat extends Model
{
    /** @use HasFactory<VideoStatFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'recorded_on' => 'date',
            'views' => 'integer',
            'likes' => 'integer',
            'comments' => 'integer',
            'shares' => 'integer',
            'saves' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Video, $this>
     */
    public function video(): BelongsTo
    {
        return $this->belongsTo(Video::class);
    }
}
