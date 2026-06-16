'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useLang } from '@/lib/LanguageContext'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import { createClient } from '@/lib/supabase'

const pageTranslations = {
  ru: {
    howBadge: 'Как работает',
    whyBadge: 'Преимущества',
    supportBadge: 'Поддержка',
    sampleBadge: 'Пример результата',
    sampleTitle: 'Вот что генерирует наш ИИ',
    sampleSubtitle: 'Полноценная академическая статья за 2–3 минуты',
    sampleHeader: 'ForStudents — Пример статьи',
    sampleCta: 'Попробовать бесплатно →',
    sampleCtaLoggedIn: 'Создать свою статью →',
    badge: 'ИИ-платформа для студентов',
    hero1: 'Академические тексты', hero2: 'любой сложности — за секунды',
    heroDesc: 'Генерируй учебные статьи на 8 языках с помощью ИИ. Список литературы, структура, уникальность — всё включено.',
    cta1: 'Попробовать бесплатно →', cta2: 'Посмотреть цены',
    ctaNote: 'Без кредитной карты · Первая статья бесплатно',
    s1: 'Студентов', s2: 'Статей создано', s3: '8 языков', s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE', s4: 'Среднее время', s5: '5M+ слов', s5l: 'Написано студентами',
    howTitle: 'Как это работает',
    steps: [{ n:'01', t:'Введи тему', d:'Напиши название своей статьи или СРС' },{ n:'02', t:'Выбери язык', d:'Русский, казахский, английский и другие' },{ n:'03', t:'ИИ пишет', d:'Платформа генерирует полную статью со структурой' },{ n:'04', t:'Скачай PDF или Word', d:'Готовую работу сразу скачай и сдай' }],
    whyTitle: 'Почему выбирают нас',
    features: [{ icon:'🌍', t:'8 языков', d:'Русский, казахский, английский, испанский, португальский, арабский, французский, немецкий. Оригинальный текст.' },{ icon:'📚', t:'Список литературы', d:'Реальные источники в правильном формате ГОСТ/APA/MLA' },{ icon:'⚡', t:'Быстро', d:'Статья на 1500 слов готова за 2–3 минуты' },{ icon:'🔒', t:'Безопасно', d:'Полная конфиденциальность. Твои работы — только твои.' },{ icon:'📄', t:'PDF и Word', d:'Скачивай готовую работу в один клик' },{ icon:'💳', t:'Доступные цены', d:'Специальные тарифы для студентов по всему миру' }],
    reviews: [
      { name: 'Аяна К.', uni: 'КазНУ, 3 курс', text: 'Сдала три СРС за один вечер. Преподаватель даже похвалил структуру!', rating: 5 },
      { name: 'Дамир Р.', uni: 'ЕНУ, 2 курс', text: 'Очень удобно что можно на казахском. Экономлю кучу времени на сессии.', rating: 5 },
      { name: 'Милана С.', uni: 'КБТУ, 4 курс', text: 'Список литературы в формате ГОСТ — это просто спасение. Раньше тратила часы.', rating: 5 },
    ],
    reviewsTitle: 'Студенты уже используют',
    specTitle: 'Для твоей специальности', specSubtitle: 'Выбери свою специальность — и получи статью с правильной терминологией',
    bannerT: 'Начни прямо сейчас', bannerD: 'Первая статья бесплатно. Карта не нужна.', bannerBtn: 'Зарегистрироваться →',
    nav: { home: 'Главная', pricing: 'Цены', faq: 'FAQ', login: 'Войти', start: 'Начать бесплатно', dashboard: 'Личный кабинет' },
    contactTitle: 'Связаться с нами',
    contactDesc: 'Есть вопросы или проблемы? Наша команда поддержки готова помочь.',
    contactEmail: 'Написать в поддержку',
    contactResponse: 'Отвечаем в течение 24 часов',
    footer: 'Все права защищены.',
  },
  kz: {
    howBadge: 'Қалай жұмыс істейді',
    whyBadge: 'Артықшылықтар',
    supportBadge: 'Қолдау',
    sampleBadge: 'Нәтиже мысалы',
    sampleTitle: 'Біздің ЖИ не жасайды',
    sampleSubtitle: 'Толық академиялық мақала 2–3 минутта',
    sampleHeader: 'ForStudents — Мақала мысалы',
    sampleCta: 'Тегін бастау →',
    sampleCtaLoggedIn: 'Өз мақалаңызды жасау →',
    badge: 'Студенттерге арналған ЖИ платформасы',
    hero1: 'Кез келген академиялық мәтіндер', hero2: 'бір секундта',
    heroDesc: 'ЖИ көмегімен 8 тілде оқу мақалаларын жаса. Бәрі кіреді.',
    cta1: 'Тегін бастау →', cta2: 'Бағаларды қарау',
    ctaNote: 'Карта керек емес · Бірінші мақала тегін',
    s1: 'Студент', s2: 'Мақала жасалды', s3: '8 тіл', s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE', s4: 'Орташа уақыт', s5: '5M+ сөз', s5l: 'Студенттер жазды',
    howTitle: 'Қалай жұмыс істейді',
    steps: [{ n:'01', t:'Тақырып енгіз', d:'Мақала немесе СӨЖ атауын жаз' },{ n:'02', t:'Тіл таңда', d:'Қазақша, орысша, ағылшынша және тағы басқа' },{ n:'03', t:'ЖИ жазады', d:'Платформа толық мақала жасайды' },{ n:'04', t:'PDF немесе Word жүктеу', d:'Дайын жұмысты бірден жүктеп ал' }],
    whyTitle: 'Неге бізді таңдайды',
    features: [{ icon:'🌍', t:'8 тіл', d:'Қазақша, орысша, ағылшынша, испанша, португалша, арабша, французша, неміс тілінде.' },{ icon:'📚', t:'Әдебиет тізімі', d:'Нақты дереккөздер ГОСТ/APA/MLA форматта' },{ icon:'⚡', t:'Жылдам', d:'1500 сөздік мақала 2–3 минутта дайын' },{ icon:'🔒', t:'Қауіпсіз', d:'Толық құпиялылық.' },{ icon:'📄', t:'PDF және Word', d:'Бір рет басып жүктеп ал' },{ icon:'💳', t:'Қолжетімді', d:'Дүние жүзіндегі студенттерге арнайы тариф' }],
    reviews: [
      { name: 'Аяна К.', uni: 'ҚазҰУ, 3 курс', text: 'Бір кеште үш СӨЖ тапсырдым. Оқытушы құрылымды мақтады!', rating: 5 },
      { name: 'Дамир Р.', uni: 'ЕҰУ, 2 курс', text: 'Қазақша жазуы өте ыңғайлы. Сессияда уақытты үнемдеймін.', rating: 5 },
      { name: 'Милана С.', uni: 'ҚБТУ, 4 курс', text: 'ГОСТ форматындағы әдебиет тізімі — бұл жай ғана керемет.', rating: 5 },
    ],
    reviewsTitle: 'Студенттер қолданып жатыр',
    specTitle: 'Мамандығыңыз үшін', specSubtitle: 'Мамандығыңызды таңдаңыз — дұрыс терминологиямен мақала алыңыз',
    bannerT: 'Қазір бастаңыз', bannerD: 'Бірінші мақала тегін. Карта керек емес.', bannerBtn: 'Тіркелу →',
    nav: { home: 'Басты', pricing: 'Баға', faq: 'FAQ', login: 'Кіру', start: 'Тегін бастау', dashboard: 'Кабинет' },
    contactTitle: 'Бізбен байланысыңыз',
    contactDesc: 'Сұрақтарыңыз немесе мәселелеріңіз бар ма? Қолдау тобымыз көмектесуге дайын.',
    contactEmail: 'Қолдауға жазу',
    contactResponse: '24 сағат ішінде жауап береміз',
    footer: 'Барлық құқықтар қорғалған.',
  },
  en: {
    howBadge: 'How it works',
    whyBadge: 'Features',
    supportBadge: 'Support',
    sampleBadge: 'Example output',
    sampleTitle: 'See what our AI generates',
    sampleSubtitle: 'A complete academic article in 2–3 minutes',
    sampleHeader: 'ForStudents — Sample article',
    sampleCta: 'Try for free →',
    sampleCtaLoggedIn: 'Create your own article →',
    badge: 'AI platform for students',
    hero1: 'Generate academic texts', hero2: 'of any complexity in one second',
    heroDesc: 'Generate academic articles in 8 languages using AI. Bibliography, structure, originality — all included.',
    cta1: 'Try for free →', cta2: 'View pricing',
    ctaNote: 'No credit card · First article free',
    s1: 'Students', s2: 'Articles created', s3: '8 languages', s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE', s4: 'Average time', s5: '5M+ words', s5l: 'Written by students',
    howTitle: 'How it works',
    steps: [{ n:'01', t:'Enter topic', d:'Write the title of your article or paper' },{ n:'02', t:'Choose language', d:'Russian, Kazakh, English, Spanish and more' },{ n:'03', t:'AI writes', d:'The platform generates a full structured article' },{ n:'04', t:'Download PDF or Word', d:'Download your finished work instantly' }],
    whyTitle: 'Why students choose us',
    features: [{ icon:'🌍', t:'8 languages', d:'Russian, Kazakh, English, Spanish, Portuguese, Arabic, French, German. Original text.' },{ icon:'📚', t:'Bibliography', d:'Real sources in correct GOST/APA/MLA format' },{ icon:'⚡', t:'Fast', d:'A 1500-word article ready in 2–3 minutes' },{ icon:'🔒', t:'Secure', d:'Full privacy. Your work belongs only to you.' },{ icon:'📄', t:'PDF & Word', d:'Download your finished work in one click' },{ icon:'💳', t:'Affordable', d:'Special pricing for students worldwide' }],
    reviews: [
      { name: 'Ayana K.', uni: 'KazNU, Year 3', text: 'Submitted three papers in one evening. My professor even praised the structure!', rating: 5 },
      { name: 'Damir R.', uni: 'ENU, Year 2', text: 'So convenient that it supports Kazakh. I save so much time during exams.', rating: 5 },
      { name: 'Milana S.', uni: 'KBTU, Year 4', text: 'Bibliography in GOST format — absolute lifesaver. Used to spend hours on this.', rating: 5 },
    ],
    reviewsTitle: 'Students already use it',
    specTitle: 'For your specialty', specSubtitle: 'Choose your field — get a paper with the right terminology',
    bannerT: 'Start right now', bannerD: 'First article free. No card needed.', bannerBtn: 'Sign up →',
    nav: { home: 'Home', pricing: 'Pricing', faq: 'FAQ', login: 'Sign in', start: 'Start free', dashboard: 'Dashboard' },
    contactTitle: 'Contact Us',
    contactDesc: 'Have questions or issues? Our support team is ready to help.',
    contactEmail: 'Write to support',
    contactResponse: 'We respond within 24 hours',
    footer: 'All rights reserved.',
  },
  es: {
    howBadge: 'Cómo funciona',
    whyBadge: 'Características',
    supportBadge: 'Soporte',
    sampleBadge: 'Ejemplo de resultado',
    sampleTitle: 'Mira lo que genera nuestra IA',
    sampleSubtitle: 'Un artículo académico completo en 2–3 minutos',
    sampleHeader: 'ForStudents — Artículo de ejemplo',
    sampleCta: 'Probar gratis →',
    sampleCtaLoggedIn: 'Crear mi artículo →',
    badge: 'Plataforma de IA para estudiantes',
    hero1: 'Textos académicos', hero2: 'de toda complejidad en cuestión de segundos',
    heroDesc: 'Genera artículos académicos en 8 idiomas con IA. Bibliografía, estructura, originalidad — todo incluido.',
    cta1: 'Probar gratis →', cta2: 'Ver precios',
    ctaNote: 'Sin tarjeta · Primer artículo gratis',
    s1: 'Estudiantes', s2: 'Artículos creados', s3: '8 idiomas', s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE', s4: 'Tiempo promedio', s5: '5M+ palabras', s5l: 'Escritas por estudiantes',
    howTitle: 'Cómo funciona',
    steps: [{ n:'01', t:'Escribe el tema', d:'Introduce el título de tu artículo' },{ n:'02', t:'Elige el idioma', d:'Español, inglés, ruso y más' },{ n:'03', t:'La IA escribe', d:'La plataforma genera un artículo completo' },{ n:'04', t:'Descarga PDF o Word', d:'Descarga tu trabajo terminado al instante' }],
    whyTitle: 'Por qué nos eligen',
    features: [{ icon:'🌍', t:'8 idiomas', d:'Español, inglés, ruso, kazajo, portugués, árabe, francés, alemán.' },{ icon:'📚', t:'Bibliografía', d:'Fuentes reales en formato GOST/APA/MLA' },{ icon:'⚡', t:'Rápido', d:'Un artículo de 1500 palabras listo en 2–3 minutos' },{ icon:'🔒', t:'Seguro', d:'Total privacidad.' },{ icon:'📄', t:'PDF y Word', d:'Descarga con un clic' },{ icon:'💳', t:'Asequible', d:'Precios especiales para estudiantes' }],
    reviews: [
      { name: 'Ayana K.', uni: 'KazNU, 3er año', text: '¡Entregué tres trabajos en una noche. El profesor elogió la estructura!', rating: 5 },
      { name: 'Damir R.', uni: 'ENU, 2do año', text: 'Muy conveniente que soporte kazajo. Ahorro mucho tiempo en exámenes.', rating: 5 },
      { name: 'Milana S.', uni: 'KBTU, 4to año', text: 'La bibliografía en formato GOST es un salvavidas. Antes tardaba horas.', rating: 5 },
    ],
    reviewsTitle: 'Estudiantes ya lo usan',
    specTitle: 'Para tu especialidad', specSubtitle: 'Elige tu especialidad — obtén un artículo con la terminología correcta',
    bannerT: 'Empieza ahora mismo', bannerD: 'Primer artículo gratis. Sin tarjeta.', bannerBtn: 'Registrarse →',
    nav: { home: 'Inicio', pricing: 'Precios', faq: 'FAQ', login: 'Iniciar sesión', start: 'Comenzar gratis', dashboard: 'Mi cuenta' },
    contactTitle: 'Contáctanos',
    contactDesc: '¿Tienes preguntas o problemas? Nuestro equipo de soporte está listo para ayudar.',
    contactEmail: 'Escribir al soporte',
    contactResponse: 'Respondemos en 24 horas',
    footer: 'Todos los derechos reservados.',
  },
  pt: {
    howBadge: 'Como funciona',
    whyBadge: 'Recursos',
    supportBadge: 'Suporte',
    sampleBadge: 'Exemplo de resultado',
    sampleTitle: 'Veja o que nossa IA gera',
    sampleSubtitle: 'Um artigo acadêmico completo em 2–3 minutos',
    sampleHeader: 'ForStudents — Artigo de exemplo',
    sampleCta: 'Experimentar grátis →',
    sampleCtaLoggedIn: 'Criar meu artigo →',
    badge: 'Plataforma de IA para estudantes',
    hero1: 'Textos acadêmicos', hero2: 'de qualquer complexidade — em segundos',
    heroDesc: 'Gere artigos acadêmicos em 8 idiomas com IA. Bibliografia, estrutura, originalidade — tudo incluído.',
    cta1: 'Experimentar grátis →', cta2: 'Ver preços',
    ctaNote: 'Sem cartão · Primeiro artigo grátis',
    s1: 'Estudantes', s2: 'Artigos criados', s3: '8 idiomas', s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE', s4: 'Tempo médio', s5: '5M+ palavras', s5l: 'Escritas por estudantes',
    howTitle: 'Como funciona',
    steps: [{ n:'01', t:'Insira o tema', d:'Escreva o título do seu artigo' },{ n:'02', t:'Escolha o idioma', d:'Português, inglês, russo e mais' },{ n:'03', t:'A IA escreve', d:'A plataforma gera um artigo completo' },{ n:'04', t:'Baixe o PDF ou Word', d:'Baixe seu trabalho pronto instantaneamente' }],
    whyTitle: 'Por que nos escolhem',
    features: [{ icon:'🌍', t:'8 idiomas', d:'Português, inglês, russo, cazaque, espanhol, árabe, francês, alemão.' },{ icon:'📚', t:'Bibliografia', d:'Fontes reais no formato GOST/APA/MLA' },{ icon:'⚡', t:'Rápido', d:'Um artigo de 1500 palavras pronto em 2–3 minutos' },{ icon:'🔒', t:'Seguro', d:'Total privacidade.' },{ icon:'📄', t:'PDF e Word', d:'Baixe com um clique' },{ icon:'💳', t:'Acessível', d:'Preços especiais para estudantes' }],
    reviews: [
      { name: 'Ayana K.', uni: 'KazNU, 3º ano', text: 'Entreguei três trabalhos em uma noite. O professor elogiou a estrutura!', rating: 5 },
      { name: 'Damir R.', uni: 'ENU, 2º ano', text: 'Muito conveniente ter suporte ao cazaque. Economizo tempo nos exames.', rating: 5 },
      { name: 'Milana S.', uni: 'KBTU, 4º ano', text: 'A bibliografia no formato GOST é uma salvação. Antes levava horas.', rating: 5 },
    ],
    reviewsTitle: 'Estudantes já usam',
    specTitle: 'Para sua especialidade', specSubtitle: 'Escolha sua área — obtenha um artigo com a terminologia correta',
    bannerT: 'Comece agora', bannerD: 'Primeiro artigo grátis. Sem cartão.', bannerBtn: 'Cadastrar-se →',
    nav: { home: 'Início', pricing: 'Preços', faq: 'FAQ', login: 'Entrar', start: 'Começar grátis', dashboard: 'Minha conta' },
    contactTitle: 'Fale Conosco',
    contactDesc: 'Tem dúvidas ou problemas? Nossa equipe de suporte está pronta para ajudar.',
    contactEmail: 'Escrever para o suporte',
    contactResponse: 'Respondemos em até 24 horas',
    footer: 'Todos os direitos reservados.',
  },
  ar: {
    howBadge: 'كيف يعمل',
    whyBadge: 'المميزات',
    supportBadge: 'الدعم',
    sampleBadge: 'مثال على النتيجة',
    sampleTitle: 'شاهد ما يولّده ذكاؤنا الاصطناعي',
    sampleSubtitle: 'مقالة أكاديمية كاملة في 2–3 دقائق',
    sampleHeader: 'ForStudents — مقالة نموذجية',
    sampleCta: 'جرّب مجاناً ←',
    sampleCtaLoggedIn: 'إنشاء مقالتي ←',
    badge: 'منصة ذكاء اصطناعي للطلاب',
    hero1: 'نصوص أكاديمية', hero2: 'بأي مستوى من التعقيد — في ثوانٍ',
    heroDesc: 'أنشئ مقالات أكاديمية بـ8 لغات باستخدام الذكاء الاصطناعي. المراجع والبنية والأصالة — كلها مشمولة.',
    cta1: 'جرّب مجاناً ←', cta2: 'عرض الأسعار',
    ctaNote: 'بدون بطاقة · المقالة الأولى مجانية',
    s1: 'طلاب', s2: 'مقالة منشأة', s3: '8 لغات', s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE', s4: 'متوسط الوقت', s5: '5M+ كلمة', s5l: 'كتبها الطلاب',
    howTitle: 'كيف يعمل',
    steps: [{ n:'01', t:'أدخل الموضوع', d:'اكتب عنوان مقالتك' },{ n:'02', t:'اختر اللغة', d:'العربية والإنجليزية والروسية وغيرها' },{ n:'03', t:'الذكاء الاصطناعي يكتب', d:'تُنشئ المنصة مقالة كاملة ومنظمة' },{ n:'04', t:'حمّل PDF أو Word', d:'حمّل عملك الجاهز على الفور' }],
    whyTitle: 'لماذا يختارنا الطلاب',
    features: [{ icon:'🌍', t:'8 لغات', d:'العربية والإنجليزية والروسية والكازاخية والإسبانية والبرتغالية والفرنسية والألمانية.' },{ icon:'📚', t:'قائمة المراجع', d:'مصادر حقيقية بتنسيق ГОСТ/APA/MLA' },{ icon:'⚡', t:'سريع', d:'مقالة من 1500 كلمة جاهزة في 2–3 دقائق' },{ icon:'🔒', t:'آمن', d:'خصوصية تامة.' },{ icon:'📄', t:'PDF و Word', d:'تنزيل بنقرة واحدة' },{ icon:'💳', t:'بأسعار معقولة', d:'أسعار خاصة للطلاب' }],
    reviews: [
      { name: 'آيانا ك.', uni: 'جامعة كازنو، السنة 3', text: 'قدمت ثلاثة أبحاث في ليلة واحدة. أشاد الأستاذ بالبنية!', rating: 5 },
      { name: 'داميد ر.', uni: 'جامعة ENU، السنة 2', text: 'رائع أن يدعم اللغة الكازاخية. أوفر الكثير من الوقت.', rating: 5 },
      { name: 'ميلانا س.', uni: 'KBTU، السنة 4', text: 'قائمة المراجع بتنسيق ГОСТ منقذة حقيقية. كنت أقضي ساعات.', rating: 5 },
    ],
    reviewsTitle: 'الطلاب يستخدمونه بالفعل',
    specTitle: 'لتخصصك', specSubtitle: 'اختر تخصصك — واحصل على مقالة بالمصطلحات الصحيحة',
    bannerT: 'ابدأ الآن', bannerD: 'المقالة الأولى مجانية. بدون بطاقة.', bannerBtn: 'التسجيل ←',
    nav: { home: 'الرئيسية', pricing: 'الأسعار', faq: 'FAQ', login: 'تسجيل الدخول', start: 'ابدأ مجاناً', dashboard: 'لوحتي' },
    contactTitle: 'تواصل معنا',
    contactDesc: 'هل لديك أسئلة أو مشاكل؟ فريق الدعم لدينا جاهز للمساعدة.',
    contactEmail: 'الكتابة للدعم',
    contactResponse: 'نرد خلال 24 ساعة',
    footer: 'جميع الحقوق محفوظة.',
  },
  fr: {
    howBadge: 'Comment ça marche',
    whyBadge: 'Avantages',
    supportBadge: 'Assistance',
    sampleBadge: 'Exemple de résultat',
    sampleTitle: 'Voici ce que génère notre IA',
    sampleSubtitle: 'Un article académique complet en 2–3 minutes',
    sampleHeader: 'ForStudents — Article exemple',
    sampleCta: 'Essayer gratuitement →',
    sampleCtaLoggedIn: 'Créer mon article →',
    badge: 'Plateforme IA pour étudiants',
    hero1: 'Textes académiques', hero2: 'de toute complexité — en quelques secondes',
    heroDesc: "Générez des articles académiques en 8 langues avec l'IA. Bibliographie, structure, originalité — tout inclus.",
    cta1: 'Essayer gratuitement →', cta2: 'Voir les tarifs',
    ctaNote: 'Sans carte · Premier article gratuit',
    s1: 'Étudiants', s2: 'Articles créés', s3: '8 langues', s3l: 'FR, DE, EN, RU et plus', s4: 'Temps moyen', s5: '5M+ mots', s5l: 'Écrits par les étudiants',
    howTitle: 'Comment ça marche',
    steps: [{ n:'01', t:'Entrez le sujet', d:'Écrivez le titre de votre article' },{ n:'02', t:'Choisissez la langue', d:'Français, allemand, anglais et plus' },{ n:'03', t:"L'IA rédige", d:"La plateforme génère un article complet structuré" },{ n:'04', t:'Téléchargez PDF ou Word', d:'Téléchargez votre travail instantanément' }],
    whyTitle: 'Pourquoi les étudiants nous choisissent',
    features: [{ icon:'🌍', t:'8 langues', d:'Français, allemand, anglais, russe, espagnol et plus.' },{ icon:'📚', t:'Bibliographie', d:'Sources réelles au format GOST/APA/MLA' },{ icon:'⚡', t:'Rapide', d:'Un article de 1 500 mots prêt en 2–3 minutes' },{ icon:'🔒', t:'Sécurisé', d:'Confidentialité totale. Vos travaux vous appartiennent.' },{ icon:'📄', t:'PDF et Word', d:'Téléchargez en un clic' },{ icon:'💳', t:'Abordable', d:'Tarifs spéciaux pour les étudiants' }],
    reviews: [
      { name: 'Sophie M.', uni: 'Sorbonne, L3', text: "J'ai rendu trois dossiers en une soirée. Mon prof a même félicité la structure !", rating: 5 },
      { name: 'Lucas B.', uni: 'Paris-Saclay, M1', text: "Très pratique pour les articles en français. Je gagne un temps fou.", rating: 5 },
      { name: 'Emma D.', uni: 'Lyon 2, L2', text: "La bibliographie en APA est un vrai soulagement. Avant je passais des heures.", rating: 5 },
    ],
    reviewsTitle: 'Les étudiants utilisent déjà',
    specTitle: 'Pour votre spécialité', specSubtitle: 'Choisissez votre domaine — obtenez un article avec la bonne terminologie',
    bannerT: 'Commencez maintenant', bannerD: 'Premier article gratuit. Sans carte.', bannerBtn: "S'inscrire →",
    nav: { home: 'Accueil', pricing: 'Tarifs', faq: 'FAQ', login: 'Se connecter', start: 'Commencer gratuitement', dashboard: 'Mon espace' },
    contactTitle: 'Contactez-nous',
    contactDesc: "Des questions ou des problèmes ? Notre équipe d'assistance est prête à vous aider.",
    contactEmail: "Écrire au support",
    contactResponse: 'Nous répondons dans les 24 heures',
    footer: 'Tous droits réservés.',
  },
  de: {
    howBadge: 'Wie es funktioniert',
    whyBadge: 'Vorteile',
    supportBadge: 'Support',
    sampleBadge: 'Beispielergebnis',
    sampleTitle: 'Das generiert unsere KI',
    sampleSubtitle: 'Ein vollständiger akademischer Artikel in 2–3 Minuten',
    sampleHeader: 'ForStudents — Beispielartikel',
    sampleCta: 'Kostenlos ausprobieren →',
    sampleCtaLoggedIn: 'Meinen Artikel erstellen →',
    badge: 'KI-Plattform für Studierende',
    hero1: 'Akademische Texte', hero2: 'jeder Komplexität — in Sekunden',
    heroDesc: 'Generieren Sie akademische Artikel in 8 Sprachen mit KI. Literaturverzeichnis, Struktur, Originalität — alles inklusive.',
    cta1: 'Kostenlos ausprobieren →', cta2: 'Preise ansehen',
    ctaNote: 'Keine Karte · Erster Artikel kostenlos',
    s1: 'Studierende', s2: 'Artikel erstellt', s3: '8 Sprachen', s3l: 'DE, FR, EN, RU und mehr', s4: 'Durchschnittszeit', s5: '5M+ Wörter', s5l: 'Von Studierenden geschrieben',
    howTitle: 'Wie es funktioniert',
    steps: [{ n:'01', t:'Thema eingeben', d:'Schreiben Sie den Titel Ihrer Arbeit' },{ n:'02', t:'Sprache wählen', d:'Deutsch, Französisch, Englisch und mehr' },{ n:'03', t:'KI schreibt', d:'Die Plattform generiert einen vollständigen Artikel' },{ n:'04', t:'PDF oder Word herunterladen', d:'Laden Sie Ihre fertige Arbeit sofort herunter' }],
    whyTitle: 'Warum Studierende uns wählen',
    features: [{ icon:'🌍', t:'8 Sprachen', d:'Deutsch, Französisch, Englisch, Russisch, Spanisch und mehr.' },{ icon:'📚', t:'Literaturverzeichnis', d:'Echte Quellen im GOST/APA/MLA-Format' },{ icon:'⚡', t:'Schnell', d:'Ein 1.500-Wörter-Artikel in 2–3 Minuten fertig' },{ icon:'🔒', t:'Sicher', d:'Vollständige Privatsphäre. Ihre Arbeiten gehören nur Ihnen.' },{ icon:'📄', t:'PDF und Word', d:'Mit einem Klick herunterladen' },{ icon:'💳', t:'Erschwinglich', d:'Spezielle Tarife für Studierende' }],
    reviews: [
      { name: 'Anna K.', uni: 'LMU München, 3. Sem.', text: 'Drei Hausarbeiten in einem Abend eingereicht. Der Professor lobte sogar die Struktur!', rating: 5 },
      { name: 'Felix M.', uni: 'HU Berlin, Master', text: 'Super praktisch für deutsche Artikel. Spare enorm viel Zeit.', rating: 5 },
      { name: 'Laura S.', uni: 'Uni Köln, 4. Sem.', text: 'Das APA-Literaturverzeichnis ist eine echte Erleichterung. Früher dauerte das Stunden.', rating: 5 },
    ],
    reviewsTitle: 'Studierende nutzen es bereits',
    specTitle: 'Für Ihr Fachgebiet', specSubtitle: 'Wählen Sie Ihr Fachgebiet — erhalten Sie einen Artikel mit der richtigen Terminologie',
    bannerT: 'Jetzt beginnen', bannerD: 'Erster Artikel kostenlos. Keine Karte nötig.', bannerBtn: 'Registrieren →',
    nav: { home: 'Startseite', pricing: 'Preise', faq: 'FAQ', login: 'Anmelden', start: 'Kostenlos starten', dashboard: 'Mein Bereich' },
    contactTitle: 'Kontaktieren Sie uns',
    contactDesc: 'Haben Sie Fragen oder Probleme? Unser Support-Team ist bereit zu helfen.',
    contactEmail: 'Support schreiben',
    contactResponse: 'Wir antworten innerhalb von 24 Stunden',
    footer: 'Alle Rechte vorbehalten.',
  },
}

const FEATURE_COLORS = ['#3b82f6','#8b5cf6','#f59e0b','#10b981','#ef4444','#06b6d4']

const SPEC_CHIPS: { slug: string; icon: string; color: string; names: Record<string, string> }[] = [
  { slug: 'medicine',    icon: '🏥', color: '#ef4444', names: { ru: 'Медицина',    kz: 'Медицина',    en: 'Medicine',    es: 'Medicina',    pt: 'Medicina',    ar: 'الطب',       fr: 'Médecine',    de: 'Medizin' } },
  { slug: 'economics',   icon: '📈', color: '#10b981', names: { ru: 'Экономика',   kz: 'Экономика',   en: 'Economics',   es: 'Economía',    pt: 'Economia',    ar: 'الاقتصاد',   fr: 'Économie',    de: 'Wirtschaft' } },
  { slug: 'law',         icon: '⚖️', color: '#8b5cf6', names: { ru: 'Право',       kz: 'Құқық',       en: 'Law',         es: 'Derecho',     pt: 'Direito',     ar: 'القانون',    fr: 'Droit',       de: 'Recht' } },
  { slug: 'engineering', icon: '⚙️', color: '#f59e0b', names: { ru: 'Инженерия',   kz: 'Инженерия',   en: 'Engineering', es: 'Ingeniería',  pt: 'Engenharia',  ar: 'الهندسة',    fr: 'Ingénierie',  de: 'Ingenieurwesen' } },
  { slug: 'psychology',  icon: '🧠', color: '#ec4899', names: { ru: 'Психология',  kz: 'Психология',  en: 'Psychology',  es: 'Psicología',  pt: 'Psicologia',  ar: 'علم النفس',  fr: 'Psychologie', de: 'Psychologie' } },
  { slug: 'history',     icon: '📜', color: '#6366f1', names: { ru: 'История',     kz: 'Тарих',       en: 'History',     es: 'Historia',    pt: 'História',    ar: 'التاريخ',    fr: 'Histoire',    de: 'Geschichte' } },
  { slug: 'it',          icon: '💻', color: '#06b6d4', names: { ru: 'IT',          kz: 'IT',          en: 'IT',          es: 'Informática', pt: 'Informática', ar: 'تقنية المعلومات', fr: 'Informatique', de: 'Informatik' } },
  { slug: 'business',    icon: '💼', color: '#f97316', names: { ru: 'Менеджмент',  kz: 'Менеджмент',  en: 'Business',    es: 'Negocios',    pt: 'Negócios',    ar: 'إدارة الأعمال', fr: 'Commerce',  de: 'Wirtschaft' } },
  { slug: 'pedagogy',    icon: '📚', color: '#84cc16', names: { ru: 'Педагогика',  kz: 'Педагогика',  en: 'Education',   es: 'Pedagogía',   pt: 'Pedagogia',   ar: 'التربية',    fr: 'Pédagogie',   de: 'Pädagogik' } },
  { slug: 'ecology',     icon: '🌿', color: '#22c55e', names: { ru: 'Экология',    kz: 'Экология',    en: 'Ecology',     es: 'Ecología',    pt: 'Ecologia',    ar: 'علم البيئة', fr: 'Écologie',    de: 'Ökologie' } },
]

const SAMPLE_ARTICLES = {
  ru: {
    title: 'Влияние социальных сетей на академическую успеваемость студентов',
    type: 'Исследование',
    words: 1842,
    wordsLabel: 'слов',
    abstractLabel: 'АННОТАЦИЯ',
    refsLabel: 'СПИСОК ЛИТЕРАТУРЫ',
    abstract: 'В данной работе исследуется взаимосвязь между использованием социальных сетей и академической успеваемостью студентов высших учебных заведений. Анализ показывает неоднозначное влияние: умеренное использование способствует обмену учебными материалами, тогда как чрезмерное — отвлекает от учёбы.',
    sections: [
      { heading: '1. Введение', text: 'Социальные сети стали неотъемлемой частью жизни современных студентов. По данным исследований, более 90% учащихся используют хотя бы одну платформу ежедневно, проводя в них в среднем 3–5 часов.' },
      { heading: '2. Анализ влияния', text: 'Результаты исследования демонстрируют статистически значимую отрицательную корреляцию (r = −0.42) между временем в социальных сетях и средним баллом успеваемости при использовании более 4 часов в сутки.' },
    ],
    refs: ['Junco, R. (2012). Too much face and not enough books. Computers in Human Behavior, 28(1), 187–198.', 'Karpinski, A. C. (2009). A description of Facebook use and academic performance. San Diego: AERA.'],
  },
  kz: {
    title: 'Әлеуметтік желілердің студенттердің академиялық үлгеріміне әсері',
    type: 'Зерттеу',
    words: 1842,
    wordsLabel: 'сөз',
    abstractLabel: 'АҢДАТПА',
    refsLabel: 'ӘДЕБИЕТ ТІЗІМІ',
    abstract: 'Бұл жұмыста жоғары оқу орындарының студенттерінің академиялық үлгерімі мен әлеуметтік желілерді пайдалану арасындағы байланыс зерттеледі. Талдау екіжақты әсерді көрсетеді: қалыпты пайдалану оқу материалдарымен алмасуға ықпал етеді, ал шамадан тыс пайдалану оқудан алшақтатады.',
    sections: [
      { heading: '1. Кіріспе', text: 'Әлеуметтік желілер қазіргі студенттердің өміріне ажырамас бөлікке айналды. Зерттеу деректеріне сәйкес, студенттердің 90%-дан астамы күн сайын кем дегенде бір платформаны пайдаланып, орта есеппен 3–5 сағат жұмсайды.' },
      { heading: '2. Әсерді талдау', text: 'Зерттеу нәтижелері тәулігіне 4 сағаттан астам пайдалану кезінде әлеуметтік желілерде өткізілген уақыт пен академиялық үлгерім арасында статистикалық маңызды теріс корреляция (r = −0.42) бар екенін көрсетеді.' },
    ],
    refs: ['Junco, R. (2012). Too much face and not enough books. Computers in Human Behavior, 28(1), 187–198.', 'Karpinski, A. C. (2009). A description of Facebook use and academic performance. San Diego: AERA.'],
  },
  en: {
    title: 'The Impact of Social Media on Students\' Academic Performance',
    type: 'Research',
    words: 1842,
    wordsLabel: 'words',
    abstractLabel: 'ABSTRACT',
    refsLabel: 'REFERENCES',
    abstract: 'This paper investigates the relationship between social media use and the academic performance of university students. The analysis reveals a mixed effect: moderate use facilitates the sharing of educational materials, while excessive use distracts from studying.',
    sections: [
      { heading: '1. Introduction', text: 'Social media has become an inseparable part of modern students\' lives. According to research, over 90% of students use at least one platform daily, spending an average of 3–5 hours on them.' },
      { heading: '2. Impact Analysis', text: 'The study results demonstrate a statistically significant negative correlation (r = −0.42) between time spent on social media and the average academic score when usage exceeds 4 hours per day.' },
    ],
    refs: ['Junco, R. (2012). Too much face and not enough books. Computers in Human Behavior, 28(1), 187–198.', 'Karpinski, A. C. (2009). A description of Facebook use and academic performance. San Diego: AERA.'],
  },
  es: {
    title: 'El impacto de las redes sociales en el rendimiento académico de los estudiantes',
    type: 'Investigación',
    words: 1842,
    wordsLabel: 'palabras',
    abstractLabel: 'RESUMEN',
    refsLabel: 'REFERENCIAS',
    abstract: 'Este trabajo investiga la relación entre el uso de las redes sociales y el rendimiento académico de los estudiantes universitarios. El análisis revela un efecto mixto: el uso moderado facilita el intercambio de materiales educativos, mientras que el uso excesivo distrae del estudio.',
    sections: [
      { heading: '1. Introducción', text: 'Las redes sociales se han convertido en una parte inseparable de la vida de los estudiantes modernos. Según investigaciones, más del 90% de los estudiantes usan al menos una plataforma diariamente, dedicándole un promedio de 3–5 horas.' },
      { heading: '2. Análisis del impacto', text: 'Los resultados del estudio demuestran una correlación negativa estadísticamente significativa (r = −0.42) entre el tiempo en redes sociales y el promedio académico cuando el uso supera las 4 horas diarias.' },
    ],
    refs: ['Junco, R. (2012). Too much face and not enough books. Computers in Human Behavior, 28(1), 187–198.', 'Karpinski, A. C. (2009). A description of Facebook use and academic performance. San Diego: AERA.'],
  },
  pt: {
    title: 'O Impacto das Redes Sociais no Desempenho Acadêmico dos Estudantes',
    type: 'Pesquisa',
    words: 1842,
    wordsLabel: 'palavras',
    abstractLabel: 'RESUMO',
    refsLabel: 'REFERÊNCIAS',
    abstract: 'Este trabalho investiga a relação entre o uso das redes sociais e o desempenho acadêmico de estudantes universitários. A análise revela um efeito misto: o uso moderado facilita o compartilhamento de materiais educacionais, enquanto o uso excessivo distrai dos estudos.',
    sections: [
      { heading: '1. Introdução', text: 'As redes sociais tornaram-se parte inseparável da vida dos estudantes modernos. Segundo pesquisas, mais de 90% dos estudantes usam pelo menos uma plataforma diariamente, passando em média 3–5 horas nelas.' },
      { heading: '2. Análise do Impacto', text: 'Os resultados do estudo demonstram uma correlação negativa estatisticamente significativa (r = −0.42) entre o tempo nas redes sociais e a média acadêmica quando o uso ultrapassa 4 horas por dia.' },
    ],
    refs: ['Junco, R. (2012). Too much face and not enough books. Computers in Human Behavior, 28(1), 187–198.', 'Karpinski, A. C. (2009). A description of Facebook use and academic performance. San Diego: AERA.'],
  },
  ar: {
    title: 'تأثير وسائل التواصل الاجتماعي على التحصيل الأكاديمي للطلاب',
    type: 'بحث',
    words: 1842,
    wordsLabel: 'كلمة',
    abstractLabel: 'الملخص',
    refsLabel: 'قائمة المراجع',
    abstract: 'تبحث هذه الدراسة في العلاقة بين استخدام وسائل التواصل الاجتماعي والتحصيل الأكاديمي لطلاب الجامعات. يكشف التحليل عن تأثير مزدوج: الاستخدام المعتدل يُسهم في تبادل المواد التعليمية، في حين أن الاستخدام المفرط يُشتت عن الدراسة.',
    sections: [
      { heading: '١. مقدمة', text: 'أصبحت وسائل التواصل الاجتماعي جزءاً لا يتجزأ من حياة الطلاب المعاصرين. وفقاً للأبحاث، يستخدم أكثر من 90% من الطلاب منصة واحدة على الأقل يومياً، ويقضون فيها ما معدله 3–5 ساعات.' },
      { heading: '٢. تحليل التأثير', text: 'تُظهر نتائج الدراسة ارتباطاً سلبياً ذا دلالة إحصائية (r = −0.42) بين الوقت المقضي على وسائل التواصل الاجتماعي ومتوسط الدرجات الأكاديمية عند الاستخدام لأكثر من 4 ساعات يومياً.' },
    ],
    refs: ['Junco, R. (2012). Too much face and not enough books. Computers in Human Behavior, 28(1), 187–198.', 'Karpinski, A. C. (2009). A description of Facebook use and academic performance. San Diego: AERA.'],
  },
  fr: {
    title: "L'impact des réseaux sociaux sur la réussite académique des étudiants",
    type: 'Recherche',
    words: 1842,
    wordsLabel: 'mots',
    abstractLabel: 'RÉSUMÉ',
    refsLabel: 'RÉFÉRENCES',
    abstract: "Cette étude examine la relation entre l'utilisation des réseaux sociaux et la réussite académique des étudiants universitaires. L'analyse révèle un effet mixte : une utilisation modérée facilite le partage de matériaux pédagogiques, tandis qu'une utilisation excessive nuit aux études.",
    sections: [
      { heading: '1. Introduction', text: "Les réseaux sociaux font désormais partie intégrante de la vie des étudiants modernes. Selon les recherches, plus de 90 % des étudiants utilisent au moins une plateforme quotidiennement, y consacrant en moyenne 3 à 5 heures par jour." },
      { heading: "2. Analyse de l'impact", text: "Les résultats de l'étude montrent une corrélation négative statistiquement significative (r = −0,42) entre le temps passé sur les réseaux sociaux et la moyenne académique lorsque l'utilisation dépasse 4 heures par jour." },
    ],
    refs: ['Junco, R. (2012). Too much face and not enough books. Computers in Human Behavior, 28(1), 187–198.', 'Karpinski, A. C. (2009). A description of Facebook use and academic performance. San Diego: AERA.'],
  },
  de: {
    title: 'Der Einfluss sozialer Medien auf die akademische Leistung von Studierenden',
    type: 'Forschung',
    words: 1842,
    wordsLabel: 'Wörter',
    abstractLabel: 'ZUSAMMENFASSUNG',
    refsLabel: 'LITERATURVERZEICHNIS',
    abstract: 'Diese Studie untersucht den Zusammenhang zwischen der Nutzung sozialer Medien und der akademischen Leistung von Universitätsstudierenden. Die Analyse zeigt einen gemischten Effekt: Eine moderate Nutzung fördert den Austausch von Lernmaterialien, während eine übermäßige Nutzung vom Studium ablenkt.',
    sections: [
      { heading: '1. Einleitung', text: 'Soziale Medien sind zu einem festen Bestandteil des Lebens moderner Studierender geworden. Laut Forschungsergebnissen nutzen über 90 % der Studierenden täglich mindestens eine Plattform und verbringen dabei durchschnittlich 3–5 Stunden.' },
      { heading: '2. Analyse des Einflusses', text: 'Die Studienergebnisse zeigen eine statistisch signifikante negative Korrelation (r = −0,42) zwischen der Zeit in sozialen Medien und dem akademischen Notendurchschnitt bei einer Nutzung von mehr als 4 Stunden täglich.' },
    ],
    refs: ['Junco, R. (2012). Too much face and not enough books. Computers in Human Behavior, 28(1), 187–198.', 'Karpinski, A. C. (2009). A description of Facebook use and academic performance. San Diego: AERA.'],
  },
}

export default function HomePage() {
  const { locale } = useLang()
  const p = pageTranslations[locale] ?? pageTranslations.ru
  const article = SAMPLE_ARTICLES[locale] ?? SAMPLE_ARTICLES.ru
  const [loggedIn, setLoggedIn] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [articleCount, setArticleCount] = useState<number | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!data.session))
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll, { passive: true })
    fetch('/api/stats').then(r => r.json()).then(d => { if (d.articles > 0) setArticleCount(d.articles) }).catch(() => {})
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const formatCount = (n: number) => n >= 1000 ? `${Math.floor(n / 100) * 100}+` : `${n}+`

  const stats = [
    { v: '10 000+', l: p.s1 },
    { v: articleCount ? formatCount(articleCount) : '100 000+', l: p.s2 },
    { v: p.s5, l: p.s5l },
    { v: p.s3, l: p.s3l },
    { v: '5 min', l: p.s4 },
  ]

  return (
    <main style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: '#0f172a', color: '#0f172a', minHeight: '100vh' }}>
      <style>{`
        .hero-orb-1 { position:absolute;top:-120px;right:-80px;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(99,102,241,0.25) 0%,transparent 70%);pointer-events:none; }
        .hero-orb-2 { position:absolute;bottom:-80px;left:-60px;width:380px;height:380px;border-radius:50%;background:radial-gradient(circle,rgba(59,130,246,0.2) 0%,transparent 70%);pointer-events:none; }
        .hero-orb-3 { position:absolute;top:30%;left:20%;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(139,92,246,0.12) 0%,transparent 70%);pointer-events:none; }
        .feature-card { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .feature-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.1) !important; }
        .step-card { transition: transform 0.2s ease; }
        .step-card:hover { transform: translateY(-3px); }
        .review-card { transition: transform 0.2s ease; }
        .review-card:hover { transform: translateY(-3px); }
        .nav-glass { background: rgba(255,255,255,0.92) !important; backdrop-filter: blur(14px); border-bottom: 1px solid rgba(226,232,240,0.8) !important; }
        .nav-transparent { background: linear-gradient(140deg, #0f172a 0%, #1e1b4b 100%) !important; border-bottom: 1px solid rgba(255,255,255,0.06) !important; }
        .btn-primary { background: linear-gradient(135deg, #2563eb, #7c3aed); box-shadow: 0 4px 20px rgba(99,102,241,0.35); transition: all 0.2s ease; }
        .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 28px rgba(99,102,241,0.45); }
        .btn-ghost { background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.25); backdrop-filter: blur(8px); transition: all 0.2s ease; }
        .btn-ghost:hover { background: rgba(255,255,255,0.18); }
        .stat-glass { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); backdrop-filter: blur(10px); transition: background 0.2s; }
        .stat-glass:hover { background: rgba(255,255,255,0.13); }
        @media (max-width: 600px) {
          .mobile-hide { display: none !important; }
          .mobile-nav-pad { padding: 0 16px !important; }
          .hero-pad { padding: 80px 24px 90px !important; }
          .stats-section { padding: 0 !important; }
          .stats-pad { padding: 20px 16px 60px !important; justify-content: center !important; }
          .stats-pad > div { flex: none !important; width: calc(50% - 6px) !important; min-width: 0 !important; max-width: none !important; }
          .section-pad { padding: 70px 24px !important; }
          .grid-1col { grid-template-columns: 1fr !important; }
          .grid-2col { grid-template-columns: 1fr 1fr !important; }
          .cta-mobile { margin: 20px 16px !important; padding: 40px 24px !important; flex-direction: column !important; text-align: center !important; }
          .footer-mobile { padding: 24px 20px !important; flex-direction: column !important; align-items: center !important; text-align: center !important; }
          .spec-grid { grid-template-columns: repeat(2, 1fr) !important; max-width: 100% !important; }
        }
      `}</style>

      {/* NAV */}
      <nav className={`mobile-nav-pad ${scrolled ? 'nav-glass' : 'nav-transparent'}`}
        style={{ position: 'sticky', top: 0, zIndex: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 48px', height: 68, transition: 'all 0.3s ease', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{ width: 34, height: 34, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(99,102,241,0.4)' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 17 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: scrolled ? '#0f172a' : '#fff' }}>ForStudents</span>
        </div>
        <div className="mobile-hide" style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
          <Link href="/" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? '#475569' : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.home}</Link>
          <Link href="/pricing" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? '#475569' : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.pricing}</Link>
          <Link href="/faq" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? '#475569' : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.faq}</Link>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="pub-nav-extras"><LanguageSwitcher /></span>
          <span className="mobile-lang"><LanguageSwitcher compact /></span>
          {!loggedIn && (
            <Link className="mobile-hide" href="/auth" style={{ fontSize: 14, fontWeight: 600, color: scrolled ? '#475569' : 'rgba(255,255,255,0.85)', textDecoration: 'none', padding: '8px 16px', borderRadius: 8, border: scrolled ? '1px solid #e2e8f0' : '1px solid rgba(255,255,255,0.25)' }}>
              {p.nav.login}
            </Link>
          )}
          <Link href={loggedIn ? '/dashboard' : '/auth'} className="btn-primary pub-nav-cta"
            style={{ padding: '9px 18px', borderRadius: 9, color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 14, whiteSpace: 'nowrap' }}>
            {loggedIn ? `→ ${p.nav.dashboard}` : p.nav.start}
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero-pad" style={{ background: 'linear-gradient(140deg, #0f172a 0%, #1e1b4b 45%, #1d4ed8 100%)', padding: '110px 60px 130px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="hero-orb-1" />
        <div className="hero-orb-2" />
        <div className="hero-orb-3" />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 100, padding: '7px 18px', fontSize: 13, color: 'rgba(255,255,255,0.9)', marginBottom: 36, backdropFilter: 'blur(10px)', fontWeight: 600 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 8px #34d399', flexShrink: 0 }} />
            {p.badge}
          </div>
          <h1 style={{ fontSize: 'clamp(36px, 5.5vw, 70px)', fontWeight: 900, lineHeight: 1.07, letterSpacing: '-2.5px', margin: '0 auto 24px', maxWidth: 820, color: '#fff' }}>
            {p.hero1}
            <br />
            <span style={{ background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 60%, #f472b6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {p.hero2}
            </span>
          </h1>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.65)', maxWidth: 520, margin: '0 auto 48px', lineHeight: 1.75 }}>{p.heroDesc}</p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href={loggedIn ? '/dashboard' : '/auth'} className="btn-primary"
              style={{ padding: '16px 36px', borderRadius: 12, color: '#fff', fontWeight: 700, fontSize: 16, textDecoration: 'none', display: 'inline-block' }}>
              {loggedIn ? `→ ${p.nav.dashboard}` : p.cta1}
            </Link>
            <Link href="/pricing" className="btn-ghost"
              style={{ padding: '16px 32px', borderRadius: 12, color: '#fff', fontSize: 15, textDecoration: 'none', display: 'inline-block' }}>
              {p.cta2}
            </Link>
          </div>
          <p style={{ marginTop: 20, fontSize: 13, color: 'rgba(255,255,255,0.38)' }}>{p.ctaNote}</p>
        </div>
      </section>

      {/* STATS - continuation of dark hero */}
      <section className="stats-section" style={{ background: 'linear-gradient(180deg, #1d4ed8 0%, #0f172a 100%)', padding: '0 60px 80px' }}>
        <div className="stats-pad" style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', paddingTop: 0 }}>
          {stats.map((s, i) => (
            <div key={i} className="stat-glass mobile-stats" style={{ flex: '1 1 130px', textAlign: 'center', padding: '24px 20px', borderRadius: 16, maxWidth: 190 }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: '#fff', letterSpacing: '-0.5px' }}>{s.v}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 5 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* SAMPLE ARTICLE PREVIEW */}
      <section className="section-pad" style={{ padding: '90px 60px', background: '#fff', borderTop: '1px solid #f1f5f9' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <div style={{ display: 'inline-block', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 100, padding: '5px 16px', fontSize: 12, color: '#2563eb', marginBottom: 16, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            {p.sampleBadge}
          </div>
          <h2 style={{ fontSize: 'clamp(26px, 4vw, 40px)', fontWeight: 900, color: '#0f172a', letterSpacing: '-1.5px', margin: '0 0 12px' }}>
            {p.sampleTitle}
          </h2>
          <p style={{ fontSize: 16, color: '#64748b', margin: 0 }}>{p.sampleSubtitle}</p>
        </div>

        <div style={{ maxWidth: 780, margin: '0 auto', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 20, boxShadow: '0 8px 40px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
          {/* Article header bar */}
          <div style={{ background: 'linear-gradient(135deg,#1e3a8a,#312e81)', padding: '20px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 28, height: 28, background: 'rgba(255,255,255,0.15)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>📄</div>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.9)' }}>{p.sampleHeader}</span>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 700, background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '3px 10px', borderRadius: 20 }}>{article.type}</span>
              <span style={{ fontSize: 11, fontWeight: 700, background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '3px 10px', borderRadius: 20 }}>{article.words} {article.wordsLabel}</span>
            </div>
          </div>

          {/* Article content */}
          <div style={{ padding: '28px 32px' }}>
            <h3 style={{ fontSize: 20, fontWeight: 900, color: '#0f172a', lineHeight: 1.3, margin: '0 0 20px' }}>{article.title}</h3>

            <div style={{ borderLeft: '3px solid #2563eb', paddingLeft: 16, paddingTop: 10, paddingBottom: 10, background: '#f8fafc', borderRadius: '0 8px 8px 0', marginBottom: 24 }}>
              <p style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#6b7280', margin: '0 0 8px' }}>{article.abstractLabel}</p>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: '#475569', margin: 0 }}>{article.abstract}</p>
            </div>

            {article.sections.map((s, i) => (
              <div key={i} style={{ marginBottom: 20 }}>
                <h4 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', margin: '0 0 8px' }}>{s.heading}</h4>
                <p style={{ fontSize: 14, lineHeight: 1.75, color: '#475569', margin: 0 }}>{s.text}</p>
              </div>
            ))}

            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 16, marginTop: 8 }}>
              <p style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#6b7280', margin: '0 0 10px' }}>{article.refsLabel}</p>
              {article.refs.map((r, i) => (
                <p key={i} style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.6, margin: '0 0 6px' }}>{i + 1}. {r}</p>
              ))}
            </div>

            {/* Blurred continuation hint */}
            <div style={{ position: 'relative', marginTop: 16 }}>
              <div style={{ filter: 'blur(4px)', userSelect: 'none', pointerEvents: 'none', opacity: 0.5 }}>
                <div style={{ height: 14, background: '#e2e8f0', borderRadius: 4, marginBottom: 8, width: '90%' }} />
                <div style={{ height: 14, background: '#e2e8f0', borderRadius: 4, marginBottom: 8, width: '75%' }} />
                <div style={{ height: 14, background: '#e2e8f0', borderRadius: 4, width: '82%' }} />
              </div>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Link href={loggedIn ? '/dashboard' : '/auth'} style={{ padding: '12px 28px', borderRadius: 10, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, fontSize: 14, textDecoration: 'none', boxShadow: '0 4px 16px rgba(99,102,241,0.4)' }}>
                  {loggedIn ? p.sampleCtaLoggedIn : p.sampleCta}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section-pad" style={{ padding: '90px 60px', background: '#f8fafc' }}>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <div style={{ display: 'inline-block', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 100, padding: '5px 16px', fontSize: 12, color: '#2563eb', marginBottom: 16, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            {p.howBadge}
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 900, color: '#0f172a', letterSpacing: '-1.5px', margin: 0 }}>{p.howTitle}</h2>
        </div>
        <div className="grid-2col" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, maxWidth: 960, margin: '0 auto' }}>
          {p.steps.map((s, i) => (
            <div key={i} className="step-card" style={{ background: '#fff', borderRadius: 16, padding: '28px 22px', border: '1px solid #e2e8f0', position: 'relative', overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }}>
              <div style={{ position: 'absolute', top: -10, right: 10, fontSize: 64, fontWeight: 900, color: '#f1f5f9', lineHeight: 1, userSelect: 'none' }}>{s.n}</div>
              <div style={{ width: 42, height: 42, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18, boxShadow: '0 3px 12px rgba(99,102,241,0.3)' }}>
                <span style={{ color: '#fff', fontWeight: 900, fontSize: 14 }}>{s.n}</span>
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8, color: '#0f172a' }}>{s.t}</h3>
              <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.65, margin: 0 }}>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="section-pad" style={{ padding: '90px 60px', background: '#fff', borderTop: '1px solid #f1f5f9' }}>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <div style={{ display: 'inline-block', background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 100, padding: '5px 16px', fontSize: 12, color: '#7c3aed', marginBottom: 16, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            {p.whyBadge}
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 900, color: '#0f172a', letterSpacing: '-1.5px', margin: 0 }}>{p.whyTitle}</h2>
        </div>
        <div className="grid-2col" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, maxWidth: 1020, margin: '0 auto' }}>
          {p.features.map((f, i) => (
            <div key={i} className="feature-card" style={{ background: '#fafafa', borderRadius: 16, padding: '28px 24px', border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ width: 48, height: 48, background: FEATURE_COLORS[i] + '18', borderRadius: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, fontSize: 24 }}>
                {f.icon}
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8, color: '#0f172a' }}>{f.t}</h3>
              <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.65, margin: 0 }}>{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="section-pad" style={{ padding: '90px 60px 60px', background: '#f8fafc', borderTop: '1px solid #f1f5f9' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <h2 style={{ fontSize: 'clamp(26px, 3.5vw, 40px)', fontWeight: 900, color: '#0f172a', letterSpacing: '-1.5px', margin: 0 }}>{p.reviewsTitle}</h2>
        </div>
        <div className="grid-1col" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, maxWidth: 960, margin: '0 auto' }}>
          {p.reviews.map((r, i) => (
            <div key={i} className="review-card" style={{ background: '#fff', borderRadius: 16, padding: '28px 24px', border: '1px solid #e2e8f0', boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', gap: 2, marginBottom: 16 }}>
                {Array.from({ length: r.rating }).map((_, j) => (
                  <span key={j} style={{ color: '#f59e0b', fontSize: 15 }}>★</span>
                ))}
              </div>
              <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.7, margin: '0 0 20px', fontStyle: 'italic' }}>"{r.text}"</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>{r.name[0]}</span>
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{r.name}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>{r.uni}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SPECIALTIES */}
      <section className="section-pad" style={{ padding: '60px 60px 80px', background: '#f8fafc', borderTop: '1px solid #f1f5f9' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: 'clamp(26px, 3.5vw, 40px)', fontWeight: 900, color: '#0f172a', letterSpacing: '-1.5px', margin: '0 0 12px' }}>{p.specTitle}</h2>
          <p style={{ fontSize: 15, color: '#64748b', margin: 0 }}>{p.specSubtitle}</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, maxWidth: 900, margin: '0 auto' }}
          className="spec-grid">
          {SPEC_CHIPS.map(({ slug, icon, color, names }) => (
            <Link key={slug} href={`/for/${slug}`}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '20px 12px', borderRadius: 14, textDecoration: 'none', background: '#fff', border: '1px solid #e2e8f0', color: '#374151', fontWeight: 600, fontSize: 13, transition: 'all 0.18s ease', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = color; (e.currentTarget as HTMLElement).style.background = color + '0d'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLElement).style.color = color }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#e2e8f0'; (e.currentTarget as HTMLElement).style.background = '#fff'; (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.color = '#374151' }}>
              <span style={{ fontSize: 28 }}>{icon}</span>
              <span style={{ textAlign: 'center', lineHeight: 1.3 }}>{names[locale] ?? names.en}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="cta-mobile" style={{ margin: '0 60px 80px', background: 'linear-gradient(135deg, #1e1b4b 0%, #2563eb 50%, #7c3aed 100%)', borderRadius: 24, padding: '60px 72px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -60, right: -60, width: 280, height: 280, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h2 style={{ color: '#fff', fontSize: 'clamp(24px, 3vw, 36px)', fontWeight: 900, margin: '0 0 10px', letterSpacing: '-1px' }}>{p.bannerT}</h2>
          <p style={{ color: 'rgba(255,255,255,0.68)', fontSize: 15, margin: 0 }}>{p.bannerD}</p>
        </div>
        <Link href={loggedIn ? '/dashboard' : '/auth'} style={{ position: 'relative', zIndex: 1, padding: '16px 40px', borderRadius: 12, background: '#fff', color: '#2563eb', fontWeight: 800, fontSize: 16, textDecoration: 'none', whiteSpace: 'nowrap', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', flexShrink: 0 }}>
          {loggedIn ? `→ ${p.nav.dashboard}` : p.bannerBtn}
        </Link>
      </section>

      {/* CONTACT / SUPPORT */}
      <section className="section-pad" style={{ padding: '90px 60px', background: '#fff', borderTop: '1px solid #f1f5f9' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 64, height: 64, background: 'linear-gradient(135deg, #2563eb18, #7c3aed18)', borderRadius: 18, marginBottom: 24, fontSize: 30 }}>
            💬
          </div>
          <div style={{ display: 'inline-block', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 100, padding: '5px 16px', fontSize: 12, color: '#2563eb', marginBottom: 20, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            {p.supportBadge}
          </div>
          <h2 style={{ fontSize: 'clamp(26px, 3.5vw, 40px)', fontWeight: 900, color: '#0f172a', letterSpacing: '-1.5px', margin: '0 0 16px' }}>{p.contactTitle}</h2>
          <p style={{ fontSize: 16, color: '#64748b', lineHeight: 1.7, margin: '0 auto 40px', maxWidth: 480 }}>{p.contactDesc}</p>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <a href="mailto:zhumakhan2323@gmail.com" style={{
              display: 'inline-flex', alignItems: 'center', gap: 10,
              background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
              color: '#fff', textDecoration: 'none', borderRadius: 12,
              padding: '14px 32px', fontWeight: 700, fontSize: 15,
              boxShadow: '0 4px 20px rgba(99,102,241,0.3)', transition: 'all 0.2s',
            }}>
              <span style={{ fontSize: 18 }}>✉️</span>
              {p.contactEmail}
            </a>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#94a3b8', fontSize: 13 }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 6px #34d399', flexShrink: 0 }} />
              {p.contactResponse}
            </div>
            <div style={{ marginTop: 8, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '12px 24px', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 14, color: '#64748b' }}>📧</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#334155', letterSpacing: '0.02em' }}>zhumakhan2323@gmail.com</span>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer-mobile" style={{ borderTop: '1px solid #e2e8f0', padding: '32px 60px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, background: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 13 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 15, color: '#0f172a' }}>ForStudents</span>
        </div>
        <p style={{ color: '#94a3b8', fontSize: 13, margin: 0 }}>© 2026 ForStudents. {p.footer}</p>
        <div style={{ display: 'flex', gap: 20, fontSize: 13 }}>
          <Link href="/pricing" style={{ color: '#64748b', textDecoration: 'none' }}>{p.nav.pricing}</Link>
          <Link href="/auth" style={{ color: '#64748b', textDecoration: 'none' }}>{p.nav.login}</Link>
        </div>
      </footer>
    </main>
  )
}
