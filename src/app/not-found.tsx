import Link from 'next/link';

import { Screen } from '@/components/layout/Screen';

export default function NotFound() {
  return (
    <Screen>
      <div style={{ padding: '60px 20px 80px' }}>
        <p style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '0.16em', color: '#7FE9FF' }}>404</p>
        <h1
          style={{
            marginTop: 14,
            fontFamily: "'Space Grotesk', Inter, sans-serif",
            fontWeight: 600,
            fontSize: 32,
            lineHeight: 1.04,
            letterSpacing: '-0.03em',
          }}
        >
          That page
          <br />
          is not here.
        </h1>
        <p style={{ marginTop: 14, fontSize: 14, lineHeight: 1.6, color: '#B6C2D4' }}>
          The link may be old, or the project may not be published yet.
        </p>
        <p style={{ marginTop: 20, display: 'flex', gap: 14, fontSize: 14, fontWeight: 600 }}>
          <Link href="/">Home</Link>
          <Link href="/services">Services</Link>
          <Link href="/order">Order a service</Link>
        </p>
      </div>
    </Screen>
  );
}
