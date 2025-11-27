<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use App\Models\Member;
use App\Models\AddressOptionHistory;

class MemberController extends Controller
{
    /**
     * 会員一覧取得（キーワード・ステータスでフィルタ）
     * GET /api/members?status=active&keyword=山田 など
     */
    public function index(Request $request): JsonResponse
    {
        // デバッグ用ログ：キーワードとステータスを記録
        Log::info('MemberController@index called', [
            'status'  => $request->query('status'),
            'keyword' => $request->query('keyword'),
        ]);
        $query = Member::query();

        // ステータスフィルタ（任意）: active / left など
        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        // キーワードフィルタ（姓・名・カナ・メール・携帯）
        if ($request->filled('keyword')) {
            $keyword = trim((string) $request->query('keyword'));

            if ($keyword !== '') {
                $like = '%' . $keyword . '%';

                $query->where(function ($q) use ($like) {
                    $q->where('last_name', 'LIKE', $like)
                        ->orWhere('first_name', 'LIKE', $like)
                        ->orWhere('last_name_kana', 'LIKE', $like)
                        ->orWhere('first_name_kana', 'LIKE', $like)
                        ->orWhere('email', 'LIKE', $like)
                        ->orWhere('mobile', 'LIKE', $like);
                });
            }
        }

        $members = $query->orderByDesc('id')->get();

        return response()->json([
            'members' => $members,
        ]);
    }

    /**
     * 会員登録
     * POST /api/members
     */
    public function store(Request $request): JsonResponse
    {
        // 必要に応じてバリデーションを追加してください
        $data = $request->all();

        $member = Member::create($data);

        return response()->json([
            'member' => $member,
        ], 201);
    }

    /**
     * 現役会員一覧
     * GET /api/members/active
     */
    public function active(Request $request): JsonResponse
    {
        $request->merge(['status' => 'active']);

        return $this->index($request);
    }

    /**
     * 退会済み会員一覧
     * GET /api/members/left
     */
    public function leftIndex(Request $request): JsonResponse
    {
        $request->merge(['status' => 'left']);

        return $this->index($request);
    }

    /**
     * 携帯番号重複チェック
     * GET /api/members/check-mobile?mobile=080xxxxxxx
     */
    public function checkMobile(Request $request): JsonResponse
    {
        $mobile = $request->query('mobile');

        if (!$mobile) {
            return response()->json([
                'valid' => false,
                'message' => 'mobile パラメータが指定されていません。',
            ], 400);
        }

        $exists = Member::where('mobile', $mobile)->exists();

        return response()->json([
            'valid' => !$exists,
            'exists' => $exists,
        ]);
    }

    /**
     * 会員詳細
     * GET /api/members/{id}
     */
    public function show(int $id): JsonResponse
    {
        // limitPlanHistories / addressOptionHistories をあわせて読み込む
        $member = Member::with([
            'limitPlanHistories',
            'addressOptionHistories',
        ])->findOrFail($id);

        return response()->json([
            'member' => $member,
        ]);
    }

    /**
     * 会員情報更新
     * PUT /api/members/{id}
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $member = Member::findOrFail($id);

        // 住所利用の変更前状態を保持
        $beforeAddressService    = (bool) $member->address_service;
        $beforeAddressStartedAt  = $member->address_service_started_at;
        $beforeAddressEndedAt    = $member->address_service_ended_at;

        // 必要に応じてバリデーションを追加してください
        $member->fill($request->all());
        $member->save();

        // 変更後の状態を再取得
        $member->refresh();

        $afterAddressService   = (bool) $member->address_service;
        $afterAddressStartedAt = $member->address_service_started_at;
        $afterAddressEndedAt   = $member->address_service_ended_at;

        // 1) 住所利用 OFF → ON になった場合：履歴を自動作成
        if (! $beforeAddressService && $afterAddressService) {
            // 開始日は「住所利用開始日」があればそれを、なければ今日
            $startedOn = $afterAddressStartedAt
                ? substr((string) $afterAddressStartedAt, 0, 10)
                : now()->toDateString();

            // すでに ended_on が null の履歴がある場合は二重作成を避ける
            $existingActive = $member->addressOptionHistories()
                ->whereNull('ended_on')
                ->orderByDesc('started_on')
                ->first();

            if (! $existingActive) {
                $member->addressOptionHistories()->create([
                    'started_on' => $startedOn,
                    'ended_on'   => null,
                    'note'       => '住所利用開始（自動生成）',
                ]);
            }
        }

        // 2) 住所利用 ON → OFF になった場合：履歴を自動クローズ
        if ($beforeAddressService && ! $afterAddressService) {
            /** @var AddressOptionHistory|null $activeHistory */
            $activeHistory = $member->addressOptionHistories()
                ->whereNull('ended_on')
                ->orderByDesc('started_on')
                ->first();

            if ($activeHistory) {
                $endedOn = $afterAddressEndedAt
                    ? substr((string) $afterAddressEndedAt, 0, 10)
                    : now()->toDateString();

                $updateData = [
                    'ended_on' => $endedOn,
                ];

                // 既存の note が空ならデフォルトメッセージを入れる
                if (! $activeHistory->note) {
                    $updateData['note'] = '住所利用終了（自動更新）';
                }

                $activeHistory->update($updateData);
            }
        }

        // 最新の関連も含めて返す
        $member->load([
            'limitPlanHistories',
            'addressOptionHistories',
        ]);

        return response()->json([
            'member' => $member,
        ]);
    }

    /**
     * 退会処理
     * POST /api/members/{id}/leave
     */
    public function leave(int $id): JsonResponse
    {
        $member = Member::findOrFail($id);

        $member->status = 'left';
        $member->left_at = now();
        $member->save();

        return response()->json([
            'member' => $member,
        ]);
    }

    /**
     * 再入会処理
     * POST /api/members/{id}/rejoin
     */
    public function rejoin(int $id): JsonResponse
    {
        $member = Member::findOrFail($id);

        $member->status = 'active';
        $member->left_at = null;
        $member->save();

        return response()->json([
            'member' => $member,
        ]);
    }
}