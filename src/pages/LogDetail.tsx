import { useParams } from 'react-router-dom';

export function LogDetailPage() {
  const { date } = useParams();

  return (
    <div>
      <h1 className="text-2xl font-semibold">Log Detail</h1>
      <p className="mt-2 text-sm text-slate-600">Editing date: {date}</p>
    </div>
  );
}
