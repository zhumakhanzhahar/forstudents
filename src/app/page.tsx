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
    sampleSubtitle: 'Посмотрите на структуру статьи, которую можно подготовить на платформе.',
    sampleDisclaimer: 'Демонстрационный текст. Факты, цифры и ссылки могут быть иллюстративными — проверяйте первоисточники перед использованием.',
    responsibleTitle: 'ИИ помогает учиться, но не заменяет вашу работу',
    responsibleDesc: 'Проверяйте факты и оформление источников, а также соблюдайте правила своего учебного заведения.',
    statTypes: 'типа статьи',
    statFormats: 'формата экспорта',
    publicArticles: 'Опубликованных статей',
    sampleHeader: 'ForStudents — Пример статьи',
    sampleCta: 'Попробовать бесплатно →',
    sampleCtaLoggedIn: 'Создать свою статью →',
    badge: 'ИИ-платформа для студентов',
    hero1: 'Академические черновики', hero2: 'на 8 языках с помощью ИИ',
    heroDesc: 'Создайте структурированный черновик статьи, доработайте его и проверьте источники перед сдачей.',
    cta1: 'Попробовать бесплатно →', cta2: 'Посмотреть цены',
    ctaNote: 'Без кредитной карты · Первая статья бесплатно',
    intBadge: 'Надёжные интеграции',
    s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE',
    howTitle: 'Как это работает',
    steps: [{ n:'01', t:'Введи тему', d:'Напиши название своей статьи или СРС' },{ n:'02', t:'Выбери язык', d:'Русский, казахский, английский и другие' },{ n:'03', t:'ИИ создаёт черновик', d:'Платформа создаёт структурированный черновик для дальнейшей работы' },{ n:'04', t:'Проверь и скачай PDF или Word', d:'Отредактируй черновик и проверь требования учебного заведения перед сдачей' }],
    whyTitle: 'Почему выбирают нас',
    features: [{ icon:'🌍', t:'8 языков', d:'Русский, казахский, английский, испанский, португальский, арабский, французский и немецкий.' },{ icon:'📚', t:'Список литературы', d:'Помогаем оформить ссылки по ГОСТ/APA/MLA. Всегда проверяйте существование и точность источников.' },{ icon:'⚡', t:'Гибкий объём', d:'Выбирайте длину и тип статьи под свою задачу.' },{ icon:'🔒', t:'Конфиденциальность', d:'Ваши статьи доступны только вам, пока вы сами не поделитесь ими.' },{ icon:'📄', t:'PDF и Word', d:'Экспортируйте готовый черновик в PDF или DOCX.' },{ icon:'💳', t:'Понятные тарифы', d:'Бесплатный план и платные тарифы для разных задач.' }],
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
    sampleSubtitle: 'Платформада жасауға болатын мақаланың құрылымын қараңыз.',
    sampleDisclaimer: 'Көрсетілім мәтіні. Фактілер, сандар мен сілтемелер үлгі ретінде берілген — қолданар алдында дереккөздерді тексеріңіз.',
    responsibleTitle: 'ЖИ оқуға көмектеседі, бірақ өз жұмысыңызды алмастырмайды',
    responsibleDesc: 'Фактілер мен дереккөздердің рәсімделуін тексеріп, оқу орныңыздың ережелерін сақтаңыз.',
    statTypes: 'мақала түрі',
    statFormats: 'жүктеу пішімі',
    publicArticles: 'Жарияланған мақалалар',
    sampleHeader: 'ForStudents — Мақала мысалы',
    sampleCta: 'Тегін бастау →',
    sampleCtaLoggedIn: 'Өз мақалаңызды жасау →',
    badge: 'Студенттерге арналған ЖИ платформасы',
    hero1: 'Академиялық мәтіннің алғашқы нұсқасы', hero2: '8 тілде ЖИ көмегімен',
    heroDesc: 'Мақаланың құрылымды алғашқы нұсқасын жасап, өңдеп, тапсырар алдында дереккөздерді тексеріңіз.',
    cta1: 'Тегін бастау →', cta2: 'Бағаларды қарау',
    ctaNote: 'Карта керек емес · Бірінші мақала тегін',
    intBadge: 'Сенімді интеграциялар',
    s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE',
    howTitle: 'Қалай жұмыс істейді',
    steps: [{ n:'01', t:'Тақырып енгіз', d:'Мақала немесе СӨЖ атауын жаз' },{ n:'02', t:'Тіл таңда', d:'Қазақша, орысша, ағылшынша және тағы басқа' },{ n:'03', t:'ЖИ нобай жасайды', d:'Платформа өңдеуге арналған құрылымды мәтін нобайын жасайды' },{ n:'04', t:'Тексеріп, PDF немесе Word жүкте', d:'Нобайды өңдеп, тапсырар алдында оқу орныңыздың талаптарын тексеріңіз' }],
    whyTitle: 'Неге бізді таңдайды',
    features: [{ icon:'🌍', t:'8 тіл', d:'Қазақ, орыс, ағылшын, испан, португал, араб, француз және неміс тілдері.' },{ icon:'📚', t:'Әдебиеттер тізімі', d:'ГОСТ/APA/MLA бойынша рәсімдеуге көмектесеміз. Дереккөздердің дұрыстығын тексеріңіз.' },{ icon:'⚡', t:'Икемді көлем', d:'Тапсырмаңызға сай мәтін ұзындығы мен түрін таңдаңыз.' },{ icon:'🔒', t:'Құпиялылық', d:'Бөліспейінше, мақалаларыңызды тек өзіңіз көресіз.' },{ icon:'📄', t:'PDF және Word', d:'Дайын мәтінді PDF немесе DOCX форматында экспорттаңыз.' },{ icon:'💳', t:'Түсінікті тарифтер', d:'Тегін жоспар және әртүрлі тапсырмаларға арналған ақылы жоспарлар.' }],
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
    sampleSubtitle: 'Preview the structure of an article you can prepare with the platform.',
    sampleDisclaimer: 'Demo text. Facts, figures, and references may be illustrative; verify them against original sources before use.',
    responsibleTitle: 'AI can support your studies, not replace your work',
    responsibleDesc: 'Check facts and source formatting, and follow your institution’s academic-integrity rules.',
    statTypes: 'article types',
    statFormats: 'export formats',
    publicArticles: 'Public articles',
    sampleHeader: 'ForStudents — Sample article',
    sampleCta: 'Try for free →',
    sampleCtaLoggedIn: 'Create your own article →',
    badge: 'AI platform for students',
    hero1: 'Build academic drafts', hero2: 'in 8 languages with AI',
    heroDesc: 'Create a structured first draft, refine it, and verify sources before you submit.',
    cta1: 'Try for free →', cta2: 'View pricing',
    ctaNote: 'No credit card · First article free',
    intBadge: 'Trusted integrations',
    s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE',
    howTitle: 'How it works',
    steps: [{ n:'01', t:'Enter topic', d:'Write the title of your article or paper' },{ n:'02', t:'Choose language', d:'Russian, Kazakh, English, Spanish and more' },{ n:'03', t:'AI creates a draft', d:'The platform creates a structured draft for you to refine' },{ n:'04', t:'Review and export', d:'Edit the draft and check your institution’s requirements before submitting' }],
    whyTitle: 'Why students choose us',
    features: [{ icon:'🌍', t:'8 languages', d:'Russian, Kazakh, English, Spanish, Portuguese, Arabic, French, and German.' },{ icon:'📚', t:'References', d:'Format citations in GOST/APA/MLA. Always verify that sources are real and accurate.' },{ icon:'⚡', t:'Flexible length', d:'Choose a word count and article type for your assignment.' },{ icon:'🔒', t:'Private by default', d:'Your articles are visible only to you unless you choose to share them.' },{ icon:'📄', t:'PDF & Word', d:'Export a finished draft as PDF or DOCX.' },{ icon:'💳', t:'Clear plans', d:'A free plan and paid options for different needs.' }],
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
    sampleSubtitle: 'Mira la estructura de un artículo que puedes preparar en la plataforma.',
    sampleDisclaimer: 'Texto de demostración. Los datos, cifras y referencias pueden ser ilustrativos; verifícalos en las fuentes originales antes de usarlos.',
    responsibleTitle: 'La IA ayuda a estudiar, pero no sustituye tu trabajo',
    responsibleDesc: 'Verifica los datos y las fuentes, y sigue las normas académicas de tu institución.',
    statTypes: 'tipos de artículo',
    statFormats: 'formatos de exportación',
    publicArticles: 'Artículos públicos',
    sampleHeader: 'ForStudents — Artículo de ejemplo',
    sampleCta: 'Probar gratis →',
    sampleCtaLoggedIn: 'Crear mi artículo →',
    badge: 'Plataforma de IA para estudiantes',
    hero1: 'Borradores académicos', hero2: 'en 8 idiomas con IA',
    heroDesc: 'Crea un borrador estructurado, revísalo y verifica las fuentes antes de entregarlo.',
    cta1: 'Probar gratis →', cta2: 'Ver precios',
    ctaNote: 'Sin tarjeta · Primer artículo gratis',
    intBadge: 'Integraciones de confianza',
    s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE',
    howTitle: 'Cómo funciona',
    steps: [{ n:'01', t:'Escribe el tema', d:'Introduce el título de tu artículo' },{ n:'02', t:'Elige el idioma', d:'Español, inglés, ruso y más' },{ n:'03', t:'La IA crea un borrador', d:'La plataforma crea un borrador estructurado para que lo revises' },{ n:'04', t:'Revisa y exporta', d:'Edita el borrador y comprueba las normas de tu institución antes de entregarlo' }],
    whyTitle: 'Por qué nos eligen',
    features: [{ icon:'🌍', t:'8 idiomas', d:'Español, inglés, ruso, kazajo, portugués, árabe, francés y alemán.' },{ icon:'📚', t:'Bibliografía', d:'Da formato a las citas en GOST/APA/MLA. Verifica siempre que las fuentes sean reales y precisas.' },{ icon:'⚡', t:'Longitud flexible', d:'Elige el número de palabras y el tipo de artículo para tu tarea.' },{ icon:'🔒', t:'Privado por defecto', d:'Tus artículos solo son visibles para ti, salvo que decidas compartirlos.' },{ icon:'📄', t:'PDF y Word', d:'Exporta un borrador en PDF o DOCX.' },{ icon:'💳', t:'Planes claros', d:'Plan gratuito y opciones de pago para distintas necesidades.' }],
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
    sampleSubtitle: 'Veja a estrutura de um artigo que pode ser preparado na plataforma.',
    sampleDisclaimer: 'Texto de demonstração. Fatos, números e referências podem ser ilustrativos; verifique as fontes originais antes de usar.',
    responsibleTitle: 'A IA apoia seus estudos, mas não substitui seu trabalho',
    responsibleDesc: 'Confira os fatos e as fontes e siga as regras de integridade acadêmica da sua instituição.',
    statTypes: 'tipos de artigo',
    statFormats: 'formatos de exportação',
    publicArticles: 'Artigos públicos',
    sampleHeader: 'ForStudents — Artigo de exemplo',
    sampleCta: 'Experimentar grátis →',
    sampleCtaLoggedIn: 'Criar meu artigo →',
    badge: 'Plataforma de IA para estudantes',
    hero1: 'Rascunhos acadêmicos', hero2: 'em 8 idiomas com IA',
    heroDesc: 'Crie um rascunho estruturado, revise-o e verifique as fontes antes de entregar.',
    cta1: 'Experimentar grátis →', cta2: 'Ver preços',
    ctaNote: 'Sem cartão · Primeiro artigo grátis',
    intBadge: 'Integrações confiáveis',
    s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE',
    howTitle: 'Como funciona',
    steps: [{ n:'01', t:'Insira o tema', d:'Escreva o título do seu artigo' },{ n:'02', t:'Escolha o idioma', d:'Português, inglês, russo e mais' },{ n:'03', t:'A IA cria um rascunho', d:'A plataforma cria um rascunho estruturado para você revisar' },{ n:'04', t:'Revise e exporte', d:'Edite o rascunho e confira as regras da sua instituição antes de entregar' }],
    whyTitle: 'Por que nos escolhem',
    features: [{ icon:'🌍', t:'8 idiomas', d:'Português, inglês, russo, cazaque, espanhol, árabe, francês e alemão.' },{ icon:'📚', t:'Bibliografia', d:'Formate citações em GOST/APA/MLA. Verifique sempre se as fontes são reais e precisas.' },{ icon:'⚡', t:'Tamanho flexível', d:'Escolha o número de palavras e o tipo de artigo para sua tarefa.' },{ icon:'🔒', t:'Privado por padrão', d:'Seus artigos são visíveis apenas para você, a menos que escolha compartilhá-los.' },{ icon:'📄', t:'PDF e Word', d:'Exporte um rascunho em PDF ou DOCX.' },{ icon:'💳', t:'Planos claros', d:'Plano gratuito e opções pagas para diferentes necessidades.' }],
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
    sampleSubtitle: 'تعرّف على بنية مقال يمكنك إعداده باستخدام المنصة.',
    sampleDisclaimer: 'نص تجريبي. قد تكون الحقائق والأرقام والمراجع توضيحية؛ تحقّق من المصادر الأصلية قبل الاستخدام.',
    responsibleTitle: 'يساعدك الذكاء الاصطناعي على الدراسة ولا يحل محل عملك',
    responsibleDesc: 'تحقّق من الحقائق والمصادر والتزم بقواعد النزاهة الأكاديمية في مؤسستك.',
    statTypes: 'أنواع للمقالات',
    statFormats: 'صيغ للتصدير',
    publicArticles: 'مقالات منشورة',
    sampleHeader: 'ForStudents — مقالة نموذجية',
    sampleCta: 'جرّب مجاناً ←',
    sampleCtaLoggedIn: 'إنشاء مقالتي ←',
    badge: 'منصة ذكاء اصطناعي للطلاب',
    hero1: 'مسودات أكاديمية', hero2: 'بـ8 لغات بمساعدة الذكاء الاصطناعي',
    heroDesc: 'أنشئ مسودة منظمة، وراجعها، وتحقق من المصادر قبل تسليمها.',
    cta1: 'جرّب مجاناً ←', cta2: 'عرض الأسعار',
    ctaNote: 'بدون بطاقة · المقالة الأولى مجانية',
    intBadge: 'تكاملات موثوقة',
    s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE',
    howTitle: 'كيف يعمل',
    steps: [{ n:'01', t:'أدخل الموضوع', d:'اكتب عنوان مقالتك' },{ n:'02', t:'اختر اللغة', d:'العربية والإنجليزية والروسية وغيرها' },{ n:'03', t:'ينشئ الذكاء الاصطناعي مسودة', d:'تنشئ المنصة مسودة منظمة لتراجعها وتحررها' },{ n:'04', t:'راجع النص وصدّره', d:'حرّر المسودة وتحقق من متطلبات مؤسستك قبل التسليم' }],
    whyTitle: 'لماذا يختارنا الطلاب',
    features: [{ icon:'🌍', t:'8 لغات', d:'العربية والإنجليزية والروسية والكازاخية والإسبانية والبرتغالية والفرنسية والألمانية.' },{ icon:'📚', t:'قائمة المراجع', d:'نسّق الاستشهادات وفق ГОСТ/APA/MLA، وتحقق من صحة المصادر ودقتها.' },{ icon:'⚡', t:'حجم مرن', d:'اختر عدد الكلمات ونوع المقال بما يناسب مهمتك.' },{ icon:'🔒', t:'خصوصية افتراضية', d:'مقالاتك مرئية لك فقط ما لم تختر مشاركتها.' },{ icon:'📄', t:'PDF و Word', d:'صدّر المسودة بصيغة PDF أو DOCX.' },{ icon:'💳', t:'خطط واضحة', d:'خطة مجانية وخيارات مدفوعة لاحتياجات مختلفة.' }],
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
    sampleSubtitle: 'Découvrez la structure d’un article à préparer avec la plateforme.',
    sampleDisclaimer: 'Texte de démonstration. Les faits, chiffres et références peuvent être illustratifs ; vérifiez les sources originales avant utilisation.',
    responsibleTitle: 'L’IA accompagne vos études, sans remplacer votre travail',
    responsibleDesc: 'Vérifiez les faits et les sources, et respectez les règles d’intégrité académique de votre établissement.',
    statTypes: 'types d’articles',
    statFormats: 'formats d’export',
    publicArticles: 'Articles publics',
    sampleHeader: 'ForStudents — Article exemple',
    sampleCta: 'Essayer gratuitement →',
    sampleCtaLoggedIn: 'Créer mon article →',
    badge: 'Plateforme IA pour étudiants',
    hero1: 'Brouillons académiques', hero2: 'en 8 langues avec l’IA',
    heroDesc: 'Créez un brouillon structuré, révisez-le et vérifiez les sources avant de le rendre.',
    cta1: 'Essayer gratuitement →', cta2: 'Voir les tarifs',
    ctaNote: 'Sans carte · Premier article gratuit',
    intBadge: 'Intégrations de confiance',
    s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE',
    howTitle: 'Comment ça marche',
    steps: [{ n:'01', t:'Entrez le sujet', d:'Écrivez le titre de votre article' },{ n:'02', t:'Choisissez la langue', d:'Français, allemand, anglais et plus' },{ n:'03', t:"L'IA crée un brouillon", d:'La plateforme crée un brouillon structuré à réviser' },{ n:'04', t:'Vérifiez et exportez', d:'Modifiez le brouillon et vérifiez les consignes de votre établissement avant de le rendre' }],
    whyTitle: 'Pourquoi les étudiants nous choisissent',
    features: [{ icon:'🌍', t:'8 langues', d:'Français, allemand, anglais, russe, espagnol et plus.' },{ icon:'📚', t:'Bibliographie', d:'Formatez les citations en GOST/APA/MLA. Vérifiez toujours l’existence et l’exactitude des sources.' },{ icon:'⚡', t:'Longueur flexible', d:'Choisissez le nombre de mots et le type de texte adaptés à votre devoir.' },{ icon:'🔒', t:'Privé par défaut', d:'Vos articles ne sont visibles que par vous, sauf si vous choisissez de les partager.' },{ icon:'📄', t:'PDF et Word', d:'Exportez un brouillon en PDF ou DOCX.' },{ icon:'💳', t:'Offres claires', d:'Une formule gratuite et des options payantes selon vos besoins.' }],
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
    sampleSubtitle: 'Sehen Sie sich die Struktur eines Artikels an, den Sie mit der Plattform erstellen können.',
    sampleDisclaimer: 'Demotext. Fakten, Zahlen und Quellenangaben können beispielhaft sein; prüfen Sie die Originalquellen vor der Verwendung.',
    responsibleTitle: 'KI unterstützt Ihr Studium, ersetzt aber nicht Ihre eigene Arbeit',
    responsibleDesc: 'Prüfen Sie Fakten und Quellen und halten Sie die Regeln zur akademischen Integrität Ihrer Hochschule ein.',
    statTypes: 'Artikeltypen',
    statFormats: 'Exportformate',
    publicArticles: 'Veröffentlichte Artikel',
    sampleHeader: 'ForStudents — Beispielartikel',
    sampleCta: 'Kostenlos ausprobieren →',
    sampleCtaLoggedIn: 'Meinen Artikel erstellen →',
    badge: 'KI-Plattform für Studierende',
    hero1: 'Akademische Entwürfe', hero2: 'in 8 Sprachen mit KI',
    heroDesc: 'Erstellen Sie einen strukturierten Entwurf, überarbeiten Sie ihn und prüfen Sie Quellen vor der Abgabe.',
    cta1: 'Kostenlos ausprobieren →', cta2: 'Preise ansehen',
    ctaNote: 'Keine Karte · Erster Artikel kostenlos',
    intBadge: 'Vertrauenswürdige Integrationen',
    s3l: 'RU, KZ, EN, ES, PT, AR, FR, DE',
    howTitle: 'Wie es funktioniert',
    steps: [{ n:'01', t:'Thema eingeben', d:'Schreiben Sie den Titel Ihrer Arbeit' },{ n:'02', t:'Sprache wählen', d:'Deutsch, Französisch, Englisch und mehr' },{ n:'03', t:'KI erstellt einen Entwurf', d:'Die Plattform erstellt einen strukturierten Entwurf zur Überarbeitung' },{ n:'04', t:'Prüfen und exportieren', d:'Überarbeiten Sie den Entwurf und prüfen Sie die Vorgaben Ihrer Hochschule vor der Abgabe' }],
    whyTitle: 'Warum Studierende uns wählen',
    features: [{ icon:'🌍', t:'8 Sprachen', d:'Deutsch, Französisch, Englisch, Russisch, Spanisch und mehr.' },{ icon:'📚', t:'Literaturverzeichnis', d:'Zitate nach GOST/APA/MLA formatieren. Prüfen Sie stets, ob Quellen echt und korrekt sind.' },{ icon:'⚡', t:'Flexible Länge', d:'Wählen Sie Wortzahl und Textart passend zu Ihrer Aufgabe.' },{ icon:'🔒', t:'Standardmäßig privat', d:'Ihre Artikel sind nur für Sie sichtbar, sofern Sie sie nicht teilen.' },{ icon:'📄', t:'PDF und Word', d:'Exportieren Sie einen Entwurf als PDF oder DOCX.' },{ icon:'💳', t:'Klare Tarife', d:'Kostenloser Tarif und kostenpflichtige Optionen für verschiedene Bedürfnisse.' }],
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

const HERO_CARD_LANGS = [
  { code: 'RU', dir: 'ltr', topic: 'Искусственный интеллект в медицине', result: 'ИИ применяется для диагностики заболеваний, обработки медицинских снимков и раннего обнаружения онкологий...', words: 'слов' },
  { code: 'KZ', dir: 'ltr', topic: 'Жасанды интеллект медицинада', result: 'ЖИ аурулардың диагностикасы, медициналық суреттерді өңдеу және ерте анықтау үшін қолданылады...', words: 'сөз' },
  { code: 'EN', dir: 'ltr', topic: 'Artificial Intelligence in Healthcare', result: 'AI is transforming diagnostics, medical imaging, and early detection of critical conditions across healthcare...', words: 'words' },
  { code: 'ES', dir: 'ltr', topic: 'Inteligencia Artificial en Salud', result: 'La IA está transformando el diagnóstico médico, el análisis de imágenes y la detección temprana...', words: 'palabras' },
  { code: 'PT', dir: 'ltr', topic: 'IA na Saúde Moderna', result: 'A IA está transformando o diagnóstico médico, a análise de imagens e a detecção precoce de doenças...', words: 'palavras' },
  { code: 'AR', dir: 'rtl', topic: 'الذكاء الاصطناعي في الرعاية الصحية', result: 'يُحدث الذكاء الاصطناعي ثورة في التشخيص الطبي وتحليل الصور الطبية والكشف المبكر عن الأمراض...', words: 'كلمة' },
  { code: 'FR', dir: 'ltr', topic: "Intelligence Artificielle en Santé", result: "L'IA transforme le diagnostic médical, l'analyse d'images et la détection précoce des pathologies...", words: 'mots' },
  { code: 'DE', dir: 'ltr', topic: 'KI im Gesundheitswesen', result: 'KI transformiert die medizinische Diagnostik, Bildanalyse und Früherkennung kritischer Erkrankungen...', words: 'Wörter' },
]

export default function HomePage() {
  const { locale, isDark, toggleDark } = useLang()
  const p = pageTranslations[locale] ?? pageTranslations.ru
  // Landing theme vars for light sections (adapt to dark mode)
  const lb   = isDark ? '#0f172a' : '#fff'
  const lba  = isDark ? '#111827' : '#f8fafc'
  const lc   = isDark ? '#1e293b' : '#fff'
  const lcf  = isDark ? '#1e293b' : '#fafafa'
  const lt   = isDark ? '#f1f5f9' : '#0f172a'
  const lm   = isDark ? '#94a3b8' : '#64748b'
  const lr   = isDark ? '#cbd5e1' : '#374151'
  const ld   = isDark ? '#334155' : '#e2e8f0'
  const ldl  = isDark ? '#1e293b' : '#f1f5f9'
  const labg = isDark ? '#0f172a' : '#f8fafc'
  const lnav = isDark ? '#94a3b8' : '#475569'
  const lbrand = isDark ? '#f1f5f9' : '#0f172a'
  const article = SAMPLE_ARTICLES[locale] ?? SAMPLE_ARTICLES.ru
  const [loggedIn, setLoggedIn] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const [articleCount, setArticleCount] = useState<number | null>(null)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [hli, setHli] = useState(0)
  const [hphase, setHphase] = useState(0)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(({ data }) => {
      setLoggedIn(!!data.session)
      setAuthLoading(false)
    })
    const onScroll = () => {
      setScrolled(window.scrollY > 30)
      setShowScrollTop(window.scrollY > 400)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    fetch('/api/stats').then(async response => {
      if (!response.ok) return
      const data: { articles?: unknown } = await response.json()
      if (typeof data.articles === 'number' && Number.isInteger(data.articles) && data.articles >= 0) {
        setArticleCount(data.articles)
      }
    }).catch(() => {})
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setHphase(0)
    const t1 = setTimeout(() => setHphase(1), 1500)
    const t2 = setTimeout(() => setHphase(2), 2400)
    const t3 = setTimeout(() => setHphase(3), 5200)
    const t4 = setTimeout(() => setHli(prev => (prev + 1) % 8), 5800)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4) }
  }, [hli])

  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.12 }
    )
    document.querySelectorAll('.fade-up, .stagger-item').forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  const formatCount = (n: number) => new Intl.NumberFormat(
    locale === 'kz' ? 'kk-KZ' : locale === 'ar' ? 'ar-SA' : locale === 'de' ? 'de-DE' : locale === 'fr' ? 'fr-FR' : locale === 'es' ? 'es-ES' : locale === 'pt' ? 'pt-BR' : locale === 'en' ? 'en-US' : 'ru-RU',
  ).format(n)

  const stats = [
    { v: articleCount === null ? '—' : formatCount(articleCount), l: p.publicArticles },
    { v: '8', l: p.s3l },
    { v: '4', l: p.statTypes },
    { v: '2', l: p.statFormats },
  ]

  return (
    <main style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: isDark ? '#0f172a' : '#fff', color: lt, minHeight: '100vh' }}>
      <style>{`
        @keyframes gradientShift { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
        @keyframes fadeInUp { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeInDown { from{opacity:0;transform:translateY(-14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes wordReveal { from{opacity:0;transform:translateY(26px);filter:blur(8px)} to{opacity:1;transform:translateY(0);filter:blur(0)} }
        .word-reveal { display:inline-block; animation:wordReveal 0.6s cubic-bezier(0.16,1,0.3,1) both; margin-right:0.28em; }
        .word-reveal:last-child { margin-right:0; }
        @keyframes shimmerSlide { 0%{left:-80%} 100%{left:130%} }
        @keyframes orbFloat { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-18px) scale(1.04)} }
        @keyframes pulseGlow { 0%,100%{box-shadow:0 0 8px #34d399} 50%{box-shadow:0 0 18px #34d399,0 0 32px rgba(52,211,153,0.4)} }
        @keyframes marqueeScroll { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        .marquee-track:hover { animation-play-state: paused; }
        @keyframes hcardBorder { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
        @keyframes hcardType { from{width:0} to{width:100%} }
        @keyframes spin { to{transform:rotate(360deg)} }
        .hcard-wrap { position:relative;border-radius:24px;padding:2px;background:linear-gradient(135deg,#e879f9,#818cf8,#60a5fa,#f0abfc,#e879f9);background-size:300% 300%;animation:hcardBorder 3.5s ease infinite;box-shadow:0 0 55px rgba(167,139,250,0.55),0 0 110px rgba(167,139,250,0.22),0 0 8px rgba(232,121,249,0.45); }
        .hcard-inner { background:#fff;border-radius:22px;padding:22px 20px;text-align:left;transition:opacity 0.45s ease; }
        .hcard-topic { overflow:hidden;white-space:nowrap;animation:hcardType 1.4s steps(30,end) both; }
        .hero-gradient-text { background:linear-gradient(135deg,#60a5fa 0%,#a78bfa 40%,#f472b6 70%,#60a5fa 100%);background-size:250% 250%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:gradientShift 5s ease infinite; }
        .hero-badge-anim { animation:fadeInDown 0.7s ease both; }
        .hero-h1-anim { animation:fadeInUp 0.8s ease 0.1s both; }
        .hero-desc-anim { animation:fadeInUp 0.8s ease 0.25s both; }
        .hero-cta-anim { animation:fadeInUp 0.8s ease 0.4s both; }
        .hero-note-anim { animation:fadeInUp 0.7s ease 0.55s both; }
        .status-dot { animation:pulseGlow 2s ease-in-out infinite; }
        .fade-up { opacity:0;transform:translateY(32px);transition:opacity 0.65s ease,transform 0.65s ease; }
        .fade-up.visible { opacity:1;transform:translateY(0); }
        .stagger-item { opacity:0;transform:translateY(24px);transition:opacity 0.5s ease,transform 0.5s ease; }
        .stagger-item.visible { opacity:1;transform:translateY(0); }
        .hero-orb-1 { position:absolute;top:-120px;right:-80px;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(99,102,241,0.25) 0%,transparent 70%);pointer-events:none;animation:orbFloat 7s ease-in-out infinite; }
        .hero-orb-2 { position:absolute;bottom:-80px;left:-60px;width:380px;height:380px;border-radius:50%;background:radial-gradient(circle,rgba(59,130,246,0.2) 0%,transparent 70%);pointer-events:none;animation:orbFloat 9s ease-in-out 1s infinite; }
        .hero-orb-3 { position:absolute;top:30%;left:20%;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,rgba(139,92,246,0.12) 0%,transparent 70%);pointer-events:none;animation:orbFloat 11s ease-in-out 2s infinite; }
        .feature-card { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .feature-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.1) !important; }
        .step-card { transition: transform 0.2s ease; }
        .step-card:hover { transform: translateY(-3px); }
        .review-card { transition: transform 0.2s ease; }
        .review-card:hover { transform: translateY(-3px); }
        .nav-glass { background: rgba(255,255,255,0.92) !important; backdrop-filter: blur(14px); border-bottom: 1px solid rgba(226,232,240,0.8) !important; }
        .nav-dark-glass { background: rgba(15,23,42,0.96) !important; backdrop-filter: blur(14px); border-bottom: 1px solid rgba(255,255,255,0.07) !important; }
        .nav-transparent { background: linear-gradient(140deg, #0f172a 0%, #1e1b4b 100%) !important; border-bottom: 1px solid rgba(255,255,255,0.06) !important; }
        .btn-primary { background: linear-gradient(135deg, #2563eb, #7c3aed); box-shadow: 0 4px 20px rgba(99,102,241,0.35); transition: all 0.2s ease; position: relative; overflow: hidden; }
        .btn-primary::after { content:'';position:absolute;top:0;left:-80%;width:55%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.22),transparent);transform:skewX(-15deg);animation:shimmerSlide 3.5s ease-in-out 1s infinite; }
        .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 28px rgba(99,102,241,0.45); }
        .btn-ghost { background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.25); backdrop-filter: blur(8px); transition: all 0.2s ease; }
        .btn-ghost:hover { background: rgba(255,255,255,0.18); }
        .stat-glass { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); backdrop-filter: blur(10px); transition: background 0.2s; }
        .stat-glass:hover { background: rgba(255,255,255,0.13); }
        .stats-pad { grid-template-columns: repeat(4, minmax(0, 1fr)); }
        .stats-pad > div { min-width: 0; }
        .sample-disclaimer { max-width: 780px; margin: 18px auto 0; padding: 12px 16px; border: 1px solid ${isDark ? 'rgba(251,191,36,0.28)' : '#fde68a'}; border-radius: 12px; background: ${isDark ? 'rgba(120,53,15,0.18)' : '#fffbeb'}; color: ${isDark ? '#fde68a' : '#854d0e'}; font-size: 13px; line-height: 1.6; text-align: left; }
        .responsible-card { max-width: 960px; margin: 0 auto; display: flex; align-items: flex-start; gap: 18px; padding: 24px 28px; border: 1px solid ${ld}; border-radius: 18px; background: ${lc}; box-shadow: ${isDark ? '0 1px 6px rgba(0,0,0,0.3)' : '0 1px 6px rgba(0,0,0,0.05)'}; }
        .scroll-top-btn { position:fixed; bottom:32px; right:32px; width:48px; height:48px; border-radius:50%; background:linear-gradient(135deg,#2563eb,#7c3aed); border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 20px rgba(99,102,241,0.45); transition:opacity 0.3s ease,transform 0.3s ease; z-index:999; }
        .scroll-top-btn:hover { transform:translateY(-3px) scale(1.08); box-shadow:0 8px 28px rgba(99,102,241,0.55); }
        .scroll-top-btn svg { width:20px; height:20px; fill:none; stroke:#fff; stroke-width:2.5; stroke-linecap:round; stroke-linejoin:round; }
        @media (max-width: 1024px) {
          .stats-pad { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        }
        @media (max-width: 600px) {
          .mobile-hide { display: none !important; }
          .mobile-nav-pad { padding: 0 16px !important; }
          .hero-pad { padding: 80px 24px 90px !important; }
          .stats-section { padding: 0 !important; }
          .stats-pad { padding: 20px 16px 48px !important; grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .stats-pad > div { min-width: 0 !important; max-width: none !important; padding: 18px 12px !important; }
          .section-pad { padding: 70px 24px !important; }
          .grid-1col { grid-template-columns: 1fr !important; }
          .grid-2col { grid-template-columns: 1fr 1fr !important; }
          .cta-mobile { margin: 20px 16px !important; padding: 40px 24px !important; flex-direction: column !important; text-align: center !important; }
          .footer-mobile { padding: 24px 20px !important; flex-direction: column !important; align-items: center !important; text-align: center !important; }
          .footer-upper { padding: 48px 20px 32px !important; justify-content: center !important; }
          .footer-upper > div { align-items: center !important; text-align: center !important; }
          .footer-upper a[href^="mailto"] { font-size: 15px !important; }
          .spec-grid { grid-template-columns: repeat(2, 1fr) !important; max-width: 100% !important; }
          .int-logos { gap: 32px !important; }
          .int-logos > div { transform: scale(0.88); }
          .responsible-card { padding: 20px 18px !important; }
          .sample-disclaimer { font-size: 12px !important; }
        }
      `}</style>

      {/* NAV */}
      <nav className={`mobile-nav-pad ${scrolled ? (isDark ? 'nav-dark-glass' : 'nav-glass') : 'nav-transparent'}`}
        style={{ position: 'sticky', top: 0, zIndex: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 48px', height: 68, transition: 'all 0.3s ease', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{ width: 34, height: 34, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(99,102,241,0.4)' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 17 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: scrolled ? lbrand : '#fff' }}>ForStudents</span>
        </div>
        <div className="mobile-hide" style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
          <Link href="/" className="site-nav-link" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? lnav : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.home}</Link>
          <Link href="/pricing" className="site-nav-link" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? lnav : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.pricing}</Link>
          <Link href="/faq" className="site-nav-link" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? lnav : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.faq}</Link>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button onClick={toggleDark} aria-label={isDark ? 'Light mode' : 'Dark mode'} style={{ width: 36, height: 36, borderRadius: 8, border: scrolled ? `1px solid ${ld}` : '1px solid rgba(255,255,255,0.2)', background: 'transparent', cursor: 'pointer', fontSize: 17, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', flexShrink: 0 }}>
            {isDark ? '☀️' : '🌙'}
          </button>
          <span className="pub-nav-extras"><LanguageSwitcher /></span>
          <span className="mobile-lang"><LanguageSwitcher compact /></span>
          {!authLoading && !loggedIn && (
            <Link className="mobile-hide" href="/auth" style={{ fontSize: 14, fontWeight: 600, color: scrolled ? lnav : 'rgba(255,255,255,0.85)', textDecoration: 'none', padding: '8px 16px', borderRadius: 8, border: scrolled ? `1px solid ${ld}` : '1px solid rgba(255,255,255,0.25)' }}>
              {p.nav.login}
            </Link>
          )}
          {authLoading ? (
            <div style={{ width: 120, height: 34, borderRadius: 9, background: 'rgba(99,102,241,0.2)' }} />
          ) : (
            <Link href={loggedIn ? '/dashboard' : '/auth'} className="btn-primary pub-nav-cta"
              style={{ padding: '9px 18px', borderRadius: 9, color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 14, whiteSpace: 'nowrap' }}>
              {loggedIn ? `→ ${p.nav.dashboard}` : p.nav.start}
            </Link>
          )}
        </div>
      </nav>

      {/* HERO */}
      <section className="hero-pad" style={{ background: 'linear-gradient(140deg, #0f172a 0%, #1e1b4b 45%, #1d4ed8 100%)', padding: '110px 60px 130px', textAlign: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          <div className="hero-orb-1" />
          <div className="hero-orb-2" />
          <div className="hero-orb-3" />
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 key={locale} style={{ fontSize: 'clamp(26px, 3.8vw, 48px)', fontWeight: 900, lineHeight: 1.15, letterSpacing: '-1.5px', margin: '0 auto 28px', maxWidth: 'min(94vw, 1100px)', color: '#fff' }}>
            {p.hero1.split(' ').map((word, i) => (
              <span key={i} className="word-reveal" style={{ animationDelay: `${0.05 + i * 0.1}s` }}>{word}</span>
            ))}
            <br />
            {p.hero2.split(' ').map((word, i) => (
              <span key={i} className="word-reveal hero-gradient-text" style={{ animationDelay: `${0.35 + i * 0.1}s` }}>{word}</span>
            ))}
          </h1>
          <p className="hero-desc-anim" style={{ fontSize: 17, color: 'rgba(255,255,255,0.65)', maxWidth: 520, margin: '0 auto 48px', lineHeight: 1.75 }}>{p.heroDesc}</p>
          <div className="hero-cta-anim" style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href={loggedIn ? '/dashboard' : '/auth'} className="btn-primary"
              style={{ padding: '16px 36px', borderRadius: 12, color: '#fff', fontWeight: 700, fontSize: 16, textDecoration: 'none', display: 'inline-block' }}>
              {loggedIn ? `→ ${p.nav.dashboard}` : p.cta1}
            </Link>
            <Link href="/pricing" className="btn-ghost"
              style={{ padding: '16px 32px', borderRadius: 12, color: '#fff', fontSize: 15, textDecoration: 'none', display: 'inline-block' }}>
              {p.cta2}
            </Link>
          </div>
          <p className="hero-note-anim" style={{ marginTop: 20, fontSize: 13, color: 'rgba(255,255,255,0.38)' }}>{p.ctaNote}</p>

          {/* ANIMATED HERO CARD */}
          <div style={{ marginTop: 56, display: 'flex', justifyContent: 'center', paddingBottom: 8 }}>
            <div className="hcard-wrap" style={{ width: '100%', maxWidth: 420 }}>
              <div className="hcard-inner" style={{ opacity: hphase === 3 ? 0 : 1 }}>
                {/* Logo + lang badge */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ color: '#fff', fontWeight: 900, fontSize: 13 }}>F</span>
                    </div>
                    <span style={{ fontWeight: 800, fontSize: 14, color: '#1e293b' }}>ForStudents</span>
                  </div>
                  <div style={{ background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 100, letterSpacing: '0.06em' }}>
                    {HERO_CARD_LANGS[hli].code}
                  </div>
                </div>

                {/* Topic input */}
                <div style={{ background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '9px 12px', marginBottom: 14 }}>
                  <div style={{ fontSize: 9.5, color: '#94a3b8', fontWeight: 700, marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Topic</div>
                  <div key={`t${hli}`} className="hcard-topic" style={{ fontSize: 13.5, color: '#1e293b', fontWeight: 600, direction: HERO_CARD_LANGS[hli].dir as 'ltr' | 'rtl' }}>
                    {HERO_CARD_LANGS[hli].topic}
                  </div>
                </div>

                {/* Phase: typing — progress bar */}
                {hphase === 0 && (
                  <div style={{ height: 7, background: '#f1f5f9', borderRadius: 10, overflow: 'hidden', marginBottom: 13 }}>
                    <div style={{ width: '60%', height: '100%', background: 'linear-gradient(90deg,#2563eb,#7c3aed)', borderRadius: 10 }} />
                  </div>
                )}

                {/* Phase: loading spinner */}
                {hphase === 1 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', marginBottom: 4 }}>
                    <div style={{ width: 15, height: 15, border: '2px solid #7c3aed', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite', flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: '#7c3aed', fontWeight: 600 }}>Генерация текста...</span>
                  </div>
                )}

                {/* Phase: result text */}
                {hphase >= 2 && (
                  <div key={`r${hli}`} style={{ background: '#f8fafc', borderRadius: 10, padding: '11px 12px', animation: 'fadeInUp 0.45s ease both' }}>
                    <div style={{ fontSize: 12.5, color: '#475569', lineHeight: 1.72, direction: HERO_CARD_LANGS[hli].dir as 'ltr' | 'rtl' }}>
                      {HERO_CARD_LANGS[hli].result}
                    </div>
                  </div>
                )}

                {/* Footer stats */}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS - continuation of dark hero */}
      <section className="stats-section" style={{ background: 'linear-gradient(180deg, #1d4ed8 0%, #0f172a 100%)', padding: '56px 60px 56px' }}>
        <div className="stats-pad" style={{ display: 'grid', justifyContent: 'center', gap: 16, maxWidth: 960, margin: '0 auto' }}>
          {stats.map((s, i) => (
            <div key={i} className="stat-glass mobile-stats" style={{ textAlign: 'center', padding: '22px 16px', borderRadius: 16 }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: '#fff', letterSpacing: '-0.5px' }}>{s.v}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 5 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* INTEGRATIONS STRIP — infinite marquee */}
      <section style={{ background: isDark ? '#111827' : '#ffffff', borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#f1f5f9'}`, borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#f1f5f9'}`, padding: '32px 0', overflow: 'hidden' }}>
        <p style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, letterSpacing: '0.18em', color: isDark ? 'rgba(255,255,255,0.55)' : '#94a3b8', marginBottom: 24, textTransform: 'uppercase' }}>{p.intBadge}</p>
        {/* fade edges */}
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 120, background: `linear-gradient(to right, ${isDark ? '#111827' : '#ffffff'}, transparent)`, zIndex: 2, pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 120, background: `linear-gradient(to left, ${isDark ? '#111827' : '#ffffff'}, transparent)`, zIndex: 2, pointerEvents: 'none' }} />
          {/* scrolling track — two identical sets for seamless loop */}
          <div className="marquee-track" style={{ display: 'flex', alignItems: 'center', width: 'max-content', animation: 'marqueeScroll 22s linear infinite' }}>
            {[0, 1].map(copy => (
              <div key={copy} style={{ display: 'flex', alignItems: 'center', gap: 64, paddingRight: 64, flexShrink: 0 }}>

                {/* Claude */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                  <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="20" fill="#D97757"/>
                    <circle cx="20" cy="14" r="5.5" fill="white"/>
                    <path d="M9 34 C9 25 14 21 20 21 C26 21 31 25 31 34" fill="white"/>
                  </svg>
                  <span style={{ fontFamily: "'Segoe UI', Arial, sans-serif", fontSize: 19, fontWeight: 700, color: isDark ? '#e5e7eb' : '#1f2937', whiteSpace: 'nowrap' }}>Claude</span>
                </div>

                {/* Semantic Scholar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                  <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
                    <rect width="40" height="40" rx="9" fill="#1857A4"/>
                    <path d="M10 28 C10 20 15 13 20 13 C25 13 30 20 30 28" stroke="white" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
                    <circle cx="20" cy="12" r="3.5" fill="white"/>
                    <path d="M14 28 H26" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                  </svg>
                  <span style={{ fontFamily: "'Segoe UI', Arial, sans-serif", fontSize: 17, fontWeight: 700, color: isDark ? '#e5e7eb' : '#1857A4', whiteSpace: 'nowrap' }}>Semantic Scholar</span>
                </div>

                {/* OpenAlex */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                  <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
                    <rect width="40" height="40" rx="9" fill="#1D6CE0"/>
                    <path d="M20 8 L32 32 H8 Z" fill="white" opacity="0.9"/>
                    <rect x="13" y="22" width="14" height="3" rx="1.5" fill="#1D6CE0"/>
                  </svg>
                  <span style={{ fontFamily: "'Segoe UI', Arial, sans-serif", fontSize: 19, fontWeight: 700, color: isDark ? '#e5e7eb' : '#1D6CE0', whiteSpace: 'nowrap' }}>OpenAlex</span>
                </div>

                {/* arXiv */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                  <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
                    <rect width="40" height="40" rx="9" fill="#B31B1B"/>
                    <path d="M8 12 L16 20 L8 28" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                    <path d="M26 14 L32 20 L26 26" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                    <path d="M18 20 L30 20" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                  </svg>
                  <span style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontSize: 19, fontWeight: 700, color: isDark ? '#e5e7eb' : '#B31B1B', whiteSpace: 'nowrap' }}>
                    ar<em>X</em>iv
                  </span>
                </div>

                {/* PubMed */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                  <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
                    <rect width="40" height="40" rx="9" fill="#0071BC"/>
                    <rect x="9" y="10" width="5" height="20" rx="2.5" fill="white"/>
                    <path d="M14 10 C14 10 26 10 26 20 C26 30 14 30 14 30" stroke="white" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
                  </svg>
                  <span style={{ fontFamily: "'Segoe UI', Arial, sans-serif", fontSize: 19, fontWeight: 700, color: isDark ? '#e5e7eb' : '#0071BC', whiteSpace: 'nowrap' }}>PubMed</span>
                </div>

                {/* CORE */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                  <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
                    <rect width="40" height="40" rx="9" fill="#00897B"/>
                    <circle cx="20" cy="20" r="12" stroke="white" strokeWidth="3.5" fill="none"/>
                    <circle cx="20" cy="20" r="5.5" fill="white"/>
                  </svg>
                  <span style={{ fontFamily: "'Segoe UI', Arial, sans-serif", fontSize: 19, fontWeight: 800, color: isDark ? '#e5e7eb' : '#00897B', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>CORE</span>
                </div>

              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SAMPLE ARTICLE PREVIEW */}
      <section className="section-pad" style={{ padding: '90px 60px', background: lb, borderTop: `1px solid ${ldl}` }}>
        <div className="fade-up" style={{ textAlign: 'center', marginBottom: 52 }}>
          <div style={{ display: 'inline-block', background: isDark ? 'rgba(37,99,235,0.15)' : '#eff6ff', border: `1px solid ${isDark ? 'rgba(37,99,235,0.3)' : '#bfdbfe'}`, borderRadius: 100, padding: '5px 16px', fontSize: 12, color: '#2563eb', marginBottom: 16, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            {p.sampleBadge}
          </div>
          <h2 style={{ fontSize: 'clamp(26px, 4vw, 40px)', fontWeight: 900, color: lt, letterSpacing: '-1.5px', margin: '0 0 12px' }}>
            {p.sampleTitle}
          </h2>
          <p style={{ fontSize: 16, color: lm, margin: 0 }}>{p.sampleSubtitle}</p>
        </div>

        <div style={{ maxWidth: 780, margin: '0 auto', background: lc, border: `1px solid ${ld}`, borderRadius: 20, boxShadow: isDark ? '0 8px 40px rgba(0,0,0,0.4)' : '0 8px 40px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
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
            <h3 style={{ fontSize: 20, fontWeight: 900, color: lt, lineHeight: 1.3, margin: '0 0 20px' }}>{article.title}</h3>

            <div style={{ borderLeft: '3px solid #2563eb', paddingLeft: 16, paddingTop: 10, paddingBottom: 10, background: labg, borderRadius: '0 8px 8px 0', marginBottom: 24 }}>
              <p style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: lm, margin: '0 0 8px' }}>{article.abstractLabel}</p>
              <p style={{ fontSize: 14, lineHeight: 1.7, color: lm, margin: 0 }}>{article.abstract}</p>
            </div>

            {article.sections.map((s, i) => (
              <div key={i} style={{ marginBottom: 20 }}>
                <h4 style={{ fontSize: 16, fontWeight: 800, color: lt, margin: '0 0 8px' }}>{s.heading}</h4>
                <p style={{ fontSize: 14, lineHeight: 1.75, color: lm, margin: 0 }}>{s.text}</p>
              </div>
            ))}

            <div style={{ borderTop: `1px solid ${ld}`, paddingTop: 16, marginTop: 8 }}>
              <p style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: lm, margin: '0 0 10px' }}>{article.refsLabel}</p>
              {article.refs.map((r, i) => (
                <p key={i} style={{ fontSize: 12, color: lm, lineHeight: 1.6, margin: '0 0 6px' }}>{i + 1}. {r}</p>
              ))}
            </div>

            {/* Blurred continuation hint */}
            <div style={{ position: 'relative', marginTop: 16 }}>
              <div style={{ filter: 'blur(4px)', userSelect: 'none', pointerEvents: 'none', opacity: 0.5 }}>
                <div style={{ height: 14, background: ld, borderRadius: 4, marginBottom: 8, width: '90%' }} />
                <div style={{ height: 14, background: ld, borderRadius: 4, marginBottom: 8, width: '75%' }} />
                <div style={{ height: 14, background: ld, borderRadius: 4, width: '82%' }} />
              </div>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Link href={loggedIn ? '/dashboard' : '/auth'} style={{ padding: '12px 28px', borderRadius: 10, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, fontSize: 14, textDecoration: 'none', boxShadow: '0 4px 16px rgba(99,102,241,0.4)' }}>
                  {loggedIn ? p.sampleCtaLoggedIn : p.sampleCta}
                </Link>
              </div>
            </div>
          </div>
        </div>
        <p className="sample-disclaimer">{p.sampleDisclaimer}</p>
      </section>

      {/* HOW IT WORKS */}
      <section className="section-pad" style={{ padding: '90px 60px', background: lba }}>
        <div className="fade-up" style={{ textAlign: 'center', marginBottom: 60 }}>
          <div style={{ display: 'inline-block', background: isDark ? 'rgba(37,99,235,0.15)' : '#eff6ff', border: `1px solid ${isDark ? 'rgba(37,99,235,0.3)' : '#bfdbfe'}`, borderRadius: 100, padding: '5px 16px', fontSize: 12, color: '#2563eb', marginBottom: 16, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            {p.howBadge}
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 900, color: lt, letterSpacing: '-1.5px', margin: 0 }}>{p.howTitle}</h2>
        </div>
        <div className="grid-2col" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, maxWidth: 960, margin: '0 auto' }}>
          {p.steps.map((s, i) => (
            <div key={i} className="step-card stagger-item" style={{ background: lc, borderRadius: 16, padding: '28px 22px', border: `1px solid ${ld}`, position: 'relative', overflow: 'hidden', boxShadow: isDark ? '0 1px 6px rgba(0,0,0,0.3)' : '0 1px 6px rgba(0,0,0,0.05)', transitionDelay: `${i * 0.1}s` }}>
              <div style={{ position: 'absolute', top: -10, right: 10, fontSize: 64, fontWeight: 900, color: ldl, lineHeight: 1, userSelect: 'none' }}>{s.n}</div>
              <div style={{ width: 42, height: 42, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18, boxShadow: '0 3px 12px rgba(99,102,241,0.3)' }}>
                <span style={{ color: '#fff', fontWeight: 900, fontSize: 14 }}>{s.n}</span>
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8, color: lt }}>{s.t}</h3>
              <p style={{ fontSize: 13, color: lm, lineHeight: 1.65, margin: 0 }}>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="section-pad" style={{ padding: '90px 60px', background: lb, borderTop: `1px solid ${ldl}` }}>
        <div className="fade-up" style={{ textAlign: 'center', marginBottom: 60 }}>
          <div style={{ display: 'inline-block', background: isDark ? 'rgba(124,58,237,0.15)' : '#f5f3ff', border: `1px solid ${isDark ? 'rgba(124,58,237,0.3)' : '#ddd6fe'}`, borderRadius: 100, padding: '5px 16px', fontSize: 12, color: '#7c3aed', marginBottom: 16, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            {p.whyBadge}
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 900, color: lt, letterSpacing: '-1.5px', margin: 0 }}>{p.whyTitle}</h2>
        </div>
        <div className="grid-2col" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, maxWidth: 1020, margin: '0 auto' }}>
          {p.features.map((f, i) => (
            <div key={i} className="feature-card stagger-item" style={{ background: lcf, borderRadius: 16, padding: '28px 24px', border: `1px solid ${ld}`, boxShadow: isDark ? '0 1px 4px rgba(0,0,0,0.3)' : '0 1px 4px rgba(0,0,0,0.04)', transitionDelay: `${i * 0.08}s` }}>
              <div style={{ width: 48, height: 48, background: FEATURE_COLORS[i] + (isDark ? '28' : '18'), borderRadius: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, fontSize: 24 }}>
                {f.icon}
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8, color: lt }}>{f.t}</h3>
              <p style={{ fontSize: 14, color: lm, lineHeight: 1.65, margin: 0 }}>{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* RESPONSIBLE USE */}
      <section className="section-pad" style={{ padding: '60px 60px', background: lba, borderTop: `1px solid ${ldl}` }}>
        <div className="responsible-card">
          <span aria-hidden="true" style={{ fontSize: 28, lineHeight: 1 }}>ⓘ</span>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: lt, margin: '0 0 8px' }}>{p.responsibleTitle}</h2>
            <p style={{ fontSize: 14, color: lm, lineHeight: 1.7, margin: 0 }}>{p.responsibleDesc}</p>
          </div>
        </div>
      </section>

      {/* SPECIALTIES */}
      <section className="section-pad" style={{ padding: '60px 60px 80px', background: lba, borderTop: `1px solid ${ldl}` }}>
        <div className="fade-up" style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: 'clamp(26px, 3.5vw, 40px)', fontWeight: 900, color: lt, letterSpacing: '-1.5px', margin: '0 0 12px' }}>{p.specTitle}</h2>
          <p style={{ fontSize: 15, color: lm, margin: 0 }}>{p.specSubtitle}</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, maxWidth: 900, margin: '0 auto' }}
          className="spec-grid">
          {SPEC_CHIPS.map(({ slug, icon, color, names }) => (
            <Link key={slug} href={`/for/${slug}`}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '20px 12px', borderRadius: 14, textDecoration: 'none', background: lc, border: `1px solid ${ld}`, color: lr, fontWeight: 600, fontSize: 13, transition: 'all 0.18s ease', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = color; (e.currentTarget as HTMLElement).style.background = color + '0d'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLElement).style.color = color }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = ld; (e.currentTarget as HTMLElement).style.background = lc; (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.color = lr }}>
              <span style={{ fontSize: 28 }}>{icon}</span>
              <span style={{ textAlign: 'center', lineHeight: 1.3 }}>{names[locale] ?? names.en}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="cta-mobile fade-up" style={{ margin: '60px 60px 60px', background: 'linear-gradient(135deg, #1e1b4b 0%, #2563eb 50%, #7c3aed 100%)', borderRadius: 24, padding: '60px 72px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -60, right: -60, width: 280, height: 280, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h2 style={{ color: '#fff', fontSize: 'clamp(24px, 3vw, 36px)', fontWeight: 900, margin: '0 0 10px', letterSpacing: '-1px' }}>{p.bannerT}</h2>
          <p style={{ color: 'rgba(255,255,255,0.68)', fontSize: 15, margin: 0 }}>{p.bannerD}</p>
        </div>
        <Link href={loggedIn ? '/dashboard' : '/auth'} style={{ position: 'relative', zIndex: 1, padding: '16px 40px', borderRadius: 12, background: '#fff', color: '#2563eb', fontWeight: 800, fontSize: 16, textDecoration: 'none', whiteSpace: 'nowrap', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', flexShrink: 0 }}>
          {loggedIn ? `→ ${p.nav.dashboard}` : p.bannerBtn}
        </Link>
      </section>

      {/* FOOTER */}
      <footer style={{ background: lb, borderTop: `1px solid ${ld}` }}>
        {/* Upper: email + socials + company info — right-aligned */}
        <div className="footer-upper" style={{ padding: '64px 60px 48px', display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'flex-end' }}>
            <a href="mailto:zhumakhan2323@gmail.com"
              style={{ fontSize: 22, fontWeight: 700, color: lt, textDecoration: 'none', letterSpacing: '-0.3px' }}>
              zhumakhan2323@gmail.com
            </a>
            <div style={{ display: 'flex', gap: 10 }}>
              <a href="https://wa.me/77073332313" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
                style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', flexShrink: 0 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              </a>
              <a href="#" target="_blank" rel="noopener noreferrer" aria-label="YouTube"
                style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', flexShrink: 0 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M23.495 6.205a3.007 3.007 0 0 0-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 0 0 .527 6.205a31.247 31.247 0 0 0-.522 5.805 31.247 31.247 0 0 0 .522 5.783 3.007 3.007 0 0 0 2.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 0 0 2.088-2.088 31.247 31.247 0 0 0 .5-5.783 31.247 31.247 0 0 0-.5-5.805zM9.609 15.601V8.408l6.264 3.602z"/></svg>
              </a>
              <a href="https://t.me/zh023" target="_blank" rel="noopener noreferrer" aria-label="Telegram"
                style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', flexShrink: 0 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.96 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
              </a>
              <a href="https://www.instagram.com/forstudents.online" target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', flexShrink: 0 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
            </div>
            <div style={{ fontSize: 14, color: lm, lineHeight: 2, textAlign: 'right' }}>
              <div><span style={{ fontWeight: 600, color: lt }}>БИН:</span> 920425300171</div>
              <div><span style={{ fontWeight: 600, color: lt }}>Адрес:</span> Казахстан, г. Шымкент, ул. Казиева, офис 1728</div>
            </div>
          </div>
        </div>
        {/* Bottom bar: logo left, legal links right */}
        <div className="footer-mobile" style={{ borderTop: `1px solid ${ld}`, padding: '22px 60px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, background: lb }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', flexShrink: 0 }}>
            <div style={{ width: 30, height: 30, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontWeight: 900, fontSize: 14 }}>F</span>
            </div>
            <span style={{ fontWeight: 800, fontSize: 15, color: lt }}>ForStudents</span>
          </Link>
          <div style={{ display: 'flex', gap: 24, fontSize: 13, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <Link href="/privacy" style={{ color: lm, textDecoration: 'none' }}>Политика конфиденциальности</Link>
            <Link href="/oferta" style={{ color: lm, textDecoration: 'none' }}>Публичная оферта</Link>
            <Link href="/terms" style={{ color: lm, textDecoration: 'none' }}>Пользовательское соглашение</Link>
          </div>
        </div>
      </footer>

      {/* SCROLL TO TOP */}
      <button
        className="scroll-top-btn"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        style={{ opacity: showScrollTop ? 1 : 0, pointerEvents: showScrollTop ? 'auto' : 'none', transform: showScrollTop ? 'translateY(0)' : 'translateY(12px)' }}
        aria-label="Scroll to top"
      >
        <svg viewBox="0 0 24 24"><polyline points="18 15 12 9 6 15" /></svg>
      </button>
    </main>
  )
}
