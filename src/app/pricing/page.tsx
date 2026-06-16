// @ts-nocheck
'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useLang } from '@/lib/LanguageContext'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

const pricingT = {
  ru: {
    badge: 'Прозрачные цены',
    title1: 'Доступно каждому', title2: 'студенту',
    desc: 'Начни бесплатно, переходи на платный план когда нужно. Без скрытых комиссий.',
    promoLabel: '🎟 Промокод:', promoApply: 'Применить', promoPlaceholder: 'PROMO2026',
    promoInvalid: 'Неверный промокод',
    checkoutErr: 'Ошибка оплаты. Попробуйте позже.', connErr: 'Ошибка соединения. Попробуйте позже.',
    checkoutGo: 'Переход...',
    popular: 'Популярный', forUni: 'Для вузов',
    nav: { home: 'Главная', pricing: 'Цены', faq: 'FAQ', articles: 'Статьи', login: 'Войти', start: 'Начать бесплатно', dashboard: 'Личный кабинет' },
    plans: [
      { name: 'Бесплатно', price: '0 ₸', period: 'навсегда', desc: 'Только первая статья бесплатна', features: ['1 статья бесплатно', 'Русский язык', 'До 1 500 слов', 'Экспорт PDF'], disabled: ['Казахский язык', 'Список литературы', 'Все ИИ-инструменты'], cta: 'Начать бесплатно' },
      { name: 'Базовый', price: '1 499 ₸', period: 'в месяц', desc: 'Для начала', features: ['10 статей в месяц', 'Все 8 языков', 'До 2 500 слов', 'PDF + DOCX', 'Список литературы'], disabled: [], cta: 'Выбрать Базовый', planId: 'basic' },
      { name: 'Студент', price: '2 799 ₸', period: 'в месяц', desc: 'Всё что нужно для учёбы', features: ['30 статей в месяц', 'Все 8 языков', 'До 3 100 слов', 'PDF + DOCX', 'Список литературы', 'Все ИИ-инструменты'], disabled: [], cta: 'Выбрать Студент', planId: 'student' },
      { name: 'Про', price: '5 499 ₸', period: 'в месяц', desc: 'Для активных студентов', features: ['Безлимитные статьи', 'Все 8 языков', 'До 3 100 слов', 'PDF + DOCX', 'Список литературы', 'Все ИИ-инструменты', 'Приоритетная генерация'], disabled: [], cta: 'Выбрать Про', planId: 'pro' },
    ],
    onRequest: 'По запросу',
    kaspiSoon: 'Kaspi Pay подключается — скоро будет доступен',
    kaspiTitle: 'Оплата через Kaspi', kaspiClose: 'Закрыть',
    kaspiHowTo: 'Как оплатить через Kaspi:',
    kaspiSteps: ['Напишите нам на почту', 'Укажите тариф и ваш email', 'Мы пришлём реквизиты и QR', 'После оплаты активируем план'],
    kaspiContact: 'Напишите нам:',
    faqTitle: 'Частые вопросы',
    faq: [
      { q: 'Можно ли отменить подписку?', a: 'Да, в любой момент без штрафов. Подписка действует до конца оплаченного периода.' },
      { q: 'Какие способы оплаты?', a: 'Visa, Mastercard, Kaspi Pay и другие.' },
      { q: 'Статьи уникальные?', a: 'Да, каждая статья генерируется заново специально для вас.' },
      { q: 'Есть ли скидки для групп?', a: 'Да! Для университетов от 10 студентов — корпоративный тариф. Напишите нам.' },
      { q: 'Работает ли промокод?', a: 'Да, введите промокод на этой странице или в разделе «Оплата» в личном кабинете.' },
    ],
    footerCopy: '© 2026 ForStudents. Все права защищены.',
    footerLogin: 'Войти',
  },
  kz: {
    badge: 'Ашық бағалар',
    title1: 'Әр студентке', title2: 'қолжетімді',
    desc: 'Тегін бастаңыз, қажет болғанда ақылы жоспарға өтіңіз. Жасырын комиссия жоқ.',
    promoLabel: '🎟 Промокод:', promoApply: 'Қолдану', promoPlaceholder: 'PROMO2026',
    promoInvalid: 'Жарамсыз промокод',
    checkoutErr: 'Төлем қатесі. Кейінірек қайталаңыз.', connErr: 'Байланыс қатесі. Кейінірек қайталаңыз.',
    checkoutGo: 'Өту...',
    popular: 'Танымал', forUni: 'Жоғары оқу орындары үшін',
    nav: { home: 'Басты', pricing: 'Баға', faq: 'FAQ', articles: 'Мақалалар', login: 'Кіру', start: 'Тегін бастау', dashboard: 'Кабинет' },
    plans: [
      { name: 'Тегін', price: '0 ₸', period: 'мәңгі', desc: 'Тек бірінші мақала тегін', features: ['1 мақала тегін', 'Орыс тілі', '1 500 сөзге дейін', 'PDF экспорты'], disabled: ['Қазақ тілі', 'Әдебиет тізімі', 'Барлық ЖИ-құралдар'], cta: 'Тегін бастау' },
      { name: 'Базалық', price: '1 499 ₸', period: 'айына', desc: 'Бастау үшін', features: ['Айына 10 мақала', 'Барлық 8 тіл', '2 500 сөзге дейін', 'PDF + DOCX', 'Әдебиет тізімі'], disabled: [], cta: 'Базалық таңдау', planId: 'basic' },
      { name: 'Студент', price: '2 799 ₸', period: 'айына', desc: 'Оқуға қажеттің бәрі', features: ['Айына 30 мақала', 'Барлық 8 тіл', '3 100 сөзге дейін', 'PDF + DOCX', 'Әдебиет тізімі', 'Барлық ЖИ-құралдар'], disabled: [], cta: 'Студент таңдау', planId: 'student' },
      { name: 'Про', price: '5 499 ₸', period: 'айына', desc: 'Белсенді студенттер үшін', features: ['Шексіз мақалалар', 'Барлық 8 тіл', '3 100 сөзге дейін', 'PDF + DOCX', 'Әдебиет тізімі', 'Барлық ЖИ-құралдар', 'Басым генерация'], disabled: [], cta: 'Про таңдау', planId: 'pro' },
    ],
    onRequest: 'Сұрау бойынша',
    kaspiSoon: 'Kaspi Pay қосылуда — жақында қол жетімді болады',
    kaspiTitle: 'Kaspi арқылы төлем', kaspiClose: 'Жабу',
    kaspiHowTo: 'Kaspi арқылы қалай төлеуге болады:',
    kaspiSteps: ['Бізге поштаға жазыңыз', 'Тарифті және emailді көрсетіңіз', 'Біз реквизиттер мен QR жібереміз', 'Төлемнен кейін жоспарды белсендіреміз'],
    kaspiContact: 'Бізге жазыңыз:',
    faqTitle: 'Жиі қойылатын сұрақтар',
    faq: [
      { q: 'Жазылымды болдырмауға болады ма?', a: 'Иә, кез келген уақытта айыппұлсыз. Жазылым төленген кезеңнің соңына дейін жарамды.' },
      { q: 'Қандай төлем тәсілдері бар?', a: 'Visa, Mastercard, Kaspi Pay және т.б.' },
      { q: 'Мақалалар бірегей бе?', a: 'Иә, әр мақала сізге арнайы жасалады.' },
      { q: 'Топтар үшін жеңілдіктер бар ма?', a: 'Иә! 10 студенттен астам университеттер үшін — корпоративтік тариф. Бізге жазыңыз.' },
      { q: 'Промокод жұмыс істейді ме?', a: 'Иә, осы бетте немесе «Төлем» бөлімінде промокод енгізіңіз.' },
    ],
    footerCopy: '© 2026 ForStudents. Барлық құқықтар қорғалған.',
    footerLogin: 'Кіру',
  },
  en: {
    badge: 'Transparent pricing',
    title1: 'Affordable for', title2: 'every student',
    desc: 'Start free, upgrade when you need. No hidden fees.',
    promoLabel: '🎟 Promo code:', promoApply: 'Apply', promoPlaceholder: 'PROMO2026',
    promoInvalid: 'Invalid promo code',
    checkoutErr: 'Payment error. Please try again.', connErr: 'Connection error. Please try again.',
    checkoutGo: 'Loading...',
    popular: 'Popular', forUni: 'For universities',
    nav: { home: 'Home', pricing: 'Pricing', faq: 'FAQ', articles: 'Articles', login: 'Sign in', start: 'Start free', dashboard: 'Dashboard' },
    plans: [
      { name: 'Free', price: '$0', period: 'forever', desc: 'First article free', features: ['1 article free', 'Russian language', 'Up to 1,500 words', 'PDF export'], disabled: ['Kazakh language', 'Bibliography', 'All AI tools'], cta: 'Start free' },
      { name: 'Basic', price: '$3', period: 'per month', desc: 'To get started', features: ['10 articles/month', 'All 8 languages', 'Up to 2,500 words', 'PDF + DOCX', 'Bibliography'], disabled: [], cta: 'Choose Basic', planId: 'basic' },
      { name: 'Student', price: '$6', period: 'per month', desc: 'Everything you need for studies', features: ['30 articles/month', 'All 8 languages', 'Up to 3,100 words', 'PDF + DOCX', 'Bibliography', 'All AI tools'], disabled: [], cta: 'Choose Student', planId: 'student' },
      { name: 'Pro', price: '$11', period: 'per month', desc: 'For active students', features: ['Unlimited articles', 'All 8 languages', 'Up to 3,100 words', 'PDF + DOCX', 'Bibliography', 'All AI tools', 'Priority generation'], disabled: [], cta: 'Choose Pro', planId: 'pro' },
    ],
    onRequest: 'On request',
    kaspiSoon: 'Kaspi Pay is being connected — coming soon',
    kaspiTitle: 'Pay via Kaspi', kaspiClose: 'Close',
    kaspiHowTo: 'How to pay via Kaspi:',
    kaspiSteps: ['Email us', 'Specify your plan and email', "We'll send details and QR code", 'Plan activates after payment'],
    kaspiContact: 'Contact us:',
    faqTitle: 'Frequently asked questions',
    faq: [
      { q: 'Can I cancel my subscription?', a: 'Yes, anytime without penalties. Subscription is valid until the end of the paid period.' },
      { q: 'What payment methods are available?', a: 'Visa, Mastercard, Kaspi Pay and more.' },
      { q: 'Are the articles unique?', a: 'Yes, each article is generated specifically for you.' },
      { q: 'Are there group discounts?', a: 'Yes! For universities with 10+ students — enterprise plan. Contact us.' },
      { q: 'Do promo codes work?', a: 'Yes, enter a promo code on this page or in the Billing section of your account.' },
    ],
    footerCopy: '© 2026 ForStudents. All rights reserved.',
    footerLogin: 'Sign in',
  },
  es: {
    badge: 'Precios transparentes',
    title1: 'Accesible para', title2: 'todo estudiante',
    desc: 'Empieza gratis, cambia al plan de pago cuando lo necesites. Sin comisiones ocultas.',
    promoLabel: '🎟 Código promo:', promoApply: 'Aplicar', promoPlaceholder: 'PROMO2026',
    promoInvalid: 'Código no válido',
    checkoutErr: 'Error de pago. Inténtalo más tarde.', connErr: 'Error de conexión. Inténtalo más tarde.',
    checkoutGo: 'Redirigiendo...',
    popular: 'Popular', forUni: 'Para universidades',
    nav: { home: 'Inicio', pricing: 'Precios', faq: 'FAQ', articles: 'Artículos', login: 'Iniciar sesión', start: 'Comenzar gratis', dashboard: 'Panel' },
    plans: [
      { name: 'Gratis', price: '0 ₸', period: 'para siempre', desc: 'Solo el primer artículo gratis', features: ['1 artículo gratis', 'Idioma ruso', 'Hasta 1.500 palabras', 'Exportar PDF'], disabled: ['Idioma kazajo', 'Bibliografía', 'Todas las herramientas IA'], cta: 'Comenzar gratis' },
      { name: 'Básico', price: '1.499 ₸', period: 'al mes', desc: 'Para empezar', features: ['10 artículos al mes', 'Los 8 idiomas', 'Hasta 2.500 palabras', 'PDF + DOCX', 'Bibliografía'], disabled: [], cta: 'Elegir Básico', planId: 'basic' },
      { name: 'Estudiante', price: '2.799 ₸', period: 'al mes', desc: 'Todo lo que necesitas para estudiar', features: ['30 artículos al mes', 'Los 8 idiomas', 'Hasta 3.100 palabras', 'PDF + DOCX', 'Bibliografía', 'Todas las herramientas IA'], disabled: [], cta: 'Elegir Estudiante', planId: 'student' },
      { name: 'Pro', price: '5.499 ₸', period: 'al mes', desc: 'Para estudiantes activos', features: ['Artículos ilimitados', 'Los 8 idiomas', 'Hasta 3.100 palabras', 'PDF + DOCX', 'Bibliografía', 'Todas las herramientas IA', 'Generación prioritaria'], disabled: [], cta: 'Elegir Pro', planId: 'pro' },
    ],
    onRequest: 'A consultar',
    kaspiSoon: 'Kaspi Pay se está conectando — pronto disponible',
    kaspiTitle: 'Pago vía Kaspi', kaspiClose: 'Cerrar',
    kaspiHowTo: 'Cómo pagar vía Kaspi:',
    kaspiSteps: ['Escríbenos por email', 'Indica tu plan y email', 'Te enviaremos los datos y QR', 'El plan se activa tras el pago'],
    kaspiContact: 'Escríbenos:',
    faqTitle: 'Preguntas frecuentes',
    faq: [
      { q: '¿Puedo cancelar la suscripción?', a: 'Sí, en cualquier momento sin penalización. La suscripción es válida hasta el fin del período pagado.' },
      { q: '¿Qué métodos de pago hay?', a: 'Visa, Mastercard, Kaspi Pay y otros.' },
      { q: '¿Los artículos son únicos?', a: 'Sí, cada artículo se genera especialmente para ti.' },
      { q: '¿Hay descuentos para grupos?', a: '¡Sí! Para universidades con 10+ estudiantes — plan empresarial. Contáctanos.' },
      { q: '¿Funcionan los códigos promo?', a: 'Sí, introduce un código en esta página o en la sección «Facturación» de tu cuenta.' },
    ],
    footerCopy: '© 2026 ForStudents. Todos los derechos reservados.',
    footerLogin: 'Iniciar sesión',
  },
  pt: {
    badge: 'Preços transparentes',
    title1: 'Acessível para', title2: 'todo estudante',
    desc: 'Comece grátis, atualize quando precisar. Sem taxas ocultas.',
    promoLabel: '🎟 Código promo:', promoApply: 'Aplicar', promoPlaceholder: 'PROMO2026',
    promoInvalid: 'Código inválido',
    checkoutErr: 'Erro de pagamento. Tente novamente.', connErr: 'Erro de conexão. Tente novamente.',
    checkoutGo: 'Redirecionando...',
    popular: 'Popular', forUni: 'Para universidades',
    nav: { home: 'Início', pricing: 'Preços', faq: 'FAQ', articles: 'Artigos', login: 'Entrar', start: 'Começar grátis', dashboard: 'Painel' },
    plans: [
      { name: 'Grátis', price: '0 ₸', period: 'para sempre', desc: 'Só o primeiro artigo grátis', features: ['1 artigo grátis', 'Idioma russo', 'Até 1.500 palavras', 'Exportar PDF'], disabled: ['Idioma cazaque', 'Bibliografia', 'Todas as ferramentas IA'], cta: 'Começar grátis' },
      { name: 'Básico', price: '1.499 ₸', period: 'por mês', desc: 'Para começar', features: ['10 artigos por mês', 'Todos os 8 idiomas', 'Até 2.500 palavras', 'PDF + DOCX', 'Bibliografia'], disabled: [], cta: 'Escolher Básico', planId: 'basic' },
      { name: 'Estudante', price: '2.799 ₸', period: 'por mês', desc: 'Tudo que você precisa para estudar', features: ['30 artigos por mês', 'Todos os 8 idiomas', 'Até 3.100 palavras', 'PDF + DOCX', 'Bibliografia', 'Todas as ferramentas IA'], disabled: [], cta: 'Escolher Estudante', planId: 'student' },
      { name: 'Pro', price: '5.499 ₸', period: 'por mês', desc: 'Para estudantes ativos', features: ['Artigos ilimitados', 'Todos os 8 idiomas', 'Até 3.100 palavras', 'PDF + DOCX', 'Bibliografia', 'Todas as ferramentas IA', 'Geração prioritária'], disabled: [], cta: 'Escolher Pro', planId: 'pro' },
    ],
    onRequest: 'Sob consulta',
    kaspiSoon: 'Kaspi Pay está sendo conectado — em breve disponível',
    kaspiTitle: 'Pagamento via Kaspi', kaspiClose: 'Fechar',
    kaspiHowTo: 'Como pagar via Kaspi:',
    kaspiSteps: ['Escreva-nos por email', 'Informe seu plano e email', 'Enviaremos os dados e o QR', 'O plano é ativado após o pagamento'],
    kaspiContact: 'Escreva-nos:',
    faqTitle: 'Perguntas frequentes',
    faq: [
      { q: 'Posso cancelar a assinatura?', a: 'Sim, a qualquer momento sem penalidade. A assinatura é válida até o fim do período pago.' },
      { q: 'Quais métodos de pagamento?', a: 'Visa, Mastercard, Kaspi Pay e outros.' },
      { q: 'Os artigos são únicos?', a: 'Sim, cada artigo é gerado especialmente para você.' },
      { q: 'Há descontos para grupos?', a: 'Sim! Para universidades com 10+ estudantes — plano corporativo. Entre em contato.' },
      { q: 'Os códigos promo funcionam?', a: 'Sim, insira um código nesta página ou na seção «Faturamento» da sua conta.' },
    ],
    footerCopy: '© 2026 ForStudents. Todos os direitos reservados.',
    footerLogin: 'Entrar',
  },
  ar: {
    badge: 'أسعار شفافة',
    title1: 'متاح لكل', title2: 'طالب',
    desc: 'ابدأ مجاناً، انتقل إلى الخطة المدفوعة عند الحاجة. بدون رسوم خفية.',
    promoLabel: '🎟 الرمز الترويجي:', promoApply: 'تطبيق', promoPlaceholder: 'PROMO2026',
    promoInvalid: 'رمز ترويجي غير صالح',
    checkoutErr: 'خطأ في الدفع. يرجى المحاولة مرة أخرى.', connErr: 'خطأ في الاتصال. يرجى المحاولة مرة أخرى.',
    checkoutGo: 'جارٍ التحويل...',
    popular: 'الأكثر شيوعاً', forUni: 'للجامعات',
    nav: { home: 'الرئيسية', pricing: 'الأسعار', faq: 'FAQ', articles: 'المقالات', login: 'تسجيل الدخول', start: 'ابدأ مجاناً', dashboard: 'لوحة التحكم' },
    plans: [
      { name: 'مجاني', price: '0 ₸', period: 'للأبد', desc: 'المقالة الأولى فقط مجانية', features: ['مقالة واحدة مجانية', 'اللغة الروسية', 'حتى 1,500 كلمة', 'تصدير PDF'], disabled: ['اللغة الكازاخية', 'قائمة المراجع', 'جميع أدوات الذكاء الاصطناعي'], cta: 'ابدأ مجاناً' },
      { name: 'أساسي', price: '1,499 ₸', period: 'شهرياً', desc: 'للبدء', features: ['10 مقالات شهرياً', 'جميع اللغات الـ 8', 'حتى 2,500 كلمة', 'PDF + DOCX', 'قائمة المراجع'], disabled: [], cta: 'اختر أساسي', planId: 'basic' },
      { name: 'طالب', price: '2,799 ₸', period: 'شهرياً', desc: 'كل ما تحتاجه للدراسة', features: ['30 مقالة شهرياً', 'جميع اللغات الـ 8', 'حتى 3,100 كلمة', 'PDF + DOCX', 'قائمة المراجع', 'جميع أدوات الذكاء الاصطناعي'], disabled: [], cta: 'اختر طالب', planId: 'student' },
      { name: 'برو', price: '5,499 ₸', period: 'شهرياً', desc: 'للطلاب النشطين', features: ['مقالات غير محدودة', 'جميع اللغات الـ 8', 'حتى 3,100 كلمة', 'PDF + DOCX', 'قائمة المراجع', 'جميع أدوات الذكاء الاصطناعي', 'التوليد ذو الأولوية'], disabled: [], cta: 'اختر برو', planId: 'pro' },
    ],
    onRequest: 'بناءً على الطلب',
    kaspiSoon: 'يتم توصيل Kaspi Pay — قريباً',
    kaspiTitle: 'الدفع عبر Kaspi', kaspiClose: 'إغلاق',
    kaspiHowTo: 'كيفية الدفع عبر Kaspi:',
    kaspiSteps: ['راسلنا عبر البريد الإلكتروني', 'حدد خطتك وبريدك الإلكتروني', 'سنرسل لك التفاصيل ورمز QR', 'يُفعَّل الخطة بعد الدفع'],
    kaspiContact: 'راسلنا:',
    faqTitle: 'الأسئلة الشائعة',
    faq: [
      { q: 'هل يمكنني إلغاء الاشتراك؟', a: 'نعم، في أي وقت بدون غرامات. الاشتراك ساري حتى نهاية الفترة المدفوعة.' },
      { q: 'ما طرق الدفع المتاحة؟', a: 'Visa وMastercard وKaspi Pay وغيرها.' },
      { q: 'هل المقالات فريدة؟', a: 'نعم، كل مقالة تُولَّد خصيصاً لك.' },
      { q: 'هل توجد خصومات جماعية؟', a: 'نعم! للجامعات التي تضم 10+ طلاب — الخطة المؤسسية. تواصل معنا.' },
      { q: 'هل تعمل الرموز الترويجية؟', a: 'نعم، أدخل الرمز في هذه الصفحة أو في قسم «الفواتير» في حسابك.' },
    ],
    footerCopy: '© 2026 ForStudents. جميع الحقوق محفوظة.',
    footerLogin: 'تسجيل الدخول',
  },
  fr: {
    badge: 'Tarifs transparents',
    title1: 'Accessible à', title2: 'chaque étudiant',
    desc: 'Commencez gratuitement, passez au plan payant quand vous en avez besoin. Sans frais cachés.',
    promoLabel: '🎟 Code promo :', promoApply: 'Appliquer', promoPlaceholder: 'PROMO2026',
    promoInvalid: 'Code promo invalide',
    checkoutErr: 'Erreur de paiement. Veuillez réessayer.', connErr: 'Erreur de connexion. Veuillez réessayer.',
    checkoutGo: 'Redirection...',
    popular: 'Populaire', forUni: 'Pour les universités',
    nav: { home: 'Accueil', pricing: 'Tarifs', faq: 'FAQ', articles: 'Articles', login: 'Se connecter', start: 'Commencer gratuitement', dashboard: 'Mon espace' },
    plans: [
      { name: 'Gratuit', price: '0 ₸', period: 'pour toujours', desc: 'Premier article gratuit uniquement', features: ['1 article gratuit', 'Langue russe', "Jusqu'à 1 500 mots", 'Export PDF'], disabled: ['Langue kazakhe', 'Bibliographie', 'Tous les outils IA'], cta: 'Commencer gratuitement' },
      { name: 'Basique', price: '1 499 ₸', period: 'par mois', desc: 'Pour commencer', features: ['10 articles par mois', 'Toutes les 8 langues', "Jusqu'à 2 500 mots", 'PDF + DOCX', 'Bibliographie'], disabled: [], cta: 'Choisir Basique', planId: 'basic' },
      { name: 'Étudiant', price: '2 799 ₸', period: 'par mois', desc: "Tout ce qu'il faut pour étudier", features: ['30 articles par mois', 'Toutes les 8 langues', "Jusqu'à 3 100 mots", 'PDF + DOCX', 'Bibliographie', 'Tous les outils IA'], disabled: [], cta: 'Choisir Étudiant', planId: 'student' },
      { name: 'Pro', price: '5 499 ₸', period: 'par mois', desc: 'Pour les étudiants actifs', features: ['Articles illimités', 'Toutes les 8 langues', "Jusqu'à 3 100 mots", 'PDF + DOCX', 'Bibliographie', 'Tous les outils IA', 'Génération prioritaire'], disabled: [], cta: 'Choisir Pro', planId: 'pro' },
    ],
    onRequest: 'Sur demande',
    kaspiSoon: 'Kaspi Pay est en cours de connexion — bientôt disponible',
    kaspiTitle: 'Paiement via Kaspi', kaspiClose: 'Fermer',
    kaspiHowTo: 'Comment payer via Kaspi :',
    kaspiSteps: ['Envoyez-nous un email', 'Indiquez votre plan et email', 'Nous enverrons les coordonnées et QR', 'Le plan est activé après paiement'],
    kaspiContact: 'Écrivez-nous :',
    faqTitle: 'Questions fréquentes',
    faq: [
      { q: 'Puis-je annuler mon abonnement ?', a: "Oui, à tout moment sans pénalité. L'abonnement reste actif jusqu'à la fin de la période payée." },
      { q: 'Quels modes de paiement sont disponibles ?', a: 'Visa, Mastercard, Kaspi Pay et autres.' },
      { q: 'Les articles sont-ils uniques ?', a: 'Oui, chaque article est généré spécialement pour vous.' },
      { q: 'Y a-t-il des réductions pour les groupes ?', a: "Oui ! Pour les universités de 10 étudiants et plus — plan entreprise. Contactez-nous." },
      { q: 'Les codes promo fonctionnent-ils ?', a: 'Oui, entrez un code promo sur cette page ou dans la section «Facturation» de votre compte.' },
    ],
    footerCopy: '© 2026 ForStudents. Tous droits réservés.',
    footerLogin: 'Se connecter',
  },
  de: {
    badge: 'Transparente Preise',
    title1: 'Erschwinglich für', title2: 'jeden Studierenden',
    desc: 'Starten Sie kostenlos, upgraden Sie bei Bedarf. Keine versteckten Gebühren.',
    promoLabel: '🎟 Aktionscode:', promoApply: 'Anwenden', promoPlaceholder: 'PROMO2026',
    promoInvalid: 'Ungültiger Aktionscode',
    checkoutErr: 'Zahlungsfehler. Bitte versuchen Sie es später.', connErr: 'Verbindungsfehler. Bitte versuchen Sie es später.',
    checkoutGo: 'Weiterleitung...',
    popular: 'Beliebt', forUni: 'Für Universitäten',
    nav: { home: 'Startseite', pricing: 'Preise', faq: 'FAQ', articles: 'Artikel', login: 'Anmelden', start: 'Kostenlos starten', dashboard: 'Mein Bereich' },
    plans: [
      { name: 'Kostenlos', price: '0 ₸', period: 'für immer', desc: 'Nur der erste Artikel kostenlos', features: ['1 Artikel kostenlos', 'Russische Sprache', 'Bis zu 1.500 Wörter', 'PDF-Export'], disabled: ['Kasachische Sprache', 'Literaturverzeichnis', 'Alle KI-Tools'], cta: 'Kostenlos starten' },
      { name: 'Basic', price: '1.499 ₸', period: 'pro Monat', desc: 'Zum Einstieg', features: ['10 Artikel pro Monat', 'Alle 8 Sprachen', 'Bis zu 2.500 Wörter', 'PDF + DOCX', 'Literaturverzeichnis'], disabled: [], cta: 'Basic wählen', planId: 'basic' },
      { name: 'Student', price: '2.799 ₸', period: 'pro Monat', desc: 'Alles was man zum Studieren braucht', features: ['30 Artikel pro Monat', 'Alle 8 Sprachen', 'Bis zu 3.100 Wörter', 'PDF + DOCX', 'Literaturverzeichnis', 'Alle KI-Tools'], disabled: [], cta: 'Student wählen', planId: 'student' },
      { name: 'Pro', price: '5.499 ₸', period: 'pro Monat', desc: 'Für aktive Studierende', features: ['Unbegrenzte Artikel', 'Alle 8 Sprachen', 'Bis zu 3.100 Wörter', 'PDF + DOCX', 'Literaturverzeichnis', 'Alle KI-Tools', 'Priorisierte Generierung'], disabled: [], cta: 'Pro wählen', planId: 'pro' },
    ],
    onRequest: 'Auf Anfrage',
    kaspiSoon: 'Kaspi Pay wird verbunden — bald verfügbar',
    kaspiTitle: 'Zahlung via Kaspi', kaspiClose: 'Schließen',
    kaspiHowTo: 'So zahlen Sie über Kaspi:',
    kaspiSteps: ['Schreiben Sie uns per E-Mail', 'Geben Sie Ihren Plan und Ihre E-Mail an', 'Wir senden Ihnen die Daten und den QR-Code', 'Plan wird nach Zahlung aktiviert'],
    kaspiContact: 'Schreiben Sie uns:',
    faqTitle: 'Häufig gestellte Fragen',
    faq: [
      { q: 'Kann ich mein Abonnement kündigen?', a: 'Ja, jederzeit ohne Strafen. Das Abonnement ist bis zum Ende des bezahlten Zeitraums gültig.' },
      { q: 'Welche Zahlungsmethoden gibt es?', a: 'Visa, Mastercard, Kaspi Pay und weitere.' },
      { q: 'Sind die Artikel einzigartig?', a: 'Ja, jeder Artikel wird speziell für Sie generiert.' },
      { q: 'Gibt es Gruppenrabatte?', a: 'Ja! Für Universitäten ab 10 Studierenden — Unternehmensplan. Kontaktieren Sie uns.' },
      { q: 'Funktionieren Aktionscodes?', a: 'Ja, geben Sie einen Aktionscode auf dieser Seite oder im Bereich «Abrechnung» Ihres Kontos ein.' },
    ],
    footerCopy: '© 2026 ForStudents. Alle Rechte vorbehalten.',
    footerLogin: 'Anmelden',
  },
}

// Static plan metadata (not translatable)
const PLAN_META = [
  { id: 'free',    highlight: false, kaspi: false, href: '/auth' },
  { id: 'basic',   highlight: false, kaspi: true,  href: '/auth' },
  { id: 'student', highlight: true,  kaspi: true,  href: '/auth', badge: true },
  { id: 'pro',     highlight: false, kaspi: true,  href: '/auth' },
]

export default function PricingPage() {
  const { theme, isDark, toggleDark, locale } = useLang()
  const c = theme
  const p = pricingT[locale] || pricingT.ru
  const router = useRouter()
  const supabase = createClient()
  const [promoCode, setPromoCode] = useState('')
  const [promoLoading, setPromoLoading] = useState(false)
  const [promoMsg, setPromoMsg] = useState('')
  const [kaspiPlan, setKaspiPlan] = useState(null)
  const [checkoutLoading, setCheckoutLoading] = useState(null)
  const [kaspiLoading, setKaspiLoading] = useState(null)
  const [checkoutError, setCheckoutError] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setIsLoggedIn(!!user))
  }, [])

  const handleCheckout = async (planId) => {
    setCheckoutLoading(planId)
    setCheckoutError('')
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth'); return }
      const res = await fetch('/api/ls/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planId }),
      })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else setCheckoutError(data.error || p.checkoutErr)
    } catch {
      setCheckoutError(p.connErr)
    }
    setCheckoutLoading(null)
  }

  const handleKaspiCheckout = async (planId) => {
    setKaspiLoading(planId)
    setCheckoutError('')
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth'); return }
      const res = await fetch('/api/kaspi/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planId }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else if (data.notConfigured) {
        setCheckoutError(p.kaspiSoon)
      } else {
        setCheckoutError(data.error || p.checkoutErr)
      }
    } catch {
      setCheckoutError(p.connErr)
    }
    setKaspiLoading(null)
  }

  const applyPromo = async () => {
    if (!promoCode.trim()) return
    setPromoLoading(true)
    setPromoMsg('')
    const res = await fetch('/api/promo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: promoCode.trim().toUpperCase() }),
    })
    const data = await res.json()
    if (res.ok) setPromoMsg('✓ ' + data.message)
    else setPromoMsg('✗ ' + (data.error || p.promoInvalid))
    setPromoLoading(false)
  }

  const plans = p.plans.map((plan, i) => ({ ...plan, ...PLAN_META[i] }))

  return (
    <main style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: c.bg, color: c.text, minHeight: '100vh' }}>
      <style>{`
        .plan-card { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .plan-card:hover { transform: translateY(-4px); }
        .plan-highlight { background: linear-gradient(145deg, #1e1b4b, #2563eb) !important; }
        .faq-item:hover h3 { color: #2563eb !important; }
        @media (max-width: 600px) {
          .pricing-nav-links { display: none !important; }
          .pricing-nav { padding: 0 16px !important; }
          .pricing-hero { padding: 60px 20px 40px !important; }
          .pricing-grid { grid-template-columns: 1fr !important; padding: 0 16px !important; }
          .pricing-faq { padding: 0 20px 60px !important; max-width: 100% !important; }
          .pricing-footer { padding: 20px 16px !important; flex-direction: column !important; gap: 8px !important; text-align: center; }
          .pricing-promo { flex-direction: column !important; align-items: stretch !important; }
          .pricing-promo input { width: 100% !important; }
        }
      `}</style>

      {/* NAV */}
      <nav className="pricing-nav" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 48px', height: 66, background: c.navBg, borderBottom: `1px solid ${c.border}`, position: 'sticky', top: 0, zIndex: 100, gap: 16 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 9, textDecoration: 'none', flexShrink: 0 }}>
          <div style={{ width: 33, height: 33, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(99,102,241,0.3)' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 16 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: c.text }}>ForStudents</span>
        </Link>
        <div className="pricing-nav-links" style={{ display: 'flex', gap: 24 }}>
          {isLoggedIn ? (
            <>
              <Link href="/dashboard" style={{ color: c.textMuted, textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>{p.nav.dashboard}</Link>
              <Link href="/articles" style={{ color: c.textMuted, textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>{p.nav.articles}</Link>
              <Link href="/pricing" style={{ color: c.primary, textDecoration: 'none', fontSize: 14, fontWeight: 700 }}>{p.nav.pricing}</Link>
              <Link href="/faq" style={{ color: c.textMuted, textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>{p.nav.faq}</Link>
            </>
          ) : (
            <>
              <Link href="/" style={{ color: c.textMuted, textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>{p.nav.home}</Link>
              <Link href="/pricing" style={{ color: c.primary, textDecoration: 'none', fontSize: 14, fontWeight: 700 }}>{p.nav.pricing}</Link>
              <Link href="/faq" style={{ color: c.textMuted, textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>{p.nav.faq}</Link>
            </>
          )}
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="pub-nav-extras"><LanguageSwitcher /></span>
          <button onClick={toggleDark} className="pub-nav-extras" style={{ background: 'none', border: `1px solid ${c.border}`, borderRadius: 8, cursor: 'pointer', fontSize: 14, padding: '6px 10px', color: c.textMuted, fontFamily: 'inherit' }}>
            {isDark ? '☀️' : '🌙'}
          </button>
          {isLoggedIn ? (
            <Link href="/dashboard" className="pub-nav-cta" style={{ padding: '8px 18px', borderRadius: 9, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>{p.nav.dashboard} →</Link>
          ) : (
            <Link href="/auth" className="pub-nav-cta" style={{ padding: '8px 18px', borderRadius: 9, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>{p.nav.start}</Link>
          )}
        </div>
      </nav>

      {/* HERO */}
      <section className="pricing-hero" style={{ textAlign: 'center', padding: '80px 60px 60px', background: 'linear-gradient(180deg, #0f172a 0%, #1e1b4b 60%, #1a1a2e 100%)', borderBottom: `1px solid ${c.border}`, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -80, left: '50%', transform: 'translateX(-50%)', width: 500, height: 300, borderRadius: '50%', background: 'radial-gradient(circle,rgba(99,102,241,0.2) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 100, padding: '6px 18px', fontSize: 13, color: 'rgba(255,255,255,0.85)', marginBottom: 24, fontWeight: 600 }}>
            {p.badge}
          </div>
          <h1 style={{ fontSize: 'clamp(28px, 5vw, 52px)', fontWeight: 900, letterSpacing: '-2px', margin: '0 auto 16px', color: '#fff' }}>
            {p.title1}{' '}
            <span style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{p.title2}</span>
          </h1>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.55)', maxWidth: 440, margin: '0 auto 36px' }}>
            {p.desc}
          </p>

          {/* Promo code */}
          <div className="pricing-promo" style={{ display: 'inline-flex', gap: 10, alignItems: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, padding: '10px 16px', backdropFilter: 'blur(8px)' }}>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: 600, whiteSpace: 'nowrap' }}>{p.promoLabel}</span>
            <input value={promoCode} onChange={e => setPromoCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && applyPromo()} placeholder={p.promoPlaceholder}
              style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.08)', color: '#fff', fontSize: 13, outline: 'none', fontFamily: 'inherit', width: 130 }} />
            <button onClick={applyPromo} disabled={promoLoading} style={{ padding: '8px 18px', borderRadius: 8, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 13, fontFamily: 'inherit' }}>
              {promoLoading ? '...' : p.promoApply}
            </button>
          </div>
          {promoMsg && (
            <p style={{ fontSize: 13, marginTop: 12, color: promoMsg.startsWith('✓') ? '#34d399' : '#f87171', fontWeight: 600 }}>{promoMsg}</p>
          )}
          {checkoutError && (
            <p style={{ fontSize: 13, marginTop: 12, color: '#f87171', fontWeight: 600 }}>⚠️ {checkoutError}</p>
          )}
        </div>
      </section>

      {/* PLANS */}
      <section className="pricing-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, maxWidth: 1120, margin: '56px auto', padding: '0 40px' }}>
        {plans.map((plan, i) => (
          <div key={i} className={`plan-card ${plan.highlight ? 'plan-highlight' : ''}`} style={{
            background: plan.highlight ? undefined : c.card,
            border: plan.highlight ? 'none' : `1px solid ${c.border}`,
            borderRadius: 20, padding: '32px 26px', position: 'relative', display: 'flex', flexDirection: 'column',
            boxShadow: plan.highlight ? '0 12px 40px rgba(37,99,235,0.35)' : `0 1px 6px ${c.shadow}`,
          }}>
            {plan.badge && (
              <div style={{ position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)', background: plan.highlight ? 'rgba(255,255,255,0.2)' : 'linear-gradient(135deg,#7c3aed,#2563eb)', color: '#fff', fontWeight: 700, fontSize: 11, padding: '4px 14px', borderRadius: 100, whiteSpace: 'nowrap', border: plan.highlight ? '1px solid rgba(255,255,255,0.3)' : 'none', backdropFilter: 'blur(8px)' }}>
                {plan.highlight ? p.popular : p.forUni}
              </div>
            )}
            <div style={{ marginBottom: 4 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 4px', color: plan.highlight ? '#fff' : c.text }}>{plan.name}</h2>
              <p style={{ fontSize: 13, color: plan.highlight ? 'rgba(255,255,255,0.65)' : c.textMuted, margin: 0 }}>{plan.desc}</p>
            </div>
            <div style={{ margin: '20px 0' }}>
              <span style={{ fontSize: plan.price === p.onRequest ? 24 : 42, fontWeight: 900, color: plan.highlight ? '#fff' : c.text, letterSpacing: '-1.5px' }}>{plan.price}</span>
              {plan.period && <span style={{ fontSize: 14, color: plan.highlight ? 'rgba(255,255,255,0.55)' : c.textLight, marginLeft: 6 }}>/ {plan.period}</span>}
            </div>

            {plan.id === 'free' || plan.id === 'corp' ? (
              <Link href={plan.href} style={{
                display: 'block', textAlign: 'center', padding: '13px', borderRadius: 11, textDecoration: 'none',
                fontWeight: 700, fontSize: 14, marginBottom: 22, transition: 'all 0.15s',
                background: plan.highlight ? 'rgba(255,255,255,0.15)' : 'linear-gradient(135deg,#2563eb,#7c3aed)',
                color: '#fff', border: plan.highlight ? '1px solid rgba(255,255,255,0.25)' : 'none',
                boxShadow: plan.highlight ? 'none' : '0 3px 12px rgba(99,102,241,0.3)',
              }}>{plan.cta}</Link>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 22 }}>
                {/* Card / international payment */}
                <button onClick={() => handleCheckout(plan.id)} disabled={checkoutLoading === plan.id} style={{
                  display: 'block', width: '100%', textAlign: 'center', padding: '13px', borderRadius: 11,
                  fontWeight: 700, fontSize: 14, border: 'none', cursor: checkoutLoading === plan.id ? 'not-allowed' : 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
                  background: plan.highlight ? '#fff' : 'linear-gradient(135deg,#2563eb,#7c3aed)',
                  color: plan.highlight ? '#2563eb' : '#fff',
                  boxShadow: '0 3px 12px rgba(99,102,241,0.3)',
                  opacity: checkoutLoading === plan.id ? 0.7 : 1,
                }}>
                  {checkoutLoading === plan.id ? p.checkoutGo : plan.cta}
                </button>
                {/* Kaspi Pay — automatic, Kazakhstan */}
                <button onClick={() => handleKaspiCheckout(plan.id)} disabled={kaspiLoading === plan.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, width: '100%', padding: '11px', borderRadius: 11,
                  fontWeight: 700, fontSize: 13, border: `1.5px solid ${plan.highlight ? 'rgba(255,255,255,0.3)' : '#e5291c'}`, cursor: kaspiLoading === plan.id ? 'not-allowed' : 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
                  background: plan.highlight ? 'rgba(229,41,28,0.15)' : 'rgba(229,41,28,0.06)',
                  color: plan.highlight ? '#fca5a5' : '#e5291c',
                  opacity: kaspiLoading === plan.id ? 0.7 : 1,
                }}>
                  <svg width="18" height="18" viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="8" fill="#e5291c"/><text x="20" y="27" textAnchor="middle" fill="white" fontSize="20" fontWeight="900" fontFamily="Arial,sans-serif">K</text></svg>
                  {kaspiLoading === plan.id ? '...' : p.kaspiTitle}
                </button>
              </div>
            )}

            <div style={{ borderTop: `1px solid ${plan.highlight ? 'rgba(255,255,255,0.15)' : c.border}`, paddingTop: 18, flex: 1 }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {plan.features.map((f, j) => (
                  <li key={j} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: plan.highlight ? 'rgba(255,255,255,0.9)' : c.text }}>
                    <span style={{ width: 18, height: 18, background: plan.highlight ? 'rgba(255,255,255,0.2)' : '#eff6ff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 10, color: plan.highlight ? '#fff' : '#2563eb', fontWeight: 900 }}>✓</span>
                    {f}
                  </li>
                ))}
                {plan.disabled.map((f, j) => (
                  <li key={j} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: plan.highlight ? 'rgba(255,255,255,0.3)' : c.textLight }}>
                    <span style={{ width: 18, height: 18, border: `1px solid ${plan.highlight ? 'rgba(255,255,255,0.15)' : c.border}`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 10, color: plan.highlight ? 'rgba(255,255,255,0.3)' : c.textLight }}>✗</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </section>


      {/* FAQ */}
      <section className="pricing-faq" style={{ maxWidth: 720, margin: '0 auto', padding: '0 60px 80px' }}>
        <h2 style={{ textAlign: 'center', fontSize: 30, fontWeight: 900, color: c.text, marginBottom: 36 }}>{p.faqTitle}</h2>
        {p.faq.map((item, i) => (
          <div key={i} className="faq-item" style={{ borderBottom: `1px solid ${c.border}`, padding: '18px 0' }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8, color: c.primary }}>{item.q}</h3>
            <p style={{ fontSize: 14, color: c.textMuted, lineHeight: 1.65, margin: 0 }}>{item.a}</p>
          </div>
        ))}
      </section>

      <footer className="pricing-footer" style={{ borderTop: `1px solid ${c.border}`, padding: '28px 60px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: c.navBg }}>
        <span style={{ fontWeight: 700, fontSize: 14, color: c.text }}>ForStudents</span>
        <p style={{ color: c.textLight, fontSize: 13, margin: 0 }}>{p.footerCopy}</p>
        <Link href="/auth" style={{ color: c.textMuted, textDecoration: 'none', fontSize: 13 }}>{p.footerLogin}</Link>
      </footer>
    </main>
  )
}
