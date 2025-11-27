// app/register/confirm/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MemberRegisterForm, loadDraftMember } from '../memberTypes';

export default function RegisterConfirmPage() {
  const router = useRouter();
  const [form, setForm] = useState<MemberRegisterForm | null>(null);

  // マウント時に localStorage から下書きを取得
  useEffect(() => {
    const draft = loadDraftMember();

    // 下書きが無ければ入力画面に戻す
    if (!draft) {
      router.replace('/register');
      return;
    }

    setForm(draft);
  }, [router]);

  if (!form) {
    return (
      <main style={{ maxWidth: 600, margin: '0 auto', padding: '24px' }}>
        <p>読み込み中です…</p>
      </main>
    );
  }

  const handleBack = () => {
    router.push('/register');
  };

  const handleGoPayment = () => {
    // 決済画面（仮）
    router.push('/register/payment');
  };

  return (
    <main style={{ maxWidth: 600, margin: '0 auto', padding: '24px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>
        新規会員登録（確認）
      </h1>

      <p style={{ marginBottom: 16 }}>
        入力内容をご確認ください。このあと決済画面に進みます。
      </p>

      <dl style={{ lineHeight: 1.8 }}>
        <dt>姓（姓）</dt>
        <dd>{form.last_name}</dd>

        <dt>名（名）</dt>
        <dd>{form.first_name}</dd>

        <dt>姓（かな）</dt>
        <dd>{form.last_name_kana}</dd>

        <dt>名（かな）</dt>
        <dd>{form.first_name_kana}</dd>

        <dt>携帯電話</dt>
        <dd>{form.mobile}</dd>

        <dt>メールアドレス</dt>
        <dd>{form.email}</dd>

        <dt>郵便番号</dt>
        <dd>{form.postal_code}</dd>

        <dt>都道府県</dt>
        <dd>{form.prefecture}</dd>

        <dt>市区町村</dt>
        <dd>{form.city}</dd>

        <dt>町名・番地</dt>
        <dd>{form.address}</dd>

        <dt>建物・部屋番号</dt>
        <dd>{form.building}</dd>

        <dt>初回来店日</dt>
        <dd>{form.first_visit_date || '（未入力）'}</dd>

        <dt>会員種別</dt>
        <dd>{form.member_type}</dd>

        <dt>住所利用オプション</dt>
        <dd>{form.address_service ? '利用する' : '利用しない'}</dd>

        <dt>郵便転送オプション</dt>
        <dd>{form.mail_forwarding ? '利用する' : '利用しない'}</dd>
      </dl>

      <div style={{ display: 'flex', gap: 8, marginTop: 24 }}>
        <button type="button" onClick={handleBack} style={{ padding: '8px 16px' }}>
          戻って修正する
        </button>
        <button
          type="button"
          onClick={handleGoPayment}
          style={{ padding: '8px 16px' }}
        >
          決済へ進む
        </button>
      </div>
    </main>
  );
}