import { Link } from 'react-router-dom';
import { useState } from 'react';

export default function NewRequest() {
  const [activeTab, setActiveTab] = useState('course');
  const tabs = [
    { id: 'course', label: 'Course' },
    { id: 'service', label: 'Service' },
    { id: 'maison', label: 'Maison' },
    { id: 'construction', label: 'Construction' },
  ];

  return (
    <div className="min-h-screen bg-white pb-24">
      <div className="flex items-center p-4 border-b border-gray-100">
        <Link to="/home" className="text-2xl mr-4 text-gray-600">←</Link>
        <h1 className="text-xl font-bold text-gray-900">Nouvelle demande</h1>
      </div>

      <div className="flex border-b border-gray-100 overflow-x-auto">
        {tabs.map((tab) => (
          <button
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
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Titre de la demande</label>
          <input type="text" placeholder="Ex: Provisions du mois" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea rows={3} placeholder="Détaillez ce dont vous avez besoin..." className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"></textarea>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Budget max (FCFA)</label>
          <input type="number" placeholder="15000" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Lieu de livraison</label>
          <input type="text" placeholder="Quartier ou point de repère" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500" />
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100">
        <Link to="/home" className="block w-full bg-teal-700 text-white text-center font-bold py-3 rounded-lg hover:bg-teal-800 transition-colors">
          Publier la demande
        </Link>
      </div>
    </div>
  );
}