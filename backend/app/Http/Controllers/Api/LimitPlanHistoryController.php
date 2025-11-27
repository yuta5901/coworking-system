<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LimitPlanHistory;
use App\Models\Member;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LimitPlanHistoryController extends Controller
{
    /**
     * 会員ごとのリミットプラン履歴を登録
     * POST /api/members/{member}/limit-plan-histories
     */
    public function store(Request $request, Member $member): JsonResponse
    {
        // バリデーション
        $validated = $request->validate([
            'plan_type'  => ['required', 'in:limit250,limit330'],
            'started_on' => ['required', 'date'],
            'ended_on'   => ['nullable', 'date', 'after_or_equal:started_on'],
            'note'       => ['nullable', 'string', 'max:1000'],
        ]);

        // レコード作成
        $history = $member->limitPlanHistories()->create([
            'plan_type'  => $validated['plan_type'],
            'started_on' => $validated['started_on'],
            'ended_on'   => $validated['ended_on'] ?? null,
            'note'       => $validated['note'] ?? null,
        ]);

        return response()->json([
            'history' => $history,
        ], 201);
    }

    /**
     * リミットプラン履歴の更新
     * PATCH /api/limit-plan-histories/{history}
     */
    public function update(Request $request, LimitPlanHistory $history): JsonResponse
    {
        $validated = $request->validate([
            'plan_type'  => ['required', 'in:limit250,limit330'],
            'started_on' => ['required', 'date'],
            'ended_on'   => ['nullable', 'date', 'after_or_equal:started_on'],
            'note'       => ['nullable', 'string', 'max:1000'],
        ]);

        $history->update([
            'plan_type'  => $validated['plan_type'],
            'started_on' => $validated['started_on'],
            'ended_on'   => $validated['ended_on'] ?? null,
            'note'       => $validated['note'] ?? null,
        ]);

        return response()->json([
            'history' => $history,
        ]);
    }

    /**
     * リミットプラン履歴の削除
     * DELETE /api/limit-plan-histories/{history}
     */
    public function destroy(LimitPlanHistory $history): JsonResponse
    {
        // 現在リミット利用中（ended_on が null）の履歴は削除不可
        if (is_null($history->ended_on)) {
            return response()->json([
                'message' => '現在のリミットプラン履歴は削除できません。',
            ], 422);
        }

        $history->delete();

        return response()->json([
            'message' => 'deleted',
        ], 200);
    }
}