import { useState } from 'react';

// An illustrated tile for each service, coloured by category.
// Want real photos? Put a picture named after the service id in frontend/public/services/
// (for example S003.jpg for Plumber). It is used automatically; the drawing below is the fallback.

const CATEGORY_BY_ID = (id) => {
  const n = Number(String(id).slice(1));
  if (n <= 6) return 'home';
  if (n <= 10) return 'health';
  if (n <= 14) return 'bills';
  return 'education';
};

const TONES = {
  home: ['#0e7c7b', '#0a5a59'],
  health: ['#c2476b', '#8c2c4c'],
  bills: ['#e29a1f', '#b4710c'],
  education: ['#4f63b8', '#34428a'],
};

// Every icon is drawn in a 64 x 64 box with a white stroke
const ICONS = {
  // AC Repair
  S001: (
    <>
      <rect x="8" y="14" width="48" height="22" rx="5" />
      <path d="M15 29h34" />
      <path d="M20 43l-4 9M32 43v11M44 43l4 9" />
    </>
  ),
  // Electrician
  S002: <path d="M37 6L15 36h14l-4 22 24-32H35z" fill="currentColor" fillOpacity=".25" />,
  // Plumber
  S003: (
    <>
      <path d="M8 18h26a12 12 0 0 1 12 12v6" strokeWidth="6" />
      <path d="M40 36h12" strokeWidth="6" />
      <path d="M46 44c-5 6-8 9-8 13a8 8 0 0 0 16 0c0-4-3-7-8-13z" fill="currentColor" fillOpacity=".25" />
    </>
  ),
  // Deep Cleaning
  S004: (
    <>
      <rect x="16" y="28" width="22" height="28" rx="6" />
      <path d="M22 28v-9h14l6 5" />
      <path d="M50 8v12M44 14h12M52 32v6M49 35h6" />
    </>
  ),
  // Carpenter
  S005: (
    <>
      <rect x="12" y="8" width="34" height="14" rx="3" fill="currentColor" fillOpacity=".25" />
      <path d="M29 22v34" strokeWidth="5" />
      <path d="M44 46h14M44 52h10" />
    </>
  ),
  // Pest Control
  S006: (
    <>
      <ellipse cx="32" cy="38" rx="10" ry="14" />
      <circle cx="32" cy="20" r="6" />
      <path d="M22 32l-11-6M22 40H9M22 48l-11 6M42 32l11-6M42 40h13M42 48l11 6M29 15l-5-8M35 15l5-8" />
    </>
  ),
  // GP Consultation
  S007: (
    <>
      <circle cx="32" cy="32" r="23" />
      <path d="M32 19v26M19 32h26" strokeWidth="5" />
    </>
  ),
  // Lab Test at Home
  S008: (
    <>
      <path d="M23 8h18M26 8v34a6 6 0 0 0 12 0V8" />
      <path d="M26 30h12" />
      <circle cx="46" cy="22" r="3" />
      <circle cx="50" cy="34" r="2" />
    </>
  ),
  // Physiotherapy
  S009: <path d="M16 32h32M11 24v16M19 19v26M45 19v26M53 24v16" strokeWidth="4" />,
  // Dental Check-up
  S010: (
    <path
      d="M20 12c-7 0-10 7-8 15 2 8 4 13 6 24 1 5 5 5 7 0l3-14c1-3 5-3 6 0l3 14c2 5 6 5 7 0 2-11 4-16 6-24 2-8-1-15-8-15-4 0-6 2-9 2s-5-2-9-2z"
      fill="currentColor"
      fillOpacity=".2"
    />
  ),
  // Electricity Bill
  S011: (
    <>
      <path d="M23 44c0-5-9-8-9-19a18 18 0 0 1 36 0c0 11-9 14-9 19z" fill="currentColor" fillOpacity=".2" />
      <path d="M25 52h14M28 58h8" />
    </>
  ),
  // Mobile Top-up
  S012: (
    <>
      <rect x="17" y="5" width="30" height="54" rx="7" />
      <path d="M27 51h10M32 21v16M24 29h16" />
    </>
  ),
  // Internet Bill
  S013: (
    <>
      <path d="M7 24a36 36 0 0 1 50 0M15 33a24 24 0 0 1 34 0M23 42a12 12 0 0 1 18 0" />
      <circle cx="32" cy="51" r="3" fill="currentColor" />
    </>
  ),
  // Gas Bill
  S014: (
    <path
      d="M33 5c2 11 15 17 15 31a15 15 0 0 1-30 0c0-8 5-12 8-17 1 5 3 8 7 9-2-8-3-15 0-23z"
      fill="currentColor"
      fillOpacity=".22"
    />
  ),
  // Home Tutor (Math)
  S015: <path d="M14 20h14M21 13v14M36 20h14M14 37l14 14M28 37L14 51M36 41h14M36 48h14" strokeWidth="3.5" />,
  // Quran Tutor
  S016: (
    <>
      <path d="M32 7a6 6 0 1 0 5 9 5 5 0 0 1-5-9z" fill="currentColor" fillOpacity=".3" />
      <g transform="translate(3.2 9) scale(.9)">
        <path d="M32 18v36M32 18C26 12 14 12 8 14v36c6-2 18-2 24 4 6-6 18-6 24-4V14c-6-2-18-2-24 4z" />
      </g>
    </>
  ),
  // Coding Class
  S017: <path d="M22 18L8 32l14 14M42 18l14 14-14 14M37 11L27 53" strokeWidth="4" />,
};

export default function ServiceArt({ serviceId, className = '' }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const [photoLoaded, setPhotoLoaded] = useState(false); // stays hidden until a real photo has loaded
  const tone = TONES[CATEGORY_BY_ID(serviceId)] || TONES.home;

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${tone[0]}, ${tone[1]})` }}
      aria-hidden="true"
    >
      {/* soft shapes so the tile is not flat */}
      <span className="absolute -top-8 -right-8 size-32 rounded-full bg-white/10" />
      <span className="absolute -bottom-10 -left-6 size-28 rounded-full bg-black/10" />
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-0 m-auto h-3/5 max-h-28 w-auto text-white"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ICONS[serviceId] || <circle cx="32" cy="32" r="20" />}
      </svg>
      {!photoFailed && (
        <img
          src={`/services/${serviceId}.jpg`}
          alt=""
          className={`absolute inset-0 size-full object-cover ${photoLoaded ? '' : 'opacity-0'}`}
          onLoad={() => setPhotoLoaded(true)}
          onError={() => setPhotoFailed(true)}
        />
      )}
    </div>
  );
}
