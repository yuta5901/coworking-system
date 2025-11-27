'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type React from 'react';

type FormState = {
  last_name: string;
  first_name: string;
  last_name_kana: string;
  first_name_kana: string;
  email: string;
  mobile: string;
  status: 'active' | 'left';
  member_type: 'normal' | 'limit';
  company_names: string[];
};

export default function AdminMemberNewPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormState>({
    last_name: '',
    first_name: '',
    last_name_kana: '',
    first_name_kana: '',
    email: '',
    mobile: '',
    status: 'active',
    member_type: 'normal',
    company_names: [''],
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCompanyNameChange = (index: number, value: string) => {
    setForm((prev) => {
      const next = [...prev.company_names];
      next[index] = value;
      return {
        ...prev,
        company_names: next,
      };
    });
  };

  const addCompanyName = () => {
    setForm((prev) => ({
      ...prev,
      company_names: [...prev.company_names, ''],
    }));
  };

  const removeCompanyName = (index: number) => {
    setForm((prev) => {
      if (prev.company_names.length <= 1) return prev;
      const next = prev.company_names.filter((_, i) => i !== index);
      return {
        ...prev,
        company_names: next,
      };
    });
  };

  const handleKanaChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value } = e.target;

    const isComposing = (e.nativeEvent as any).isComposing;

    if (isComposing) {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
      return;
    }

    const toKatakana = (input: string) => {
      return input.replace(/[ぁ-ん]/g, (s) =>
        String.fromCharCode(s.charCodeAt(0) + 0x60),
      );
    };

    const katakana = toKatakana(value);

    // カタカナとスペース・長音記号以外は許可しない
    const katakanaOnlyPattern = /^[ァ-ヶー\s]*$/;
    if (!katakanaOnlyPattern.test(katakana)) {
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: katakana,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setError(null);

    // カタカナのみ許可（セイ／メイ）
    const katakanaOnlyPattern = /^[ァ-ヶー\s]+$/;
    if (
      !katakanaOnlyPattern.test(form.last_name_kana) ||
      !katakanaOnlyPattern.test(form.first_name_kana)
    ) {
      setError('フリガナは全角カタカナで入力してください');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(form.email)) {
      setError('メールアドレスの形式が正しくありません');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('http://127.0.0.1:8001/api/members', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...form,
          company_names: form.company_names,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error('Failed to create member', res.status, text);
        throw new Error(`登録に失敗しました（${res.status}）`);
      }

      const data = await res.json();

      // バックエンドのレスポンスが { member: { id: ... } } の想定
      const newId: number | undefined = data?.member?.id;

      if (newId) {
        router.push(`/admin/members/${newId}`);
      } else {
        // id が取れない場合は一覧に戻す
        router.push('/admin/members');
      }
    } catch (e: any) {
      console.error(e);
      setError(e.message ?? '登録中にエラーが発生しました');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: 900,
        margin: '32px auto',
        padding: '0 16px',
        fontFamily:
          'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      <button
        type="button"
        onClick={() => router.push('/admin/members')}
        style={{
          marginBottom: 16,
          padding: '6px 12px',
          borderRadius: 9999,
          border: '1px solid #ddd',
          background: '#fff',
          cursor: 'pointer',
        }}
      >
        ← 会員一覧に戻る
      </button>


      {error && (
        <p style={{ color: 'red', marginBottom: 12 }}>
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          borderRadius: 12,
          border: '1px solid #e5e7eb',
          padding: 24,
          background: '#fff',
        }}
      >
        {/* 会員情報セクション */}
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>会員情報</h2>
          <p style={sectionDescriptionStyle}>
            お名前・フリガナ・連絡先などの基本情報を入力してください。
          </p>

          <div style={formGrid}>
            {/* 氏名 */}
            <div style={fieldBlock}>
              <label style={labelStyle}>
                <span>姓</span>
                <span style={requiredBadgeStyle}>必須</span>
              </label>
              <input
                type="text"
                name="last_name"
                value={form.last_name}
                onChange={handleChange}
                style={inputStyle}
                required
              />
            </div>
            <div style={fieldBlock}>
              <label style={labelStyle}>
                <span>名</span>
                <span style={requiredBadgeStyle}>必須</span>
              </label>
              <input
                type="text"
                name="first_name"
                value={form.first_name}
                onChange={handleChange}
                style={inputStyle}
                required
              />
            </div>
          </div>

          {/* フリガナ */}
          <div style={kanaGrid}>
            <div style={fieldBlock}>
              <label style={labelStyle}>
                <span>セイ（カナ）</span>
                <span style={requiredBadgeStyle}>必須</span>
              </label>
              <input
                type="text"
                name="last_name_kana"
                value={form.last_name_kana}
                onChange={handleKanaChange}
                style={inputStyle}
                required
              />
            </div>
            <div style={fieldBlock}>
              <label style={labelStyle}>
                <span>メイ（カナ）</span>
                <span style={requiredBadgeStyle}>必須</span>
              </label>
              <input
                type="text"
                name="first_name_kana"
                value={form.first_name_kana}
                onChange={handleKanaChange}
                style={inputStyle}
                required
              />
            </div>
          </div>

          {/* 法人名（複数可・任意） */}
          <div style={fieldBlockFull}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <label style={labelStyle}>
                  <span>法人名</span>
                </label>
                <small style={helperTextStyle}>
                  領収書や住所利用オプションで利用する法人名を登録できます
                </small>
              </div>
              <button
                type="button"
                onClick={addCompanyName}
                style={{
                  padding: '4px 10px',
                  borderRadius: 9999,
                  border: '1px solid #d1d5db',
                  background: '#fff',
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                ＋ 法人を追加
              </button>
            </div>

            <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {form.company_names.map((company, index) => (
                <div
                  key={index}
                  style={{ display: 'flex', gap: 8, alignItems: 'center' }}
                >
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => handleCompanyNameChange(index, e.target.value)}
                    style={{ ...inputStyle, flex: 1 }}
                    placeholder="例）株式会社○○"
                  />
                  {form.company_names.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCompanyName(index)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: 9999,
                        border: '1px solid #e5e7eb',
                        background: '#f9fafb',
                        fontSize: 11,
                        cursor: 'pointer',
                      }}
                    >
                      削除
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* メール */}
          <div style={fieldBlockFull}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={labelStyle}>
                <span>メールアドレス</span>
                <span style={requiredBadgeStyle}>必須</span>
              </label>
              <small style={helperTextStyle}>ログイン通知や請求連絡に利用します</small>
            </div>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              style={inputStyle}
              required
            />
          </div>

          {/* 携帯 */}
          <div style={fieldBlockFull}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={labelStyle}>
                <span>携帯番号</span>
              </label>
              <small style={helperTextStyle}>ハイフンなし</small>
            </div>
            <input
              type="tel"
              name="mobile"
              value={form.mobile}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>
        </section>

        {/* ステータスセクション */}
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>ステータス・会員種別</h2>
          <p style={sectionDescriptionStyle}>
            現在のステータスとプラン種別を選択してください。
          </p>

          <div style={statusGrid}>
            {/* ステータス */}
            <div style={fieldBlock}>
              <label style={labelStyle}>ステータス</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                style={inputStyle}
              >
                <option value="active">active（在籍）</option>
                <option value="left">left（退会）</option>
              </select>
            </div>

            {/* 会員種別 */}
            <div style={fieldBlock}>
              <label style={labelStyle}>会員種別</label>
              <select
                name="member_type"
                value={form.member_type}
                onChange={handleChange}
                style={inputStyle}
              >
                <option value="normal">normal</option>
                <option value="limit">limit</option>
              </select>
            </div>
          </div>
        </section>

        {/* アクションボタン */}
        <div style={formFooterStyle}>
          <button
            type="button"
            onClick={() => router.push('/admin/members')}
            style={{
              padding: '8px 16px',
              borderRadius: 6,
              border: '1px solid #d1d5db',
              background: '#fff',
              color: '#374151',
              cursor: 'pointer',
            }}
          >
            キャンセル
          </button>

          <button
            type="submit"
            disabled={submitting}
            style={{
              padding: '8px 16px',
              borderRadius: 6,
              border: 'none',
              background: submitting ? '#9ca3af' : '#2563eb',
              color: '#fff',
              cursor: submitting ? 'not-allowed' : 'pointer',
              fontWeight: 500,
            }}
          >
            {submitting ? '登録中...' : '登録する'}
          </button>
        </div>
      </form>
    </div>
  );
}

const formGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
  gap: 16,
};

const kanaGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
  gap: 16,
};

const fieldBlock: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  marginBottom: 18,
};

const fieldBlockFull: React.CSSProperties = {
  gridColumn: '1 / -1',
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  marginBottom: 18,
};

const labelStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#4b5563',
};

const requiredBadgeStyle: React.CSSProperties = {
  marginLeft: 6,
  padding: '0px 6px',
  borderRadius: 9999,
  backgroundColor: '#fee2e2',
  color: '#b91c1c',
  fontSize: 11,
  fontWeight: 600,
};

const helperTextStyle: React.CSSProperties = {
  fontSize: 11,
  color: '#9ca3af',
};

const inputStyle: React.CSSProperties = {
  padding: '8px 10px',
  borderRadius: 6,
  border: '1px solid #d1d5db',
  fontSize: 14,
};

const sectionStyle: React.CSSProperties = {
  marginBottom: 24,
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 600,
  marginBottom: 4,
};

const sectionDescriptionStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#6b7280',
  marginBottom: 12,
};

const statusGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: 16,
};

const formFooterStyle: React.CSSProperties = {
  marginTop: 24,
  paddingTop: 16,
  borderTop: '1px solid #e5e7eb',
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 12,
};