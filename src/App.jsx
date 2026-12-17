import './styles/global.css';

export default function App() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          padding: '16px 24px',
          background: 'rgba(16, 19, 26, 0.78)',
          backdropFilter: 'blur(18px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #e6006a, #027c7d)',
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 800,
                fontSize: '14px',
                color: '#fff',
              }}
            >
              BB
            </span>
            <span
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 800,
                fontSize: '20px',
                letterSpacing: '-0.02em',
                color: '#fff',
              }}
            >
              BEST<span style={{ color: '#e6006a' }}>BOOST</span>
            </span>
          </div>

          <span
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: '#04a8aa',
              background: 'rgba(2, 124, 125, 0.15)',
              border: '1px solid rgba(2, 124, 125, 0.4)',
              padding: '6px 12px',
              borderRadius: '999px',
            }}
          >
            Lab 1 • Initial Setup
          </span>
        </div>
      </header>

      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          color: '#9ca3af',
        }}
      >
        Проект «Best Boost» успешно инициализирован.
      </main>
    </div>
  );
}
