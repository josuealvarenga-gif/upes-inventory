<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Calendar\CalendarQueryRequest;
use App\Services\CalendarService;
use Illuminate\Http\JsonResponse;

class CalendarController extends Controller
{
    public function __construct(private readonly CalendarService $calendar)
    {
    }

    public function index(CalendarQueryRequest $request): JsonResponse
    {
        $events = $this->calendar->events(
            $request->validated('date_from'),
            $request->validated('date_to'),
            $request->validated('types', []),
        );

        return response()->json(['data' => $events]);
    }
}
