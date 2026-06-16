'use client'

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        background: '#1A1512', color: 'white', border: 'none',
        borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 600,
        cursor: 'pointer', fontFamily: 'inherit', marginTop: 16
      }}
    >
      ↓ Скачать PDF
    </button>
  )
}