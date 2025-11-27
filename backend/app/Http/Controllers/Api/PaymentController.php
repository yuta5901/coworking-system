<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;
use Stripe\StripeClient;

class PaymentController extends Controller
{
    /**
     * @var \Stripe\StripeClient
     */
    protected $stripe;

    public function __construct()
    {
        // config/services.php の設定からシークレットキーを取得
        $secretKey = Config::get('services.stripe.secret');

        $this->stripe = new StripeClient($secretKey);
    }

    /**
     * 後払い用カード登録のための SetupIntent を発行する
     * POST /api/payments/setup-intent
     *
     * リクエスト:
     *  - email: string (必須)
     *
     * レスポンス:
     *  - client_secret: string
     *  - customer_id: string
     */
    public function createSetupIntent(Request $request)
    {
        // 1. バリデーション
        $data = $request->validate([
            'email' => 'required|email',
        ]);

        $email = $data['email'];

        try {
            // 2. Stripe カスタマー作成（本番では既存カスタマーの再利用も検討）
            $customer = $this->stripe->customers->create([
                'email' => $email,
            ]);

            // 3. SetupIntent を作成
            $setupIntent = $this->stripe->setupIntents->create([
                'customer' => $customer->id,
                'payment_method_types' => ['card'],
                // 後払い・継続課金で使うカード想定
                'usage' => 'off_session',
            ]);

            // 4. client_secret をフロントに返す
            return response()->json([
                'client_secret' => $setupIntent->client_secret,
                'customer_id'   => $customer->id,
            ]);

        } catch (\Exception $e) {
            // Stripe 側などでエラーが起きた場合
            return response()->json([
                'message' => 'Failed to create SetupIntent.',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }
}