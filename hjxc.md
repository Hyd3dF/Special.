Şu anda web sitemizde kullanıcı siteye girer girmez veri tabanına çok fazla istek atılıyor. Bu hem performans hem de maliyet açısından kötü. Bunu optimize edelim:

1) İlk girişte sadece “feed” için minimum veri yüklensin

Kullanıcı ana sayfaya ilk girdiğinde sadece gönderilerin temel bilgileri gelsin (ör: post id, yazar, içerik, tarih).

Etkileşim tarafında sadece sayaçlar yüklensin ve gösterilsin:

beğeni sayısı

yorum sayısı

yeniden paylaşma sayısı (kaç kez tıklanmış / repost sayısı)

Yorumların içeriği veya yorum listesi ilk yüklemede gelmesin.

2) Lazy-load (tıklayınca yükle) + cache (bir kere yüklediyse tekrar yükleme)

Kullanıcı yorum sayfasına tıklayınca o postun yorumları o anda yüklensin.

Kullanıcı yorum sayfasından çıkıp tekrar girerse:

Eğer o post için yorumlar daha önce yüklendiyse, ikinci kez aynı veriyi tekrar çekmeyin (cache/memory/local state ile tutun).

Sadece kullanıcı “yenile” gibi bir şey yaparsa yeniden çekilebilir.

Aynı mantık diğer sayfalar için de geçerli olmalı.

3) Sayfalara göre istekleri ayırın (sayfa açılmadan istek atılmasın)

Bildirimler: Kullanıcı bildirim sayfasına tıklamadıkça bildirim verisi hiç çekilmesin. Tıklayınca yüklensin, sonra cache’de kalsın.

Mesajlar / Sohbet: Kullanıcı mesajlar sayfasına girince konuşma listesi yüklensin. Sayfaya tekrar girince gereksiz yere tekrar tekrar çekmeyin (cache + gerektiğinde arka planda hafif güncelleme).

Her sayfanın veri çekme mantığı kendi dosyasında / kendi “data loader” modülünde olsun. Böylece kod karmaşası olmaz, kontrol bizde olur.

4) Feed pagination zorunlu: maksimum 50 gönderi

İlk açılışta maksimum 50 post gösterin.

Kullanıcı aşağı indikçe “load more” / infinite scroll ile her seferinde 50 post daha çekin.

Veri tabanındaki tüm postları tek seferde çekmeyin. (limit + offset/cursor mantığı şart)

Hedef

Gereksiz istekleri ciddi şekilde azaltmak,

Sunucuyu/veri tabanını yormadan hızlı hissettirmek,

Kullanıcı deneyimini canlı tutmak (ama “spam request” yapmadan).

Bunu güçlü ve temiz bir mimariyle uygulayalım: minimum first-load + tıklayınca yükle + cache + 50’li pagination + sayfa bazlı data loader dosyaları.