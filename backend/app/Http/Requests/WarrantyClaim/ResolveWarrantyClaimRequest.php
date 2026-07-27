<?php

namespace App\Http\Requests\WarrantyClaim;

use App\Enums\WarrantyClaimStatusEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ResolveWarrantyClaimRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::in([
                WarrantyClaimStatusEnum::REEMPLAZADO->value,
                WarrantyClaimStatusEnum::REPARADO->value,
                WarrantyClaimStatusEnum::RECHAZADO->value,
            ])],
            'replacement_serial_id' => ['nullable', 'uuid', 'exists:item_serials,id'],
        ];
    }
}
