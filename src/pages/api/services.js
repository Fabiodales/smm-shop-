// src/pages/api/services.js
export default async function handler(req, res) {
  const apiKey = process.env.SMM_API_KEY;
  const apiUrl = process.env.SMM_API_URL;

  // IL TUO RINCARO DEL 2.25%
  const MARKUP = 1.0225;

  try {
    const response = await fetch(`${apiUrl}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ key: apiKey, action: 'services' }),
    });

    const services = await response.json();

    // Puliamo la lista, applichiamo il rincaro e arrotondiamo
    const processedServices = services.map(service => {
      let originalRate = parseFloat(service.rate);
      let newRate = originalRate * MARKUP;
      
      // Arrotonda a 2 decimali (es. 1.056 diventa 1.06)
      newRate = Math.round((newRate + Number.EPSILON) * 100) / 100;

      return {
        ...service,
        rate: newRate, // Prezzo maggiorato visibile al cliente
      };
    });

    res.status(200).json(processedServices);
  } catch (error) {
    res.status(500).json({ error: 'Errore nel recupero servizi' });
  }
}