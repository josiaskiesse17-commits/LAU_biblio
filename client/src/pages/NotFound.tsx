import { Link } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('notFound.title')}</h1>
        <p className="page-sub">{t('notFound.subtitle')}</p>
      </div>
      <p>
        <Link to="/">{t('notFound.returnToDashboard')}</Link>
      </p>
    </div>
  );
}
