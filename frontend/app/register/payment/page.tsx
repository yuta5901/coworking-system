// app/register/payment/page.tsx
'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  loadDraftMember,
  MemberRegisterForm,
} from '../memberTypes';

import {
  loadStripe,
  StripeElementsOptions,
} from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';

// ============================
// Stripe 初期化
// ============================
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ''
);

// バックエンド API ベースURL
const API_BASE = 'http://127.0.0.1:8001';

// ============================
// 内部用のチェックアウトフォーム
// ============================
type CheckoutFormProps = {
  member: MemberRegisterForm;
  clientSecret: string;
  customerId: string;
};

function CheckoutForm({ member, clientSecret, customerId }: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!stripe || !elements) {
      setErrorMessage('決済の初期化に失敗しました。少し待ってから再度お試しください。');
      return;
    }

    setIsProcessing(true);

    try {
      // 1. SetupIntent を確定（与信 & カード情報保存）
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        throw new Error('カード入力欄が見つかりません。');
      }

      const { error, setupIntent } = await stripe.confirmCardSetup(
        clientSecret,
        {
          payment_method: {
            card: cardElement,
            billing_details: {
              name: `${member.last_name} ${member.first_name}`,
              email: member.email,
              phone: member.mobile,
            },
          },
        }
      );

      if (error) {
        console.error(error);
        setErrorMessage(error.message ?? 'カードの登録に失敗しました。');
        setIsProcessing(false);
        return;
      }

      if (!setupIntent || !setupIntent.payment_method) {
        setErrorMessage('決済情報の取得に失敗しました。');
        setIsProcessing(false);
        return;
      }

      const paymentMethodId =
        typeof setupIntent.payment_method === 'string'
          ? setupIntent.payment_method
          : setupIntent.payment_method.id;

      // 2. 与信に成功したら、その情報を含めて会員登録
      const payload = {
        ...member,
        stripe_customer_id: customerId,
        stripe_payment_method_id: paymentMethodId,
      };

      const res = await fetch(`${API_BASE}/api/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        console.error('Member create error:', data);
        setErrorMessage(
          data?.message ??
            '会員登録に失敗しました。入力内容を確認のうえ、再度お試しください。'
        );
        setIsProcessing(false);
        return;
      }

      const result = await res.json();
      console.log('Member created:', result);

      // 3. 下書きをクリアして完了画面 or トップへ
      window.localStorage.removeItem('coworking_register_draft_member');

      alert('カードの登録と会員登録が完了しました！');

      // /register/complete ページへ遷移
      router.push('/register/complete');
    } catch (err: any) {
      console.error(err);
      setErrorMessage(
        err?.message ?? '予期せぬエラーが発生しました。時間をおいて再度お試しください。'
      );
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '24px' }}>
      <h1 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
        お支払い方法の登録
      </h1>
      <p style={{ marginBottom: '8px' }}>
        ご利用料金は「後払い」です。
      </p>
      <p style={{ marginBottom: '16px' }}>
        ここでは、今後のご請求に使うクレジットカード情報の登録（与信のみ）を行います。
        実際の請求は、利用実績に応じて発生します。
      </p>

      <div
        style={{
          marginBottom: '16px',
          padding: '12px',
          border: '1px solid #eee',
          borderRadius: 8,
          backgroundColor: '#fafafa',
          fontSize: '14px',
        }}
      >
        <div>お名前：{member.last_name} {member.first_name}</div>
        <div>メール：{member.email}</div>
        <div>携帯番号：{member.mobile}</div>
      </div>

      <form onSubmit={handleSubmit}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
          クレジットカード情報
        </label>
        <div
          style={{
            padding: '12px',
            border: '1px solid #ccc',
            borderRadius: 4,
            marginBottom: '16px',
            backgroundColor: '#fff',
          }}
        >
          <CardElement
            options={{
              hidePostalCode: true,
            }}
          />
        </div>

        {errorMessage && (
          <p style={{ color: 'red', marginBottom: '12px', whiteSpace: 'pre-line' }}>
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={!stripe || isProcessing}
          style={{
            width: '100%',
            padding: '10px 16px',
            borderRadius: 4,
            border: 'none',
            backgroundColor: isProcessing ? '#999' : '#0070f3',
            color: '#fff',
            fontWeight: 600,
            cursor: isProcessing ? 'default' : 'pointer',
          }}
        >
          {isProcessing ? 'カード情報を登録中…' : 'このカードを登録して会員登録を完了する'}
        </button>
      </form>
    </div>
  );
}

// ============================
// ページコンポーネント本体
// ============================
export default function RegisterPaymentPage() {
  const router = useRouter();
  const [member, setMember] = useState<MemberRegisterForm | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    // 1. 会員情報の下書きを取得（なければ /register に戻す）
    const draft = loadDraftMember();
    if (!draft) {
      setInitError('会員情報が見つかりませんでした。最初からやり直してください。');
      setLoading(false);
      // 少し待ってから /register へ
      setTimeout(() => {
        router.push('/register');
      }, 1500);
      return;
    }

    setMember(draft);

    // 2. バックエンドに SetupIntent 作成を依頼
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/payments/setup-intent`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ email: draft.email }),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          console.error('SetupIntent error:', data);
          setInitError(
            data?.message ??
              '決済の初期化に失敗しました。時間をおいて再度お試しください。'
          );
          setLoading(false);
          return;
        }

        const json = await res.json();
        setClientSecret(json.client_secret);
        setCustomerId(json.customer_id);
        setLoading(false);
      } catch (err: any) {
        console.error(err);
        setInitError(
          err?.message ??
            '決済の初期化に失敗しました。時間をおいて再度お試しください。'
        );
        setLoading(false);
      }
    })();
  }, [router]);

  if (loading) {
    return (
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '24px' }}>
        <p>決済情報を準備しています…</p>
      </div>
    );
  }

  if (initError || !member || !clientSecret || !customerId) {
    return (
      <div style={{ maxWidth: 480, margin: '0 auto', padding: '24px' }}>
        <p style={{ color: 'red', whiteSpace: 'pre-line' }}>
          {initError ?? '初期化に失敗しました。'}
        </p>
      </div>
    );
  }

  const options: StripeElementsOptions = {
    clientSecret,
    // appearance などをカスタマイズしたければここに追記
  };

  return (
    <Elements stripe={stripePromise} options={options}>
      <CheckoutForm
        member={member}
        clientSecret={clientSecret}
        customerId={customerId}
      />
    </Elements>
  );
}