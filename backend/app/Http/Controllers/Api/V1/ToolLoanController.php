<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ToolLoan\StoreToolLoanRequest;
use App\Http\Resources\ToolLoanResource;
use App\Services\ToolLoanService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ToolLoanController extends Controller
{
    public function __construct(private readonly ToolLoanService $toolLoans)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $loans = $this->toolLoans->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['status', 'technician_id', 'item_id', 'overdue']),
        );

        return ToolLoanResource::collection($loans)->response();
    }

    public function store(StoreToolLoanRequest $request): JsonResponse
    {
        $loan = $this->toolLoans->create($request->validated());

        return (new ToolLoanResource($loan))->response()->setStatusCode(201);
    }

    public function show(string $toolLoan): JsonResponse
    {
        return (new ToolLoanResource($this->toolLoans->find($toolLoan)))->response();
    }

    public function returnLoan(string $toolLoan): JsonResponse
    {
        return (new ToolLoanResource($this->toolLoans->returnLoan($toolLoan)))->response();
    }
}
