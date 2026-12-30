# emirozturkdev

Emir Öztürk'ün kişisel portfolyo sitesi. **Nuxt 4**, **Vue 3**, **TypeScript**, **Tailwind CSS**, **@nuxt/content v3** ve self-hosted **Nuxt Studio** (`nuxt-studio`) ile geliştirilmiştir.

## Geliştirme Komutları

```bash
pnpm install
pnpm dev
pnpm typecheck
pnpm build
pnpm preview
```

## İçerik Yönetimi (Nuxt Content v3 + Self-Hosted Nuxt Studio)

Tüm içerikler `content/` klasörü altında Zod doğrulamalı şemalarla (`content.config.ts`) tutulur:

- `content/profile.yml` — Kimlik, hakkımda, teknik yığın ve sosyal bağlantılar
- `content/experience/*.yml` — İş deneyimleri
- `content/academic/*.md` — Akademik yayın (*Applied Nano*, MDPI)
- `content/education/*.yml` — Eğitim geçmişi
- `content/certificates/*.yml` — Sertifikalar, ödüller ve kamplar
- `content/projects/*.md` — Kronolojik proje kataloğu

Yerel geliştirme sırasında `/_studio` rotası veya `Cmd + .` kısayolu ile Nuxt Studio arayüzü açılabilir.

## Üretimde GitHub OAuth Kurulumu (3 Adım)

1. **GitHub OAuth App oluştur:** GitHub → *Settings* → *Developer settings* → *OAuth Apps* → *New OAuth App* ekranında Authorization callback URL alanına şu adresi girin:
   ```
   https://emirozturkdev.vercel.app/__nuxt_studio/auth/github
   ```
2. **Vercel ortam değişkenlerini ekle:** Oluşan uygulama bilgilerini Vercel proje ayarlarına ekleyin (bkz. `.env.example`):
   - `STUDIO_GITHUB_CLIENT_ID`
   - `STUDIO_GITHUB_CLIENT_SECRET`
   - `STUDIO_GITHUB_MODERATORS` (yetkili kullanıcı e-posta/listesi)
3. **Yeniden dağıt (Redeploy):** Değişkenler kaydedildikten sonra yeni bir deployment tetikleyin ve `/_studio` adresinden GitHub ile giriş yapın.

## Testler

```bash
pnpm test:filter
pnpm test:e2e
```
