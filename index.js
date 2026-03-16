import { useState } from 'react';
import Head from 'next/head';

const BDGS = [
  '50 ₺','100 ₺','150 ₺','200 ₺','300 ₺','500 ₺',
  '750 ₺','1.000 ₺','1.500 ₺','2.500 ₺','5.000 ₺','10.000 ₺+'
];

const DANGER = {
  jenerik: ['Parfüm (kötü kokmadım ki diyebilir)','Çiçek+çikolata klasiği','Genel hediye kartı','Mum seti'],
  abartılı: ['Çok pahalı mücevher (baskı yaratır)','Aşırı büyük sürprizler'],
  pratik: ['Epilatör','Ev aleti, ütü','Temizlik ürünü'],
  görünüş: ['Diyet kitabı','Spor aleti "sana iyi gelir" diye','Cilt ürünü (eleştiri gibi görünür)'],
};

function Chip({ label, active, onClick, color = 'rose' }) {
  return (
    <button onClick={onClick} className={`chip ${active ? `chip-${color}` : ''}`}>
      {label}
    </button>
  );
}

function DepthCard({ title, sub, active, onClick }) {
  return (
    <div onClick={onClick} className={`dcard ${active ? 'dcard-on' : ''}`}>
      <div className="dcard-title">{title}</div>
      <div className="dcard-sub">{sub}</div>
    </div>
  );
}

export default function Home() {
  const [rel, setRel] = useState(null);
  const [age, setAge] = useState(null);
  const [occ, setOcc] = useState(null);
  const [chars, setChars] = useState(new Set());
  const [sens, setSens] = useState(new Set());
  const [ints, setInts] = useState(new Set());
  const [msgs, setMsgs] = useState(new Set());
  const [budget, setBudget] = useState(4);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);

  const toggle = (set, setFn, val) => {
    const next = new Set(set);
    next.has(val) ? next.delete(val) : next.add(val);
    setFn(next);
  };

  const progress = () => {
    const f = [rel, age, occ].filter(Boolean).length;
    const e = Math.min(chars.size + ints.size + msgs.size, 6);
    return Math.max(4, Math.round((f / 3) * 60 + (e / 6) * 40));
  };

  const dangerItems = () => {
    const items = [];
    const sv = [...sens];
    if (sv.some(s => s.includes('jenerik'))) items.push(...DANGER.jenerik);
    if (sv.some(s => s.includes('abartı'))) items.push(...DANGER.abartılı);
    if (sv.some(s => s.includes('pratik'))) items.push(...DANGER.pratik);
    if (sv.some(s => s.includes('görünüş'))) items.push(...DANGER.görünüş);
    return items;
  };

  const generate = async () => {
    if (!rel || !age || !occ) { setError('Lütfen ilişki türü, yaş ve özel günü seç.'); return; }
    setError('');
    setLoading(true);

    const prompt = `Sen Türkiye'de bir hediye uzmanısın. Türk kızlarını derinlemesine tanıyorsun.

KİŞİ PROFİLİ:
- İlişki türü: ${rel}
- Yaş: ${age}
- Özel gün: ${occ}
- Karakter: ${[...chars].join(', ') || 'belirtilmedi'}
- İlgi alanları: ${[...ints].join(', ') || 'belirtilmedi'}
- Hediyenin mesajı: ${[...msgs].join(', ') || 'belirtilmedi'}
- Hassas noktalar: ${[...sens].join(', ') || 'yok'}
- Bütçe: ${BDGS[budget]}
- Özel not: ${notes || 'yok'}

TÜRK KIZI HEDİYE PSİKOLOJİSİ:
1. "Beni tanıyor" dedirten kişiselleştirilmiş hediyeler en yüksek etkiyi yaratır
2. Sunum ve paketleme en az hediyenin kendisi kadar önemli
3. Konuşmada geçen bir detayı hatırlayarak seçilen hediye çok güçlü etki bırakır
4. Maddi değerden çok duygusal değer önemli
5. İlişkinin seviyesine uygun hediye seç

5 hediye öner. SADECE JSON döndür:
{
  "gifts": [
    {
      "title": "Hediye adı",
      "price": "fiyat (₺)",
      "reason": "Neden bu kişiye işe yarar (2-3 cümle)",
      "pro_tip": "Nasıl sunarsan etkisi artar (1 cümle)",
      "tags": ["etiket1","etiket2"],
      "impact": "yüksek veya çok yüksek veya orta",
      "is_original": true
    }
  ],
  "avoid": "Kesinlikle verilmemesi gereken şey ve neden (1-2 cümle)",
  "insight": "En kritik psikolojik not (1-2 cümle)"
}`;

    try {
      const res = await fetch('/api/gifts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResults(data);
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
    } catch (e) {
      setError('Bir hata oluştu, tekrar dene.');
    } finally {
      setLoading(false);
    }
  };

  const pct = progress();
  const pLabels = ['Profil dolduruluyor...','Biraz daha...','İyi gidiyor','Neredeyse hazır...','Detaylar harika','Mükemmel profil!'];
  const pLabel = pLabels[Math.min(Math.floor(pct / 20), 5)];

  if (results) return (
    <div className="app">
      <Head><title>HediyeUstası — Sonuçlar</title></Head>
      <nav>
        <div className="logo"><span className="logo-icon">🎁</span><span className="logo-name">Hediye<span>Ustası</span></span></div>
        <span className="nav-tag">Türk Kızına Özel AI</span>
      </nav>
      <div className="results-wrap">
        <div className="res-head">
          <div className="res-title">Hediye Önerileri</div>
          <span className="res-badge">{results.gifts.length} öneri</span>
        </div>
        <div className="gift-list">
          {results.gifts.map((g, i) => (
            <div key={i} className="gcard" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="gnum">0{i + 1}{g.impact === 'çok yüksek' ? ' — En Yüksek Etki' : ''}</div>
              <div className="gtop">
                <div className="gname">{g.title}</div>
                <div className="gprice">{g.price}</div>
              </div>
              <div className="greason">{g.reason}</div>
              {g.pro_tip && <div className="gtip">💡 İpucu: {g.pro_tip}</div>}
              <div className="gtags">
                {(g.tags || []).map((t, ti) => <span key={ti} className="tag">{t}</span>)}
                {g.is_original && <span className="tag tag-rose">✦ Orijinal</span>}
                {g.impact === 'çok yüksek' && <span className="tag tag-mint">⭐ Çok Yüksek Etki</span>}
                {g.impact === 'yüksek' && <span className="tag tag-gold">✓ Yüksek Etki</span>}
              </div>
            </div>
          ))}
        </div>
        {results.avoid && (
          <div className="box-danger">
            <div className="box-lbl">🚫 Bunları Alma</div>
            <div className="box-txt">{results.avoid}</div>
          </div>
        )}
        {results.insight && (
          <div className="box-insight">
            <div className="box-lbl">💡 Uzman Notu</div>
            <div className="box-txt">{results.insight}</div>
          </div>
        )}
        <button className="reset-btn" onClick={() => setResults(null)}>← Yeni Arama</button>
      </div>
    </div>
  );

  return (
    <div className="app">
      <Head>
        <title>HediyeUstası — Türk Kızına Mükemmel Hediye</title>
        <meta name="description" content="Türk kızına %90 isabetli hediye fikirleri. AI destekli, kişiye özel." />
      </Head>

      <nav>
        <div className="logo"><span className="logo-icon">🎁</span><span className="logo-name">Hediye<span>Ustası</span></span></div>
        <span className="nav-tag">Türk Kızına Özel AI</span>
      </nav>

      <section className="hero">
        <div className="hero-badge"><span className="hero-dot" />Türk kızı psikolojisini anlayan tek uygulama</div>
        <h1>Hediye değil,<br /><em>bir his ver.</em></h1>
        <p>Türk kızı kolayca etkilenmez. Birkaç soruda %90 isabetli öneriler.</p>
      </section>

      <div className="pbar-wrap">
        <div className="pbar-track"><div className="pbar-fill" style={{ width: `${pct}%` }} /></div>
        <div className="pbar-lbl">{pLabel}</div>
      </div>

      <div className="form-wrap">

        <div className="section">
          <div className="sec-head">Nasıl bir ilişkiniz var?</div>
          <div className="depth-grid">
            {[
              ['Yeni Sevgili','0–3 ay, tanışıyorsunuz','yeni sevgili (0-3 aylık ilişki)'],
              ['Ciddi Sevgili','3 ay–1 yıl, iyi tanışıyorsunuz','ciddi sevgili (3 ay – 1 yıl)'],
              ['Uzun Süreli','1+ yıl, derin bir bağ var','uzun süreli sevgili (1 yıldan fazla)'],
              ['Beğendiğim Kız','Resmi yok, etkilemek istiyorsun','beğendiğim kız (resmi ilişki yok)'],
              ['Kız Arkadaş','Platonik, yakın','yakın kız arkadaş (platonik)'],
              ['Kız Kardeş','Kardeş veya kuzen','kız kardeş veya kuzen'],
            ].map(([t, s, v]) => (
              <DepthCard key={v} title={t} sub={s} active={rel === v} onClick={() => setRel(v)} />
            ))}
          </div>
        </div>

        <div className="section">
          <div className="field-lbl">Yaşı kaç civarı?</div>
          <div className="chips-row">
            {[['16-19 (lise)','16–19'],['20-24 (üniversite)','20–24'],['25-29','25–29'],['30-35','30–35'],['36-45','36–45'],['45+','45+']].map(([v,l]) => (
              <Chip key={v} label={l} active={age===v} onClick={() => setAge(v)} />
            ))}
          </div>
        </div>

        <div className="section">
          <div className="field-lbl">Karakter yapısı <span className="opt">— birden fazla seç</span></div>
          <div className="chips-row">
            {[
              ['duygusal ve romantik','Duygusal & Romantik'],
              ['pratik ve gerçekçi','Pratik & Gerçekçi'],
              ['estetik takıntılı','Estetik Takıntılı'],
              ['sosyal medya aktif','Sosyal Medya Aktif'],
              ['entelektüel, kitap sever','Entelektüel'],
              ['ev sever, huzuru önemser','Ev & Huzur Sever'],
              ['bağımsız ve güçlü','Güçlü & Bağımsız'],
              ['şıklık ve modayı sever','Şık & Moda Sever'],
              ['macera sever','Macera Sever'],
              ['geleneksel ve aile odaklı','Geleneksel'],
            ].map(([v, l]) => (
              <Chip key={v} label={l} active={chars.has(v)} onClick={() => toggle(chars, setChars, v)} />
            ))}
          </div>
        </div>

        <div className="section">
          <div className="field-lbl">Özel gün</div>
          <div className="chips-row">
            {[
              ['doğum günü','Doğum Günü'],['sevgililer günü','Sevgililer Günü'],
              ['yıldönümü','Yıldönümü'],['barışma veya özür','Barışma / Özür'],
              ['nedensiz sürpriz','Nedensiz Sürpriz'],['bayram','Bayram'],
              ['mezuniyet','Mezuniyet'],['yılbaşı','Yılbaşı'],
              ['ilk buluşma, etkilemek için','Etkilemek İçin'],
            ].map(([v, l]) => (
              <Chip key={v} label={l} active={occ===v} onClick={() => setOcc(v)} />
            ))}
          </div>
        </div>

        <div className="section">
          <div className="field-lbl">Hassas noktalar <span className="opt">— kaçınman gerekenler</span></div>
          <div className="chips-row">
            {[
              ['jenerik hediyelerden nefret eder','Jeneriki Sevmez'],
              ['abartılı pahalı hediyeler baskı yaratır','Abartıyı Sevmez'],
              ['pratik ev aleti romantik bulmaz','Ev Aleti İstemez'],
              ['görünüş yorum içeren hediyeler','Görünüş Yorumu Yok'],
            ].map(([v, l]) => (
              <Chip key={v} label={l} active={sens.has(v)} onClick={() => toggle(sens, setSens, v)} color="gold" />
            ))}
          </div>
          {dangerItems().length > 0 && (
            <div className="danger-zone">
              <div className="danger-lbl">🚫 Bunları ALMA — yüksek risk</div>
              <div className="danger-chips">
                {dangerItems().map((item, i) => <span key={i} className="danger-chip">{item}</span>)}
              </div>
            </div>
          )}
        </div>

        <div className="section">
          <div className="field-lbl">İlgi alanları <span className="opt">— birden fazla seç</span></div>
          <div className="chips-row">
            {[
              ['müzik','Müzik'],['kahve kültürü','Kahve'],['seyahat','Seyahat'],
              ['kitap okuma','Kitap'],['dizi ve film','Dizi/Film'],['spor ve fitness','Spor'],
              ['yemek ve mutfak','Yemek'],['fotoğrafçılık','Fotoğraf'],
              ['çizim ve el sanatları','Sanat'],['doğa ve bitkiler','Bitki/Doğa'],
              ['moda ve stil','Moda'],['cilt bakımı','Cilt Bakımı'],
              ['yoga ve meditasyon','Yoga'],['teknoloji','Teknoloji'],
            ].map(([v, l]) => (
              <Chip key={v} label={l} active={ints.has(v)} onClick={() => toggle(ints, setInts, v)} />
            ))}
          </div>
        </div>

        <div className="section">
          <div className="field-lbl">Hediye hangi mesajı taşısın? <span className="opt">— birden fazla seç</span></div>
          <div className="chips-row">
            {[
              ['seni düşünüyorum','"Seni Düşünüyorum"'],
              ['ne kadar özel olduğunu hissettir','Kendini Özel Hissettir'],
              ['seni iyi tanıyorum','"Seni Tanıyorum"'],
              ['ciddi ilişki istiyorum','"Ciddiyim"'],
              ['anımızı kutlamak','Anımızı Kutla'],
              ['özür dilemek','Özür / Barışma'],
              ['manevi dini anlam','Manevi Anlam'],
              ['pratik olsun','Pratik Olsun'],
            ].map(([v, l]) => (
              <Chip key={v} label={l} active={msgs.has(v)} onClick={() => toggle(msgs, setMsgs, v)} color="lav" />
            ))}
          </div>
        </div>

        <div className="section">
          <div className="field-lbl">Bildiğin bir detay? <span className="opt">— ne kadar çok yazar o kadar isabetli</span></div>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Örn: Kahveyi çok sever, son zamanlarda stresli, siyahı çok sever..."
            className="notes-input"
            rows={3}
          />
        </div>

        <div className="section">
          <div className="field-lbl">Bütçen</div>
          <div className="budget-num">{BDGS[budget]} <small>civarı</small></div>
          <input type="range" min={0} max={11} value={budget} step={1}
            onChange={e => setBudget(+e.target.value)} className="bdg-slider" />
          <div className="budget-ticks"><span>50₺</span><span>200₺</span><span>500₺</span><span>1.500₺</span><span>5.000₺+</span></div>
        </div>

        <div className="hr" />
        {error && <div className="err-msg">{error}</div>}
        <button className="sub-btn" onClick={generate} disabled={loading}>
          {loading ? <span className="loading-row"><span className="spinner" /> AI analiz ediyor...</span> : 'Hediye Fikirlerini Bul'}
        </button>
      </div>
    </div>
  );
}
