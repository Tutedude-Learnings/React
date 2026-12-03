import { useRef, useState } from 'react'
import './MovieExplorer.css'

const imageBase = `${import.meta.env.BASE_URL}images/`

const movies = [
  { id: 'avengers-endgame', title: 'Avengers: Endgame', franchise: 'Marvel', year: 2019, image: 'movie-1.webp' },
  { id: 'dark-knight', title: 'The Dark Knight', franchise: 'DC', year: 2008, image: 'movie-2.webp' },
  { id: 'black-panther', title: 'Black Panther', franchise: 'Marvel', year: 2018, image: 'movie-3.webp' },
  { id: 'wonder-woman', title: 'Wonder Woman', franchise: 'DC', year: 2017, image: 'movie-4.webp' },
  { id: 'iron-man', title: 'Iron Man', franchise: 'Marvel', year: 2008, image: 'movie-5.webp' },
  { id: 'batman', title: 'The Batman', franchise: 'DC', year: 2022, image: 'movie-6.webp' },
]

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <circle cx="10.75" cy="10.75" r="5.75" />
      <path d="m15 15 4 4" />
    </svg>
  )
}

function HeartIcon({ filled = false }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'}>
      <path d="M20.8 8.9c0 4.3-8.8 9-8.8 9s-8.8-4.7-8.8-9a4.3 4.3 0 0 1 8.8-.6 4.3 4.3 0 0 1 8.8.6Z" />
    </svg>
  )
}

function MovieCard({ movie, favourite, onToggle }) {
  return (
    <article className="movie-explorer__card">
      <img src={imageBase + movie.image} className="movie-explorer__poster" alt="" />
      <div className="movie-explorer__card-body">
        <div>
          <p className="movie-explorer__franchise">{movie.franchise}</p>
          <h3>{movie.title}</h3>
          <p className="movie-explorer__year">{movie.year}</p>
        </div>
        <button
          className="movie-explorer__heart"
          type="button"
          aria-label={`Favourite ${movie.title}`}
          aria-pressed={favourite}
          title={favourite ? 'Remove from favourites' : 'Add to favourites'}
          onClick={(event) => onToggle(movie.id, event.currentTarget)}
        >
          <HeartIcon filled={favourite} />
        </button>
      </div>
    </article>
  )
}

function MovieGrid({ items, favouriteIds, onToggle }) {
  return (
    <ul className="movie-explorer__grid" role="list">
      {items.map((movie) => (
        <li key={movie.id}>
          <MovieCard movie={movie} favourite={favouriteIds.has(movie.id)} onToggle={onToggle} />
        </li>
      ))}
    </ul>
  )
}

export default function MovieExplorer() {
  const [query, setQuery] = useState('')
  const [favouriteIds, setFavouriteIds] = useState(() => new Set())
  const searchInput = useRef(null)
  const searchTerms = query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
  const hasSearch = searchTerms.length > 0
  const visibleMovies = movies.filter((movie) => {
    const searchableText = `${movie.title} ${movie.franchise}`.toLowerCase()
    return searchTerms.every((term) => searchableText.includes(term))
  })
  const favouriteMovies = movies.filter((movie) => favouriteIds.has(movie.id))

  function clearSearch() {
    setQuery('')
    searchInput.current.focus()
  }

  function toggleFavourite(movieId) {
    setFavouriteIds((currentIds) => {
      const nextIds = new Set(currentIds)
      if (nextIds.has(movieId)) {
        nextIds.delete(movieId)
      } else {
        nextIds.add(movieId)
      }
      return nextIds
    })
  }

  function removeFavourite(movieId, button) {
    if (button === button.ownerDocument.activeElement) {
      const listItem = button.closest('li')
      const adjacentItem = listItem?.nextElementSibling ?? listItem?.previousElementSibling
      const focusTarget = adjacentItem?.querySelector('.movie-explorer__heart') ?? searchInput.current
      focusTarget?.focus()
    }

    toggleFavourite(movieId)
  }

  return (
    <div className="movie-explorer">
      <header className="movie-explorer__hero" style={{ '--movie-cinema': `url("${imageBase}cinema.webp")` }}>
        <div className="movie-explorer__hero-content">
          <h1>Movie Explorer</h1>
          <p>Browse Marvel and DC films and save your favourites.</p>
          <div className="movie-explorer__search" role="search" aria-label="Movie catalogue">
            <label className="movie-explorer__sr-only" htmlFor="movie-search">Search by title, Marvel, or DC</label>
            <SearchIcon />
            <input
              id="movie-search"
              type="search"
              ref={searchInput}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Title, Marvel, or DC"
              autoComplete="off"
            />
            <button type="button" onClick={clearSearch} disabled={!query}>Clear</button>
          </div>
        </div>
      </header>

      <section className="movie-explorer__section" aria-labelledby="movie-results">
        <div className="movie-explorer__section-heading">
          <h2 id="movie-results">{hasSearch ? 'Search results' : 'Browse movies'}</h2>
          <p role="status">
            {hasSearch
              ? `${visibleMovies.length} ${visibleMovies.length === 1 ? 'match' : 'matches'}`
              : `${movies.length} films`}
          </p>
        </div>
        {visibleMovies.length > 0 ? (
          <MovieGrid items={visibleMovies} favouriteIds={favouriteIds} onToggle={toggleFavourite} />
        ) : (
          <div className="movie-explorer__empty">
            <SearchIcon />
            <div>
              <h3>No movies found</h3>
              <p>No films match “{query.trim()}”. Try a different search.</p>
            </div>
          </div>
        )}
      </section>

      <section className="movie-explorer__section" aria-labelledby="movie-favourites">
        <div className="movie-explorer__section-heading">
          <h2 id="movie-favourites">Favourite Movies</h2>
          <p aria-live="polite">{favouriteMovies.length} saved</p>
        </div>
        {favouriteMovies.length > 0 ? (
          <MovieGrid items={favouriteMovies} favouriteIds={favouriteIds} onToggle={removeFavourite} />
        ) : (
          <div className="movie-explorer__empty">
            <HeartIcon />
            <div>
              <h3>No favourites yet</h3>
              <p>Select the heart on a movie to see it here.</p>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
