'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

type Member = {
  id: number;
  last_name: string;
  first_name: string;
  last_name_kana: string;
  first_name_kana: string;
  email: string;
  mobile: string;
  status: string;
  member_type: string;
  postal_code?: string | null;
  prefecture?: string | null;
  city?: string | null;
  address?: string | null;
  building?: string | null;
  first_visit_date?: string | null;
  registered_at?: string | null;
  left_at?: string | null;
};

const STATUS_OPTIONS: { label: string; value: 'all' | 'active' | 'retired' }[] = [
  { label: 'すべて', value: 'all' },
  { label: 'active', value: 'active' },
  { label: 'retired', value: 'retired' },
];

const MEMBER_TYPE_OPTIONS: { label: string; value: 'all' | 'normal' | 'limit' }[] = [
  { label: 'すべて', value: 'all' },
  { label: 'normal', value: 'normal' },
  { label: 'limit', value: 'limit' },
];

const PAGE_SIZE_OPTIONS = [10, 50, 100];

export default function AdminMembersPage() {
  const router = useRouter();

  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] =
    useState<'all' | 'active' | 'retired'>('all');
  const [memberTypeFilter, setMemberTypeFilter] =
    useState<'all' | 'normal' | 'limit'>('all');
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [idSortAsc, setIdSortAsc] = useState<boolean>(true);

  useEffect(() => {
    const fetchMembers = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('http://127.0.0.1:8001/api/members');
        if (!res.ok) {
          throw new Error(`Failed to fetch members: ${res.status}`);
        }
        const data = await res.json();
        setMembers(data.members ?? []);
      } catch (e: any) {
        console.error(e);
        setError(e.message ?? '会員情報の取得に失敗しました');
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, []);

  const handleSearch = () => {
    setKeyword(keywordInput.trim());
    setCurrentPage(1);
  };

  const filteredAndSortedMembers = useMemo(() => {
    let list = [...members];

    if (keyword) {
      const lower = keyword.toLowerCase();
      list = list.filter((m) => {
        const fullName = `${m.last_name ?? ''}${m.first_name ?? ''}`;
        const fullKana = `${m.last_name_kana ?? ''}${m.first_name_kana ?? ''}`;
        return (
          fullName.includes(keyword) ||
          fullKana.includes(keyword) ||
          (m.email ?? '').toLowerCase().includes(lower) ||
          (m.mobile ?? '').includes(keyword)
        );
      });
    }

    if (statusFilter !== 'all') {
      list = list.filter((m) => m.status === statusFilter);
    }

    if (memberTypeFilter !== 'all') {
      list = list.filter((m) => m.member_type === memberTypeFilter);
    }

    list.sort((a, b) => (idSortAsc ? a.id - b.id : b.id - a.id));
    return list;
  }, [members, keyword, statusFilter, memberTypeFilter, idSortAsc]);

  const totalCount = filteredAndSortedMembers.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedMembers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return filteredAndSortedMembers.slice(start, end);
  }, [filteredAndSortedMembers, currentPage, pageSize]);

  const startIndex = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(totalCount, currentPage * pageSize);

  const handleRowClick = (id: number) => {
    router.push(`/admin/members/${id}`);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f5f5f7', // ← Appleっぽい明るいグレー
        color: '#111827',
        padding: '32px 24px',
        boxSizing: 'border-box',
        fontFamily:
          'system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>

        {/* 検索エリア ＋ 新規会員登録ボタン */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            marginBottom: 16,
          }}
        >
          {/* 左側：検索ボックス群 */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              gap: 12,
              alignItems: 'center',
            }}
          >
            <input
              type="text"
              placeholder="氏名・フリガナ・メール・電話番号などで検索"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearch();
                }
              }}
              style={{
                flex: 1,
                padding: '10px 16px',
                borderRadius: 9999,
                border: '1px solid #d1d5db',
                outline: 'none',
                background: '#ffffff',
                color: '#111827',
                fontSize: 14,
              }}
            />

            {/* ステータス絞り込み */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | 'active' | 'retired');
                setCurrentPage(1);
              }}
              style={{
                padding: '10px 12px',
                borderRadius: 9999,
                border: '1px solid #d1d5db',
                background: '#ffffff',
                color: '#111827',
                fontSize: 14,
              }}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {/* 会員種別絞り込み */}
            <select
              value={memberTypeFilter}
              onChange={(e) => {
                setMemberTypeFilter(
                  e.target.value as 'all' | 'normal' | 'limit',
                );
                setCurrentPage(1);
              }}
              style={{
                padding: '10px 12px',
                borderRadius: 9999,
                border: '1px solid #d1d5db',
                background: '#ffffff',
                color: '#111827',
                fontSize: 14,
              }}
            >
              {MEMBER_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSearch}
              style={{
                padding: '10px 20px',
                borderRadius: 9999,
                border: 'none',
                background: '#2563eb',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              検索
            </button>
          </div>

          {/* 右側：新規会員登録ボタン */}
          <button
            type="button"
            onClick={() => router.push('/admin/members/new')}
            style={{
              padding: '10px 18px',
              borderRadius: 9999,
              border: '1px solid #d1d5db',
              background: '#ffffff',
              color: '#111827',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
            }}
          >
            ＋ 新規会員登録（手動）
          </button>
        </div>

        {/* 検索結果情報 & 表示件数・ページネーション */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
            fontSize: 13,
            color: '#4b5563',
          }}
        >
          <div>
            検索結果:{' '}
            <span style={{ fontWeight: 600 }}>{totalCount}</span>
            件中{' '}
            <span style={{ fontWeight: 600 }}>
              {startIndex}〜{endIndex}
            </span>
            件を表示（ページ {currentPage} / {totalPages}）
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>表示件数</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  const size = Number(e.target.value);
                  setPageSize(size);
                  setCurrentPage(1);
                }}
                style={{
                  padding: '6px 10px',
                  borderRadius: 9999,
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  color: '#111827',
                  fontSize: 13,
                }}
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size}件
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                style={{
                  padding: '6px 12px',
                  borderRadius: 9999,
                  border: '1px solid #d1d5db',
                  background: currentPage <= 1 ? '#e5e7eb' : '#d1d5db',
                  color: '#374151',
                  cursor: currentPage <= 1 ? 'not-allowed' : 'pointer',
                  fontSize: 13,
                }}
              >
                前へ
              </button>
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage >= totalPages}
                style={{
                  padding: '6px 12px',
                  borderRadius: 9999,
                  border: '1px solid #d1d5db',
                  background: currentPage >= totalPages ? '#e5e7eb' : '#d1d5db',
                  color: '#374151',
                  cursor:
                    currentPage >= totalPages ? 'not-allowed' : 'pointer',
                  fontSize: 13,
                }}
              >
                次へ
              </button>
            </div>
          </div>
        </div>

        {/* 一覧テーブル */}
        <div
          style={{
            borderRadius: 16,
            overflow: 'hidden',
            border: '1px solid #e5e7eb',
            background: '#ffffff', // ← テーブルの箱も白に
          }}
        >
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: 14,
            }}
          >
            <thead>
              <tr style={{ background: '#f9fafb', color: '#111827' }}>
                <th
                  style={thStyle}
                  onClick={() => setIdSortAsc((prev) => !prev)}
                >
                  <span style={{ cursor: 'pointer', userSelect: 'none' }}>
                    ID {idSortAsc ? '▲' : '▼'}
                  </span>
                </th>
                <th style={thStyle}>氏名</th>
                <th style={thStyle}>フリガナ</th>
                <th style={thStyle}>メール</th>
                <th style={thStyle}>携帯</th>
                <th style={thStyle}>ステータス</th>
                <th style={thStyle}>会員種別</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} style={tdStyle}>
                    読み込み中...
                  </td>
                </tr>
              )}
              {error && !loading && (
                <tr>
                  <td colSpan={7} style={{ ...tdStyle, color: '#fca5a5' }}>
                    {error}
                  </td>
                </tr>
              )}
              {!loading && !error && paginatedMembers.length === 0 && (
                <tr>
                  <td colSpan={7} style={tdStyle}>
                    該当する会員がいません。
                  </td>
                </tr>
              )}
              {!loading &&
                !error &&
                paginatedMembers.map((m) => (
                  <tr
                    key={m.id}
                    onClick={() => handleRowClick(m.id)}
                    className="member-row"
                    style={{
                      ...rowStyle,
                    }}
                  >
                    <td style={tdStyle}>{m.id}</td>
                    <td style={tdStyle}>
                      {m.last_name} {m.first_name}
                    </td>
                    <td style={tdStyle}>
                      {m.last_name_kana} {m.first_name_kana}
                    </td>
                    <td style={tdStyle}>{m.email}</td>
                    <td style={tdStyle}>{m.mobile}</td>
                    <td style={tdStyle}>{m.status}</td>
                    <td style={tdStyle}>{m.member_type}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  padding: '10px 12px',
  borderBottom: '1px solid #e5e7eb',
  textAlign: 'left',
  fontWeight: 600,
  fontSize: 13,
};

const tdBase: React.CSSProperties = {
  padding: '10px 12px',
  borderBottom: '1px solid #f3f4f6',
  fontSize: 14,
};

const tdStyle: React.CSSProperties = {
  ...tdBase,
  color: '#374151',
};

const rowStyle: React.CSSProperties = {
  background: '#ffffff',
  cursor: 'pointer',
  transition: 'background 120ms ease',
};