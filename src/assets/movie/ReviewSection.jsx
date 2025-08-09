// ===== 리뷰 섹션 (이름/비번 기반, 백엔드 연동용) =====
import { useMemo } from 'react';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import '../moviecss/ReviewSection.css';

export default function ReviewSection({ movieId }) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  // 입력 상태
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [rating, setRating] = useState(8);
  const [content, setContent] = useState('');

  const canSubmit = useMemo(() => {
    return (
      name.trim().length >= 2 &&
      password.trim().length >= 4 &&
      content.trim().length >= 3 &&
      Number(rating) >= 1 &&
      Number(rating) <= 10
    );
  }, [name, password, content, rating]);

  useEffect(() => {
    fetchReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  async function fetchReviews() {
    try {
      setLoading(true);
      setErr(null);
      const { data } = await axios.get('/api/reviews', { params: { movieId } });
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      setErr(e?.response?.data?.message || e.message || '리뷰 조회 실패');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;

    try {
      await axios.post('/api/reviews', {
        movieId,
        name: name.trim(),
        password: password.trim(),
        rating: Number(rating),
        content: content.trim(),
      });
      // 초기화 & 재조회
      setContent('');
      setRating(8);
      // 비번은 남겨둘지 선택 — 보안상 초기화 권장
      setPassword('');
      await fetchReviews();
    } catch (e) {
      alert(e?.response?.data?.message || e.message || '등록 실패');
    }
  }

  async function handleDelete(reviewId) {
    const inputName = prompt('삭제 확인용 이름을 입력하세요.');
    if (inputName == null) return;
    const inputPw = prompt('비밀번호를 입력하세요.');
    if (inputPw == null) return;

    try {
      // 기본 가정: DELETE /api/reviews/{id}?name=...&password=...
      await axios.delete(`/api/reviews/${reviewId}`, {
        params: { name: inputName, password: inputPw },
      });

      // 만약 서버가 DELETE 바디를 원하거나 메서드를 POST로 강제한다면 아래처럼 바꾸세요:
      // await axios.post(`/api/reviews/${reviewId}/delete`, { name: inputName, password: inputPw });

      await fetchReviews();
    } catch (e) {
      alert(e?.response?.data?.message || e.message || '삭제 실패');
    }
  }

  return (
    <div className="review-section">
      <h2 className="review-title">리뷰</h2>

      <form className="review-form" onSubmit={handleSubmit}>
        <div className="row two">
          <div className="field">
            <label htmlFor="rv-name">이름</label>
            <input
              id="rv-name"
              type="text"
              placeholder="예) 홍길동"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="rv-pw">Password</label>
            <input
              id="rv-pw"
              type="password"
              placeholder="4자 이상"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>
        </div>

        <div className="row two">
          <div className="field">
            <label htmlFor="rv-rating">평점 (1~10)</label>
            <input
              id="rv-rating"
              type="number"
              min={1}
              max={10}
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              required
            />
          </div>
          <div className="field"></div>
        </div>

        <div className="row">
          <label htmlFor="rv-content">내용</label>
          <textarea
            id="rv-content"
            rows={4}
            placeholder="영화에 대한 생각을 자유롭게 적어주세요 (3자 이상)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </div>

        <div className="row end">
          <button className="btn primary" disabled={!canSubmit} type="submit">
            리뷰 등록
          </button>
        </div>
      </form>

      {loading ? (
        <ul className="review-list"><li className="empty">불러오는 중…</li></ul>
      ) : err ? (
        <ul className="review-list"><li className="empty error">{err}</li></ul>
      ) : (
        <ul className="review-list">
          {list.length === 0 ? (
            <li className="empty">아직 등록된 리뷰가 없습니다.</li>
          ) : (
            list.map((r) => (
              <li key={r.id} className="review-item">
                <div className="review-head">
                  <span className="author">{r.userName ?? r.name ?? '익명'}</span>
                  <span className="rating-chip">
                    {Number(r.rating ?? 0).toFixed(1)}
                  </span>
                  <time className="date">{formatDateTime(r.createdAt ?? r.created_at)}</time>
                </div>
                <p className="review-body">{r.content}</p>
                <div className="row end">
                  <button
                    className="btn ghost danger"
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    title="작성 시 사용한 이름/비번으로 삭제"
                  >
                    삭제
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

function formatDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${y}.${m}.${day} ${hh}:${mm}`;
}
