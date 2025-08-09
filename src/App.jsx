import { Routes, Route, Link } from 'react-router-dom';
// App.jsx
import HomePage from './assets/movie/HomePage';
import PopularMovies from './assets/movie/PopularMovies';
import MovieDetail from "./assets/movie/MovieDetail.jsx"; // ✅ 추가


function App() {
  return (
    <div>
      <nav>
        <Link to="/">홈</Link> |{" "}
        <Link to="/movies/popular">인기 영화</Link>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/movies/popular" element={<PopularMovies />} />
        <Route path="/movie/:id" element={<MovieDetail />} />
      </Routes>
    </div>
  );
}

export default App;
