<?php

namespace App\Models;

use App\Enums\BulkImportSourceEnum;
use App\Enums\BulkImportStatusEnum;
use App\Enums\BulkImportTypeEnum;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BulkImport extends Model
{
    use Auditable;
    use HasFactory;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'user_id',
        'type',
        'source',
        'original_filename',
        'file_path',
        'status',
        'total_rows',
        'success_rows',
        'error_rows',
        'error_file_path',
    ];

    protected function casts(): array
    {
        return [
            'type' => BulkImportTypeEnum::class,
            'source' => BulkImportSourceEnum::class,
            'status' => BulkImportStatusEnum::class,
            'total_rows' => 'integer',
            'success_rows' => 'integer',
            'error_rows' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
