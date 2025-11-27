'use client';

import React, { useEffect, useState } from 'react';

type Member = {
  id: number;
  last_name: string;
  first_name: string;
  last_name_kana: string | null;
  first_name_kana: string | null;
  email: string;
  mobile: string;
  status: string;
  member_type: string;
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8001';

export default function AdminMembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [status, setStatus] = useState<string>(''); 
  const [keyword, setKeyword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();

      if (status) params.append('status', status);
      if (keyword.trim() !== '') params.append('keyword', keyword.trim());

      const url = `${API_BASE}/api/members${
        params.toString() ? \`?\${params.toString()}\` : ''
      }`;

      const res = await fetch(url);
      if (!res.ok) throw new Error('API Error');

      const data = await res.json();
      setMembers(data.members || []);
    } catch (e) {
      console.error(e);
      setError('会員一覧の取得に失敗しました。');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMembers();
  };

  return (
    <div style={{ maxWidth: 1000, margin: '40px auto', padding: 24 }}>
      <h1 style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>
        会員一覧（管理画面）
      </h1>

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          flexWrap: 'wrap',
          marginBottom: 20,
        }}
      >
        <div>
          <label style={{ fontSize: 12 }}>ステータス</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{ padding: 6, borderRadius: 4, border: '1px solid #ccc' }}
          >
            <option value="">全て</option>
            <option value="active">現役</option>
            <option value="left">退会</option>
          </select>
        </div>

        <div style={{ flex: 1, minWidth: 200 }}>
          <label style={{ fontSize: 12 }}>キーワード検索</label>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="例）山田、090、sample@example.com etc..."
            style={{ width: '100%', padding: 6, border: '1px solid #ccc' }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '8px 16px',
            background: '#0070f3',
            color: 'white',
            borderRadius: 4,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          {loading ? '検索中…' : '検索'}
        </button>
      </form>

      {error && (
        <div style={{ color: 'red', marginBottom: 16 }}>{error}</div>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead style={{ background: '#f5f5f5' }}>
          <tr>
            <th style={thStyle}>ID</th>
            <th style={thStyle}>氏名</th>
            <th style={thStyle}>カナ</th>
            <th style={thStyle}>メール</th>
            <th style={thStyle}>携帯</th>
            <th style={thStyle}>ステータス</th>
            <th style={thStyle}>会員種別</th>
          </tr>
        </thead>
        <tbody>
          {members.length === 0 ? (
            <tr>
              <td colSpan={7} style={{ padding: 16, textAlign: 'center' }}>
                会員が見つかりません
              </td>
            </tr>
          ) : (
            members.map((m) => (
              <tr key={m.id}>
                <td style={tdStyle}>{m.id}</td>
                <td style={tdStyle}>{m.last_name} {m.first_name}</td>
                <td style={tdStyle}>
                  {m.last_name_kana} {m.first_name_kana}
                </td>
                <td style={tdStyle}>{m.email}</td>
                <td style={tdStyle}>{m.mobile}</td>
                <td style={tdStyle}>{m.status}</td>
                <td style={tdStyle}>{m.member_type}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

const thStyle = {
  padding: '8px 10px',
  borderBottom: '1px solid #ddd',
  textAlign: 'left',
};

const tdStyle = {
  padding: '8px 10px',
  borderBottom: '1px solid #eee',
};
