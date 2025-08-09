import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import '../moviecss/PopularMovies.css';

const IMG_BASE = 'https://image.tmdb.org/t/p';
const POSTER_SIZE = 'w342';
const FALLBACK_IMG =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="342" height="513"><rect width="100%" height="100%" fill="%23eee"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="18" fill="%23999">No Image</text></svg>';

export default function PopularMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let cancelled = false;
    axios.get('/api/movie/popular')
      .then(({ data }) => {
        if (cancelled) return;
        const payload = typeof data === 'string' ? JSON.parse(data) : data;
        setMovies(Array.isArray(payload?.results) ? payload.results : []);
      })
      .catch((e) => !cancelled && setErr(e.message ?? 'unknown error'))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, []);

  if (err) return <div className="container"><p className="error">에러: {err}</p></div>;

  return (
    <div className="container">
      <h1 className="page-title">인기 영화</h1>

      {loading ? (
        <div className="grid">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="movie-card skeleton" />
          ))}
        </div>
      ) : (
        <div className="grid">
          {movies.map((m) => {
            const img = buildPosterUrl(m?.poster_path) || FALLBACK_IMG;
            const rating = typeof m?.vote_average === 'number' ? m.vote_average.toFixed(1) : '0.0';
            return (
              <Link to={`/movie/${m.id}`} className="movie-card linklike" key={m.id} title={m?.title || ''}>
                <div className="poster-wrap">
                  <img
                    src={img}
                    alt={m?.title || 'poster'}
                    loading="lazy"
                    onError={(e) => { if (e.currentTarget.src !== FALLBACK_IMG) e.currentTarget.src = FALLBACK_IMG; }}
                  />
                  <span className="badge rating" aria-label="평점">{rating}</span>
                </div>
                <div className="card-body">
                  <h2 className="title">{m?.title || '제목 미상'}</h2>
                  <div className="meta">
                    <span className="chip">{formatDate(m?.release_date)}</span>
                    {m?.original_language && <span className="chip ghost">{m.original_language.toUpperCase()}</span>}
                  </div>
                  <p className="overview">{truncateText(m?.overview || '설명이 없습니다.', 140)}</p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function buildPosterUrl(path) {
  if (!path) return '';
  const clean = String(path).startsWith('/') ? path.slice(1) : String(path);
  return `${IMG_BASE}/${POSTER_SIZE}/${clean}`;
}
function formatDate(iso) {
  if (!iso) return '개봉일 미정';
  const d = new Date(iso); if (Number.isNaN(d.getTime())) return iso;
  return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
}
function truncateText(t, max=150){ return !t || t.length<=max ? (t||'') : `${t.slice(0,max).trim()}…`; }
