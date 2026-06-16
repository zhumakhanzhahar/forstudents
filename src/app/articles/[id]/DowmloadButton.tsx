'use client'

export default function DownloadButton({ article }: { article: any }) {
  const handlePrint = () => {
    document.title = article.title || 'Статья'
    window.print()
  }

  return (
    <button
      onClick={handlePrint}
      className="no-print"
      style={{
        display: 'flex', alignItems: 'center', gap: 6,
        background: '#2563eb', color: '#fff', border: 'none',
        borderRadius: 8, padding: '8px 18px', fontSize: 13,
        fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
      }}
    >
      ↓ Скачать PDF
    </button>
  )
}
