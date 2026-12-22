# E-Portfolyo · Eğitimde Program Geliştirme

https://portfolyo.hangarquiz.com — sayfaları çevrilen kitap biçiminde e-portfolyo (Cloudflare Worker).

- `src/sayfa.html` — kitabın tasarımı ve kodu
- `src/haftalar-01-06.json` — Word belgesinden gelen 01–06. haftalar (metin değiştirilmez)
- `src/ek-sohbet-dokumu.json` — Ek: Yapay Zekâ ile Program Geliştirme Çalışması (birebir sohbet dökümü)
- `src/sertifika.jpg` — ders kapsamında alınan sertifika
- `src/sayfa-sesi.mp3` — sayfa çevirme sesi: Kenney, *RPG Audio* paketinden "bookFlip1" (CC0, kenney.nl), kırpılıp seviyesi ayarlandı
- `build.py` — bunları birleştirip `worker.js` üretir; Cloudflare `worker.js`'i yayımlar

Sitede yazılan haftalık girdiler Cloudflare KV'de (`WEEKS`) durur, bu depoda değil.
Yazma anahtarı Cloudflare'de `EDIT_KEY` gizli değişkenidir; depoda yer almaz.

Güncelleme: `main` dalına gönderilen her değişiklik Cloudflare Workers Builds ile otomatik yayımlanır.
