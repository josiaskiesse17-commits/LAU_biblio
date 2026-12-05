export default function ComingSoon({ section }: { section: string }) {
  const title = section.charAt(0).toUpperCase() + section.slice(1).replace(/([A-Z])/g, ' $1');
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{title}</h1>
        <p className="page-sub">This section is being built in a later backlog step.</p>
      </div>
    </div>
  );
}
