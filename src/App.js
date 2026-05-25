import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

// ==========================================
// 🔴 SUPABASE BAĞLANTISI (BİLGİLERİNİ GİR)
// ==========================================
const SUPABASE_URL = 'https://qryjkhjpzkqmmktwzgmj.supabase.co'; 
const SUPABASE_KEY = 'sb_publishable_T1CAXlOTQuJMQy0tLe-OBA_Ei8HQOBf';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
// ==========================================

export default function App() {
  const [macAdresi, setMacAdresi] = useState('');
  const [girisYapildi, setGirisYapildi] = useState(false);
  const [cihazVerisi, setCihazVerisi] = useState(null);
  const [m3uLinki, setM3uLinki] = useState('');
  const [hataMesaji, setHataMesaji] = useState('');
  const [basariMesaji, setBasariMesaji] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);

  // 1. ADIM: CİHAZ DOĞRULAMA (LOGIN)
  const girisYap = async (e) => {
    e.preventDefault();
    setHataMesaji('');
    setYukleniyor(true);

    if (!macAdresi) {
      setHataMesaji('Lütfen TV ekranınızdaki MAC adresini girin.');
      setYukleniyor(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('cihazlar')
        .select('*')
        .eq('mac_adresi', macAdresi.trim())
        .single();

      if (error || !data) {
        setHataMesaji('Cihaz bulunamadı! Lütfen önce televizyonunuzdan NexusTV uygulamasını açın.');
      } else {
        setCihazVerisi(data);
        setM3uLinki(data.m3u_linki || '');
        setGirisYapildi(true);
      }
    } catch (err) {
      setHataMesaji('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    }
    setYukleniyor(false);
  };

  // 2. ADIM: M3U LİNKİ GÜNCELLEME
  const linkiKaydet = async (e) => {
    e.preventDefault();
    setBasariMesaji('');
    setHataMesaji('');
    setYukleniyor(true);

    try {
      const { error } = await supabase
        .from('cihazlar')
        .update({ m3u_linki: m3uLinki.trim() })
        .eq('mac_adresi', cihazVerisi.mac_adresi);

      if (error) {
        setHataMesaji('Link kaydedilirken bir hata oluştu.');
      } else {
        setBasariMesaji('✅ Harika! Link başarıyla TV\'nize gönderildi. Televizyonunuzu yeniden başlatın.');
      }
    } catch (err) {
      setHataMesaji('Bir hata oluştu.');
    }
    setYukleniyor(false);
  };

  return (
    <div style={styles.kapsayici}>
      {/* ARKA PLAN */}
      <div style={styles.arkaPlanKatmani}></div>
      
      {/* VİTRİN KART KISMI */}
      <div style={styles.anaKart}>
        
        {/* LOGO */}
        <div style={styles.logoAlani}>
          <span style={styles.logoNokta}></span>
          <h2 style={styles.logoMetin}>NEXUS<span style={styles.logoTv}>TV</span></h2>
        </div>

        {!girisYapildi ? (
          /* ================= GİRİŞ EKRANI ================= */
          <div style={styles.formAlani}>
            <h1 style={styles.baslik}>Cihazınızı Yönetin</h1>
            <p style={styles.altBaslik}>Televizyon ekranınızda yazan MAC adresini girerek yayınlarınızı yükleyin.</p>
            
            <form onSubmit={girisYap} style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
              <div>
                <label style={styles.etiket}>MAC / Cihaz Adresi</label>
                <input 
                  type="text" 
                  placeholder="Örn: NX-8842-TV" 
                  value={macAdresi}
                  onChange={(e) => setMacAdresi(e.target.value)}
                  style={styles.input}
                />
              </div>
              {hataMesaji && <div style={styles.hataKutusu}>🚨 {hataMesaji}</div>}
              <button type="submit" disabled={yukleniyor} style={styles.butonAna}>
                {yukleniyor ? 'Aranıyor...' : 'Giriş Yap'}
              </button>
            </form>
          </div>
        ) : (
          /* ================= YÖNETİM PANELİ (DASHBOARD) ================= */
          <div style={styles.formAlani}>
            
            {/* LİSANS DURUM KARTI */}
            <div style={styles.lisansKarti}>
              <div>
                <span style={{color: '#94A3B8', fontSize: '13px', fontWeight: 'bold'}}>CİHAZ KODU</span>
                <h3 style={{margin: '5px 0 0 0', color: '#FFF', letterSpacing: '1px'}}>{cihazVerisi.mac_adresi}</h3>
              </div>
              <div style={{...styles.lisansRozet, backgroundColor: cihazVerisi.is_premium ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: cihazVerisi.is_premium ? '#10B981' : '#EF4444', border: `1px solid ${cihazVerisi.is_premium ? '#10B981' : '#EF4444'}`}}>
                {cihazVerisi.is_premium ? 'PREMIUM AKTİF' : 'DENEME SÜRÜMÜ'}
              </div>
            </div>

            {/* LİNK YÜKLEME FORMU */}
            <form onSubmit={linkiKaydet} style={{display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '30px'}}>
              <div>
                <label style={styles.etiket}>M3U Yayın Linkiniz (URL)</label>
                <input 
                  type="text" 
                  placeholder="https://..." 
                  value={m3uLinki}
                  onChange={(e) => setM3uLinki(e.target.value)}
                  style={styles.input}
                />
                <p style={{fontSize: '12px', color: '#52667D', margin: '8px 0 0 0'}}>İptv sağlayıcınızdan aldığınız m3u veya m3u8 uzantılı linki yapıştırın.</p>
              </div>
              
              {basariMesaji && <div style={styles.basariKutusu}>{basariMesaji}</div>}
              {hataMesaji && <div style={styles.hataKutusu}>🚨 {hataMesaji}</div>}
              
              <button type="submit" disabled={yukleniyor} style={styles.butonAna}>
                {yukleniyor ? 'Gönderiliyor...' : 'TV\'ye Gönder'}
              </button>
            </form>

            {/* ÖDEME HUNİSİ (UPSELL) */}
            {!cihazVerisi.is_premium && (
              <div style={styles.odemeKutusu}>
                <h4 style={{margin: '0 0 10px 0', color: '#FFF', fontSize: '16px'}}>Süreniz Dolmadan Premium Olun</h4>
                <p style={{color: '#94A3B8', fontSize: '13px', margin: '0 0 15px 0'}}>NexusTV'nin tüm lüks özelliklerini ömür boyu, kesintisiz kullanmaya devam edin.</p>
                <button style={styles.odemeButonu}>Sadece 10 € - Ömür Boyu Lisans Al</button>
              </div>
            )}
            
            <button onClick={() => setGirisYapildi(false)} style={styles.cikisButonu}>Farklı Cihaza Geç</button>
          </div>
        )}
      </div>
    </div>
  );
}

// 🎨 PREMİUM SİTE STİLLERİ
const styles = {
  kapsayici: { display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100vw', height: '100vh', backgroundColor: '#05070C', fontFamily: 'system-ui, sans-serif', position: 'relative' },
  arkaPlanKatmani: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundImage: 'radial-gradient(circle at top right, rgba(0, 229, 255, 0.1), transparent 40%), radial-gradient(circle at bottom left, rgba(5, 7, 12, 1), transparent 60%)', zIndex: 1 },
  anaKart: { width: '100%', maxWidth: '450px', backgroundColor: 'rgba(11, 15, 25, 0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '24px', padding: '40px', zIndex: 2, boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' },
  logoAlani: { display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center', marginBottom: '40px' },
  logoNokta: { width: '8px', height: '8px', backgroundColor: '#00E5FF', borderRadius: '50%', boxShadow: '0 0 15px #00E5FF' },
  logoMetin: { fontSize: '24px', fontWeight: '900', color: '#FFF', margin: 0, letterSpacing: '1px' },
  logoTv: { color: 'rgba(255, 255, 255, 0.3)' },
  formAlani: { display: 'flex', flexDirection: 'column' },
  baslik: { fontSize: '24px', fontWeight: 'bold', color: '#FFF', margin: '0 0 10px 0', textAlign: 'center' },
  altBaslik: { fontSize: '14px', color: '#94A3B8', textAlign: 'center', margin: '0 0 30px 0', lineHeight: '1.5' },
  etiket: { fontSize: '13px', fontWeight: 'bold', color: '#94A3B8', marginBottom: '8px', display: 'block' },
  input: { width: '100%', padding: '15px', backgroundColor: '#05070C', border: '1px solid #1E293B', borderRadius: '8px', color: '#FFF', fontSize: '15px', outline: 'none', boxSizing: 'border-box' },
  butonAna: { width: '100%', padding: '16px', backgroundColor: '#00E5FF', color: '#000', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s', marginTop: '10px' },
  hataKutusu: { padding: '12px', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderLeft: '3px solid #EF4444', color: '#EF4444', fontSize: '13px', borderRadius: '4px' },
  basariKutusu: { padding: '12px', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderLeft: '3px solid #10B981', color: '#10B981', fontSize: '14px', borderRadius: '4px', fontWeight: 'bold' },
  lisansKarti: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.03)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' },
  lisansRozet: { padding: '6px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', letterSpacing: '0.5px' },
  odemeKutusu: { marginTop: '30px', padding: '25px', backgroundColor: 'rgba(255, 186, 8, 0.05)', border: '1px solid rgba(255, 186, 8, 0.2)', borderRadius: '12px', textAlign: 'center' },
  odemeButonu: { width: '100%', padding: '14px', backgroundColor: '#FFBA08', color: '#000', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '900', cursor: 'pointer' },
  cikisButonu: { width: '100%', padding: '15px', backgroundColor: 'transparent', color: '#52667D', border: 'none', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', marginTop: '20px' }
};