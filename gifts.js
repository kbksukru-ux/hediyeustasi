export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: 'prompt required' });

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const fullPrompt = prompt + '\n\nÖNEMLİ: Sadece geçerli JSON döndür. Başında veya sonunda hiçbir açıklama, markdown, kod bloğu olmasın. Sadece { ile başlayıp } ile biten saf JSON.';

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: fullPrompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2000,
          responseMimeType: 'application/json',
        },
      }),
    });

    const data = await response.json();

    if (!data.candidates || !data.candidates[0]) {
      console.error('Gemini response:', JSON.stringify(data));
      return res.status(500).json({ error: 'Gemini yanıt vermedi.' });
    }

    let raw = data.candidates[0].content.parts[0].text || '';
    // Clean up any markdown code blocks
    raw = raw.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();
    // Find JSON object
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start === -1 || end === -1) {
      console.error('No JSON found in:', raw.substring(0, 200));
      return res.status(500).json({ error: 'JSON bulunamadı.' });
    }
    raw = raw.substring(start, end + 1);

    const parsed = JSON.parse(raw);
    res.status(200).json(parsed);
  } catch (e) {
    console.error('Error:', e.message);
    res.status(500).json({ error: 'AI hatası: ' + e.message });
  }
}

