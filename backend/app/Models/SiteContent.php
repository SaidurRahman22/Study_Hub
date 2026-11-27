<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** One saved version of the public website's text. The newest row is live. */
class SiteContent extends Model
{
    protected $fillable = ['content', 'updated_by', 'note'];

    public function editor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public static function current(): ?self
    {
        return static::query()->latest('id')->first();
    }
}
