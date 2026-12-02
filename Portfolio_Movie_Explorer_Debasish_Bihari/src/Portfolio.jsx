import { useState } from 'react';
import './Portfolio.css';

const profile = {
  name: 'Debasish Bihari',
  title: 'React Learner',
  bio: 'I’m exploring front-end development through hands-on projects. This portfolio is part of my React Essentials coursework.',
  skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Git'],
  photo: 'debasish-bihari.png',
};

const photoViews = [
  { id: 'portrait', label: 'Portrait' },
  { id: 'close', label: 'Close-up' },
  { id: 'wide', label: 'Full photo' },
];

function ThemeButton({ isDark, onToggle }) {
  const nextMode = isDark ? 'Light mode' : 'Dark mode';

  return (
    <button
      className="portfolio-button portfolio-theme"
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${nextMode.toLowerCase()}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {isDark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19" />
          </>
        ) : (
          <path d="M20.9 14.1A9 9 0 0 1 9.9 3.1a9 9 0 1 0 11 11Z" />
        )}
      </svg>
      {nextMode}
    </button>
  );
}

function ProfileIntro({ name, title, bio, likes, onLike, onGreet }) {
  return (
    <header className="portfolio-intro">
      <p className="portfolio-role">{title}</p>
      <h1>{name}</h1>
      <p className="portfolio-bio">{bio}</p>
      <div className="portfolio-actions">
        <button
          className="portfolio-button portfolio-primary"
          type="button"
          onClick={onGreet}
        >
          Say hello
        </button>
        <button
          className="portfolio-button portfolio-like"
          type="button"
          onClick={onLike}
          data-liked={likes > 0}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.8 8.2c0 4.6-8.8 9.8-8.8 9.8s-8.8-5.2-8.8-9.8a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z" />
          </svg>
          <span aria-live="polite">{likes} {likes === 1 ? 'like' : 'likes'}</span>
        </button>
      </div>
    </header>
  );
}

function ProfilePhoto({ name, photo, views, viewIndex, onNextView }) {
  const view = views[viewIndex];

  return (
    <figure className="portfolio-portrait">
      <div className="portfolio-photo-frame" data-view={view.id}>
        <img
          src={`${import.meta.env.BASE_URL}images/${photo}`}
          alt={`Portrait of ${name}`}
          width="1536"
          height="1024"
        />
      </div>
      <figcaption>
        <span className="portfolio-photo-count" aria-live="polite">
          {view.label} · {viewIndex + 1} of {views.length}
        </span>
        <button
          className="portfolio-button portfolio-photo-button"
          type="button"
          onClick={onNextView}
        >
          Next view
        </button>
      </figcaption>
    </figure>
  );
}

function SkillList({ skills }) {
  return (
    <section className="portfolio-skills" aria-labelledby="portfolio-skills-title">
      <h2 id="portfolio-skills-title">Skills</h2>
      <ul>
        {skills.map((skill) => <li key={skill}>{skill}</li>)}
      </ul>
    </section>
  );
}

export default function Portfolio() {
  const [isDark, setIsDark] = useState(false);
  const [viewIndex, setViewIndex] = useState(0);
  const [likes, setLikes] = useState(0);

  function greet() {
    window.alert(`Hi, I’m ${profile.name}. Thanks for stopping by!`);
  }

  return (
    <section className="portfolio-page" data-theme={isDark ? 'dark' : 'light'}>
      <div className="portfolio-toolbar">
        <ThemeButton isDark={isDark} onToggle={() => setIsDark((dark) => !dark)} />
      </div>
      <div className="portfolio-layout">
        <ProfileIntro
          name={profile.name}
          title={profile.title}
          bio={profile.bio}
          likes={likes}
          onLike={() => setLikes((count) => count + 1)}
          onGreet={greet}
        />
        <ProfilePhoto
          name={profile.name}
          photo={profile.photo}
          views={photoViews}
          viewIndex={viewIndex}
          onNextView={() => setViewIndex((index) => (index + 1) % photoViews.length)}
        />
        <SkillList skills={profile.skills} />
      </div>
    </section>
  );
}
