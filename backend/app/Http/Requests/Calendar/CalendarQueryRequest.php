<?php

namespace App\Http\Requests\Calendar;

use App\Services\CalendarService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CalendarQueryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'date_from' => ['required', 'date'],
            'date_to' => ['required', 'date', 'after_or_equal:date_from'],
            'types' => ['sometimes', 'array'],
            'types.*' => [Rule::in(CalendarService::TYPES)],
        ];
    }
}
