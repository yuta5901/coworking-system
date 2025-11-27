<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LimitPlanHistory;
use App\Models\Member;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MemberPlanController extends Controller
{
    /**
     * 通常会員 → リミット会員（リミット250 / リミット330）へ変更
     * POST /api/members/{member}/change-to-limit
     */
    public function changeToLimit(Request $request, Member $member): JsonResponse
    {
        $validated = $request->validate([
            'plan_type'  => ['required', 'in:limit250,limit330'],
            'started_on' => ['required', 'date'],
            'note'       => ['nullable', 'string', 'max:1000'],
        ]);

        $planType = $validated['plan_type'];

        // すでに同じリミット種別の会員ならエラーとして返す
        if ($member->member_type === $planType) {
            return response()->json([
                'message' => 'すでに指定のリミット会員です。',
            ], 422);
        }

        $history = null;

        DB::transaction(function () use ($member, $validated, $planType, &$history) {
            // リミットの新しい履歴を作成
            $history = $member->limitPlanHistories()->create([
                'plan_type'  => $planType,
                'started_on' => $validated['started_on'],
                'ended_on'   => null,
                'note'       => $validated['note'] ?? null,
            ]);

            // 会員種別をリミットに変更
            // ※DB スキーマとの互換のため member_type には従来どおり 'limit' を保存し、
            //   実際のプラン種別（limit250 / limit330）は履歴側の plan_type で管理する
            $member->update([
                'member_type'            => 'limit',
                'member_type_changed_at' => $validated['started_on'],
                'member_type_ended_at'   => null,
            ]);
        });

        // 最新の member 情報をリレーション込みで読み直す
        $member->load('limitPlanHistories');

        return response()->json([
            'member'  => $member,
            'history' => $history,
        ], 200);
    }

    /**
     * リミット会員（リミット250 / リミット330） → 通常会員へ変更
     * POST /api/members/{member}/change-to-normal
     */
    public function changeToNormal(Request $request, Member $member): JsonResponse
    {
        $validated = $request->validate([
            'ended_on' => ['required', 'date'],
        ]);

        // アクティブなリミット履歴（ended_on が null のもの）を取得
        /** @var LimitPlanHistory|null $history */
        $history = $member->limitPlanHistories()
            ->whereNull('ended_on')
            ->orderByDesc('started_on')
            ->first();

        DB::transaction(function () use ($member, $validated, $history) {
            // アクティブなリミット履歴がある場合は、その履歴をクローズ
            if ($history) {
                $history->update([
                    'ended_on' => $validated['ended_on'],
                ]);
            }

            // 会員種別を通常会員に戻す
            $member->update([
                'member_type'            => 'normal',
                'member_type_changed_at' => $validated['ended_on'],
                'member_type_ended_at'   => null,
            ]);
        });

        $member->load('limitPlanHistories');

        return response()->json([
            'member'  => $member,
            'history' => $history ? $history->fresh() : null,
        ], 200);
    }
}
