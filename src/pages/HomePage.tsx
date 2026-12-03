import { club } from '../data';
import { useDocumentTitle } from '../hooks';
import { HubHome } from '../sections/hub/HubHome';

export function HomePage() {
  useDocumentTitle(`${club.name} — echipă de minifotbal din ${club.city}`, club.description);
  return <HubHome />;
}
