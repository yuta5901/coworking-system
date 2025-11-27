'use client';

// frontend/app/admin/layout.tsx
import React, { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  FileClock,
  DoorOpen,
  CreditCard,
  Wallet,
  AlertTriangle,
  CalendarClock,
  Settings,
  UserCog,
  BarChart3,
  LogOut,
  Menu,
  Mail,
  MessageSquare,
  MessageCircle,
  ChevronRight,
} from 'lucide-react';

type Breadcrumb = {
  label: string;
  href?: string;
};

function getPageMeta(pathname: string | null): { title: string; breadcrumbs: Breadcrumb[] } {
  const path = pathname ?? '';

  // ダッシュボード（/admin）
  if (path === '/admin' || path === '/admin/') {
    return {
      title: 'ダッシュボード',
      breadcrumbs: [{ label: 'ダッシュボード' }],
    };
  }

  // 新規会員登録（手動） /admin/members/new
  if (path === '/admin/members/new') {
    return {
      title: '新規会員登録（手動）',
      breadcrumbs: [
        { label: '会員一覧', href: '/admin/members' },
        { label: '新規会員登録（手動）' },
      ],
    };
  }

  // 会員詳細（/admin/members/[id]）
  if (path.startsWith('/admin/members/') && path !== '/admin/members') {
    return {
      title: '会員詳細',
      breadcrumbs: [
        { label: '会員一覧', href: '/admin/members' },
        { label: '会員詳細' },
      ],
    };
  }

  // 会員一覧（/admin/members）
  if (path === '/admin/members') {
    return {
      title: '会員一覧',
      breadcrumbs: [{ label: '会員一覧' }],
    };
  }

  // デフォルト（その他の管理画面）
  return {
    title: '管理画面',
    breadcrumbs: [{ label: '管理画面' }],
  };
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { title, breadcrumbs } = getPageMeta(pathname);
  const router = useRouter();

  // 固定オープン状態（ハンバーガーで切り替え）
  const [sidebarPinned, setSidebarPinned] = useState(true);
  // ホバーで一時的にオープン
  const [sidebarHover, setSidebarHover] = useState(false);

  // 実際の開閉状態：ピン留め or ホバーのどちらかが true なら「開き」
  const sidebarOpen = sidebarPinned || sidebarHover;

  return (
    <div className="h-screen flex bg-[#f5f5f7] text-gray-900 overflow-y-hidden">
      {/* 左サイドバー */}
      <aside
        onMouseEnter={() => setSidebarHover(true)}
        onMouseLeave={() => setSidebarHover(false)}
        className={`relative z-20 bg-gray-900 text-gray-100 flex flex-col transition-all duration-200 overflow-visible ${
          sidebarOpen ? 'w-64' : 'w-16'
        }`}
      >
        {/* 上部ロゴ / メニュー開閉ボタン */}
        <div className="h-14 px-3 flex items-center border-b border-gray-800 gap-2 bg-gray-900">
          <button
            type="button"
            onClick={() => setSidebarPinned((prev) => !prev)}
            className="p-1 rounded-md hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-gray-500"
          >
            {sidebarPinned ? (
              <Menu className="w-5 h-5" />
            ) : (
              <ChevronRight className="w-5 h-5" />
            )}
          </button>
          <img
            src="/logo-white.png"
            alt="work.GO ロゴ"
            className={`h-7 object-contain transition-opacity duration-150 ${
              sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        </div>

        {/* メニュー本体 */}
        <div className="flex-1 overflow-y-auto overflow-x-visible">
          <nav className="text-sm overflow-visible">
            {/* ダッシュボード */}
            <div className="mt-4">
              <button
                type="button"
                onClick={() => router.push('/admin')}
                className="flex items-center gap-2 px-5 py-2.5 text-gray-100 hover:bg-gray-800 transition-colors w-full text-left"
              >
                <LayoutDashboard className="w-4 h-4" />
                {sidebarOpen && <span>ダッシュボード</span>}
              </button>
            </div>

            {/* 会員管理 */}
            <div className={sidebarOpen ? 'mt-4' : 'mt-2'}>
              {sidebarOpen && (
                <p className="px-5 mb-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                  会員管理
                </p>
              )}

              {/* 会員一覧 */}
              <button
                type="button"
                onClick={() => router.push('/admin/members')}
                className="flex items-center gap-2 px-5 py-2.5 text-gray-100 hover:bg-gray-800 transition-colors w-full text-left"
              >
                <Users className="w-4 h-4" />
                {sidebarOpen && <span>会員一覧</span>}
              </button>

              {/* 手動会員登録 */}
              <button
                type="button"
                onClick={() => router.push('/admin/members/new')}
                className="flex items-center gap-2 px-5 py-2.5 text-gray-100 hover:bg-gray-800 transition-colors w-full text-left"
              >
                <Users className="w-4 h-4" />
                {sidebarOpen && <span>会員登録（手動）</span>}
              </button>

              {/* 利用履歴（会員別） */}
              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <FileClock className="w-4 h-4" />
                {sidebarOpen && (
                  <>
                    <span>利用履歴（会員別）</span>
                    <span className="ml-auto text-[10px] border border-gray-600 rounded-full px-1.5 py-[1px]">
                      後で
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* 入退室管理 */}
            <div className={sidebarOpen ? 'mt-6' : 'mt-2'}>
              {sidebarOpen && (
                <p className="px-5 mb-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                  入退室管理
                </p>
              )}

              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <DoorOpen className="w-4 h-4" />
                {sidebarOpen && (
                  <>
                    <span>日別入退室履歴</span>
                    <span className="ml-auto text-[10px] border border-gray-600 rounded-full px-1.5 py-[1px]">
                      後で
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* 決済・売上管理 */}
            <div className={sidebarOpen ? 'mt-6' : 'mt-2'}>
              {sidebarOpen && (
                <p className="px-5 mb-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                  決済・売上管理
                </p>
              )}

              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <CreditCard className="w-4 h-4" />
                {sidebarOpen && <span>請求情報</span>}
              </div>

              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <Wallet className="w-4 h-4" />
                {sidebarOpen && <span>入金情報</span>}
              </div>

              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <AlertTriangle className="w-4 h-4" />
                {sidebarOpen && <span>未決済一覧</span>}
              </div>

              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <BarChart3 className="w-4 h-4" />
                {sidebarOpen && <span>売上ダッシュボード</span>}
              </div>
            </div>

            {/* 予約管理 */}
            <div className={sidebarOpen ? 'mt-6' : 'mt-2'}>
              {sidebarOpen && (
                <p className="px-5 mb-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                  予約管理
                </p>
              )}

              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <CalendarClock className="w-4 h-4" />
                {sidebarOpen && <span>個室ブース予約</span>}
              </div>
            </div>

            {/* CRM */}
            <div className={sidebarOpen ? 'mt-6' : 'mt-2'}>
              {sidebarOpen && (
                <p className="px-5 mb-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                  CRM
                </p>
              )}

              {/* メール設定 */}
              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <Mail className="w-4 h-4" />
                {sidebarOpen && <span>メール設定</span>}
              </div>

              {/* SMS設定 */}
              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <MessageSquare className="w-4 h-4" />
                {sidebarOpen && <span>SMS設定</span>}
              </div>

              {/* チャット */}
              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <MessageCircle className="w-4 h-4" />
                {sidebarOpen && <span>チャット</span>}
              </div>

              {/* ユーザー分析 */}
              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <BarChart3 className="w-4 h-4" />
                {sidebarOpen && <span>ユーザー分析</span>}
              </div>
            </div>

            {/* システム設定 */}
            <div className={`${sidebarOpen ? 'mt-6' : 'mt-2'} mb-4`}>
              {sidebarOpen && (
                <p className="px-5 mb-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                  システム設定
                </p>
              )}

              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <CalendarClock className="w-4 h-4" />
                {sidebarOpen && <span>営業日設定</span>}
              </div>

              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <Settings className="w-4 h-4" />
                {sidebarOpen && <span>プラン設定</span>}
              </div>

              <div className="flex items-center gap-2 px-5 py-2.5 text-gray-500 opacity-60 cursor-not-allowed">
                <UserCog className="w-4 h-4" />
                {sidebarOpen && <span>ユーザー設定（管理者用）</span>}
              </div>
            </div>
          </nav>
        </div>

        {/* フッター（ログアウトなど） */}
        <div className="border-t border-gray-800 p-4 text-xs text-gray-400">
          <button
            type="button"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors w-full text-left"
          >
            <LogOut className="w-4 h-4" />
            {sidebarOpen && <span>ログアウト（後で実装）</span>}
          </button>
        </div>
      </aside>

      {/* 右側：各ページの中身 */}
      <main className="flex-1 h-full overflow-y-auto bg-[#f5f5f7]">
        {/* 上部ヘッダー（マイページ導線など） */}
        <header className="sticky top-0 z-30 h-14 flex items-center justify-between px-6 bg-[#f5f5f7] border-b border-gray-300">
          {/* 左側：ページタイトル＋パンくず（横並び） */}
          <div className="flex items-center gap-3">
            <h1 className="text-[18px] md:text-[20px] font-semibold text-gray-900 leading-tight">
              {title}
            </h1>
            {breadcrumbs.length > 1 && (
              <nav className="flex items-center gap-1 text-[11px] text-gray-500">
                {breadcrumbs.map((crumb, index) => (
                  <React.Fragment key={`${crumb.label}-${index}`}>
                    {index > 0 && <span>›</span>}
                    {crumb.href ? (
                      <Link
                        href={crumb.href}
                        className="hover:text-gray-700 underline-offset-2 hover:underline"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="text-gray-500">{crumb.label}</span>
                    )}
                  </React.Fragment>
                ))}
              </nav>
            )}
          </div>

          {/* 右側：マイページ＆ログイン中ユーザー表示 */}
          <div className="flex items-center gap-4 text-sm">
            <Link
              href="/admin/mypage"
              className="px-3 py-1.5 rounded-full border border-gray-400 text-gray-800 bg-white/70 hover:bg-white transition-colors"
            >
              マイページ
            </Link>

            <div className="flex items-center gap-2">
              <div className="text-right leading-tight">
                <p className="text-xs text-gray-500">ログイン中</p>
                <p className="text-xs font-medium text-gray-900">admin</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-[11px] font-medium text-white">
                AD
              </div>
            </div>
          </div>
        </header>

        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}