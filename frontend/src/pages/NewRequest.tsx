import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { api, ApiError, REQUEST_TYPE_LABELS, type RequestType } from '../lib/api';

const TABS: { id: RequestType; label: string }[] = [
  { id: 'course', label: 'Course' },
  { id: 'service', label: 'Service' },
  { id: 'maison', label: 'Maison' },
  { id: 'construction', label: 'Construction' },
];

export default function NewRequest() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<RequestType>('course');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api('/requests', {
        method: 'POST',
        body: {
          type: activeTab,
          title,
          description,
          budget_xof: parseInt(budget, 10) || 0,
          location: location || null,
        },
      });
      navigate('/home');
    } catch (err) {
      if (err instanceof ApiError) {
        const first = err.errors ? Object.values(err.errors)[0]?.[0] : undefined;
        setError(first ?? err.message);
      } else {
        setError('Erreur réseau.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-24">
      <div className="flex items-center p-4 border-b border-gray-100">
        <Link to="/home" className="text-2xl mr-4 text-gray-600">←</Link>
        <h1 className="text-xl font-bold text-gray-900">Nouvelle demande</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 px-2 text-sm font-medium whitespace-nowrap ${
                activeTab === tab.id ? 'text-teal-700 border-b-2 border-teal-700' : 'text-gray-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-4 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Titre de la demande</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Provisions du mois"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Détaillez ce dont vous avez besoin..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Budget max (FCFA)</label>
            <input
              type="number"
              min={0}
              required
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="15000"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lieu de livraison</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Quartier ou point de repère"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100">
          <button
            type="submit"
            disabled={loading}
            className="block w-full bg-teal-700 text-white text-center font-bold py-3 rounded-lg hover:bg-teal-800 transition-colors disabled:opacity-50"
          >
            {loading ? 'Publication…' : `Publier la demande (${REQUEST_TYPE_LABELS[activeTab]})`}
          </button>
        </div>
      </form>
    </div>
  );
}
