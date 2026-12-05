import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Page not found</h1>
        <p className="page-sub">The requested section does not exist yet.</p>
      </div>
      <p>
        <Link to="/">Return to Dashboard</Link>
      </p>
    </div>
  );
}
