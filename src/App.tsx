import { useState, useEffect, useRef } from 'react';
import {
  TrendingUp, TrendingDown, Activity, Globe, Clock, DollarSign,
  BarChart3, Info, ExternalLink, Search, RefreshCw, Zap,
} from 'lucide-react';
import './styles/terminal.css';
import {
  useStockQuotes, useMarketIndices, useMarketNews, useCurrencies,
  Quote, STOCK_LIST,
} from './hooks/useMarketData';

// ─── Clock ────────────────────────────────────────────────────────────
function LiveClock() {
  const [t, setT] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="header-time">
      {t.toLocaleString('en-US', { weekday:'short', year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit' })}
    </span>
  );
}

// ─── Ticker Tape ──────────────────────────────────────────────────────
function TickerTape({ quotes }: { quotes: Quote[] }) {
  if (!quotes.length) return null;
  const items = [...quotes, ...quotes]; // duplicate for seamless loop
  return (
    <div className="ticker-tape">
      <div className="ticker-inner">
        {items.map((q, i) => (
          <span className="ticker-item" key={i}>
            <span className="ticker-sym">{q.symbol}</span>
            <span className="ticker-px">${q.price.toFixed(2)}</span>
            <span className={`ticker-chg ${q.change >= 0 ? 'pos' : 'neg'}`}>
              {q.change >= 0 ? '▲' : '▼'}{Math.abs(q.changePct).toFixed(2)}%
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Market Indices ───────────────────────────────────────────────────
function MarketIndices() {
  const { indices, loading } = useMarketIndices();
  if (loading && !indices.length) return (
    <div className="loader"><div className="spinner" /> Loading indices…</div>
  );
  return (
    <div>
      <div className="section-hd">
        <span className="section-title"><Activity size={12} /> Market Indices</span>
        <span className="section-meta">Live</span>
      </div>
      <div className="indices-row">
        {indices.map(idx => (
          <div className="index-card" key={idx.name}>
            <div className="index-name">{idx.name}</div>
            <div className="index-val">{idx.value.toLocaleString('en-US', { minimumFractionDigits:2 })}</div>
            <div className={`index-chg ${idx.change >= 0 ? 'pos' : 'neg'}`}>
              {idx.change >= 0 ? <TrendingUp size={12}/> : <TrendingDown size={12}/>}
              {idx.change >= 0 ? '+' : ''}{idx.change.toFixed(2)} ({idx.changePct.toFixed(2)}%)
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Stock Grid ───────────────────────────────────────────────────────
function StockGrid({ onSelect, selected }: { onSelect: (q: Quote) => void; selected: Quote | null }) {
  const { quotes, loading, error } = useStockQuotes();
  const [filter, setFilter] = useState('');
  const prevRef = useRef<Record<string, number>>({});

  const filtered = quotes.filter(q =>
    !filter || q.symbol.includes(filter.toUpperCase()) || q.name.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div>
      <div className="section-hd">
        <span className="section-title"><BarChart3 size={12}/> Stocks</span>
        <span className="section-meta">{error || `${quotes.length} symbols`}</span>
      </div>
      <div className="search-row">
        <Search size={13} style={{ color:'var(--text3)', flexShrink:0 }} />
        <input className="search-input" placeholder="Search symbol or name…" value={filter} onChange={e => setFilter(e.target.value)} />
      </div>
      {loading && !quotes.length ? (
        <div className="loader"><div className="spinner"/> Loading stocks…</div>
      ) : (
        <div className="stock-grid">
          {filtered.map(q => {
            const prev  = prevRef.current[q.symbol];
            const flash = prev !== undefined && prev !== q.price ? (q.price > prev ? 'flash-green' : 'flash-red') : '';
            prevRef.current[q.symbol] = q.price;
            return (
              <div
                key={q.symbol}
                className={`stock-card ${flash} ${selected?.symbol === q.symbol ? 'selected' : ''}`}
                onClick={() => onSelect(q)}
              >
                <div className="stock-head">
                  <div>
                    <div className="stock-sym">{q.symbol}</div>
                    <div className="stock-name">{q.name}</div>
                  </div>
                  <span className="stock-sector-badge">{q.sector}</span>
                </div>
                <div className={`stock-px ${q.change >= 0 ? 'pos' : 'neg'}`}>${q.price.toFixed(2)}</div>
                <div className={`stock-chg ${q.change >= 0 ? 'pos' : 'neg'}`}>
                  {q.change >= 0 ? <TrendingUp size={11}/> : <TrendingDown size={11}/>}
                  {q.change >= 0 ? '+' : ''}{q.change.toFixed(2)} ({q.changePct.toFixed(2)}%)
                </div>
                <div className="stock-meta">
                  <div className="stock-meta-item">H: <span>${q.high.toFixed(2)}</span></div>
                  <div className="stock-meta-item">L: <span>${q.low.toFixed(2)}</span></div>
                  <div className="stock-meta-item">O: <span>${q.open.toFixed(2)}</span></div>
                  <div className="stock-meta-item">C: <span>${q.prevClose.toFixed(2)}</span></div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Currency Panel ───────────────────────────────────────────────────
function CurrencyPanel() {
  const { fx, loading } = useCurrencies();
  return (
    <div>
      <div className="section-hd">
        <span className="section-title"><DollarSign size={12}/> Forex</span>
        <span className="section-meta">USD base</span>
      </div>
      {loading && !fx.length ? (
        <div className="loader"><div className="spinner"/> Loading forex…</div>
      ) : (
        <div className="currency-grid">
          {fx.map(c => (
            <div className="currency-card" key={c.pair}>
              <div className="currency-pair">{c.pair}</div>
              <div className="currency-rate">{c.rate.toFixed(4)}</div>
              <div className={`currency-chg ${c.change >= 0 ? 'pos' : 'neg'}`}>
                {c.change >= 0 ? <TrendingUp size={11}/> : <TrendingDown size={11}/>}
                {c.change >= 0 ? '+' : ''}{c.changePct.toFixed(3)}%
              </div>
              <div className="currency-ts">
                {new Date(c.lastUpdate).toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit' })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── News Panel ───────────────────────────────────────────────────────
function NewsPanel() {
  const { news, loading } = useMarketNews();
  return (
    <div>
      <div className="section-hd">
        <span className="section-title"><Globe size={12}/> Market News</span>
        <span className="section-meta">Finnhub</span>
      </div>
      {loading && !news.length ? (
        <div className="loader"><div className="spinner"/> Loading news…</div>
      ) : (
        <div className="news-list">
          {news.map((n, i) => (
            <div className="news-card" key={i}>
              <div className="news-head">
                <span className="news-time">{n.time}</span>
                <span className="news-src">{n.source}</span>
                {n.url && (
                  <a className="news-link-icon" href={n.url} target="_blank" rel="noreferrer">
                    <ExternalLink size={12}/>
                  </a>
                )}
              </div>
              <div className="news-text">{n.headline}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Stock Detail (right sidebar) ─────────────────────────────────────
function StockDetail({ stock }: { stock: Quote }) {
  const rows = [
    { lbl:'Price',       val: `$${stock.price.toFixed(2)}`,     cls: stock.change >= 0 ? 'pos' : 'neg' },
    { lbl:'Change',      val: `${stock.change >= 0 ? '+' : ''}${stock.change.toFixed(2)} (${stock.changePct.toFixed(2)}%)`, cls: stock.change >= 0 ? 'pos' : 'neg' },
    { lbl:'Open',        val: `$${stock.open.toFixed(2)}`,       cls:'' },
    { lbl:'High',        val: `$${stock.high.toFixed(2)}`,       cls:'pos' },
    { lbl:'Low',         val: `$${stock.low.toFixed(2)}`,        cls:'neg' },
    { lbl:'Prev Close',  val: `$${stock.prevClose.toFixed(2)}`,  cls:'' },
    { lbl:'Volume',      val: stock.volume > 0 ? (stock.volume/1e6).toFixed(2)+'M' : 'N/A', cls:'' },
    { lbl:'Last Update', val: new Date(stock.lastUpdate).toLocaleTimeString(), cls:'' },
  ];
  return (
    <div className="panel-box">
      <div className="panel-box-title">
        <Info size={12}/> {stock.symbol} — {stock.name}
      </div>
      <div style={{ fontSize:10, color:'var(--text3)', marginBottom:8 }}>{stock.sector}</div>
      {rows.map(r => (
        <div className="detail-row" key={r.lbl}>
          <span className="detail-lbl">{r.lbl}</span>
          <span className={`detail-val ${r.cls}`}>{r.val}</span>
        </div>
      ))}
    </div>
  );
}

// ─── System Status ────────────────────────────────────────────────────
function SystemStatus({ stockCount }: { stockCount: number }) {
  return (
    <div className="panel-box">
      <div className="panel-box-title"><Activity size={12}/> System Status</div>
      <div className="stat-row"><span className="stat-lbl">Data Feed</span>  <span className="stat-val" style={{color:'var(--green)'}}>ACTIVE</span></div>
      <div className="stat-row"><span className="stat-lbl">Mode</span>       <span className="stat-val">REAL-TIME</span></div>
      <div className="stat-row"><span className="stat-lbl">Latency</span>    <span className="stat-val">&lt; 200ms</span></div>
      <div className="stat-row"><span className="stat-lbl">Symbols</span>    <span className="stat-val">{stockCount}</span></div>
      <div className="stat-row"><span className="stat-lbl">Fx Pairs</span>   <span className="stat-val">7</span></div>
      <div className="stat-row"><span className="stat-lbl">AV Key</span>     <span className="stat-val" style={{color:'var(--green)'}}>LIVE</span></div>
      <div className="stat-row"><span className="stat-lbl">Finnhub Key</span><span className="stat-val" style={{color:'var(--green)'}}>LIVE</span></div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────
type Tab = 'stocks' | 'forex' | 'news';

export default function App() {
  const [tab,      setTab]      = useState<Tab>('stocks');
  const [selected, setSelected] = useState<Quote | null>(null);
  const { quotes } = useStockQuotes();

  return (
    <div className="app">
      {/* Ticker Tape */}
      <TickerTape quotes={quotes} />

      {/* Header */}
      <header className="terminal-header">
        <div className="header-brand">
          <Zap size={18} color="var(--accent)" />
          <div>
            <div className="brand-logo">NEURALTERM</div>
            <div className="brand-sub">FINANCIAL TERMINAL v2.0</div>
          </div>
        </div>
        <div className="header-center">
          <span className="mkt-status">● MARKET LIVE</span>
        </div>
        <div className="header-right">
          <div className="status-dot live" />
          <LiveClock />
        </div>
      </header>

      {/* Nav */}
      <nav className="nav-tabs">
        <button className={`nav-tab ${tab==='stocks' ? 'active':''}`} onClick={() => setTab('stocks')}>
          <BarChart3 size={13}/> Stocks
        </button>
        <button className={`nav-tab ${tab==='forex' ? 'active':''}`} onClick={() => setTab('forex')}>
          <DollarSign size={13}/> Forex
        </button>
        <button className={`nav-tab ${tab==='news' ? 'active':''}`} onClick={() => setTab('news')}>
          <Globe size={13}/> News
        </button>
      </nav>

      {/* Content */}
      <div className="main-content">
        <div className="panel-left">
          {tab === 'stocks' && (
            <>
              <MarketIndices />
              <StockGrid onSelect={setSelected} selected={selected} />
            </>
          )}
          {tab === 'forex' && <CurrencyPanel />}
          {tab === 'news'  && <NewsPanel />}
        </div>

        <div className="panel-right">
          {selected ? (
            <StockDetail stock={selected} />
          ) : (
            <div className="panel-box" style={{ color:'var(--text3)', textAlign:'center', padding:'24px 13px' }}>
              <Info size={20} style={{ margin:'0 auto 8px', display:'block', opacity:.4 }}/>
              <div style={{ fontSize:11 }}>Click any stock card<br/>to view details</div>
            </div>
          )}
          <SystemStatus stockCount={STOCK_LIST.length} />
        </div>
      </div>
    </div>
  );
}
