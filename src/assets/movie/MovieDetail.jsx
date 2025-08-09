import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import ReviewSection from './ReviewSection.jsx'; // ✅ 같은 폴더니까 이렇게
import '../moviecss/MovieDetail.css';

const IMG_BASE = 'https://image.tmdb.org/t/p';
const POSTER_SIZE = 'w342';
const BACKDROP_SIZE = 'w1280';
const FALLBACK_IMG =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="342" height="513"><rect width="100%" height="100%" fill="%23eee"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="18" fill="%23999">No Image</text></svg>';

export default function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await axios.get(`/api/movie/${id}`);
        if (cancelled) return;
        setMovie(typeof data === 'string' ? JSON.parse(data) : data);
      } catch (e) {
        if (!cancelled) setErr(e?.message || 'failed to load');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) return <div className="detail-container"><div className="detail-skel" /></div>;
  if (err) return <div className="detail-container"><p className="error">에러: {err}</p></div>;
  if (!movie) return null;

  const poster = buildImg(movie.poster_path, POSTER_SIZE) || FALLBACK_IMG;
  const backdrop = buildImg(movie.backdrop_path, BACKDROP_SIZE);
  const genres = (movie.genres?.map(g => g.name) || []).join(' · ');
  const runtime = movie.runtime ? `${movie.runtime}분` : '';
  const lang = movie.original_language?.toUpperCase();
  const date = formatDate(movie.release_date);

  return (
    <div className="detail-container">
      {backdrop && <div className="backdrop" style={{ backgroundImage: `url(${backdrop})` }} />}
      <div className="detail-wrap">
        <img
          className="detail-poster"
          src={poster}
          alt={movie.title || 'poster'}
          onError={(e)=>{ if(e.currentTarget.src !== FALLBACK_IMG) e.currentTarget.src = FALLBACK_IMG; }}
          loading="lazy"
        />
        <section className="detail-body">
          <h1 className="detail-title">{movie.title}</h1>
          <div className="detail-meta">
            {date && <span className="chip">{date}</span>}
            {lang && <span className="chip ghost">{lang}</span>}
            {runtime && <span className="chip">{runtime}</span>}
          </div>
          {genres && <div className="genres">{genres}</div>}
          <p className="detail-overview">{movie.overview || '줄거리 정보가 없습니다.'}</p>

          <div className="detail-stats">
            <div className="stat">
              <div className="label">평점</div>
              <div className="value">{(movie.vote_average ?? 0).toFixed(1)}</div>
            </div>
            <div className="stat">
              <div className="label">투표 수</div>
              <div className="value">{movie.vote_count ?? 0}</div>
            </div>
            <div className="stat">
              <div className="label">인기도</div>
              <div className="value">{Math.round(movie.popularity ?? 0)}</div>
            </div>
          </div>

          <Link to="/movies" className="back-link">← 목록으로</Link>
          <ReviewSection movieId={Number(id)} />
        </section>
      </div>
    </div>
  );
}

function buildImg(path, size) {
  if (!path) return '';
  const clean = String(path).startsWith('/') ? path.slice(1) : String(path);
  return `${IMG_BASE}/${size}/${clean}`;
}
function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso); if (Number.isNaN(d.getTime())) return iso;
  return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
}
