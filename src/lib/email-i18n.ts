type Locale = 'ru' | 'kz' | 'en' | 'es' | 'pt' | 'ar' | 'fr' | 'de'

const PLAN_NAMES: Record<string, Record<string, string>> = {
  ru: { basic: 'Базовый', student: 'Студент', pro: 'Про' },
  kz: { basic: 'Негізгі', student: 'Студент', pro: 'Про' },
  en: { basic: 'Basic', student: 'Student', pro: 'Pro' },
  es: { basic: 'Básico', student: 'Estudiante', pro: 'Pro' },
  pt: { basic: 'Básico', student: 'Estudante', pro: 'Pro' },
  ar: { basic: 'أساسي', student: 'طالب', pro: 'احترافي' },
  fr: { basic: 'Basique', student: 'Étudiant', pro: 'Pro' },
  de: { basic: 'Basis', student: 'Student', pro: 'Pro' },
}

const UNLIMITED: Record<string, string> = {
  ru: 'безлимит', kz: 'шексіз', en: 'unlimited',
  es: 'ilimitado', pt: 'ilimitado', ar: 'غير محدود',
  fr: 'illimité', de: 'unbegrenzt',
}

const PLAN_LIMIT: Record<string, number> = { basic: 30, student: 30, pro: -1 }

function planLabel(plan: string, locale: string): string {
  return (PLAN_NAMES[locale] ?? PLAN_NAMES.ru)[plan] ?? plan
}

function limitLabel(plan: string, locale: string): string {
  const n = PLAN_LIMIT[plan]
  return n === -1 ? (UNLIMITED[locale] ?? UNLIMITED.ru) : String(n)
}

const UNSUBSCRIBE: Record<string, string> = {
  ru: 'Отписаться от уведомлений', kz: 'Хабарламалардан бас тарту',
  en: 'Unsubscribe', es: 'Cancelar suscripción', pt: 'Cancelar subscrição',
  ar: 'إلغاء الاشتراك', fr: 'Se désabonner', de: 'Abmelden',
}

// ─── Reset email ────────────────────────────────────────────────────────────

type ResetStrings = { subject: string; heading: string; body: string; info: string; infoSub: string; cta: string }

const RESET: Record<string, ResetStrings> = {
  ru: {
    subject: 'ForStudents: лимит статей обновлён 🎉',
    heading: 'Лимит статей обновлён! 🎉',
    body: 'Новый период — новые статьи! Ваш тариф <strong>{plan}</strong> обновлён.<br>Доступно: <strong>{limit} статей</strong> в этом периоде.',
    info: 'Готовы к новым работам?',
    infoSub: 'Создавайте статьи, рефераты и СРС прямо сейчас',
    cta: 'Создать статью →',
  },
  kz: {
    subject: 'ForStudents: мақалалар лимиті жаңартылды 🎉',
    heading: 'Мақалалар лимиті жаңартылды! 🎉',
    body: 'Жаңа кезең — жаңа мақалалар! Сіздің <strong>{plan}</strong> тарифіңіз жаңартылды.<br>Қол жетімді: осы кезеңде <strong>{limit} мақала</strong>.',
    info: 'Жаңа жұмыстарға дайынсыз ба?',
    infoSub: 'Мақалалар, рефераттар мен СӨЖ қазір жасаңыз',
    cta: 'Мақала жазу →',
  },
  en: {
    subject: 'ForStudents: your article limit has been renewed 🎉',
    heading: 'Article limit renewed! 🎉',
    body: 'New period, new articles! Your <strong>{plan}</strong> plan has been renewed.<br>Available: <strong>{limit} articles</strong> this period.',
    info: 'Ready for new work?',
    infoSub: 'Write articles, essays and course works right now',
    cta: 'Create an article →',
  },
  es: {
    subject: 'ForStudents: tu límite de artículos se ha renovado 🎉',
    heading: '¡Límite de artículos renovado! 🎉',
    body: '¡Nuevo período, nuevos artículos! Tu plan <strong>{plan}</strong> ha sido renovado.<br>Disponible: <strong>{limit} artículos</strong> este período.',
    info: '¿Listo para nuevos trabajos?',
    infoSub: 'Escribe artículos, ensayos y trabajos de curso ahora mismo',
    cta: 'Crear un artículo →',
  },
  pt: {
    subject: 'ForStudents: seu limite de artigos foi renovado 🎉',
    heading: 'Limite de artigos renovado! 🎉',
    body: 'Novo período, novos artigos! Seu plano <strong>{plan}</strong> foi renovado.<br>Disponível: <strong>{limit} artigos</strong> neste período.',
    info: 'Pronto para novos trabalhos?',
    infoSub: 'Escreva artigos, redações e trabalhos de curso agora',
    cta: 'Criar um artigo →',
  },
  ar: {
    subject: 'ForStudents: تم تجديد حد المقالات الخاص بك 🎉',
    heading: 'تم تجديد حد المقالات! 🎉',
    body: 'فترة جديدة، مقالات جديدة! تم تجديد خطة <strong>{plan}</strong> الخاصة بك.<br>المتاح: <strong>{limit} مقالات</strong> في هذه الفترة.',
    info: 'هل أنت مستعد لأعمال جديدة؟',
    infoSub: 'اكتب المقالات والمقالات والأعمال الدراسية الآن',
    cta: 'إنشاء مقالة →',
  },
  fr: {
    subject: "ForStudents: votre limite d'articles a été renouvelée 🎉",
    heading: "Limite d'articles renouvelée ! 🎉",
    body: "Nouvelle période, nouveaux articles ! Votre abonnement <strong>{plan}</strong> a été renouvelé.<br>Disponible : <strong>{limit} articles</strong> cette période.",
    info: 'Prêt pour de nouveaux travaux ?',
    infoSub: 'Rédigez des articles, des essais et des travaux de cours maintenant',
    cta: 'Créer un article →',
  },
  de: {
    subject: 'ForStudents: Ihr Artikellimit wurde erneuert 🎉',
    heading: 'Artikellimit erneuert! 🎉',
    body: 'Neue Periode, neue Artikel! Ihr <strong>{plan}</strong>-Plan wurde erneuert.<br>Verfügbar: <strong>{limit} Artikel</strong> in diesem Zeitraum.',
    info: 'Bereit für neue Arbeiten?',
    infoSub: 'Erstellen Sie jetzt Artikel, Aufsätze und Kursarbeiten',
    cta: 'Artikel erstellen →',
  },
}

export function buildResetEmail(plan: string, rawLocale: string): { subject: string; html: string } {
  const locale = (RESET[rawLocale] ? rawLocale : 'ru') as string
  const s = RESET[locale]
  const body = s.body
    .replace('{plan}', planLabel(plan, locale))
    .replace('{limit}', limitLabel(plan, locale))

  const isRtl = locale === 'ar'
  return {
    subject: s.subject,
    html: emailWrapper({
      heading: s.heading,
      body,
      infoTitle: s.info,
      infoSub: s.infoSub,
      infoStyle: 'blue',
      ctaText: s.cta,
      ctaUrl: 'https://forstudents.online/dashboard',
      unsubscribe: UNSUBSCRIBE[locale] ?? UNSUBSCRIBE.ru,
      isRtl,
    }),
  }
}

// ─── Expiry warning email ────────────────────────────────────────────────────

type ExpiryStrings = {
  subject: (n: number) => string
  heading: (n: number) => string
  body: (plan: string, n: number) => string
  warning: string
  cta: string
}

const EXPIRY: Record<string, ExpiryStrings> = {
  ru: {
    subject: n => `ForStudents: ваш тариф истекает через ${n} ${n === 1 ? 'день' : 'дня'} ⏰`,
    heading: n => `Тариф истекает через ${n} ${n === 1 ? 'день' : 'дня'} ⏰`,
    body: (plan, n) => `Ваш тариф <strong>${plan}</strong> заканчивается через <strong>${n} ${n === 1 ? 'день' : 'дня'}</strong>.<br>Продлите сейчас, чтобы не потерять доступ.`,
    warning: 'После истечения тарифа генерация будет недоступна',
    cta: 'Продлить тариф →',
  },
  kz: {
    subject: n => `ForStudents: тарифіңіз ${n} күннен кейін аяқталады ⏰`,
    heading: n => `Тариф ${n} күннен кейін аяқталады ⏰`,
    body: (plan, n) => `Сіздің <strong>${plan}</strong> тарифіңіз <strong>${n} күннен</strong> кейін аяқталады.<br>Қол жеткізуді жоғалтпау үшін қазір ұзартыңыз.`,
    warning: 'Тариф аяқталғаннан кейін мақала генерациясы қолжетімді болмайды',
    cta: 'Тарифті ұзарту →',
  },
  en: {
    subject: n => `ForStudents: your plan expires in ${n} day${n === 1 ? '' : 's'} ⏰`,
    heading: n => `Your plan expires in ${n} day${n === 1 ? '' : 's'} ⏰`,
    body: (plan, n) => `Your <strong>${plan}</strong> plan expires in <strong>${n} day${n === 1 ? '' : 's'}</strong>.<br>Renew now to keep access to article generation.`,
    warning: 'After expiry, article generation will be unavailable',
    cta: 'Renew plan →',
  },
  es: {
    subject: n => `ForStudents: tu plan vence en ${n} día${n === 1 ? '' : 's'} ⏰`,
    heading: n => `Tu plan vence en ${n} día${n === 1 ? '' : 's'} ⏰`,
    body: (plan, n) => `Tu plan <strong>${plan}</strong> vence en <strong>${n} día${n === 1 ? '' : 's'}</strong>.<br>Renuévalo ahora para no perder el acceso.`,
    warning: 'Después del vencimiento, la generación de artículos no estará disponible',
    cta: 'Renovar plan →',
  },
  pt: {
    subject: n => `ForStudents: seu plano expira em ${n} dia${n === 1 ? '' : 's'} ⏰`,
    heading: n => `Seu plano expira em ${n} dia${n === 1 ? '' : 's'} ⏰`,
    body: (plan, n) => `Seu plano <strong>${plan}</strong> expira em <strong>${n} dia${n === 1 ? '' : 's'}</strong>.<br>Renove agora para não perder o acesso.`,
    warning: 'Após o vencimento, a geração de artigos ficará indisponível',
    cta: 'Renovar plano →',
  },
  ar: {
    subject: n => `ForStudents: تنتهي خطتك خلال ${n} أيام ⏰`,
    heading: n => `تنتهي خطتك خلال ${n} أيام ⏰`,
    body: (plan, n) => `خطتك <strong>${plan}</strong> تنتهي خلال <strong>${n} أيام</strong>.<br>جدّد الآن للحفاظ على وصولك.`,
    warning: 'بعد انتهاء الصلاحية، لن تتوفر إمكانية إنشاء المقالات',
    cta: 'تجديد الخطة →',
  },
  fr: {
    subject: n => `ForStudents: votre abonnement expire dans ${n} jour${n === 1 ? '' : 's'} ⏰`,
    heading: n => `Votre abonnement expire dans ${n} jour${n === 1 ? '' : 's'} ⏰`,
    body: (plan, n) => `Votre abonnement <strong>${plan}</strong> expire dans <strong>${n} jour${n === 1 ? '' : 's'}</strong>.<br>Renouvelez maintenant pour conserver votre accès.`,
    warning: "Après expiration, la génération d'articles sera indisponible",
    cta: "Renouveler l'abonnement →",
  },
  de: {
    subject: n => `ForStudents: Ihr Plan läuft in ${n} Tag${n === 1 ? '' : 'en'} ab ⏰`,
    heading: n => `Ihr Plan läuft in ${n} Tag${n === 1 ? '' : 'en'} ab ⏰`,
    body: (plan, n) => `Ihr <strong>${plan}</strong>-Plan läuft in <strong>${n} Tag${n === 1 ? '' : 'en'}</strong> ab.<br>Jetzt verlängern, um den Zugang nicht zu verlieren.`,
    warning: 'Nach Ablauf ist die Artikelgenerierung nicht mehr verfügbar',
    cta: 'Plan verlängern →',
  },
}

export function buildExpiryEmail(plan: string, daysLeft: number, rawLocale: string): { subject: string; html: string } {
  const locale = (EXPIRY[rawLocale] ? rawLocale : 'ru') as string
  const s = EXPIRY[locale]
  const pLabel = planLabel(plan, locale)
  const isRtl = locale === 'ar'
  return {
    subject: s.subject(daysLeft),
    html: emailWrapper({
      heading: s.heading(daysLeft),
      body: s.body(pLabel, daysLeft),
      infoTitle: s.warning,
      infoSub: '',
      infoStyle: 'orange',
      ctaText: s.cta,
      ctaUrl: 'https://forstudents.online/pricing',
      unsubscribe: UNSUBSCRIBE[locale] ?? UNSUBSCRIBE.ru,
      isRtl,
    }),
  }
}

// ─── Shared HTML wrapper ─────────────────────────────────────────────────────

function emailWrapper(opts: {
  heading: string; body: string
  infoTitle: string; infoSub: string; infoStyle: 'blue' | 'orange'
  ctaText: string; ctaUrl: string
  unsubscribe: string; isRtl: boolean
}): string {
  const { heading, body, infoTitle, infoSub, infoStyle, ctaText, ctaUrl, unsubscribe, isRtl } = opts
  const infoBg = infoStyle === 'blue' ? '#f0f9ff' : '#fff7ed'
  const infoBorder = infoStyle === 'blue' ? '#bae6fd' : '#fed7aa'
  const infoColor = infoStyle === 'blue' ? '#0369a1' : '#c2410c'
  const dir = isRtl ? 'rtl' : 'ltr'
  return `
    <div dir="${dir}" style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:32px 20px;">
      <div style="text-align:center;margin-bottom:28px;">
        <div style="display:inline-block;width:44px;height:44px;background:linear-gradient(135deg,#2563eb,#7c3aed);border-radius:11px;line-height:44px;text-align:center;color:#fff;font-weight:900;font-size:22px;">F</div>
      </div>
      <h2 style="color:#0f172a;margin-bottom:10px;text-align:center;">${heading}</h2>
      <p style="color:#475569;line-height:1.7;text-align:center;margin-bottom:24px;">${body}</p>
      <div style="background:${infoBg};border:1px solid ${infoBorder};border-radius:12px;padding:16px 20px;margin-bottom:24px;text-align:center;">
        <p style="margin:0;color:${infoColor};font-size:14px;font-weight:600;">${infoTitle}</p>
        ${infoSub ? `<p style="margin:6px 0 0;color:${infoColor};font-size:13px;">${infoSub}</p>` : ''}
      </div>
      <div style="text-align:center;">
        <a href="${ctaUrl}" style="display:inline-block;padding:14px 32px;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;text-decoration:none;border-radius:10px;font-weight:700;font-size:15px;">${ctaText}</a>
      </div>
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:28px 0;">
      <p style="color:#94a3b8;font-size:12px;text-align:center;">
        ForStudents · <a href="https://forstudents.online/settings" style="color:#94a3b8;">${unsubscribe}</a>
      </p>
    </div>`
}
