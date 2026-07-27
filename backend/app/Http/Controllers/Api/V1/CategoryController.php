<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Http\Requests\Category\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Services\CategoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function __construct(private readonly CategoryService $categories)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $categories = $this->categories->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['search', 'parent_id']),
        );

        return CategoryResource::collection($categories)->response();
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = $this->categories->create($request->validated());

        return (new CategoryResource($category))->response()->setStatusCode(201);
    }

    public function show(string $category): JsonResponse
    {
        return (new CategoryResource($this->categories->find($category)))->response();
    }

    public function update(UpdateCategoryRequest $request, string $category): JsonResponse
    {
        $updated = $this->categories->update($category, $request->validated());

        return (new CategoryResource($updated))->response();
    }

    public function destroy(string $category): JsonResponse
    {
        $this->categories->delete($category);

        return response()->json(['message' => 'Categoría eliminada correctamente.']);
    }
}
