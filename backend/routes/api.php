<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\MemberController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\LimitPlanHistoryController;
use App\Http\Controllers\Api\MemberPlanController;
use App\Http\Controllers\Api\AddressOptionHistoryController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| ここには /api/... でアクセスされるルートを定義します。
|
*/

// 将来ログイン機能用のサンプル（そのままでOK）
Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

/**
 * 会員関連
 */

// 会員登録API: POST /api/members
Route::post('/members', [MemberController::class, 'store']);

// 会員一覧API: GET /api/members
Route::get('/members', [MemberController::class, 'index']);

// 現役会員一覧API: GET /api/members/active
Route::get('/members/active', [MemberController::class, 'active']);

// 退会済み会員一覧API: GET /api/members/left
Route::get('/members/left', [MemberController::class, 'leftIndex']);

// 携帯番号重複チェックAPI: GET /api/members/check-mobile?mobile=080xxxxxxx
Route::get('/members/check-mobile', [MemberController::class, 'checkMobile']);

// 会員詳細API: GET /api/members/{id}
Route::get('/members/{id}', [MemberController::class, 'show']);

// 会員更新API: PUT /api/members/{id}
Route::put('/members/{id}', [MemberController::class, 'update']);

// 退会API: POST /api/members/{id}/leave
Route::post('/members/{id}/leave', [MemberController::class, 'leave']);

// 再入会API: POST /api/members/{id}/rejoin
Route::post('/members/{id}/rejoin', [MemberController::class, 'rejoin']);

/**
 * 認証関連（メール＋パスワードログイン & ソーシャルログイン）
 */

// メール＋パスワードログイン: POST /api/auth/login
Route::post('/auth/login', [AuthController::class, 'login']);

// ソーシャルログイン（Google / Microsoft など共通）: POST /api/auth/social-login
Route::post('/auth/social-login', [AuthController::class, 'socialLogin']);

/**
 * 決済関連（Stripe）
 */

// 後払い用カード登録の SetupIntent 発行: POST /api/payments/setup-intent
Route::post('/payments/setup-intent', [PaymentController::class, 'createSetupIntent']);

/**
 * リミットプラン履歴関連
 */
Route::post('/members/{member}/limit-plan-histories', [LimitPlanHistoryController::class, 'store']);
Route::patch('/limit-plan-histories/{history}', [LimitPlanHistoryController::class, 'update']);
Route::delete('/limit-plan-histories/{history}', [LimitPlanHistoryController::class, 'destroy']);

/**
 * 会員プラン変更（通常 ↔ リミット）
 */
Route::post('/members/{member}/change-to-limit', [MemberPlanController::class, 'changeToLimit']);
Route::post('/members/{member}/change-to-normal', [MemberPlanController::class, 'changeToNormal']);

/**
 * 住所利用オプション履歴関連
 */
Route::post('/members/{member}/address-option-histories', [AddressOptionHistoryController::class, 'store']);
Route::put('/address-option-histories/{history}', [AddressOptionHistoryController::class, 'update']);
Route::delete('/address-option-histories/{history}', [AddressOptionHistoryController::class, 'destroy']);