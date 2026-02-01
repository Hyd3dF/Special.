# Projectfile

## Dosya Hakkında

Bu dosya, projenin tüm kullanıcı arayüzü (UI) yapısını, navigasyonu, sayfa düzenlerini, stil seçimlerini ve bileşen detaylarını belgeler. Bu belge, projedeki tüm değişikliklerin, güncellemelerin ve her bir sayfanın detaylı açıklamasını içerir.

---

## Proje Genel Bakış

**Proje Adı:** Mindless (oroya.xyz)

**Açıklama:** Düşüncelerinizi paylaşabileceğiniz, trend konuları keşfedebileceğiniz ve başkalarıyla bağlantı kurabileceğiniz bir sosyal medya platformu.

**Teknoloji Yığını:**
- **Frontend:** React 19.x + TypeScript
- **Styling:** Tailwind CSS (CDN) + CSS Variables
- **Backend:** NocoDB + Netlify Functions
- **Fonts:** Inter (body text), Space Grotesk (display)
- **Icons:** Lucide React
- **Build:** Vite
- **Hosting:** Netlify

---

## Yapılan Değişiklikler ve Güncellemeler

### Son Güncellemeler

1. **Bu dosyanın oluşturulması:** Projenin tüm UI yapısını, yönlendirme (routing), düzen (layout) ve stil davranışlarını tek bir yerde belgelemek için.

2. **Kimlik doğrulama sistemi:** Tam fonksiyonel giriş/kayıt/şifre sıfırlama akışı uygulandı.

3. **Çoklu dil desteği (i18n):** İngilizce, Türkçe ve Arapça dil desteği eklendi.

4. **Sohbet sistemi:** Profil araması ve anlık mesajlaşma özelliği eklendi.

5. **Bildirim sistemi:** Beğeni ve yorum bildirimleri uygulandı.

6. **Repost/Paylaşım özelliği:** Gönderi yeniden paylaşım algoritması eklendi.

7. **SEO optimizasyonları:** Meta etiketleri, robots.txt, sitemap.xml eklendi.

8. **Hız sınırlama (Rate limiting):** Giriş ve kayıt endpoint'leri için koruma eklendi.

9. **Doğrulama rozeti:** Tüm kullanıcılar için kırmızı doğrulama rozeti eklendi.

10. **Responsive tasarım:** Mobil ve masaüstü düzenleri uygulandı.

---

## Bu Dosya Nasıl Çalışır

Her bölüm, `App.tsx` ve ilgili bileşenlerdeki bir rotaya veya düzene karşılık gelir. Bir ekran değiştiğinde, belgenin doğru kalması için ilgili bölüm güncellenmelidir.

---

## Arayüz Stili (Interface Style)

### Genel Tasarım Felsefesi

Arayüz, minimal ve temiz bir Twitter/X benzeri tasarım yaklaşımı kullanır. Tasarımın temel özellikleri:

- **Flat Design:** Düz yüzeyler, ince kenarlıklar, yuvarlatılmış köşeler
- **Minimal Gradyanlar:** Sadece profil banner ve butonlarda hafif gradyan
- **Temiz Tipografi:** Inter font ailesi ile okunabilir metinler
- **Konsantre Renk Paleti:** Siyah/beyaz temel, vurgular için aksan renkleri

### Renk Sistemi

CSS değişkenleri `index.html` içinde tanımlanmıştır:

#### Açık Mod (Light Mode)
```css
--bg-base: #ffffff           /* Ana arka plan */
--bg-hover: #f7f9f9          /* Hover durumu */
--bg-active: #eff3f4         /* Aktif elemanlar */
--text-primary: #0f1419      /* Birincil metin */
--text-secondary: #536471    /* İkincil metin */
--text-tertiary: #b9cad3     /* Üçüncül metin */
--border-color: #eff3f4      /* Hafif kenarlık */
--border-strong: #cfd9de      /* Güçlü kenarlık */
--accent-primary: #0f1419    /* Vurgu rengi (siyah) */
--accent-contrast: #ffffff   /* Vurgu kontrast */
```

#### Koyu Mod (Dark Mode)
```css
--bg-base: #000000           /* Siyah arka plan */
--bg-hover: #16181c          /* Hover durumu */
--bg-active: #202327         /* Aktif elemanlar */
--text-primary: #e7e9ea      /* Açık gri metin */
--text-secondary: #71767b    /* İkincil metin */
--accent-primary: #e7e9ea    /* Beyaz vurgu */
--accent-contrast: #000000   /* Siyah kontrast */
```

### Tipografi

- **Body Font:** Inter (300, 400, 500, 600)
- **Display Font:** Space Grotesk (700)
- **Font Feature Settings:** `"rlig" 1, "calt" 1` - Ligature desteği
- **Antialiasing:** `-webkit-font-smoothing: antialiased`

### Animasyonlar

Animasyonlar amaçlı ve inceliklidir:

```css
@keyframes fadeIn     /* Yumuşak görünürlük geçişi */
@keyframes scaleIn    /* Menüler için ölçek geçişi */
@keyframes slideUp    /* Paneller için kaydırma */
@keyframes riseIn     /* Daha belirgin kaydırma */
```

### Buton Stilleri

- **btn-premium / btn-primary:** Koyu arka plan, beyaz metin, tam yuvarlak köşeler
- **btn-ghost:** Şeffaf arka plan, hover'da hafif gri
- **Disabled durumu:** %50 opaklık, cursor-not-allowed

### Input Stilleri

- **input-clean / input-premium:** Şeffaf arka plan, 1px kenarlık, odaklanınca 2px outline
- **Underline variant:** Login/Register sayfalarında alt çizgi stili

### Doğrulama Rozeti (Verification Badge)

Tüm kullanıcılar için kırmızı doğrulama rozeti:

```css
.verified-badge-inline {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  box-shadow: 0 1px 4px rgba(239, 68, 68, 0.3);
}
```

---

## Global Düzen ve Navigasyon

### Masaüstü Üç Sütunlu Düzen

```
┌─────────────────────────────────────────────────────────────┐
│  SOL SIDEBAR   │      ANA İÇERİK       │   SAĞ SIDEBAR      │
│  (88px/275px)  │      (600px)          │   (350px)          │
│                │                       │                    │
│  • Logo        │  • Sayfa başlığı      │  • Arama           │
│  • Navigasyon  │  • İçerik             │  • Trend konular   │
│  • Yaz butonu  │                       │  • Footer linkleri │
│  • Profil      │                       │                    │
└─────────────────────────────────────────────────────────────┘
```

### Sol Sidebar Detayları (Tüm Sayfalar)

Sol sidebar aşağıdaki elemanları içerir:

1. **Logo:** Italic "o" harfi, siyah daire içinde. Tıklanınca Ana akışa yönlendirir.

2. **Navigasyon Öğeleri:**
   - 🏠 **Home (Ana Akış):** Feed görünümüne gider
   - 🧭 **Explore (Keşfet):** Keşfet sayfasına gider
   - 🔔 **Alerts (Bildirimler):** Bildirimler sayfasına gider (okunmamış badge'i)
   - 💬 **Chats (Sohbetler):** Mesajlaşma sayfasına gider
   - 👤 **Profile (Profil):** Kullanıcı profiline gider
   - ⚙️ **Settings (Ayarlar):** Ayarlar sayfasına gider

3. **Gönderi Yaz Butonu:** "Post" veya kalem ikonu, btn-premium stili

4. **Profil Kartı (Alt Kısım):**
   - Avatar rozeti (baş harfler)
   - Görünen ad
   - @kullanıcıadı
   - Üç nokta menüsü (Profil, Ayarlar, Çıkış)

### Mobil Düzen

- **Üst Header:** Avatar, "oroya" logosu, ayarlar ikonu
- **Alt Navigasyon Barı:** Home, Search, Notifications, Chats

---

## Sayfalar ve Görünümler

### 1. Ana Akış (Feed) - `/`

#### Sol Taraf
Masaüstü sol sidebar görünür kalır: logo, navigasyon menüsü, gönderi oluştur butonu ve alt kısımda profil menüsü.

#### Sayfa Detayları

**Başlık Bölümü:**
- Yapışkan başlık: "Home" yazısı ve yenile butonu
- Arka plan: 85% opaklık, backdrop-blur-md

**Gönderi Oluşturucu:**
- Masaüstünde: Satır içi (inline) gönderi alanı
- Avatar rozeti, içerik girişi, kategori seçici
- "Post" butonu

**Mobil FAB:**
- Sağ alt köşede sabit kalem ikonu butonu
- Dokunulduğunda tam ekran gönderi oluşturucu açılır

**Gönderi Kartları (PostCard):**
Her gönderi kartı şunları içerir:
- Avatar ve kullanıcı bilgileri (ad, @handle, zaman damgası)
- Doğrulama rozeti (kullanıcı adının yanında)
- Gönderi başlığı ve içeriği
- Etiketler ve kategori
- Aksiyon butonları: Yorum, Repost, Beğeni, Paylaş
- Tıklanabilir: Detay sayfasına yönlendirir

**Repost Vurgusu:**
- Yeniden paylaşılan gönderiler soft arka plan ve ring ile vurgulanır
- `--repost-accent-soft` rengi kullanılır

**Yorum Bölümü:**
- Gönderide genişletilir
- Yorum giriş alanı ve gönderilmiş yorumlar listesi
- Thread yapısı (iç içe yorumlar)

---

### 2. Keşfet (Explore) - `/explore`

#### Sol Taraf
Masaüstü sol sidebar görünür kalır.

#### Sayfa Detayları

**Başlık:**
- Yapışkan arama girişi
- Arama ikonlu input, focus'ta Search sayfasına yönlendirir

**İçerik:**
- Sıralanmış gönderi listesi
- Algoritmaya göre popülerlik sırası
- Aynı PostCard düzeni kullanılır

**Sağ Sidebar:**
- Sadece footer linkleri gösterilir
- Trend konular bu sayfada gizli

---

### 3. Arama (Search) - `/search`

#### Sol Taraf
Masaüstü sol sidebar görünür kalır.

#### Sayfa Detayları

**Arama Barı:**
- Yapışkan pozisyon
- Temizle butonu (X ikonu)
- Anlık arama

**Sekme Yapısı:**
- **Profiles (Profiller):** Kullanıcı arama sonuçları
- **Posts (Gönderiler):** Gönderi arama sonuçları

**Profil Sonuçları:**
- Avatar (baş harfler)
- Görünen ad ve @handle
- Biyografi kısa özeti
- Takip et butonu
- Sohbet başlat butonu

**Gönderi Sonuçları:**
- Yazar bilgisi
- Başlık ve içerik özeti
- Zaman damgası

**Boş Durumlar:**
- Yükleniyor göstergesi
- "Sonuç bulunamadı" mesajı

---

### 4. Bildirimler (Notifications) - `/notifications`

#### Sol Taraf
Masaüstü sol sidebar görünür kalır.

#### Sayfa Detayları

**Başlık:**
- Yapışkan pozisyon
- "Notifications" yazısı

**Bildirim Satırları:**
Her bildirim şunları içerir:
- Avatar
- Kalın @kullanıcıadı
- Bildirim mesajı (yorum/beğeni)
- Zaman damgası
- Okundu göstergesi

**Bildirim Türleri:**
- Yorum bildirimi: "commented on [başlık]: [yorum özeti]"
- Beğeni bildirimi: "liked your post [başlık]"

**Boş Durum:**
- "Henüz bildirim yok" mesajı

---

### 5. Sohbetler (Chats) - `/chats`

#### Sol Taraf
Masaüstü sol sidebar görünür kalır. Sohbet kartı içinde sol panel konuşma listesini gösterir.

#### Sayfa Detayları

**İki Panel Yapısı:**

**Sol Panel - Konuşma Listesi:**
- Kişi listesi
- Avatar, son mesaj önizlemesi
- Okunmamış badge
- Profil arama toggle'ı

**Sağ Panel - Aktif Konuşma:**
- Yapışkan başlık (kişi adı)
- Mesaj baloncukları (gönderilen/alınan farklı hizalama)
- Zaman damgaları
- Alt kısımda mesaj yazma alanı (input + gönder butonu)

**Mobil Davranış:**
- Seçime göre liste/konuşma arasında geçiş

**Ana Genişlik:**
- `max-w-4xl` (normal sayfalardan geniş)

---

### 6. Profil - `/profile` ve `/profile/:userId`

#### Sol Taraf
Masaüstü sol sidebar görünür kalır.

#### Sayfa Detayları

**Başlık:**
- Geri butonu (chevron)
- Profil adı
- Gönderi sayısı

**Hero Bölümü:**
- Gradyan banner (128px yükseklik)
- Yüzen avatar rozeti (-top-10 pozisyon)

**Profil Bilgileri:**
- **Görünen Ad** + Doğrulama rozeti
- @kullanıcıadı
- Takip/Takipçi sayıları
- Sosyal linkler (Instagram, Telegram, WhatsApp, TikTok)

**Aksiyon Butonları:**
- **Kendi Profili:** "Edit profile" butonu → Ayarlar'a gider
- **Başka Profil:** "Follow/Following" + "Message" butonları

**Sekmeler:**
- **Posts:** Kullanıcının gönderileri
- **Likes:** Beğendiği gönderiler

**Gönderi Listesi:**
- Aynı PostCard düzeni

---

### 7. Ayarlar (Settings) - `/settings`

#### Sol Taraf
Masaüstü sol sidebar görünür kalır.

#### Sayfa Detayları

**Ana Genişlik:** `max-w-4xl` (geniş görünüm)

**Bölüm Listesi:**
1. 👤 **Profile:** Avatar ve hesap alanları
2. 🔗 **Social Links:** Instagram, Telegram, WhatsApp, TikTok URL'leri
3. 🛡️ **Security:** Kullanıcı adı, e-posta, şifre güncelleme
4. 🎨 **Theme:** Art (açık) / Dark (koyu) mod seçimi
5. 🌐 **Language:** English, Türkçe, العربية seçimi

**Alt Bölüm Detayları:**

**Profile Bölümü:**
- Avatar önizlemesi
- Kullanıcı bilgileri görüntüleme

**Social Links Bölümü:**
- Her platform için URL giriş alanı
- Kaydet butonu
- Başarı/hata mesajları

**Security Bölümü:**
- Kullanıcı adı alanı (max 30 karakter)
- E-posta alanı (max 100 karakter)
- Şifre alanı (max 50 karakter)
- Tüm alanlar zorunlu
- Güncelle butonu

**Theme Bölümü:**
- Art (açık mod) seçeneği
- Dark (koyu mod) seçeneği
- Anlık geçiş, tercih kaydedilir

**Language Bölümü:**
- Dil seçenekleri listesi
- Seçim check ikonu ile gösterilir
- Anlık uygulama, localStorage'a kaydedilir

---

### 8. Gönderi Oluştur (Create Post) - `/create-post`

#### Sol Taraf
Masaüstü sol sidebar görünür kalır, ancak modal merkezde ve tam ekrandır.

#### Sayfa Detayları

**Modal Yapısı:**
- Fixed overlay (koyu arka plan)
- Beyaz/siyah kart (max-w-3xl)
- Kapatma butonu (X)
- Masaüstünde "Drafts" linki

**Form Alanları:**
- **Başlık:** Gönderi başlığı
- **İçerik:** Ana içerik alanı (textarea)
- **Kategori:** Aranabilir dropdown menü (ikonlu)
- **Etiket:** Opsiyonel etiket

**Kategori Listesi:**
- 🎮 Oyunlar
- 🔥 Popüler Oyunlar
- 💬 Tartışma
- 📰 Haberler
- ⭐ Popüler
- 🎵 Müzik & Şarkılar
- 💻 Teknoloji
- 👨‍💻 Yazılım & Kodlama
- 🤖 Yapay Zeka
- 💼 İş & Kariyer
- 🎓 Eğitim
- 🏆 Spor
- 🎬 Film & Dizi
- 📱 Sosyal Medya
- 🚀 Girişimcilik
- 💰 Finans & Kripto
- 🎨 Sanat
- 📷 Fotoğraf
- ✈️ Seyahat
- 🌿 Yaşam
- 🎉 Eğlence

**Aksiyon Butonları:**
- Mobil: Üst header'da "Cancel" ve "Post"
- Masaüstü: Alt action bar

---

### 9. Gönderi Detayı (Post Details) - `/post/:postId`

#### Sol Taraf
Masaüstü sol sidebar görünür kalır.

#### Sayfa Detayları

**Başlık:**
- Geri butonu
- Gönderi başlığı

**Gönderi Görünümü:**
- Detay modunda PostCard
- Tam içerik gösterimi
- Tüm yorumlar genişletilmiş
- Aksiyon butonları aktif

**Hata Durumu:**
- Gönderi bulunamadıysa: "Post not found" mesajı
- Yükleniyorsa: Spinner

---

### 10. Kurallar ve Protokoller - `/rules` ve `/rules/:slug`

#### Sol Taraf
Kimlik doğrulaması yapılmamışken global sol sidebar yoktur. Sadece başlıktaki geri butonu görünür.

#### Sayfa Detayları

**Index Görünümü (`/rules`):**
- Giriş kartı: Platform kuralları hakkında bilgi
- Bölüm listesi (ikonlu)
- Her bölüm tıklanabilir

**Detay Görünümü (`/rules/:slug`):**
- Bölüm başlığı
- Açıklama paragrafları
- Opsiyonel madde işaretli liste
- "Listeye dön" aksiyonu

---

### 11. Giriş (Login) - `/login`

#### Sol Taraf (Auth Layout)
Masaüstünde koyu hero paneli "Oroya Protocols" markası ile gösterilir. Mobilde bu panel gizlidir.

**Hero Panel İçeriği:**
- Büyük başlık
- Alt metin
- Dekoratif elemanlar

#### Sayfa Detayları

**Form Alanları:**
- **Username or Email:** Alt çizgi stilli input, User ikonu
- **Password:** Alt çizgi stilli input, Lock ikonu
- Şifremi unuttum linki

**Buton:**
- Siyah arka plan, beyaz metin
- UPPERCASE font
- Ok ikonu (hover'da hareket)

**Alt Linkler:**
- "Hesabınız yok mu? Hesap Oluştur" linki
- "Community Protocols & Terms" linki

**Hata Gösterimi:**
- Kırmızı kenarlık, kırmızı arka plan
- AlertCircle ikonu
- Hata mesajı

---

### 12. Kayıt (Register) - `/register`

#### Sol Taraf
Login ile aynı auth hero paneli.

#### Sayfa Detayları

**Form Alanları:**
- **Full Name:** Görünen ad
- **Username:** Benzersiz kullanıcı adı
- **Email:** E-posta adresi
- **Password:** Şifre

Tüm alanlar alt çizgi stili ve ikon süslemeli.

**Buton:**
- Siyah arka plan, UPPERCASE
- "Create Account" metni

**Alt Linkler:**
- "Zaten hesabınız var mı? Giriş Yap"
- Kurallar linki

---

### 13. Şifre Sıfırlama Doğrulama - `/password-reset`

#### Sol Taraf
Login ile aynı auth hero paneli.

#### Sayfa Detayları

**Form:**
- Kullanıcı adı giriş alanı
- E-posta giriş alanı
- Doğrulama ve hata mesajları satır içi gösterilir

**Aksiyon:**
- "Back to Login" butonu

---

### 14. Şifre Sıfırlama Yeni Şifre - `/password-reset/new`

#### Sol Taraf
Login ile aynı auth hero paneli.

#### Sayfa Detayları

**Form:**
- Yeni şifre alanı
- Şifre onayı alanı
- Hata ve başarı durumları

**Fallback Görünümü:**
- Doğrulama eksikse açıklama
- Tekrar dene ve çıkış aksiyonları

---

### 15. Beykent Arayüzü

#### Mevcut Durum
Şu anda kodda özel bir Beykent markalı arayüz **uygulanmamıştır**.

`App.tsx` veya bileşenlerde "Beykent" özel bir sayfa veya bileşen bulunmamaktadır.

#### Gelecek Uygulama İçin Öneriler
Beykent özel bir sayfa gerekiyorsa:

1. Yeni rota eklenmeli: `/beykent` veya `/university/beykent`
2. Özel bileşen oluşturulmalı: `components/BeykentPage.tsx`
3. Beykent renkleri ve logosu entegre edilmeli
4. Bu belge uygulandıktan sonra güncellenmelidir

---

## Sağ Sidebar Detayları

### Görünürlük Kuralları
- Sohbetler ve Ayarlar sayfalarında **gizli**
- Diğer tüm sayfalarda **görünür** (lg: breakpoint ve üstü)

### İçerik

**Arama Kutusu (Feed, Profile, Notifications):**
- Yuvarlak input
- Focus'ta Search sayfasına yönlendirir

**Trend Konular (Sadece Feed):**
- `panel-flat` stili panel
- "What's happening" başlığı
- Kategori ve hashtag listesi (gönderi sayısına göre sıralı)
- "Show more" linki → Explore'a gider

**Trend Öğeleri:**
- Kategori veya hashtag adı
- Gönderi sayısı
- Tıklanabilir: Filtreleme uygular

**Footer Linkleri:**
- Terms of Service
- Privacy Policy
- Cookie Policy
- Accessibility
- Ads info
- © 2026 Mindless, Inc.

---

## Mobil Navigasyon

### Üst Header (Yapışkan)
- Sol: Avatar (tıklanabilir → Profil)
- Orta: "oroya" logosu
- Sağ: Ayarlar ikonu

### Alt Navigasyon Barı
- Home ikonu
- Search ikonu
- Bell ikonu (bildirim badge'i)
- MessageCircle ikonu

Not: `pb-safe` class'ı iPhone çentik güvenli alanı için kullanılır.

---

## Dosya Yapısı Özeti

```
c:\Users\oroto\Desktop\opı\
├── App.tsx                    # Ana uygulama, tüm sayfalar ve state yönetimi
├── index.html                 # HTML şablonu, CSS değişkenleri, font yüklemeleri
├── index.tsx                  # React entry point
├── i18n.ts                    # Çoklu dil çevirileri (EN/TR/AR)
├── nocodb.ts                  # NocoDB API fonksiyonları
├── types.ts                   # TypeScript tip tanımları
├── components/
│   ├── PostCard.tsx           # Gönderi kartı bileşeni
│   ├── CreatePost.tsx         # Gönderi oluşturma formu
│   ├── ChatPage.tsx           # Sohbet sayfası
│   ├── SearchPage.tsx         # Arama sayfası
│   ├── SettingsPage.tsx       # Ayarlar sayfası
│   ├── RulesPage.tsx          # Kurallar sayfası
│   ├── PostDetailPage.tsx     # Gönderi detay sayfası
│   ├── NotificationItem.tsx   # Bildirim satır bileşeni
│   ├── AvatarBadge.tsx        # Avatar rozeti bileşeni
│   ├── ProgressBar.tsx        # İlerleme çubuğu
│   └── auth/
│       ├── AuthLayout.tsx     # Kimlik doğrulama düzeni
│       ├── LoginPage.tsx      # Giriş sayfası
│       ├── RegisterPage.tsx   # Kayıt sayfası
│       ├── PasswordResetVerify.tsx
│       └── PasswordResetNew.tsx
├── features/
│   └── repostFeature.ts       # Repost işlevselliği
├── services/
│   └── ...                    # Servis katmanı
├── utils/
│   ├── storage.ts             # localStorage yardımcıları
│   ├── security.ts            # Sanitizasyon fonksiyonları
│   ├── date.ts                # Tarih formatlama
│   ├── recordMappers.ts       # Veri dönüştürücüler
│   └── ...                    # Diğer yardımcılar
├── netlify/
│   └── functions/
│       └── nocodb.js          # Netlify serverless fonksiyonları
├── public/
│   ├── robots.txt
│   ├── sitemap.xml
│   └── ads.txt
├── hiAI.md                    # Frontend tasarım yönergeleri
├── Projectfile.md             # Bu dosya
├── package.json
└── netlify.toml
```

---

## Sonuç

Bu belge, Mindless (oroya.xyz) projesinin kapsamlı bir teknik ve görsel referansıdır. Her sayfa, bileşen ve stil seçimi burada belgelenmiştir. Proje geliştikçe bu belge güncellenmelidir.

Son güncelleme: 2026-01-06

---

## Mobile Application Project (React Native)

### Ama� ve Parite
- Web uygulamas�n�n i� mant��� (auth, post, yorum, be�eni, repost, takip, sohbet, bildirim) %96 parite ile mobilde korunur.
- Backend katman� farkl� olabilir; mobil istemci ayn� API u�lar�n�n davran���n� takip eder.
- Mobil uygulama React Native ile geli�tirilir; i� mant�k ve ak�� ayn�d�r.

### Backend + Data Flow (Web ile Ayn� Ak��)
API u�lar� web ile ayn�d�r (Netlify Functions / API Proxy):
- Auth: `/auth/register`, `/auth/login`, `/auth/verify`, `/auth/password`
- Posts: `GET /posts`, `POST /posts`, `DELETE /posts/:id`
- Likes: `GET /likes`, `POST /likes`, `DELETE /likes/:id`
- Comments: `GET /comments`, `POST /comments`
- Reposts: `GET /reposts`, `POST /reposts`, `DELETE /reposts`, `GET /reposts/counts`
- Follows: `GET /follows`, `POST /follows`, `DELETE /follows/:id`
- Chats: `GET /chats`, `POST /chats`
- Social: `GET /social`, `POST /social`

Mobil API base adresi `Mobile application project/src/config.ts` i�inde `API_BASE_URL` olarak tan�mlanm��t�r ve prod ortama g�re g�ncellenmelidir.

### Mimari (React Native)
- `Mobile application project/src/state/AppContext.tsx`: Web App.tsx�teki t�m state/handler ak��lar�n�n mobil e�leni�i. Post/like/comment/repost/follow/chat/social i�lemleri ve derived state (feed/explore ranking, bildirimler, trendler) burada y�netilir.
- `Mobile application project/src/services/nocodb.ts`: API istemcisi (web ile ayn� i�lem kontratlar�).
- `Mobile application project/src/utils/`: Explore/Repost s�ralama algoritmalar�, tarih formatlama, sanitize, post i�erik ayr��t�rma.
- `Mobile application project/src/App.tsx`: View-based router (web�deki `currentView` mant���n�n mobil e�leni�i) + alt navigasyon.
- `Mobile application project/src/screens/`: Feed/Explore/Search/Notifications/Chats/Profile/Settings/CreatePost/PostDetail/Auth/Rules ekranlar�.

### Dosya Yap�s� (Mobile application project)
```
Mobile application project/
  App.tsx
  index.js
  package.json
  tsconfig.json
  src/
    App.tsx
    config.ts
    i18n.ts
    settingsData.ts
    siteRulesText.ts
    types.ts
    state/
      AppContext.tsx
    services/
      nocodb.ts
    features/
      repostFeature.ts
    utils/
      commentScore.ts
      date.ts
      exploreRanking.ts
      likeScore.ts
      postContent.ts
      postSearchRanking.ts
      postSearchService.ts
      profileSearchRanking.ts
      profileSearchService.ts
      recordMappers.ts
      repostAlgorithm.ts
      security.ts
      storage.ts
    components/
      AvatarBadge.tsx
      PostCard.tsx
      NotificationItem.tsx
    screens/
      FeedScreen.tsx
      ExploreScreen.tsx
      SearchScreen.tsx
      NotificationsScreen.tsx
      ChatsScreen.tsx
      ProfileScreen.tsx
      SettingsScreen.tsx
      CreatePostScreen.tsx
      PostDetailScreen.tsx
      RulesScreen.tsx
      LoginScreen.tsx
      RegisterScreen.tsx
      PasswordResetVerifyScreen.tsx
      PasswordResetNewScreen.tsx
```

### Notlar
- UI sade ba�lang�� seviyesinde kuruldu; web e�leni�ine g�re detay stili ve etkile�imler ilerleyen ad�mlarda rafine edilecektir.
- Data layer ve i� mant��� web ile ayn�d�r; davran�� paritesi korunur.
