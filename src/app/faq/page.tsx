// @ts-nocheck
'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useLang } from '@/lib/LanguageContext'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import { createClient } from '@/lib/supabase'

const faqT = {
  ru: {
    badge: 'Справка',
    title: 'Частые вопросы',
    subtitle: 'Всё что нужно знать о ForStudents',
    nav: { home: 'Главная', pricing: 'Цены', faq: 'FAQ', login: 'Войти', start: 'Начать бесплатно', dashboard: 'Личный кабинет' },
    categories: [
      {
        title: 'Общее',
        items: [
          { q: 'Что такое ForStudents?', a: 'ForStudents — это ИИ-платформа для генерации академических статей, СРС и эссе. Вы вводите тему, выбираете язык и стиль — система создаёт готовую работу со структурой, аннотацией и списком литературы.' },
          { q: 'На каких языках работает платформа?', a: 'Платформа поддерживает 8 языков: русский, казахский, английский, испанский, португальский, арабский, французский и немецкий. Статья генерируется на выбранном вами языке.' },
          { q: 'Статьи уникальные?', a: 'Да, каждая статья генерируется заново специально для вас. Две статьи на одну тему всегда будут отличаться.' },
          { q: 'Сколько времени занимает генерация?', a: 'Обычно 1–3 минуты. Иногда до 5 минут при высокой нагрузке или для длинных статей (3 100 слов).' },
        ],
      },
      {
        title: 'Тарифы и оплата',
        items: [
          { q: 'Есть ли бесплатный план?', a: 'Да! При регистрации первая статья бесплатна — без привязки карты. Этого достаточно чтобы попробовать платформу.' },
          { q: 'Какие способы оплаты?', a: 'Visa, Mastercard, Kaspi Pay. Для корпоративного тарифа возможна оплата по счёту.' },
          { q: 'Можно ли отменить подписку?', a: 'Да, в любой момент без штрафов. Подписка действует до конца оплаченного периода, после чего автоматически не продлевается.' },
          { q: 'Есть скидки для групп или университетов?', a: 'Да! Для университетов и кафедр от 10 студентов предусмотрен корпоративный тариф с центральной оплатой. Напишите нам на zhumakhan2323@gmail.com.' },
          { q: 'Как работает промокод?', a: 'Введите промокод на странице цен перед оформлением подписки. Скидка применится автоматически.' },
        ],
      },
      {
        title: 'Генерация статей',
        items: [
          { q: 'Какой максимальный объём статьи?', a: 'Зависит от тарифа: Бесплатно — до 1 500 слов, Базовый — до 2 500 слов, Студент — до 3 100 слов, Про — до 3 100 слов.' },
          { q: 'Можно ли скачать статью в Word?', a: 'Да, на тарифах Студент и Про доступно скачивание в формате DOCX (Word) и PDF.' },
          { q: 'Включён ли список литературы?', a: 'Да, на тарифах Студент и Про список литературы генерируется автоматически с реальными источниками в формате ГОСТ или APA.' },
          { q: 'Можно ли редактировать готовую статью?', a: 'Да, в личном кабинете есть встроенный редактор. Вы можете изменить любой раздел или перегенерировать его.' },
        ],
      },
      {
        title: 'Аккаунт и безопасность',
        items: [
          { q: 'Мои статьи видны другим?', a: 'Нет, все ваши статьи полностью приватны. Никто кроме вас не имеет к ним доступа.' },
          { q: 'Как удалить аккаунт?', a: 'В настройках аккаунта есть кнопка «Удалить аккаунт». Все данные будут безвозвратно удалены.' },
          { q: 'Что случится если истечёт тариф?', a: 'Кнопка генерации заблокируется. Все ваши ранее созданные статьи останутся доступны. Вы можете продлить тариф в любой момент.' },
        ],
      },
    ],
    ctaTitle: 'Остались вопросы?',
    ctaDesc: 'Напишите нам — ответим в течение 24 часов.',
    ctaBtn: 'Написать в поддержку',
    footerCopy: '© 2026 ForStudents. Все права защищены.',
  },
  kz: {
    badge: 'Анықтама',
    title: 'Жиі қойылатын сұрақтар',
    subtitle: 'ForStudents туралы білуге қажет барлық нәрсе',
    nav: { home: 'Басты', pricing: 'Баға', faq: 'FAQ', login: 'Кіру', start: 'Тегін бастау', dashboard: 'Кабинет' },
    categories: [
      {
        title: 'Жалпы',
        items: [
          { q: 'ForStudents дегеніміз не?', a: 'ForStudents — ЖИ академиялық мақалалар, СӨЖ және эссе жасауға арналған платформа. Тақырып енгізіп, тіл таңдайсыз — жүйе дайын жұмыс жасайды.' },
          { q: 'Платформа қандай тілдерде жұмыс істейді?', a: 'Платформа 8 тілді қолдайды: қазақша, орысша, ағылшынша, испанша, португалша, арабша, французша және немісше.' },
          { q: 'Мақалалар бірегей бе?', a: 'Иә, әр мақала сізге арнайы жасалады. Бір тақырыпқа жасалған екі мақала әрқашан әртүрлі болады.' },
          { q: 'Генерация қанша уақыт алады?', a: 'Әдетте 1–3 минут. Ұзын мақалаларда (3 100 сөз) 5 минутқа дейін.' },
        ],
      },
      {
        title: 'Тарифтер мен төлем',
        items: [
          { q: 'Тегін жоспар бар ма?', a: 'Иә! Тіркелу кезінде бірінші мақала картасыз тегін беріледі. Платформаны сынап көруге жеткілікті.' },
          { q: 'Қандай төлем тәсілдері бар?', a: 'Visa, Mastercard, Kaspi Pay. Корпоративтік тариф үшін шот-фактура бойынша төлем мүмкін.' },
          { q: 'Жазылымды болдырмауға болады ма?', a: 'Иә, кез келген уақытта айыппұлсыз. Жазылым төленген кезеңнің соңына дейін жарамды.' },
          { q: 'Топтарға немесе университеттерге жеңілдік бар ма?', a: 'Иә! 10 студенттен бастап университеттер мен кафедраларға корпоративтік тариф бар. Бізге жазыңыз.' },
          { q: 'Промокод қалай жұмыс істейді?', a: 'Жазылым рәсімдеуден бұрын баға бетінде промокод енгізіңіз. Жеңілдік автоматты түрде қолданылады.' },
        ],
      },
      {
        title: 'Мақала генерациясы',
        items: [
          { q: 'Мақаланың максималды көлемі қандай?', a: 'Тарифке байланысты: Тегін — 1 500 сөзге дейін, Базалық — 2 500 сөзге дейін, Студент — 3 100 сөзге дейін, Про — 3 100 сөзге дейін.' },
          { q: 'Мақаланы Word-қа жүктеуге болады ма?', a: 'Иә, Студент және Про тарифтерінде DOCX (Word) және PDF форматтарында жүктеу қолжетімді.' },
          { q: 'Әдебиет тізімі кіре ме?', a: 'Иә, Студент және Про тарифтерінде ГОСТ немесе APA форматта нақты дереккөздермен әдебиет тізімі автоматты түрде жасалады.' },
          { q: 'Дайын мақаланы өзгертуге болады ма?', a: 'Иә, жеке кабинетте кіріктірілген редактор бар. Кез келген бөлімді өзгертуге немесе қайта генерациялауға болады.' },
        ],
      },
      {
        title: 'Аккаунт және қауіпсіздік',
        items: [
          { q: 'Менің мақалаларымды басқалар көре ме?', a: 'Жоқ, барлық мақалаларыңыз толығымен жеке. Тек сіз ғана қол жеткізе аласыз.' },
          { q: 'Аккаунтты қалай жоюға болады?', a: 'Аккаунт параметрлерінде «Аккаунтты жою» батырмасы бар. Барлық деректер қайтарылмастай жойылады.' },
          { q: 'Тариф мерзімі өтсе не болады?', a: 'Генерация батырмасы бұғатталады. Бұрын жасалған мақалаларыңыз қолжетімді болып қалады. Тарифті кез келген уақытта жаңартуға болады.' },
        ],
      },
    ],
    ctaTitle: 'Сұрақтарыңыз қалды ма?',
    ctaDesc: 'Бізге жазыңыз — 24 сағат ішінде жауап береміз.',
    ctaBtn: 'Қолдауға жазу',
    footerCopy: '© 2026 ForStudents. Барлық құқықтар қорғалған.',
  },
  en: {
    badge: 'Help',
    title: 'Frequently Asked Questions',
    subtitle: 'Everything you need to know about ForStudents',
    nav: { home: 'Home', pricing: 'Pricing', faq: 'FAQ', login: 'Sign in', start: 'Start free', dashboard: 'Dashboard' },
    categories: [
      {
        title: 'General',
        items: [
          { q: 'What is ForStudents?', a: 'ForStudents is an AI platform for generating academic articles, research papers, and essays. You enter a topic, choose a language and style — the system creates a ready-made paper with structure, abstract, and bibliography.' },
          { q: 'What languages does the platform support?', a: 'The platform supports 8 languages: Russian, Kazakh, English, Spanish, Portuguese, Arabic, French, and German. The article is generated in the language you choose.' },
          { q: 'Are the articles unique?', a: 'Yes, each article is generated specifically for you. Two articles on the same topic will always differ.' },
          { q: 'How long does generation take?', a: 'Usually 1–3 minutes. Up to 5 minutes under high load or for long articles (3,100 words).' },
        ],
      },
      {
        title: 'Plans & Payments',
        items: [
          { q: 'Is there a free plan?', a: 'Yes! When you sign up, your first article is completely free — no credit card required. That is enough to try the platform.' },
          { q: 'What payment methods are available?', a: 'Visa, Mastercard, Kaspi Pay. Invoice payment is available for corporate plans.' },
          { q: 'Can I cancel my subscription?', a: 'Yes, anytime without penalties. The subscription stays active until the end of the paid period and does not auto-renew.' },
          { q: 'Are there discounts for groups or universities?', a: 'Yes! For universities and departments with 10+ students, a corporate plan with central billing is available. Email us at zhumakhan2323@gmail.com.' },
          { q: 'How do promo codes work?', a: 'Enter the promo code on the pricing page before subscribing. The discount is applied automatically.' },
        ],
      },
      {
        title: 'Article Generation',
        items: [
          { q: 'What is the maximum article length?', a: 'It depends on your plan: Free — up to 1,500 words, Basic — up to 2,500 words, Student — up to 3,100 words, Pro — up to 3,100 words.' },
          { q: 'Can I download the article as a Word file?', a: 'Yes, on Student and Pro plans you can download in DOCX (Word) and PDF formats.' },
          { q: 'Is bibliography included?', a: 'Yes, on Student and Pro plans a bibliography is automatically generated with real sources in GOST or APA format.' },
          { q: 'Can I edit the generated article?', a: 'Yes, there is a built-in editor in your dashboard. You can modify any section or regenerate it.' },
        ],
      },
      {
        title: 'Account & Security',
        items: [
          { q: 'Can others see my articles?', a: 'No, all your articles are completely private. Only you have access to them.' },
          { q: 'How do I delete my account?', a: 'In account settings there is a "Delete account" button. All data will be permanently deleted.' },
          { q: 'What happens when my plan expires?', a: 'The generate button will be locked. All your previously created articles remain accessible. You can renew your plan at any time.' },
        ],
      },
    ],
    ctaTitle: 'Still have questions?',
    ctaDesc: 'Write to us — we respond within 24 hours.',
    ctaBtn: 'Contact support',
    footerCopy: '© 2026 ForStudents. All rights reserved.',
  },
  es: {
    badge: 'Ayuda',
    title: 'Preguntas frecuentes',
    subtitle: 'Todo lo que necesitas saber sobre ForStudents',
    nav: { home: 'Inicio', pricing: 'Precios', faq: 'FAQ', login: 'Iniciar sesión', start: 'Comenzar gratis', dashboard: 'Mi cuenta' },
    categories: [
      {
        title: 'General',
        items: [
          { q: '¿Qué es ForStudents?', a: 'ForStudents es una plataforma de IA para generar artículos académicos, trabajos de investigación y ensayos. Introduces el tema, eliges el idioma y el estilo — el sistema crea el trabajo con estructura, resumen y bibliografía.' },
          { q: '¿Qué idiomas soporta la plataforma?', a: 'La plataforma soporta 8 idiomas: ruso, kazajo, inglés, español, portugués, árabe, francés y alemán.' },
          { q: '¿Los artículos son únicos?', a: 'Sí, cada artículo se genera específicamente para ti. Dos artículos sobre el mismo tema siempre serán diferentes.' },
          { q: '¿Cuánto tarda la generación?', a: 'Normalmente 1–3 minutos. Hasta 5 minutos con alta carga o para artículos largos (3.100 palabras).' },
        ],
      },
      {
        title: 'Planes y pagos',
        items: [
          { q: '¿Hay plan gratuito?', a: 'Sí! Al registrarte, el primer artículo es completamente gratuito, sin tarjeta. Es suficiente para probar la plataforma.' },
          { q: '¿Qué métodos de pago hay?', a: 'Visa, Mastercard, Kaspi Pay. Para planes corporativos es posible el pago por factura.' },
          { q: '¿Puedo cancelar la suscripción?', a: 'Sí, en cualquier momento sin penalizaciones. La suscripción es válida hasta el final del período pagado y no se renueva automáticamente.' },
          { q: '¿Hay descuentos para grupos o universidades?', a: 'Sí! Para universidades y departamentos con 10+ estudiantes hay un plan corporativo con facturación centralizada. Escríbenos.' },
          { q: '¿Cómo funcionan los códigos de descuento?', a: 'Introduce el código en la página de precios antes de suscribirte. El descuento se aplica automáticamente.' },
        ],
      },
      {
        title: 'Generación de artículos',
        items: [
          { q: '¿Cuál es la longitud máxima del artículo?', a: 'Depende del plan: Gratis — hasta 1.500 palabras, Básico — hasta 2.500 palabras, Estudiante — hasta 3.100 palabras, Pro — hasta 3.100 palabras.' },
          { q: '¿Puedo descargar el artículo en Word?', a: 'Sí, en los planes Estudiante y Pro puedes descargar en formato DOCX (Word) y PDF.' },
          { q: '¿Se incluye la bibliografía?', a: 'Sí, en los planes Estudiante y Pro la bibliografía se genera automáticamente con fuentes reales en formato GOST o APA.' },
          { q: '¿Puedo editar el artículo generado?', a: 'Sí, hay un editor integrado en tu panel. Puedes modificar cualquier sección o regenerarla.' },
        ],
      },
      {
        title: 'Cuenta y seguridad',
        items: [
          { q: '¿Pueden ver mis artículos otras personas?', a: 'No, todos tus artículos son completamente privados. Solo tú tienes acceso.' },
          { q: '¿Cómo elimino mi cuenta?', a: 'En la configuración de cuenta hay un botón "Eliminar cuenta". Todos los datos se borrarán permanentemente.' },
          { q: '¿Qué pasa cuando expira mi plan?', a: 'El botón de generación se bloqueará. Todos tus artículos creados anteriormente seguirán accesibles. Puedes renovar tu plan en cualquier momento.' },
        ],
      },
    ],
    ctaTitle: '¿Tienes más preguntas?',
    ctaDesc: 'Escríbenos — respondemos en 24 horas.',
    ctaBtn: 'Contactar soporte',
    footerCopy: '© 2026 ForStudents. Todos los derechos reservados.',
  },
  pt: {
    badge: 'Ajuda',
    title: 'Perguntas frequentes',
    subtitle: 'Tudo que você precisa saber sobre o ForStudents',
    nav: { home: 'Início', pricing: 'Preços', faq: 'FAQ', login: 'Entrar', start: 'Começar grátis', dashboard: 'Minha conta' },
    categories: [
      {
        title: 'Geral',
        items: [
          { q: 'O que é o ForStudents?', a: 'ForStudents é uma plataforma de IA para gerar artigos acadêmicos, trabalhos de pesquisa e ensaios. Você insere o tema, escolhe o idioma e o estilo — o sistema cria o trabalho com estrutura, resumo e referências.' },
          { q: 'Quais idiomas a plataforma suporta?', a: 'A plataforma suporta 8 idiomas: russo, cazaque, inglês, espanhol, português, árabe, francês e alemão.' },
          { q: 'Os artigos são únicos?', a: 'Sim, cada artigo é gerado especialmente para você. Dois artigos sobre o mesmo tema sempre serão diferentes.' },
          { q: 'Quanto tempo leva a geração?', a: 'Geralmente 1–3 minutos. Até 5 minutos com alta carga ou para artigos longos (3.100 palavras).' },
        ],
      },
      {
        title: 'Planos e pagamentos',
        items: [
          { q: 'Há plano gratuito?', a: 'Sim! Ao se cadastrar, o primeiro artigo é completamente gratuito, sem cartão. É suficiente para experimentar a plataforma.' },
          { q: 'Quais métodos de pagamento?', a: 'Visa, Mastercard, Kaspi Pay. Para planos corporativos é possível pagamento por fatura.' },
          { q: 'Posso cancelar a assinatura?', a: 'Sim, a qualquer momento sem penalidades. A assinatura é válida até o fim do período pago e não é renovada automaticamente.' },
          { q: 'Há descontos para grupos ou universidades?', a: 'Sim! Para universidades e departamentos com 10+ estudantes há plano corporativo com faturamento centralizado. Escreva para nós.' },
          { q: 'Como funcionam os cupons de desconto?', a: 'Insira o cupom na página de preços antes de assinar. O desconto é aplicado automaticamente.' },
        ],
      },
      {
        title: 'Geração de artigos',
        items: [
          { q: 'Qual é o comprimento máximo do artigo?', a: 'Depende do plano: Grátis — até 1.500 palavras, Básico — até 2.500 palavras, Estudante — até 3.100 palavras, Pro — até 3.100 palavras.' },
          { q: 'Posso baixar o artigo em Word?', a: 'Sim, nos planos Estudante e Pro você pode baixar em DOCX (Word) e PDF.' },
          { q: 'As referências estão incluídas?', a: 'Sim, nos planos Estudante e Pro as referências são geradas automaticamente com fontes reais no formato GOST ou APA.' },
          { q: 'Posso editar o artigo gerado?', a: 'Sim, há um editor integrado no painel. Você pode modificar qualquer seção ou regenerá-la.' },
        ],
      },
      {
        title: 'Conta e segurança',
        items: [
          { q: 'Outras pessoas podem ver meus artigos?', a: 'Não, todos os seus artigos são completamente privados. Somente você tem acesso.' },
          { q: 'Como excluir minha conta?', a: 'Nas configurações da conta há um botão "Excluir conta". Todos os dados serão permanentemente excluídos.' },
          { q: 'O que acontece quando meu plano expira?', a: 'O botão de geração será bloqueado. Todos os artigos criados anteriormente permanecem acessíveis. Você pode renovar seu plano a qualquer momento.' },
        ],
      },
    ],
    ctaTitle: 'Ainda tem dúvidas?',
    ctaDesc: 'Escreva para nós — respondemos em 24 horas.',
    ctaBtn: 'Falar com suporte',
    footerCopy: '© 2026 ForStudents. Todos os direitos reservados.',
  },
  ar: {
    badge: 'مساعدة',
    title: 'الأسئلة الشائعة',
    subtitle: 'كل ما تحتاج معرفته عن ForStudents',
    nav: { home: 'الرئيسية', pricing: 'الأسعار', faq: 'FAQ', login: 'تسجيل الدخول', start: 'ابدأ مجاناً', dashboard: 'لوحتي' },
    categories: [
      {
        title: 'عام',
        items: [
          { q: 'ما هو ForStudents؟', a: 'ForStudents منصة ذكاء اصطناعي لإنشاء المقالات الأكاديمية وأوراق البحث والمقالات. تُدخل الموضوع وتختار اللغة والأسلوب — يقوم النظام بإنشاء العمل الجاهز مع البنية والملخص وقائمة المراجع.' },
          { q: 'ما اللغات التي تدعمها المنصة؟', a: 'تدعم المنصة 8 لغات: العربية والروسية والكازاخية والإنجليزية والإسبانية والبرتغالية والفرنسية والألمانية.' },
          { q: 'هل المقالات فريدة؟', a: 'نعم، كل مقالة تُولَّد خصيصاً لك. مقالتان حول الموضوع نفسه ستكونان دائماً مختلفتين.' },
          { q: 'كم يستغرق التوليد؟', a: 'عادةً 1–3 دقائق. حتى 5 دقائق في حالة الحمل العالي أو المقالات الطويلة (3,100 كلمة).' },
        ],
      },
      {
        title: 'الخطط والمدفوعات',
        items: [
          { q: 'هل يوجد خطة مجانية؟', a: 'نعم! عند التسجيل، تكون المقالة الأولى مجانية تماماً بدون بطاقة. كافية لتجربة المنصة.' },
          { q: 'ما طرق الدفع المتاحة؟', a: 'Visa وMastercard وKaspi Pay. يتوفر الدفع بالفاتورة للخطط المؤسسية.' },
          { q: 'هل يمكنني إلغاء الاشتراك؟', a: 'نعم، في أي وقت بدون غرامات. يظل الاشتراك نشطاً حتى نهاية الفترة المدفوعة ولا يُجدَّد تلقائياً.' },
          { q: 'هل يوجد خصومات للمجموعات أو الجامعات؟', a: 'نعم! للجامعات والأقسام التي تضم 10 طلاب فأكثر، تتوفر خطة مؤسسية بفوترة مركزية. راسلنا.' },
          { q: 'كيف تعمل أكواد الخصم؟', a: 'أدخل الكود في صفحة الأسعار قبل الاشتراك. يُطبَّق الخصم تلقائياً.' },
        ],
      },
      {
        title: 'توليد المقالات',
        items: [
          { q: 'ما الحد الأقصى لطول المقالة؟', a: 'يعتمد على الخطة: مجاني — حتى 1,500 كلمة، أساسي — حتى 2,500 كلمة، طالب — حتى 3,100 كلمة، برو — حتى 3,100 كلمة.' },
          { q: 'هل يمكنني تحميل المقالة بصيغة Word؟', a: 'نعم، في خطتَي الطالب والمحترف يمكنك التحميل بصيغة DOCX (Word) وPDF.' },
          { q: 'هل قائمة المراجع مشمولة؟', a: 'نعم، في خطتَي الطالب والمحترف تُولَّد قائمة المراجع تلقائياً بمصادر حقيقية بتنسيق GOST أو APA.' },
          { q: 'هل يمكنني تعديل المقالة المُولَّدة؟', a: 'نعم، يوجد محرر مدمج في لوحة التحكم. يمكنك تعديل أي قسم أو إعادة توليده.' },
        ],
      },
      {
        title: 'الحساب والأمان',
        items: [
          { q: 'هل يمكن للآخرين رؤية مقالاتي؟', a: 'لا، جميع مقالاتك خاصة تماماً. أنت وحدك من يملك الوصول إليها.' },
          { q: 'كيف أحذف حسابي؟', a: 'في إعدادات الحساب يوجد زر "حذف الحساب". ستُحذف جميع البيانات نهائياً.' },
          { q: 'ماذا يحدث عند انتهاء خطتي؟', a: 'سيُقفل زر التوليد. ستبقى جميع مقالاتك التي أنشأتها مسبقاً متاحة. يمكنك تجديد خطتك في أي وقت.' },
        ],
      },
    ],
    ctaTitle: 'لا تزال لديك أسئلة؟',
    ctaDesc: 'اكتب لنا — نرد خلال 24 ساعة.',
    ctaBtn: 'التواصل مع الدعم',
    footerCopy: '© 2026 ForStudents. جميع الحقوق محفوظة.',
  },
  fr: {
    badge: 'Aide',
    title: 'Questions fréquentes',
    subtitle: 'Tout ce que vous devez savoir sur ForStudents',
    nav: { home: 'Accueil', pricing: 'Tarifs', faq: 'FAQ', login: 'Se connecter', start: 'Commencer gratuitement', dashboard: 'Tableau de bord' },
    categories: [
      {
        title: 'Général',
        items: [
          { q: 'Qu\'est-ce que ForStudents ?', a: 'ForStudents est une plateforme IA pour générer des articles académiques, des travaux de recherche et des dissertations. Vous entrez un sujet, choisissez une langue et un style — le système crée un travail complet avec structure, résumé et bibliographie.' },
          { q: 'Quelles langues la plateforme prend-elle en charge ?', a: 'La plateforme prend en charge 8 langues : le russe, le kazakh, l\'anglais, l\'espagnol, le portugais, l\'arabe, le français et l\'allemand.' },
          { q: 'Les articles sont-ils uniques ?', a: 'Oui, chaque article est généré spécialement pour vous. Deux articles sur le même sujet seront toujours différents.' },
          { q: 'Combien de temps prend la génération ?', a: 'Généralement 1 à 3 minutes. Jusqu\'à 5 minutes en cas de charge élevée ou pour les longs articles (3 100 mots).' },
        ],
      },
      {
        title: 'Abonnements et paiements',
        items: [
          { q: 'Y a-t-il un plan gratuit ?', a: 'Oui ! Lors de l\'inscription, le premier article est entièrement gratuit, sans carte bancaire. C\'est suffisant pour tester la plateforme.' },
          { q: 'Quels modes de paiement sont disponibles ?', a: 'Visa, Mastercard, Kaspi Pay. Le paiement par facture est disponible pour les plans entreprise.' },
          { q: 'Puis-je annuler mon abonnement ?', a: 'Oui, à tout moment sans pénalités. L\'abonnement reste actif jusqu\'à la fin de la période payée et ne se renouvelle pas automatiquement.' },
          { q: 'Y a-t-il des réductions pour les groupes ou les universités ?', a: 'Oui ! Pour les universités et les départements avec 10+ étudiants, un plan entreprise avec facturation centralisée est disponible. Écrivez-nous à zhumakhan2323@gmail.com.' },
          { q: 'Comment fonctionnent les codes promotionnels ?', a: 'Entrez le code sur la page des tarifs avant de vous abonner. La réduction est appliquée automatiquement.' },
        ],
      },
      {
        title: 'Génération d\'articles',
        items: [
          { q: 'Quelle est la longueur maximale d\'un article ?', a: 'Cela dépend du plan : Gratuit — jusqu\'à 1 500 mots, Basique — jusqu\'à 2 500 mots, Étudiant — jusqu\'à 3 100 mots, Pro — jusqu\'à 3 100 mots.' },
          { q: 'Puis-je télécharger l\'article en Word ?', a: 'Oui, avec les plans Étudiant et Pro vous pouvez télécharger en DOCX (Word) et PDF.' },
          { q: 'La bibliographie est-elle incluse ?', a: 'Oui, avec les plans Étudiant et Pro une bibliographie est générée automatiquement avec de vraies sources au format GOST ou APA.' },
          { q: 'Puis-je modifier l\'article généré ?', a: 'Oui, il y a un éditeur intégré dans votre tableau de bord. Vous pouvez modifier n\'importe quelle section ou la régénérer.' },
        ],
      },
      {
        title: 'Compte et sécurité',
        items: [
          { q: 'D\'autres personnes peuvent-elles voir mes articles ?', a: 'Non, tous vos articles sont entièrement privés. Seul vous y avez accès.' },
          { q: 'Comment supprimer mon compte ?', a: 'Dans les paramètres du compte, il y a un bouton « Supprimer le compte ». Toutes les données seront définitivement supprimées.' },
          { q: 'Que se passe-t-il lorsque mon plan expire ?', a: 'Le bouton de génération sera bloqué. Tous vos articles précédemment créés restent accessibles. Vous pouvez renouveler votre plan à tout moment.' },
        ],
      },
    ],
    ctaTitle: 'Vous avez encore des questions ?',
    ctaDesc: 'Écrivez-nous — nous répondons dans les 24 heures.',
    ctaBtn: 'Contacter le support',
    footerCopy: '© 2026 ForStudents. Tous droits réservés.',
  },
  de: {
    badge: 'Hilfe',
    title: 'Häufig gestellte Fragen',
    subtitle: 'Alles, was Sie über ForStudents wissen müssen',
    nav: { home: 'Startseite', pricing: 'Preise', faq: 'FAQ', login: 'Anmelden', start: 'Kostenlos starten', dashboard: 'Dashboard' },
    categories: [
      {
        title: 'Allgemein',
        items: [
          { q: 'Was ist ForStudents?', a: 'ForStudents ist eine KI-Plattform zur Erstellung von akademischen Artikeln, Forschungsarbeiten und Essays. Sie geben ein Thema ein, wählen eine Sprache und einen Stil — das System erstellt eine fertige Arbeit mit Struktur, Zusammenfassung und Literaturverzeichnis.' },
          { q: 'Welche Sprachen unterstützt die Plattform?', a: 'Die Plattform unterstützt 8 Sprachen: Russisch, Kasachisch, Englisch, Spanisch, Portugiesisch, Arabisch, Französisch und Deutsch.' },
          { q: 'Sind die Artikel einzigartig?', a: 'Ja, jeder Artikel wird speziell für Sie generiert. Zwei Artikel zum gleichen Thema werden immer unterschiedlich sein.' },
          { q: 'Wie lange dauert die Generierung?', a: 'Normalerweise 1–3 Minuten. Bis zu 5 Minuten bei hoher Auslastung oder für lange Artikel (3.100 Wörter).' },
        ],
      },
      {
        title: 'Pläne und Zahlungen',
        items: [
          { q: 'Gibt es einen kostenlosen Plan?', a: 'Ja! Bei der Anmeldung ist der erste Artikel völlig kostenlos — ohne Kreditkarte. Das reicht aus, um die Plattform auszuprobieren.' },
          { q: 'Welche Zahlungsmethoden sind verfügbar?', a: 'Visa, Mastercard, Kaspi Pay. Für Unternehmenspläne ist eine Zahlung per Rechnung möglich.' },
          { q: 'Kann ich mein Abonnement kündigen?', a: 'Ja, jederzeit ohne Strafen. Das Abonnement bleibt bis zum Ende des bezahlten Zeitraums aktiv und verlängert sich nicht automatisch.' },
          { q: 'Gibt es Rabatte für Gruppen oder Universitäten?', a: 'Ja! Für Universitäten und Abteilungen mit 10+ Studenten ist ein Unternehmensplan mit zentraler Abrechnung verfügbar. Schreiben Sie uns an zhumakhan2323@gmail.com.' },
          { q: 'Wie funktionieren Promo-Codes?', a: 'Geben Sie den Code auf der Preisseite vor dem Abonnieren ein. Der Rabatt wird automatisch angewendet.' },
        ],
      },
      {
        title: 'Artikelgenerierung',
        items: [
          { q: 'Was ist die maximale Artikellänge?', a: 'Das hängt vom Plan ab: Kostenlos — bis zu 1.500 Wörter, Basis — bis zu 2.500 Wörter, Student — bis zu 3.100 Wörter, Pro — bis zu 3.100 Wörter.' },
          { q: 'Kann ich den Artikel als Word-Datei herunterladen?', a: 'Ja, mit den Plänen Student und Pro können Sie im DOCX (Word)- und PDF-Format herunterladen.' },
          { q: 'Ist das Literaturverzeichnis enthalten?', a: 'Ja, mit den Plänen Student und Pro wird ein Literaturverzeichnis automatisch mit echten Quellen im GOST- oder APA-Format generiert.' },
          { q: 'Kann ich den generierten Artikel bearbeiten?', a: 'Ja, es gibt einen integrierten Editor in Ihrem Dashboard. Sie können jeden Abschnitt ändern oder neu generieren.' },
        ],
      },
      {
        title: 'Konto und Sicherheit',
        items: [
          { q: 'Können andere meine Artikel sehen?', a: 'Nein, alle Ihre Artikel sind vollständig privat. Nur Sie haben Zugriff darauf.' },
          { q: 'Wie lösche ich mein Konto?', a: 'In den Kontoeinstellungen gibt es eine Schaltfläche „Konto löschen". Alle Daten werden dauerhaft gelöscht.' },
          { q: 'Was passiert, wenn mein Plan abläuft?', a: 'Die Generierungsschaltfläche wird gesperrt. Alle Ihre zuvor erstellten Artikel bleiben zugänglich. Sie können Ihren Plan jederzeit erneuern.' },
        ],
      },
    ],
    ctaTitle: 'Haben Sie noch Fragen?',
    ctaDesc: 'Schreiben Sie uns — wir antworten innerhalb von 24 Stunden.',
    ctaBtn: 'Support kontaktieren',
    footerCopy: '© 2026 ForStudents. Alle Rechte vorbehalten.',
  },
}

export default function FaqPage() {
  const { locale } = useLang()
  const p = faqT[locale] ?? faqT.ru
  const isRtl = locale === 'ar'
  const [loggedIn, setLoggedIn] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({})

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
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.1 }
    )
    document.querySelectorAll('.g-reveal').forEach(el => obs.observe(el))
    return () => { window.removeEventListener('scroll', onScroll); obs.disconnect() }
  }, [])

  const toggleItem = (key: string) => {
    setOpenItems(prev => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <main dir={isRtl ? 'rtl' : 'ltr'} style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: '#f8fafc', color: '#0f172a', minHeight: '100vh' }}>
      <style>{`
        .nav-glass { background: rgba(255,255,255,0.95) !important; backdrop-filter: blur(14px); border-bottom: 1px solid rgba(226,232,240,0.8) !important; }
        .nav-transparent { background: linear-gradient(140deg, #0f172a 0%, #1e1b4b 100%) !important; border-bottom: 1px solid rgba(255,255,255,0.06) !important; }
        .faq-item { transition: all 0.2s ease; }
        .faq-item:hover { background: #f8fafc !important; }
        .scroll-top-btn { position:fixed; bottom:32px; right:32px; width:48px; height:48px; border-radius:50%; background:linear-gradient(135deg,#2563eb,#7c3aed); border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 20px rgba(99,102,241,0.45); transition:opacity 0.3s ease,transform 0.3s ease; z-index:999; }
        .scroll-top-btn:hover { transform:translateY(-3px) scale(1.08); }
        .scroll-top-btn svg { width:20px; height:20px; fill:none; stroke:#fff; stroke-width:2.5; stroke-linecap:round; stroke-linejoin:round; }
        @media (max-width: 600px) {
          .faq-nav-links { display: none !important; }
          .faq-nav { padding: 0 16px !important; }
          .faq-hero { padding: 60px 20px 40px !important; }
          .faq-content { padding: 0 16px 60px !important; }
          .faq-footer { padding: 20px 16px !important; flex-direction: column !important; align-items: center !important; text-align: center !important; }
        }
      `}</style>

      {/* NAV */}
      <nav className={`faq-nav ${scrolled ? 'nav-glass' : 'nav-transparent'}`}
        style={{ position: 'sticky', top: 0, zIndex: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 48px', height: 68, transition: 'all 0.3s ease', gap: 16 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
          <div style={{ width: 34, height: 34, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 17 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: scrolled ? '#0f172a' : '#fff' }}>ForStudents</span>
        </Link>
        <div className="faq-nav-links" style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
          <Link href="/" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? '#475569' : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.home}</Link>
          <Link href="/pricing" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? '#475569' : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.pricing}</Link>
          <Link href="/faq" style={{ fontSize: 14, fontWeight: 600, color: scrolled ? '#2563eb' : '#93c5fd', textDecoration: 'none' }}>{p.nav.faq}</Link>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="pub-nav-extras"><LanguageSwitcher /></span>
          <span className="mobile-lang"><LanguageSwitcher compact /></span>
          {!authLoading && !loggedIn && (
            <Link className="faq-nav-links" href="/auth" style={{ fontSize: 14, fontWeight: 600, color: scrolled ? '#475569' : 'rgba(255,255,255,0.85)', textDecoration: 'none', padding: '8px 16px', borderRadius: 8, border: scrolled ? '1px solid #e2e8f0' : '1px solid rgba(255,255,255,0.25)' }}>
              {p.nav.login}
            </Link>
          )}
          {authLoading ? (
            <div style={{ width: 120, height: 34, borderRadius: 9, background: 'rgba(99,102,241,0.2)' }} />
          ) : (
            <Link href={loggedIn ? '/dashboard' : '/auth'} className="pub-nav-cta"
              style={{ padding: '9px 18px', borderRadius: 9, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 14, whiteSpace: 'nowrap', boxShadow: '0 2px 8px rgba(99,102,241,0.35)' }}>
              {loggedIn ? `→ ${p.nav.dashboard}` : p.nav.start}
            </Link>
          )}
        </div>
      </nav>

      {/* HERO */}
      <section className="faq-hero" style={{ background: 'linear-gradient(140deg, #0f172a 0%, #1e1b4b 50%, #1d4ed8 100%)', padding: '80px 60px 70px', textAlign: 'center' }}>
        <div className="g-fade-down" style={{ display: 'inline-block', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 100, padding: '5px 16px', fontSize: 12, color: 'rgba(255,255,255,0.9)', marginBottom: 20, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          {p.badge}
        </div>
        <h1 style={{ fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: 900, color: '#fff', letterSpacing: '-2px', margin: '0 0 16px' }}>
          {p.title.split(' ').map((w, i) => (
            <span key={i} className="g-word" style={{ animationDelay: `${0.05 + i * 0.08}s` }}>{w}</span>
          ))}
        </h1>
        <p className="g-fade-up" style={{ fontSize: 16, color: 'rgba(255,255,255,0.6)', margin: 0, animationDelay: '0.35s' }}>{p.subtitle}</p>
      </section>

      {/* FAQ CONTENT */}
      <section className="faq-content" style={{ maxWidth: 780, margin: '0 auto', padding: '60px 24px 80px' }}>
        {p.categories.map((cat, ci) => (
          <div key={ci} className="g-reveal" style={{ marginBottom: 48, transitionDelay: `${ci * 0.1}s` }}>
            <h2 style={{ fontSize: 20, fontWeight: 900, color: '#0f172a', marginBottom: 16, paddingBottom: 12, borderBottom: '2px solid #e2e8f0' }}>{cat.title}</h2>
            <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }}>
              {cat.items.map((item, ii) => {
                const key = `${ci}-${ii}`
                const isOpen = !!openItems[key]
                const isLast = ii === cat.items.length - 1
                return (
                  <div key={ii} className="faq-item" style={{ borderBottom: isLast ? 'none' : '1px solid #f1f5f9', background: isOpen ? '#f8fafc' : '#fff' }}>
                    <button
                      onClick={() => toggleItem(key)}
                      style={{ width: '100%', textAlign: isRtl ? 'right' : 'left', padding: '18px 24px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
                    >
                      <span style={{ fontSize: 15, fontWeight: 700, color: isOpen ? '#2563eb' : '#0f172a', lineHeight: 1.4 }}>{item.q}</span>
                      <span style={{ fontSize: 18, color: isOpen ? '#2563eb' : '#94a3b8', flexShrink: 0, transition: 'transform 0.2s', transform: isOpen ? 'rotate(45deg)' : 'none' }}>+</span>
                    </button>
                    {isOpen && (
                      <div style={{ padding: '0 24px 18px', fontSize: 14, color: '#475569', lineHeight: 1.7 }}>
                        {item.a}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}

        {/* CTA */}
        <div style={{ background: 'linear-gradient(135deg, #1e1b4b, #2563eb)', borderRadius: 20, padding: '48px 40px', textAlign: 'center', color: '#fff', marginTop: 16 }}>
          <h3 style={{ fontSize: 24, fontWeight: 900, margin: '0 0 12px', letterSpacing: '-0.5px' }}>{p.ctaTitle}</h3>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.7)', margin: '0 0 28px' }}>{p.ctaDesc}</p>
          <a href="mailto:zhumakhan2323@gmail.com"
            style={{ display: 'inline-block', padding: '13px 32px', borderRadius: 10, background: '#fff', color: '#2563eb', fontWeight: 800, fontSize: 15, textDecoration: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.2)' }}>
            {p.ctaBtn}
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="faq-footer" style={{ borderTop: '1px solid #e2e8f0', padding: '28px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, background: '#fff', fontSize: 13 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 13 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, color: '#0f172a' }}>ForStudents</span>
        </div>
        <p style={{ color: '#94a3b8', margin: 0 }}>{p.footerCopy}</p>
        <div style={{ display: 'flex', gap: 20 }}>
          <Link href="/pricing" style={{ color: '#64748b', textDecoration: 'none' }}>{p.nav.pricing}</Link>
          <Link href="/oferta" style={{ color: '#64748b', textDecoration: 'none' }}>Оферта</Link>
          <Link href="/auth" style={{ color: '#64748b', textDecoration: 'none' }}>{p.nav.login}</Link>
        </div>
      </footer>

      <button className="scroll-top-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        style={{ opacity: showScrollTop ? 1 : 0, pointerEvents: showScrollTop ? 'auto' : 'none', transform: showScrollTop ? 'translateY(0)' : 'translateY(12px)' }}
        aria-label="Scroll to top">
        <svg viewBox="0 0 24 24"><polyline points="18 15 12 9 6 15" /></svg>
      </button>
    </main>
  )
}
