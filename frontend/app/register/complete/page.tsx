// app/register/complete/page.tsx
export default function RegisterCompletePage() {
  return (
    <div
      style={{
        maxWidth: 600,
        margin: '40px auto',
        padding: '24px',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' }}>
        会員登録が完了しました
      </h1>
      <p style={{ marginBottom: '12px', lineHeight: 1.6 }}>
        クレジットカード情報の登録（与信）と会員登録が正常に完了しました。
      </p>
      <p style={{ marginBottom: '24px', lineHeight: 1.6 }}>
        今後のご利用料金は、ご利用実績に応じて後日ご請求させていただきます。
      </p>

      <a
        href="/"
        style={{
          display: 'inline-block',
          padding: '10px 18px',
          borderRadius: 4,
          backgroundColor: '#0070f3',
          color: '#fff',
          textDecoration: 'none',
          fontWeight: 600,
        }}
      >
        トップページへ戻る
      </a>
    </div>
  );
}