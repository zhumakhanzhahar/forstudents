# Scholara — Академические статьи с ИИ

## 🚀 Быстрый старт (30 минут до запуска)

### 1\. Клонируйте и установите зависимости

```bash
cd scholara
npm install
```

### 2\. Настройте Supabase (бесплатно)

1. Идите на [supabase.com](https://supabase.com) → New project
2. Скопируйте `URL` и `anon key` из Settings → API
3. В SQL Editor выполните файл `supabase-schema.sql`
4. В Authentication → Providers включите **Google OAuth**:

   * Создайте OAuth app в [console.cloud.google.com](https://console.cloud.google.com)
   * Скопируйте Client ID и Secret в Supabase

### 3\. Получите API ключи

* **Anthropic**: [console.anthropic.com](https://console.anthropic.com) → API Keys
* **Stripe**: [dashboard.stripe.com](https://dashboard.stripe.com) → Developers

### 4\. Заполните .env.local

```bash
cp .env.local.example .env.local
# Откройте и заполните все переменные
```

### 5\. Запустите

```bash
npm run dev
# Открывайте http://localhost:3000
```

\---

## 📁 Структура проекта

```
src/
├── app/
│   ├── api/
│   │   ├── generate/route.ts   # Генерация статей
│   │   ├── articles/route.ts   # Список статей
│   │   └── auth/callback/      # OAuth callback
│   ├── auth/page.tsx            # Логин / регистрация
│   ├── dashboard/               # Главная страница пользователя
│   ├── articles/\\\[id]/page.tsx   # Страница статьи
│   └── page.tsx                 # Лендинг
├── lib/
│   └── supabase.ts              # Supabase клиенты
├── types/
│   └── database.ts              # TypeScript типы
└── middleware.ts                 # Защита роутов
```

\---

## 💰 Деплой на Vercel (бесплатно)

```bash
npm install -g vercel
vercel
# Добавьте все переменные из .env.local в Vercel Dashboard
```

\---

## 📊 Лимиты по планам

|План|Статей/мес|Цена|
|-|-|-|
|Free|3|0 ₸|
|Student|30|1 490 ₸/мес|
|Pro|Безлимит|3 490 ₸/мес|

\---

## 🗓 Что дальше (Фаза 2)

* \[ ] Интеграция Stripe для подписок
* \[ ] Экспорт PDF через Puppeteer
* \[ ] Страница профиля и настроек
* \[ ] SEO-оптимизация статей

