<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AddressOptionHistory;
use App\Models\Member;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AddressOptionHistoryController extends Controller
{
    /**
     * 住所利用オプション履歴の新規作成
     * POST /api/members/{member}/address-option-histories
     */
    public function store(Request $request, Member $member): JsonResponse
    {
        $validated = $request->validate([
            'started_on' => ['required', 'date'],
            'ended_on'   => ['nullable', 'date', 'after_or_equal:started_on'],
            'note'       => ['nullable', 'string', 'max:1000'],
        ]);

        $history = $member->addressOptionHistories()->create([
            'started_on' => $validated['started_on'],
            'ended_on'   => $validated['ended_on'] ?? null,
            'note'       => $validated['note'] ?? null,
        ]);

        return response()->json([
            'history' => $history,
        ], 201);
    }

    /**
     * 住所利用オプション履歴の更新
     * PUT /api/address-option-histories/{history}
     */
    public function update(Request $request, AddressOptionHistory $history): JsonResponse
    {
        $validated = $request->validate([
            'started_on' => ['required', 'date'],
            'ended_on'   => ['nullable', 'date', 'after_or_equal:started_on'],
            'note'       => ['nullable', 'string', 'max:1000'],
        ]);

        $history->update([
            'started_on' => $validated['started_on'],
            'ended_on'   => $validated['ended_on'] ?? null,
            'note'       => $validated['note'] ?? null,
        ]);

        return response()->json([
            'history' => $history->fresh(),
        ], 200);
    }

    /**
     * 住所利用オプション履歴の削除
     * DELETE /api/address-option-histories/{history}
     */
    public function destroy(AddressOptionHistory $history): JsonResponse
    {
        // 現在利用中（ended_on が null）の履歴は削除不可
        if (is_null($history->ended_on)) {
            return response()->json([
                'message' => '現在の住所利用履歴は削除できません。',
            ], 422);
        }

        $history->delete();

        return response()->json([
            'message' => 'deleted',
        ], 200);
    }
}
