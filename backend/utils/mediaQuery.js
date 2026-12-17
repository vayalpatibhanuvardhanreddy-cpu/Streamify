const buildMediaFilter = (query) => {
  const filter = {};

  if (query.search && query.search.trim()) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { genres: regex },
      { language: regex },
    ];
  }

  if (query.genre && query.genre !== 'all') {
    filter.genres = { $regex: new RegExp(`^${query.genre.trim()}$`, 'i') };
  }

  if (query.year && query.year !== 'all') {
    const parsedYear = Number(query.year);
    if (!Number.isNaN(parsedYear)) {
      filter.releaseYear = parsedYear;
    }
  }

  if (query.trending === 'true') {
    filter.isTrending = true;
  }

  if (query.popular === 'true') {
    filter.isPopular = true;
  }

  if (query.featured === 'true') {
    filter.isFeatured = true;
  }

  if (query.publicDomain === 'true') {
    filter.isPublicDomain = true;
  }

  return filter;
};

const buildMediaSort = (sortParam) => {
  switch (sortParam) {
    case 'rating':
      return { rating: -1, createdAt: -1 };
    case 'rating_asc':
      return { rating: 1, createdAt: -1 };
    case 'oldest':
      return { releaseYear: 1, createdAt: 1 };
    case 'title':
      return { title: 1 };
    case 'newest':
    default:
      return { releaseYear: -1, createdAt: -1 };
  }
};

module.exports = { buildMediaFilter, buildMediaSort };
