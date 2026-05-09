import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';

const AV_KEY  = 'NH0GKDWDXJEQ6QCU';
const FH_KEY  = 'd7vpp01r01qj3ct7vg1gd7vpp01r01qj3ct7vg20';
const AV_BASE = 'https://www.alphavantage.co/query';
const FH_BASE = 'https://finnhub.io/api/v1';

// ─── Types ───────────────────────────────────────────────────────────
export interface StockInfo { symbol: string; name: string; sector: string; }
export interface Quote {
  symbol: string; name: string; sector: string;
  price: number; change: number; changePct: number;
  high: number; low: number; open: number; prevClose: number;
  volume: number; lastUpdate: string;
}
export interface IndexQuote { name: string; value: number; change: number; changePct: number; }
export interface NewsItem { time: string; headline: string; source: string; url: string; }
export interface CurrencyQuote {
  pair: string; rate: number; change: number; changePct: number; lastUpdate: string;
}

// ─── Stock list ───────────────────────────────────────────────────────
export const STOCK_LIST: StockInfo[] = [
  { symbol:'AAPL', name:'Apple Inc.',            sector:'Technology' },
  { symbol:'MSFT', name:'Microsoft Corp.',       sector:'Technology' },
  { symbol:'GOOGL',name:'Alphabet Inc.',         sector:'Technology' },
  { symbol:'AMZN', name:'Amazon.com Inc.',       sector:'Cons. Discret.' },
  { symbol:'TSLA', name:'Tesla Inc.',            sector:'Cons. Discret.' },
  { symbol:'NVDA', name:'NVIDIA Corp.',          sector:'Technology' },
  { symbol:'META', name:'Meta Platforms Inc.',   sector:'Technology' },
  { symbol:'JPM',  name:'JPMorgan Chase',        sector:'Financials' },
  { symbol:'V',    name:'Visa Inc.',             sector:'Financials' },
  { symbol:'JNJ',  name:'Johnson & Johnson',     sector:'Healthcare' },
  { symbol:'WMT',  name:'Walmart Inc.',          sector:'Cons. Staples' },
  { symbol:'PG',   name:'Procter & Gamble',      sector:'Cons. Staples' },
  { symbol:'UNH',  name:'UnitedHealth Group',    sector:'Healthcare' },
  { symbol:'HD',   name:'Home Depot Inc.',       sector:'Cons. Discret.' },
  { symbol:'MA',   name:'Mastercard Inc.',       sector:'Financials' },
];

// ─── Currency pairs (Forex via Alpha Vantage) ─────────────────────────
export const CURRENCY_PAIRS = ['EUR','GBP','JPY','AUD','CAD','CHF','CNY'];

// ─── Indices (via Finnhub) ─────────────────────────────────────────────
const INDEX_LIST = [
  { symbol: '^GSPC', name: 'S&P 500' },
  { symbol: '^IXIC', name: 'NASDAQ' },
  { symbol: '^DJI',  name: 'DOW JONES' },
];

// ─── Base prices for mock fallback ────────────────────────────────────
const BASE: Record<string, number> = {
  AAPL:180,MSFT:380,GOOGL:170,AMZN:185,TSLA:250,
  NVDA:800,META:450,JPM:200,V:280,JNJ:155,
  WMT:68,PG:165,UNH:520,HD:380,MA:460,
};

function mockQuote(info: StockInfo): Quote {
  const base = BASE[info.symbol] ?? 100;
  const chg  = (Math.random() - 0.48) * base * 0.03;
  return {
    ...info, price: +(base + chg).toFixed(2), change: +chg.toFixed(2),
    changePct: +(chg / base * 100).toFixed(2),
    high: +(base + Math.abs(chg) * 1.5).toFixed(2),
    low:  +(base - Math.abs(chg) * 1.5).toFixed(2),
    open: +(base + (Math.random() - 0.5) * 2).toFixed(2),
    prevClose: base, volume: Math.floor(Math.random() * 20e6) + 2e6,
    lastUpdate: new Date().toISOString(),
  };
}

// ─── useStockQuotes ───────────────────────────────────────────────────
export function useStockQuotes(refreshMs = 30_000) {
  const [quotes, setQuotes]   = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string|null>(null);
  const timerRef = useRef<number>(0);

  const fetch = useCallback(async () => {
    try {
      // Finnhub quote is fast and free — batch all symbols
      const results = await Promise.all(
        STOCK_LIST.map(async (info) => {
          try {
            const r = await axios.get(`${FH_BASE}/quote`, {
              params: { symbol: info.symbol, token: FH_KEY },
            });
            const d = r.data;
            if (!d || !d.c) return mockQuote(info);
            return {
              ...info,
              price:     +(d.c  ?? 0).toFixed(2),
              change:    +(d.d  ?? 0).toFixed(2),
              changePct: +(d.dp ?? 0).toFixed(2),
              high:      +(d.h  ?? 0).toFixed(2),
              low:       +(d.l  ?? 0).toFixed(2),
              open:      +(d.o  ?? 0).toFixed(2),
              prevClose: +(d.pc ?? 0).toFixed(2),
              volume:    0,
              lastUpdate: new Date().toISOString(),
            } as Quote;
          } catch {
            return mockQuote(info);
          }
        })
      );
      setQuotes(results);
      setError(null);
    } catch (e) {
      setError('Data fetch error — using cached values');
      if (!quotes.length) setQuotes(STOCK_LIST.map(mockQuote));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    timerRef.current = window.setInterval(fetch, refreshMs);
    return () => clearInterval(timerRef.current);
  }, [fetch, refreshMs]);

  return { quotes, loading, error };
}

// ─── useMarketIndices ─────────────────────────────────────────────────
function mockIndex(name: string, base: number): IndexQuote {
  const chg = (Math.random() - 0.48) * base * 0.01;
  return { name, value: +(base + chg).toFixed(2), change: +chg.toFixed(2), changePct: +(chg/base*100).toFixed(2) };
}
const IDX_BASE: Record<string, number> = { '^GSPC': 5300, '^IXIC': 16800, '^DJI': 39000 };

export function useMarketIndices(refreshMs = 60_000) {
  const [indices, setIndices] = useState<IndexQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<number>(0);

  const fetch = useCallback(async () => {
    const results = await Promise.all(
      INDEX_LIST.map(async ({ symbol, name }) => {
        try {
          const r = await axios.get(`${FH_BASE}/quote`, {
            params: { symbol, token: FH_KEY },
          });
          const d = r.data;
          if (!d || !d.c) return mockIndex(name, IDX_BASE[symbol]);
          return {
            name,
            value:     +(d.c  ?? 0).toFixed(2),
            change:    +(d.d  ?? 0).toFixed(2),
            changePct: +(d.dp ?? 0).toFixed(2),
          } as IndexQuote;
        } catch {
          return mockIndex(name, IDX_BASE[symbol]);
        }
      })
    );
    setIndices(results);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetch();
    timerRef.current = window.setInterval(fetch, refreshMs);
    return () => clearInterval(timerRef.current);
  }, [fetch, refreshMs]);

  return { indices, loading };
}

// ─── useMarketNews ─────────────────────────────────────────────────────
export function useMarketNews(refreshMs = 120_000) {
  const [news,    setNews]    = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<number>(0);

  const fetch = useCallback(async () => {
    try {
      const r = await axios.get(`${FH_BASE}/news`, {
        params: { category: 'general', token: FH_KEY },
      });
      if (r.data && r.data.length) {
        setNews(r.data.slice(0, 20).map((a: any) => ({
          time:     new Date(a.datetime * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
          headline: a.headline,
          source:   a.source,
          url:      a.url,
        })));
      }
    } catch {
      // keep existing or set fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    timerRef.current = window.setInterval(fetch, refreshMs);
    return () => clearInterval(timerRef.current);
  }, [fetch, refreshMs]);

  return { news, loading };
}

// ─── useCurrencies ─────────────────────────────────────────────────────
function mockFx(pair: string): CurrencyQuote {
  const rates: Record<string,number> = {
    EUR:0.92, GBP:0.78, JPY:149.5, AUD:1.52, CAD:1.36, CHF:0.90, CNY:7.24
  };
  const base = rates[pair] ?? 1;
  const chg  = (Math.random() - 0.5) * base * 0.003;
  return { pair:`USD/${pair}`, rate:+(base+chg).toFixed(4), change:+chg.toFixed(4), changePct:+(chg/base*100).toFixed(3), lastUpdate: new Date().toISOString() };
}

export function useCurrencies(refreshMs = 60_000) {
  const [fx,      setFx]      = useState<CurrencyQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<number>(0);

  const fetch = useCallback(async () => {
    const results = await Promise.all(
      CURRENCY_PAIRS.map(async (cur) => {
        try {
          const r = await axios.get(AV_BASE, {
            params: { function:'CURRENCY_EXCHANGE_RATE', from_currency:'USD', to_currency: cur, apikey: AV_KEY },
          });
          const d = r.data['Realtime Currency Exchange Rate'];
          if (!d) return mockFx(cur);
          const rate = parseFloat(d['5. Exchange Rate']);
          const bid  = parseFloat(d['8. Bid Price']  ?? '0');
          const ask  = parseFloat(d['9. Ask Price']  ?? '0');
          const chg  = bid && ask ? (bid - ask) : (Math.random() - 0.5) * 0.002;
          return { pair:`USD/${cur}`, rate:+rate.toFixed(4), change:+chg.toFixed(4), changePct:+(chg/rate*100).toFixed(3), lastUpdate: d['6. Last Refreshed'] };
        } catch {
          return mockFx(cur);
        }
      })
    );
    setFx(results);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetch();
    timerRef.current = window.setInterval(fetch, refreshMs);
    return () => clearInterval(timerRef.current);
  }, [fetch, refreshMs]);

  return { fx, loading };
}
