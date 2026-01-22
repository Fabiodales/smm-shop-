// src/pages/api/order.js
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({message: 'Metodo non permesso'});

  const { serviceId, link, quantity } = req.body;
  const apiKey = process.env.SMM_API_KEY;
  const apiUrl = process.env.SMM_API_URL;

  // NOTA: Qui l'ordine parte SUBITO. 
  // In futuro dovrai mettere qui il controllo di Stripe.

  try {
    const params = new URLSearchParams({
      key: apiKey,
      action: 'add',
      service: serviceId,
      link: link,
      quantity: quantity
    });

    const response = await fetch(`${apiUrl}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    });

    const result = await response.json();

    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    res.status(200).json({ success: true, orderId: result.order });
  } catch (error) {
    res.status(500).json({ error: 'Errore interno' });
  }
}