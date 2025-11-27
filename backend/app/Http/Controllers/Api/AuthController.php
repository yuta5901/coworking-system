<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Models\SocialAccount;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * メールアドレス + パスワードログインAPI
     * POST /api/auth/login
     */
    public function login(Request $request)
    {
        // バリデーション
        $data = $request->validate([
            'email'    => 'required|email:rfc',
            'password' => 'required|string',
        ]);

        // メールアドレスで会員を検索
        $member = Member::where('email', $data['email'])->first();

        if (!$member) {
            return response()->json([
                'message' => 'Invalid email or password.',
            ], 401);
        }

        // パスワードチェック
        if (!Hash::check($data['password'], $member->password)) {
            return response()->json([
                'message' => 'Invalid email or password.',
            ], 401);
        }

        // 退会済みならログインさせない
        if ($member->status === 'left') {
            return response()->json([
                'message' => 'This account has been left.',
            ], 403);
        }

        return response()->json([
            'message' => 'Login successful.',
            'member'  => $member,
        ]);
    }

    /**
     * ソーシャルログインAPI（Google / Microsoft 共通）
     * POST /api/auth/social-login
     *
     * パターン:
     * 1) 既に social_accounts にレコードがある → その会員でログイン
     * 2) ない場合:
     *    - mobile の会員がいれば、その会員に紐づけ
     *    - mobile の会員もいなければ「新規登録が必要」と返す
     */
    public function socialLogin(Request $request)
    {
        $data = $request->validate([
            'provider'         => 'required|string|in:google,microsoft',
            'provider_user_id' => 'required|string',
            'email'            => 'nullable|email:rfc',
            'mobile'           => 'required|string|max:20',
        ]);

        // 1) すでに同じソーシャルアカウントが登録済みか？
        $socialAccount = SocialAccount::where('provider', $data['provider'])
            ->where('provider_user_id', $data['provider_user_id'])
            ->first();

        if ($socialAccount) {
            $member = $socialAccount->member;

            // 退会済みならログインさせない
            if ($member && $member->status === 'left') {
                return response()->json([
                    'status'  => 'left',
                    'message' => 'This account has been left.',
                ], 403);
            }

            return response()->json([
                'status'  => 'login',
                'message' => 'Social login successful.',
                'member'  => $member,
            ]);
        }

        // 2) 同じ mobile の会員がいるか？
        $member = Member::where('mobile', $data['mobile'])->first();

        if ($member) {
            // 退会済み会員に紐づけるかどうかは仕様次第だが、ここでは禁止にしておく
            if ($member->status === 'left') {
                return response()->json([
                    'status'  => 'left',
                    'message' => 'This mobile belongs to a left member. Please rejoin first.',
                ], 403);
            }

            // ソーシャルアカウントを新規作成して紐づけ
            SocialAccount::create([
                'member_id'        => $member->id,
                'provider'         => $data['provider'],
                'provider_user_id' => $data['provider_user_id'],
                'email'            => $data['email'] ?? null,
                // トークン系は今回空のまま
                'access_token'     => null,
                'refresh_token'    => null,
                'token_expires_at' => null,
            ]);

            return response()->json([
                'status'  => 'linked',
                'message' => 'Social account linked to existing member.',
                'member'  => $member,
            ]);
        }

        // 3) 会員もいない → まず新規会員登録画面に誘導してもらう
        return response()->json([
            'status'  => 'need_registration',
            'message' => 'No member found for this mobile. Please register a new member.',
            'provider'         => $data['provider'],
            'provider_user_id' => $data['provider_user_id'],
            'email'            => $data['email'],
            'mobile'           => $data['mobile'],
        ]);
    }
}