import { useState, useEffect } from 'react';
import Head from 'next/head';

export default function Home() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedService, setSelectedService] = useState(null);
  const [link, setLink] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [loading, setLoading] = useState(false);
  const [resultMsg, setResultMsg] = useState(null);

  useEffect(() => {
    fetch('/api/services')
      .then(res => res.json())
      .then(data => {
        setServices(data);
        const cats = [...new Set(data.map(s => s.category))];
        setCategories(cats);
      });
  }, []);

  const handleOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResultMsg(null);

    const res = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceId: selectedService.service, link, quantity })
    });

    const data = await res.json();
    setLoading(false);

    if (data.success) {
      setResultMsg({ type: 'ok', text: `Ordine inviato! ID: ${data.orderId}` });
    } else {
      setResultMsg({ type: 'err', text: `Errore: ${data.error}` });
    }
  };

  const total = selectedService && quantity ? ((selectedService.rate * quantity) / 1000).toFixed(2) : "0.00";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Head><title>Social Boost Market</title></Head>

      <main className="max-w-2xl mx-auto p-6 py-12">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
          <h1 className="text-3xl font-bold text-center mb-2 text-indigo-600">Social Boost Market</h1>
          <p className="text-center text-slate-500 mb-8">Scegli il servizio, inserisci il link e parti.</p>

          <form onSubmit={handleOrder} className="space-y-6">
            
            {/* Categoria */}
            <div>
              <label className="block text-sm font-bold mb-2">1. Piattaforma</label>
              <select className="w-full p-3 rounded-lg border bg-slate-50" onChange={e => { setSelectedCategory(e.target.value); setSelectedService(null); }}>
                <option value="">-- Seleziona --</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Servizio */}
            {selectedCategory && (
              <div>
                <label className="block text-sm font-bold mb-2">2. Servizio</label>
                <select className="w-full p-3 rounded-lg border bg-slate-50" onChange={e => {
                  const s = services.find(x => x.service === e.target.value);
                  setSelectedService(s);
                  setQuantity(s.min);
                }}>
                  <option value="">-- Seleziona --</option>
                  {services.filter(s => s.category === selectedCategory).map(s => (
                    <option key={s.service} value={s.service}>{s.name} - {s.rate}€ / 1k</option>
                  ))}
                </select>
              </div>
            )}

            {/* Input Dati */}
            {selectedService && (
              <>
                <div>
                  <label className="block text-sm font-bold mb-2">Link</label>
                  <input required type="text" className="w-full p-3 rounded-lg border" placeholder="https://..." value={link} onChange={e => setLink(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Quantità (Min: {selectedService.min} - Max: {selectedService.max})</label>
                  <input required type="number" className="w-full p-3 rounded-lg border" min={selectedService.min} max={selectedService.max} value={quantity} onChange={e => setQuantity(e.target.value)} />
                </div>
                
                <div className="bg-indigo-50 p-4 rounded-lg flex justify-between items-center">
                  <span className="font-bold text-indigo-900">Totale:</span>
                  <span className="text-2xl font-bold text-indigo-600">{total}€</span>
                </div>

                <button disabled={loading} type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition disabled:opacity-50">
                  {loading ? 'Attendi...' : 'Acquista Ora'}
                </button>
              </>
            )}
          </form>

          {resultMsg && (
            <div className={`mt-6 p-4 rounded-lg text-center ${resultMsg.type === 'ok' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {resultMsg.text}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}