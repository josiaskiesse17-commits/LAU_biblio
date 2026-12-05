import { useTranslation } from '../context/LanguageContext';

export default function ComingSoon({ section }: { section: string }) {
  const { t } = useTranslation();
  const title = section.charAt(0).toUpperCase() + section.slice(1).replace(/([A-Z])/g, ' $1');
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{title}</h1>
        <p className="page-sub">{t('comingSoon.laterStep')}</p>
      </div>
    </div>
  );
}
