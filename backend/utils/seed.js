const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Profile = require('../models/Profile');
const Movie = require('../models/Movie');
const Series = require('../models/Series');
const Watchlist = require('../models/Watchlist');
const ViewingHistory = require('../models/ViewingHistory');
const Review = require('../models/Review');
const Subscription = require('../models/Subscription');
const Coupon = require('../models/Coupon');
const Notification = require('../models/Notification');

dotenv.config();

const sampleMovies = [
  {
    title: 'Eclipse of Orion',
    description:
      'When a deep-space observatory detects an artificial signal orbiting a dying star, a reluctant astrophysicist and her crew embark on a one-way expedition that reshapes humanity’s place in the cosmos.',
    genres: ['Sci-Fi', 'Adventure', 'Drama'],
    releaseYear: 2025,
    releaseDate: new Date('2025-11-14'),
    durationMinutes: 142,
    rating: 9.1,
    maturityRating: 'PG-13',
    language: 'English',
    director: 'Elena Vance',
    cast: ['Maya Lin', 'Julian Mercer', 'Soren Lindqvist'],
    posterUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    isFeatured: true,
    isTrending: true,
    isPopular: true,
    viewsCount: 18420,
  },
  {
    title: 'Neon Meridian',
    description:
      'In a rain-soaked cyberpunk metropolis, a memory courier uncovers an encrypted dossier linking the city’s automated transit grid to an underground syndicate.',
    genres: ['Action', 'Sci-Fi', 'Thriller'],
    releaseYear: 2025,
    releaseDate: new Date('2025-08-22'),
    durationMinutes: 128,
    rating: 8.7,
    maturityRating: 'R',
    language: 'English',
    director: 'Kenji Takahashi',
    cast: ['Riku Sato', 'Nadia Sterling', 'Marcus Thorne'],
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4',
    isFeatured: true,
    isTrending: true,
    isPopular: true,
    viewsCount: 15200,
  },
  {
    title: 'The Last Cartographer',
    description:
      'An aging mapmaker sets out across uncharted alpine valleys in 1924 to verify the existence of a hidden sanctuary before modernization erases it forever.',
    genres: ['Adventure', 'Drama', 'Mystery'],
    releaseYear: 2024,
    releaseDate: new Date('2024-10-03'),
    durationMinutes: 134,
    rating: 8.5,
    maturityRating: 'PG',
    language: 'English',
    director: 'Arthur Bellamy',
    cast: ['Claire Foy', 'Liam Brennan', 'Tariq Hassan'],
    posterUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/ysz5S6PUM-U',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
    viewsCount: 12190,
  },
  {
    title: 'Midnight at Harbor 9',
    description:
      'A harbor master and an investigative journalist have six hours before dawn to piece together why an abandoned cargo vessel drifted into port with its engines still warm.',
    genres: ['Thriller', 'Mystery', 'Crime'],
    releaseYear: 2024,
    releaseDate: new Date('2024-06-18'),
    durationMinutes: 116,
    rating: 8.3,
    maturityRating: 'PG-13',
    language: 'English',
    director: 'Nora Alverez',
    cast: ['Daniel Kaluuya', 'Hannah Reid', 'Victor Chen'],
    posterUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ',
    isFeatured: false,
    isTrending: true,
    isPopular: false,
    viewsCount: 9800,
  },
  {
    title: 'Velvet Symphony',
    description:
      'Two rival concert pianists forced to collaborate for an international gala discover a shared musical past that challenges their ambitions.',
    genres: ['Drama', 'Romance', 'Music'],
    releaseYear: 2023,
    releaseDate: new Date('2023-12-08'),
    durationMinutes: 121,
    rating: 8.1,
    maturityRating: 'PG',
    language: 'English',
    director: 'Sophie Laurent',
    cast: ['Camille Moreau', 'Leo Vance', 'Isabella Rossi'],
    posterUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
    viewsCount: 8400,
  },
  {
    title: 'Apex Protocol',
    description:
      'After a satellite defense system is hijacked mid-orbit, a retired flight engineer must coordinate an impossible manual override from an Arctic relay station.',
    genres: ['Action', 'Thriller'],
    releaseYear: 2025,
    releaseDate: new Date('2025-02-21'),
    durationMinutes: 118,
    rating: 8.6,
    maturityRating: 'PG-13',
    language: 'English',
    director: 'Marcus Cole',
    cast: ['Idris Vance', 'Zoe Saldana', 'Owen Reyes'],
    posterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1454789548928-9efd52dc4031?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/ysz5S6PUM-U',
    isFeatured: true,
    isTrending: true,
    isPopular: true,
    viewsCount: 14750,
  },
  {
    title: 'Glass Monsoon',
    description:
      'Set in coastal Kerala during the heaviest monsoon in decades, three estranged siblings reunite to save their family’s ancestral spice warehouse.',
    genres: ['Drama', 'Family'],
    releaseYear: 2024,
    releaseDate: new Date('2024-09-12'),
    durationMinutes: 130,
    rating: 8.9,
    maturityRating: 'PG',
    language: 'Malayalam / English',
    director: 'Arjun Menon',
    cast: ['Meera Nair', 'Karthik Menon', 'Devika Rao'],
    posterUrl: 'https://images.unsplash.com/photo-1501426026826-31c667bdf23d?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
    viewsCount: 11340,
  },
  {
    title: 'Crimson Horizon',
    description:
      'A pioneering Mars settlement faces an unprecedented dust storm that cuts off solar arrays, forcing rival colony factions to unite for survival.',
    genres: ['Sci-Fi', 'Thriller', 'Drama'],
    releaseYear: 2023,
    releaseDate: new Date('2023-05-19'),
    durationMinutes: 139,
    rating: 8.4,
    maturityRating: 'PG-13',
    language: 'English',
    director: 'David Kim',
    cast: ['Lucas Park', 'Amara Okafor', 'Noah Patel'],
    posterUrl: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
    viewsCount: 9540,
  },
  {
    title: 'Paper Lanterns',
    description:
      'An animated tale of a young clockmaker’s apprentice who journeys across floating islands to restore light to a slumbering archipelago.',
    genres: ['Animation', 'Fantasy', 'Family'],
    releaseYear: 2025,
    releaseDate: new Date('2025-04-11'),
    durationMinutes: 104,
    rating: 8.8,
    maturityRating: 'G',
    language: 'English',
    director: 'Hana Miyazaki',
    cast: ['Mina Cho', 'Oliver Grant'],
    posterUrl: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
    viewsCount: 13200,
  },
  {
    title: 'Laugh Track',
    description:
      'When a struggling stand-up comedian accidentally swaps briefcases with an undercover detective, one open-mic night turns into an all-city chase.',
    genres: ['Comedy', 'Action'],
    releaseYear: 2022,
    releaseDate: new Date('2022-07-15'),
    durationMinutes: 108,
    rating: 7.8,
    maturityRating: 'PG-13',
    language: 'English',
    director: 'Samira Kapoor',
    cast: ['Rohan Verma', 'Maya Ortiz', 'Ben Carter'],
    posterUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/ysz5S6PUM-U',
    isFeatured: false,
    isTrending: false,
    isPopular: false,
    viewsCount: 6100,
  },
];

const sampleSeries = [
  {
    title: 'Signal Zero',
    description:
      'A cyber-forensics unit races against time when global financial ledgers begin rewriting themselves with messages from ten years in the future.',
    genres: ['Sci-Fi', 'Thriller', 'Mystery'],
    releaseYear: 2025,
    releaseDate: new Date('2025-01-20'),
    seasonsCount: 2,
    episodesCount: 16,
    rating: 9.0,
    maturityRating: 'TV-MA',
    language: 'English',
    creator: 'Devon Brooks',
    cast: ['Kiran Rao', 'Elena Rostova', 'Miles Vance'],
    posterUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4',
    episodes: [
      { seasonNumber: 1, episodeNumber: 1, title: 'Checksum', durationMinutes: 52, description: 'An anomalous ledger block triggers a silent alarm.' },
      { seasonNumber: 1, episodeNumber: 2, title: 'Ghost Packet', durationMinutes: 48, description: 'The team traces the timestamp to an abandoned server farm.' },
      { seasonNumber: 1, episodeNumber: 3, title: 'Handshake', durationMinutes: 50, description: 'A second transmission arrives with impossible accuracy.' },
    ],
    isFeatured: true,
    isTrending: true,
    isPopular: true,
    viewsCount: 19200,
  },
  {
    title: 'Crown of Ash',
    description:
      'Across three rival coastal kingdoms, an exiled strategist navigates brittle alliances and ancient maritime treaties to prevent a continental war.',
    genres: ['Drama', 'Fantasy', 'Action'],
    releaseYear: 2024,
    releaseDate: new Date('2024-11-01'),
    seasonsCount: 3,
    episodesCount: 24,
    rating: 8.9,
    maturityRating: 'TV-MA',
    language: 'English',
    creator: 'Clara Vance',
    cast: ['Alistair Finch', 'Freya Lind', 'Mateo Silva'],
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1505506874110-6a7a69069a08?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/ysz5S6PUM-U',
    episodes: [
      { seasonNumber: 1, episodeNumber: 1, title: 'The Salt Pact', durationMinutes: 58, description: 'An unexpected royal summons alters the balance of power.' },
      { seasonNumber: 1, episodeNumber: 2, title: 'Harbor Fires', durationMinutes: 54, description: 'Smugglers test the northern blockade.' },
    ],
    isFeatured: false,
    isTrending: true,
    isPopular: true,
    viewsCount: 16400,
  },
  {
    title: 'Baker Street Echoes',
    description:
      'Modern-day puzzle solvers and behavioral analysts tackle cold cases using acoustic forensics and architectural clues hidden across London.',
    genres: ['Crime', 'Mystery', 'Drama'],
    releaseYear: 2024,
    releaseDate: new Date('2024-04-05'),
    seasonsCount: 2,
    episodesCount: 14,
    rating: 8.5,
    maturityRating: 'TV-14',
    language: 'English',
    creator: 'Graham Hale',
    cast: ['Arthur Pendelton', 'Priya Shah', 'Samir Khan'],
    posterUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1486299267070-83823f5448dd?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ',
    episodes: [
      { seasonNumber: 1, episodeNumber: 1, title: 'Resonance', durationMinutes: 46, description: 'An old vinyl recording hides coordinates in background noise.' },
      { seasonNumber: 1, episodeNumber: 2, title: 'Clockwork Alley', durationMinutes: 45, description: 'A missing archivist leaves behind a coded blueprint.' },
    ],
    isFeatured: false,
    isTrending: false,
    isPopular: true,
    viewsCount: 11800,
  },
  {
    title: 'Campus Pulse',
    description:
      'Five engineering freshmen build an anonymous campus radio app that unexpectedly turns them into the voice—and conscience—of their university.',
    genres: ['Comedy', 'Drama'],
    releaseYear: 2025,
    releaseDate: new Date('2025-03-07'),
    seasonsCount: 1,
    episodesCount: 10,
    rating: 8.3,
    maturityRating: 'TV-14',
    language: 'English',
    creator: 'Ananya Sharma',
    cast: ['Kabir Das', 'Chloe Kim', 'Ethan Brooks'],
    posterUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4',
    episodes: [
      { seasonNumber: 1, episodeNumber: 1, title: 'Pilot Frequency', durationMinutes: 36, description: 'Late-night lab tinkering goes viral across the dorms.' },
      { seasonNumber: 1, episodeNumber: 2, title: 'Midterm Static', durationMinutes: 34, description: 'Balancing exams with a surprise live broadcast.' },
    ],
    isFeatured: false,
    isTrending: true,
    isPopular: true,
    viewsCount: 10900,
  },
  {
    title: 'Deep Blue Frontiers',
    description:
      'A breathtaking docu-drama following marine roboticists as they map hydrothermal vents and bioluminescent ecosystems two miles beneath the Pacific.',
    genres: ['Documentary', 'Adventure', 'Science'],
    releaseYear: 2023,
    releaseDate: new Date('2023-09-22'),
    seasonsCount: 2,
    episodesCount: 12,
    rating: 9.2,
    maturityRating: 'TV-G',
    language: 'English',
    creator: 'Dr. Maya Lin',
    cast: ['Narrated by Morgan Hale'],
    posterUrl: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/ysz5S6PUM-U',
    episodes: [
      { seasonNumber: 1, episodeNumber: 1, title: 'The Twilight Zone', durationMinutes: 49, description: 'Descending past 1,000 meters into bioluminescent waters.' },
    ],
    isFeatured: false,
    isTrending: false,
    isPopular: true,
    viewsCount: 14100,
  },
  {
    title: 'Nightshift Medic',
    description:
      'Inside a bustling trauma center from midnight to 6 AM, a tight-knit surgical team balances split-second decisions with personal resilience.',
    genres: ['Drama', 'Thriller'],
    releaseYear: 2024,
    releaseDate: new Date('2024-02-14'),
    seasonsCount: 2,
    episodesCount: 20,
    rating: 8.6,
    maturityRating: 'TV-14',
    language: 'English',
    creator: 'Dr. Nina Kapoor',
    cast: ['Zara Ali', 'Daniel Mercer', 'Grace Osei'],
    posterUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ',
    episodes: [
      { seasonNumber: 1, episodeNumber: 1, title: 'Code Silver', durationMinutes: 44, description: 'A citywide power flicker tests backup generators during surgery.' },
    ],
    isFeatured: false,
    isTrending: true,
    isPopular: false,
    viewsCount: 8900,
  },
];

const syncMediaTextIndex = async (Model) => {
  const existingIndexes = await Model.collection.indexes().catch((err) => {
    if (err.codeName === 'NamespaceNotFound') return [];
    throw err;
  });

  for (const idx of existingIndexes) {
    const isTextIndex = idx.textIndexVersion != null || idx.key?._fts === 'text';
    if (isTextIndex && idx.language_override !== 'textSearchLanguage') {
      await Model.collection.dropIndex(idx.name);
    }
  }

  await Model.syncIndexes();
};

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('Clearing existing collections...');

    await Promise.all([
      User.deleteMany(),
      Profile.deleteMany(),
      Movie.deleteMany(),
      Series.deleteMany(),
      Watchlist.deleteMany(),
      ViewingHistory.deleteMany(),
      Review.deleteMany(),
      Subscription.deleteMany(),
      Coupon.deleteMany(),
      Notification.deleteMany(),
    ]);

    await Promise.all([syncMediaTextIndex(Movie), syncMediaTextIndex(Series)]);

    console.log('Inserting demo users...');
    const adminUser = await User.create({
      name: 'Streamify Admin',
      email: 'admin@streamify.com',
      password: 'Admin@123',
      role: 'admin',
      subscriptionTier: 'premium',
    });

    const demoUser = await User.create({
      name: 'Alex Rivera',
      email: 'demo@streamify.com',
      password: 'Demo@123',
      role: 'user',
      subscriptionTier: 'standard',
    });

    console.log('Creating viewer profiles...');
    const [alexProfile] = await Profile.insertMany([
      {
        user: demoUser._id,
        name: 'Alex',
        avatar: 'crimson',
        isKids: false,
        preferredGenres: ['Sci-Fi', 'Thriller', 'Adventure'],
        language: 'English',
      },
      {
        user: demoUser._id,
        name: 'Maya',
        avatar: 'emerald',
        isKids: false,
        preferredGenres: ['Drama', 'Comedy', 'Music'],
        language: 'English',
      },
      {
        user: demoUser._id,
        name: 'Kids Corner',
        avatar: 'amber',
        isKids: true,
        preferredGenres: ['Animation', 'Family'],
        language: 'English',
      },
      {
        user: adminUser._id,
        name: 'Admin Profile',
        avatar: 'violet',
        isKids: false,
        preferredGenres: ['Sci-Fi', 'Documentary'],
        language: 'English',
      },
    ]);

    console.log('Inserting movies & series...');
    const movies = await Movie.insertMany(sampleMovies);
    const seriesList = await Series.insertMany(sampleSeries);

    console.log('Creating coupons...');
    await Coupon.insertMany([
      {
        code: 'WELCOME20',
        description: '20% off on any monthly or yearly demo plan',
        discountPercent: 20,
        maxDiscountAmount: 500,
        applicableCycles: ['monthly', 'yearly'],
        isActive: true,
      },
      {
        code: 'STUDENT50',
        description: '50% college project discount on monthly plans',
        discountPercent: 50,
        maxDiscountAmount: 400,
        applicableCycles: ['monthly'],
        isActive: true,
      },
      {
        code: 'YEARLY30',
        description: '30% off on annual subscriptions',
        discountPercent: 30,
        maxDiscountAmount: 1500,
        applicableCycles: ['yearly'],
        isActive: true,
      },
    ]);

    console.log('Creating sample watchlist, history, reviews, subscription, notifications...');
    await Watchlist.insertMany([
      { user: demoUser._id, profile: alexProfile._id, mediaType: 'movie', movie: movies[0]._id },
      { user: demoUser._id, profile: alexProfile._id, mediaType: 'movie', movie: movies[1]._id },
      { user: demoUser._id, profile: alexProfile._id, mediaType: 'series', series: seriesList[0]._id },
    ]);

    await ViewingHistory.insertMany([
      {
        user: demoUser._id,
        profile: alexProfile._id,
        mediaType: 'movie',
        movie: movies[0]._id,
        progressPercent: 68,
        watchedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
      {
        user: demoUser._id,
        profile: alexProfile._id,
        mediaType: 'series',
        series: seriesList[0]._id,
        progressPercent: 45,
        lastEpisode: 'S1 • E2: Ghost Packet',
        watchedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
      {
        user: demoUser._id,
        profile: alexProfile._id,
        mediaType: 'movie',
        movie: movies[2]._id,
        progressPercent: 92,
        watchedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
      },
    ]);

    await Review.insertMany([
      {
        user: demoUser._id,
        mediaType: 'movie',
        movie: movies[0]._id,
        rating: 9,
        title: 'Visually unforgettable sci-fi',
        comment: 'The sound design and orbital sequences felt truly theatrical. Easily one of the best originals this year.',
      },
      {
        user: adminUser._id,
        mediaType: 'movie',
        movie: movies[0]._id,
        rating: 10,
        title: 'Masterclass in pacing',
        comment: 'Every character moment matters and the third act lands with real emotional weight.',
      },
      {
        user: demoUser._id,
        mediaType: 'series',
        series: seriesList[0]._id,
        rating: 9,
        title: 'Hooked from episode one',
        comment: 'Tight writing and an intriguing mystery that respects the viewer.',
      },
    ]);

    await Subscription.create({
      user: demoUser._id,
      planId: 'standard',
      planName: 'Standard Family',
      billingCycle: 'monthly',
      baseAmount: 399,
      discountAmount: 80,
      finalAmount: 319,
      couponCode: 'WELCOME20',
      status: 'active',
      isDemoPayment: true,
      demoTransactionRef: 'DEMO-SEED-2026',
    });

    await Notification.insertMany([
      {
        user: demoUser._id,
        title: 'New Premiere: Eclipse of Orion',
        message: 'Now streaming in 4K Ultra HD on Streamify.',
        type: 'release',
      },
      {
        user: demoUser._id,
        title: 'Demo Plan Active',
        message: 'Your Standard Family demonstration subscription is active.',
        type: 'subscription',
      },
    ]);

    console.log('Seed completed successfully!');
    console.log('Demo User  -> demo@streamify.com / Demo@123');
    console.log('Admin User -> admin@streamify.com / Admin@123');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
