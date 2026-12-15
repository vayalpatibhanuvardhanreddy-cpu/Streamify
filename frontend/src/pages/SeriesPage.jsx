import CatalogBrowser from '../components/CatalogBrowser';
import { seriesService } from '../services/streamifyService';

const SeriesPage = () => (
  <CatalogBrowser
    title="TV Series & Originals"
    subtitle="Binge multi-season dramas, sci-fi thrillers, documentaries, and originals."
    mediaType="series"
    fetchFn={seriesService.getAll}
  />
);

export default SeriesPage;
