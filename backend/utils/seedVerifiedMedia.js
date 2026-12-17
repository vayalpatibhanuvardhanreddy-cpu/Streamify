const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Movie = require('../models/Movie');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

/**
 * Verified legal public-domain (pre-1965 under Indian Copyright Act Section 26)
 * and Creative Commons Attribution (Blender Foundation) films hosted on Internet Archive.
 * Every videoUrl and posterUrl below was verified against archive.org metadata & HTTP HEAD.
 */
const VERIFIED_PUBLIC_DOMAIN_MOVIES = [
  {
    title: 'His Girl Friday',
    description:
      'A fast-talking newspaper editor pulls every trick in the book to keep his ace reporter ex-wife from remarrying and leaving the newsroom for good.',
    genres: ['Comedy', 'Drama', 'Romance'],
    releaseYear: 1940,
    releaseDate: new Date('1940-01-18'),
    durationMinutes: 92,
    rating: 7.9,
    maturityRating: 'PG',
    language: 'English',
    director: 'Howard Hawks',
    cast: ['Cary Grant', 'Rosalind Russell', 'Ralph Bellamy'],
    posterUrl: 'https://archive.org/services/img/his_girl_friday',
    backdropUrl: 'https://archive.org/services/img/his_girl_friday',
    trailerUrl: '',
    videoUrl: 'https://archive.org/download/his_girl_friday/his_girl_friday.mp4',
    isPublicDomain: true,
    sourceAttribution: 'Internet Archive — Public Domain',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'House on Haunted Hill',
    description:
      'An eccentric millionaire offers five strangers $10,000 each if they can survive a single night locked inside a supposedly haunted mansion.',
    genres: ['Horror', 'Mystery', 'Thriller'],
    releaseYear: 1959,
    releaseDate: new Date('1959-02-17'),
    durationMinutes: 75,
    rating: 6.8,
    maturityRating: 'PG',
    language: 'English',
    director: 'William Castle',
    cast: ['Vincent Price', 'Carol Ohmart', 'Richard Long'],
    posterUrl: 'https://archive.org/services/img/HouseOnHauntedHill1959',
    backdropUrl: 'https://archive.org/services/img/HouseOnHauntedHill1959',
    trailerUrl: '',
    videoUrl: 'https://archive.org/download/HouseOnHauntedHill1959/House-On-Haunted-Hill.mp4',
    isPublicDomain: true,
    sourceAttribution: 'Internet Archive — Public Domain',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'The Little Shop of Horrors',
    description:
      'A clumsy flower shop assistant cultivates a demanding, talking plant that develops an unusual appetite.',
    genres: ['Comedy', 'Horror'],
    releaseYear: 1960,
    releaseDate: new Date('1960-09-14'),
    durationMinutes: 73,
    rating: 6.3,
    maturityRating: 'PG',
    language: 'English',
    director: 'Roger Corman',
    cast: ['Jonathan Haze', 'Jackie Joseph', 'Mel Welles', 'Jack Nicholson'],
    posterUrl: 'https://archive.org/services/img/TheLittleShopOfHorrors1960',
    backdropUrl: 'https://archive.org/services/img/TheLittleShopOfHorrors1960',
    trailerUrl: '',
    videoUrl: 'https://archive.org/download/TheLittleShopOfHorrors1960/The-Little-Shop-of-Horrors.mp4',
    isPublicDomain: true,
    sourceAttribution: 'Internet Archive — Public Domain',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'The General',
    description:
      'A Southern railroad engineer faces Union spies and relentless chases to rescue both his beloved locomotive and the woman he loves.',
    genres: ['Action', 'Adventure', 'Comedy'],
    releaseYear: 1926,
    releaseDate: new Date('1926-12-31'),
    durationMinutes: 79,
    rating: 8.1,
    maturityRating: 'G',
    language: 'English',
    director: 'Buster Keaton, Clyde Bruckman',
    cast: ['Buster Keaton', 'Marion Mack', 'Glen Cavender'],
    posterUrl: 'https://archive.org/services/img/The_General_Buster_Keaton',
    backdropUrl: 'https://archive.org/services/img/The_General_Buster_Keaton',
    trailerUrl: '',
    videoUrl: 'https://archive.org/download/The_General_Buster_Keaton/The_General.mp4',
    isPublicDomain: true,
    sourceAttribution: 'Internet Archive — Public Domain',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'Nosferatu',
    description:
      'A real estate agent travels to the Carpathian Mountains to meet a mysterious nobleman who harbors a terrifying secret.',
    genres: ['Horror', 'Mystery'],
    releaseYear: 1922,
    releaseDate: new Date('1922-03-04'),
    durationMinutes: 79,
    rating: 7.9,
    maturityRating: 'PG',
    language: 'Silent / English',
    director: 'F. W. Murnau',
    cast: ['Max Schreck', 'Gustav von Wangenheim', 'Greta Schröder'],
    posterUrl: 'https://archive.org/services/img/nosferatu-1922_202504',
    backdropUrl: 'https://archive.org/services/img/nosferatu-1922_202504',
    trailerUrl: '',
    videoUrl: 'https://archive.org/download/nosferatu-1922_202504/Nosferatu%20(1922).mp4',
    isPublicDomain: true,
    sourceAttribution: 'Internet Archive — Public Domain',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Carnival of Souls',
    description:
      'After surviving a near-fatal car crash, a church organist relocates to a quiet town where eerie visions draw her toward an abandoned lakeside pavilion.',
    genres: ['Horror', 'Mystery', 'Thriller'],
    releaseYear: 1962,
    releaseDate: new Date('1962-09-26'),
    durationMinutes: 83,
    rating: 7.1,
    maturityRating: 'PG',
    language: 'English',
    director: 'Herk Harvey',
    cast: ['Candace Hilligoss', 'Frances Feist', 'Sidney Berger'],
    posterUrl: 'https://archive.org/services/img/CarnivalofSouls',
    backdropUrl: 'https://archive.org/services/img/CarnivalofSouls',
    trailerUrl: '',
    videoUrl: 'https://archive.org/download/CarnivalofSouls/CarnivalOfSouls.mp4',
    isPublicDomain: true,
    sourceAttribution: 'Internet Archive — Public Domain',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Sintel',
    description:
      'A lonely wanderer embarks on a perilous quest across harsh landscapes in search of a young dragon she once befriended.',
    genres: ['Animation', 'Fantasy', 'Adventure'],
    releaseYear: 2010,
    releaseDate: new Date('2010-09-30'),
    durationMinutes: 15,
    rating: 7.5,
    maturityRating: 'PG',
    language: 'English',
    director: 'Colin Levy',
    cast: ['Halina Reijn', 'Thom Hoffman'],
    posterUrl: 'https://archive.org/services/img/Sintel',
    backdropUrl: 'https://archive.org/services/img/Sintel',
    trailerUrl: '',
    videoUrl: 'https://archive.org/download/Sintel/sintel-2048-stereo.mp4',
    isPublicDomain: true,
    sourceAttribution: 'Blender Foundation — CC BY 3.0 (Internet Archive)',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
  },
];

/**
 * Verified official YouTube trailer embeds for existing commercial titles.
 * Commercial titles NEVER receive full-movie videoUrl values.
 */
const VERIFIED_OFFICIAL_TRAILERS = [
  {
    title: 'Inception',
    releaseYear: 2010,
    trailerUrl: 'https://www.youtube.com/embed/YoHD9XEInc0',
  },
  {
    title: 'Interstellar',
    releaseYear: 2014,
    trailerUrl: 'https://www.youtube.com/embed/zSWdZVtXT7E',
  },
  {
    title: 'Avengers: Endgame',
    releaseYear: 2019,
    trailerUrl: 'https://www.youtube.com/embed/TcMBFSGVi1c',
  },
  {
    title: 'RRR',
    releaseYear: 2022,
    trailerUrl: 'https://www.youtube.com/embed/NgBoMJy386M',
  },
];

const isBlank = (val) => val === undefined || val === null || String(val).trim() === '';

const seedVerifiedMedia = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/streamify';

  try {
    const conn = await mongoose.connect(mongoUri, { autoIndex: false });
    console.log(`Connected to MongoDB: ${conn.connection.host} (DB: ${conn.connection.name})`);

    let insertedCount = 0;
    let updatedPublicDomainCount = 0;
    let updatedTrailerCount = 0;

    for (const item of VERIFIED_PUBLIC_DOMAIN_MOVIES) {
      const existing = await Movie.findOne({
        title: new RegExp(`^${item.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
        releaseYear: item.releaseYear,
      });

      if (!existing) {
        await Movie.create(item);
        insertedCount += 1;
        continue;
      }

      const patch = {};
      if (isBlank(existing.videoUrl)) patch.videoUrl = item.videoUrl;
      if (!existing.isPublicDomain) patch.isPublicDomain = true;
      if (isBlank(existing.sourceAttribution)) patch.sourceAttribution = item.sourceAttribution;
      if (isBlank(existing.posterUrl)) patch.posterUrl = item.posterUrl;
      if (isBlank(existing.backdropUrl)) patch.backdropUrl = item.backdropUrl;

      if (Object.keys(patch).length > 0) {
        await Movie.updateOne({ _id: existing._id }, { $set: patch });
        updatedPublicDomainCount += 1;
      }
    }

    for (const trailerItem of VERIFIED_OFFICIAL_TRAILERS) {
      const existing = await Movie.findOne({
        title: new RegExp(`^${trailerItem.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
        releaseYear: trailerItem.releaseYear,
      });

      if (existing && isBlank(existing.trailerUrl)) {
        await Movie.updateOne(
          { _id: existing._id },
          { $set: { trailerUrl: trailerItem.trailerUrl } }
        );
        updatedTrailerCount += 1;
      }
    }

    console.log('Verified media sync summary:', {
      publicDomainInserted: insertedCount,
      publicDomainUpdatedMissing: updatedPublicDomainCount,
      officialTrailersFilled: updatedTrailerCount,
    });

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Verified media sync failed:', error.message);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close().catch(() => {});
    }
    process.exit(1);
  }
};

if (require.main === module) {
  seedVerifiedMedia();
}

module.exports = {
  VERIFIED_PUBLIC_DOMAIN_MOVIES,
  VERIFIED_OFFICIAL_TRAILERS,
};
