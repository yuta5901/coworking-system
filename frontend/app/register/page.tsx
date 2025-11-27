// app/register/page.tsx
'use client';

import React, {
  useState,
  useEffect,
  FormEvent,
  ChangeEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  MemberRegisterForm,
  emptyMemberForm,
  loadDraftMember,
  saveDraftMember,
} from './memberTypes';

type FieldName = keyof MemberRegisterForm;

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState<MemberRegisterForm>(emptyMemberForm);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  // 初回マウント時に localStorage から下書きを復元
  useEffect(() => {
    const draft = loadDraftMember();
    if (draft) {
      setForm(draft);
    }
  }, []);

  // 共通の入力変更ハンドラ
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type, checked } = e.target;
    const field = name as FieldName;

    const newValue =
      type === 'checkbox' ? checked : value;

    const next: MemberRegisterForm = {
      ...form,
      [field]: newValue as any,
    };

    setForm(next);
    saveDraftMember(next);

    // そのフィールドのエラーがあればクリア
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  // フロント側の簡易バリデーション
  const validate = (): boolean => {
    const newErrors: Partial<Record<FieldName, string>> = {};

    if (!form.last_name) newErrors.last_name = '姓を入力してください。';
    if (!form.first_name) newErrors.first_name = '名を入力してください。';
    if (!form.mobile) newErrors.mobile = '携帯電話番号を入力してください。';
    if (!form.email) newErrors.email = 'メールアドレスを入力してください。';

    if (!form.password || form.password.length < 8) {
      newErrors.password = 'パスワードは8文字以上で入力してください。';
    }

    if (!form.postal_code) newErrors.postal_code = '郵便番号を入力してください。';
    if (!form.prefecture) newErrors.prefecture = '都道府県を入力してください。';
    if (!form.city) newErrors.city = '市区町村を入力してください。';
    if (!form.address) newErrors.address = '町名・番地を入力してください。';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    // 下書きを保存して確認画面へ
    saveDraftMember(form);
    router.push('/register/confirm');
  };

  const renderError = (field: FieldName) =>
    errors[field] ? (
      <p style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
        {errors[field]}
      </p>
    ) : null;

  return (
    <main
      style={{
        maxWidth: 600,
        margin: '0 auto',
        padding: '24px',
        fontFamily:
          'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      <h1
        style={{
          fontSize: 24,
          fontWeight: 'bold',
          marginBottom: 16,
        }}
      >
        新規会員登録（メール＋パスワード）
      </h1>

      <p style={{ color: '#666', marginBottom: 24, lineHeight: 1.6 }}>
        ※ デザインは仮です。まずは「入力 → 確認 → 決済 → 完了」の流れを
        優先して実装しています。
        入力内容はブラウザの localStorage に一時保存されます。
      </p>

      <form
        onSubmit={handleSubmit}
        style={{ display: 'grid', rowGap: 16 }}
      >
        {/* 氏名 */}
        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            姓（姓）
          </label>
          <input
            name="last_name"
            value={form.last_name}
            onChange={handleChange}
            style={{ width: '100%', padding: 8 }}
          />
          {renderError('last_name')}
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            名（名）
          </label>
          <input
            name="first_name"
            value={form.first_name}
            onChange={handleChange}
            style={{ width: '100%', padding: 8 }}
          />
          {renderError('first_name')}
        </div>

        {/* フリガナ */}
        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            姓（かな）
          </label>
          <input
            name="last_name_kana"
            value={form.last_name_kana}
            onChange={handleChange}
            style={{ width: '100%', padding: 8 }}
          />
          {renderError('last_name_kana')}
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            名（かな）
          </label>
          <input
            name="first_name_kana"
            value={form.first_name_kana}
            onChange={handleChange}
            style={{ width: '100%', padding: 8 }}
          />
          {renderError('first_name_kana')}
        </div>

        {/* 連絡先 */}
        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            携帯電話（ハイフンなし）
          </label>
          <input
            name="mobile"
            value={form.mobile}
            onChange={handleChange}
            style={{ width: '100%', padding: 8 }}
            placeholder="08012345678"
          />
          {renderError('mobile')}
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            メールアドレス
          </label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            style={{ width: '100%', padding: 8 }}
          />
          {renderError('email')}
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            パスワード（8文字以上）
          </label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            style={{ width: '100%', padding: 8 }}
          />
          {renderError('password')}
        </div>

        {/* 住所 */}
        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            郵便番号
          </label>
          <input
            name="postal_code"
            value={form.postal_code}
            onChange={handleChange}
            style={{ width: '100%', padding: 8 }}
            placeholder="1500001"
          />
          {renderError('postal_code')}
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            都道府県
          </label>
          <input
            name="prefecture"
            value={form.prefecture}
            onChange={handleChange}
            style={{ width: '100%', padding: 8 }}
          />
          {renderError('prefecture')}
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            市区町村
          </label>
          <input
            name="city"
            value={form.city}
            onChange={handleChange}
            style={{ width: '100%', padding: 8 }}
          />
          {renderError('city')}
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            町名・番地
          </label>
          <input
            name="address"
            value={form.address}
            onChange={handleChange}
            style={{ width: '100%', padding: 8 }}
          />
          {renderError('address')}
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            建物・部屋番号（任意）
          </label>
          <input
            name="building"
            value={form.building}
            onChange={handleChange}
            style={{ width: '100%', padding: 8 }}
          />
          {renderError('building')}
        </div>

        {/* 初回来店日（任意） */}
        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            初回来店日（任意）
          </label>
          <input
            type="date"
            name="first_visit_date"
            value={form.first_visit_date}
            onChange={handleChange}
            style={{ padding: 8 }}
          />
          {renderError('first_visit_date')}
        </div>

        {/* 会員種別 */}
        <div>
          <label style={{ display: 'block', marginBottom: 4 }}>
            会員種別
          </label>
          <select
            name="member_type"
            value={form.member_type}
            onChange={handleChange}
            style={{ width: '100%', padding: 8 }}
          >
            <option value="normal">通常会員</option>
            <option value="limit">回数制限会員</option>
            <option value="limit250">回数制限会員（250）</option>
          </select>
          {renderError('member_type')}
        </div>

        {/* オプション */}
        <div style={{ marginTop: 8 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              name="address_service"
              checked={form.address_service}
              onChange={handleChange}
            />
            住所利用オプションを利用する
          </label>
          {renderError('address_service')}
        </div>

        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              name="mail_forwarding"
              checked={form.mail_forwarding}
              onChange={handleChange}
            />
            郵便転送オプションを利用する
          </label>
          {renderError('mail_forwarding')}
        </div>

        {/* 送信ボタン */}
        <div style={{ marginTop: 24 }}>
          <button
            type="submit"
            disabled={submitting}
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: 4,
              border: 'none',
              backgroundColor: '#0070f3',
              color: '#fff',
              fontWeight: 600,
              fontSize: 16,
              cursor: submitting ? 'default' : 'pointer',
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? '確認画面へ進んでいます…' : '確認画面へ進む'}
          </button>
        </div>
      </form>
    </main>
  );
}