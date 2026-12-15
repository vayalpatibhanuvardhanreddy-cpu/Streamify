import CatalogBrowser from '../components/CatalogBrowser';
import { movieService } from '../services/streamifyService';

const MoviesPage = () => (
  <CatalogBrowser
    title="Explore Movies"
    subtitle="Search, filter by genre or release year, and sort top-rated films."
    mediaType="movie"
    fetchFn={movieService.getAll}
  />
);

export default MoviesPage;
