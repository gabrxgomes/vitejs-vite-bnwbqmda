import { useState } from 'react';
import reactLogo from './assets/react.svg';
import viteLogo from '/vite.svg';
import './App.css';

function App() {
  const [priceUSD, setPriceUSD] = useState(null);
  const [priceBRL, setPriceBRL] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const nfUSD = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  });
  const nfBRL = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  async function fetchBinance(symbol) {
    const r = await fetch(
      `https://api.binance.com/api/v3/ticker/price?symbol=${symbol}`
    );
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    return parseFloat(data.price);
  }

  async function getSolPrices() {
    try {
      setLoading(true);
      setErr(null);

      const usd = await fetchBinance('SOLUSDT');
      setPriceUSD(usd);

      // tenta BRL; se não existir o par, ignora
      try {
        const brl = await fetchBinance('SOLBRL');
        setPriceBRL(brl);
      } catch {
        setPriceBRL(null);
      }

      setLastUpdated(new Date());
    } catch (e) {
      setErr(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank" rel="noreferrer">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank" rel="noreferrer">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>

      <h1>Vite + React</h1>

      <div className="card">
        <button onClick={getSolPrices} disabled={loading}>
          {loading ? 'Buscando...' : 'Puxar cotação da SOL'}
        </button>

        {err && (
          <p style={{ color: 'tomato', marginTop: 8 }}>
            Erro ao buscar preço: {err}
          </p>
        )}

        {(priceUSD != null || priceBRL != null) && (
          <div style={{ marginTop: 12 }}>
            <strong>Solana (SOL)</strong>
            {priceUSD != null && <div>USDT: {nfUSD.format(priceUSD)}</div>}
            {priceBRL != null && <div>BRL: {nfBRL.format(priceBRL)}</div>}
            {lastUpdated && (
              <small style={{ display: 'block', marginTop: 6, opacity: 0.7 }}>
                Atualizado em {lastUpdated.toLocaleString('pt-BR')}
              </small>
            )}
          </div>
        )}

        <p style={{ marginTop: 16 }}>
          Edit <code>src/App.jsx</code> and save to test HMR
        </p>
      </div>

      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  );
}

export default App;
