'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useParams, notFound } from 'next/navigation'
import { useLang } from '@/lib/LanguageContext'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import { createClient } from '@/lib/supabase'

type LangData = {
  name: string; hero1: string; hero2: string; desc: string
  badge: string; topics: string[]; cta: string; step2: string
}

type Specialty = {
  icon: string; color: string
  ru: LangData; kz: LangData; en: LangData
}

const SPECIALTIES: Record<string, Specialty> = {
  medicine: {
    icon: '🏥', color: '#ef4444',
    ru: {
      name: 'Медицина', badge: 'Для студентов-медиков',
      hero1: 'Медицинские статьи и СРС', hero2: 'черновики по медицине с ИИ',
      desc: 'Генерируй учебные работы по медицине, фармакологии, анатомии и клиническим дисциплинам. Правильная терминология, список литературы — всё включено.',
      topics: ['Патогенез сахарного диабета II типа', 'Современные методы лечения гипертонической болезни', 'Роль иммунной системы в онкологии', 'Антибиотикорезистентность: причины и пути решения', 'Основы доказательной медицины', 'Профилактика сердечно-сосудистых заболеваний'],
      cta: 'Написать медицинскую статью →', step2: 'Медицина, фармакология, анатомия и др.',
    },
    kz: {
      name: 'Медицина', badge: 'Медицина студенттеріне',
      hero1: 'Медициналық мақалалар мен СӨЖ', hero2: 'медицина бойынша ЖИ нобайлары',
      desc: 'Медицина, фармакология, анатомия және клиникалық пәндер бойынша оқу жұмыстарын жаса. Дұрыс терминология мен әдебиет тізімі — бәрі кіреді.',
      topics: ['II типті қант диабетінің патогенезі', 'Гипертониялық ауруды емдеудің заманауи әдістері', 'Иммундық жүйенің онкологиядағы рөлі', 'Антибиотикке төзімділік: себептері мен шешімдері', 'Дәлелді медицинаның негіздері', 'Жүрек-қантамыр аурулардың алдын алу'],
      cta: 'Медициналық мақала жазу →', step2: 'Медицина, фармакология, анатомия және т.б.',
    },
    en: {
      name: 'Medicine', badge: 'For medical students',
      hero1: 'Medical papers and essays', hero2: 'AI-assisted drafts for your field',
      desc: 'Generate academic papers on medicine, pharmacology, anatomy and clinical disciplines. Correct terminology, bibliography — all included.',
      topics: ['Pathogenesis of Type II Diabetes Mellitus', 'Modern Treatment Methods for Hypertension', 'Role of the Immune System in Oncology', 'Antibiotic Resistance: Causes and Solutions', 'Basics of Evidence-Based Medicine', 'Prevention of Cardiovascular Diseases'],
      cta: 'Write a medical paper →', step2: 'Medicine, pharmacology, anatomy, etc.',
    },
  },
  economics: {
    icon: '📈', color: '#10b981',
    ru: {
      name: 'Экономика', badge: 'Для экономистов',
      hero1: 'Статьи и СРС по экономике', hero2: 'быстро, с формулами и графиками',
      desc: 'Пиши работы по макро- и микроэкономике, финансам, статистике и эконометрике. ИИ правильно объясняет экономические концепции и теории.',
      topics: ['Инфляция и методы её регулирования', 'Теория рыночного равновесия', 'ВВП: структура и методы расчёта', 'Монетарная политика центрального банка', 'Теория сравнительных преимуществ', 'Рыночные провалы и государственное регулирование'],
      cta: 'Написать работу по экономике →', step2: 'Макроэкономика, финансы, статистика и др.',
    },
    kz: {
      name: 'Экономика', badge: 'Экономистерге',
      hero1: 'Экономика бойынша мақалалар мен СӨЖ', hero2: 'жылдам және дәл',
      desc: 'Макро- және микроэкономика, қаржы, статистика бойынша жұмыстар жаз. ЖИ экономикалық тұжырымдамаларды дұрыс түсіндіреді.',
      topics: ['Инфляция және оны реттеу әдістері', 'Нарықтық тепе-теңдік теориясы', 'ЖІӨ: құрылымы мен есептеу әдістері', 'Орталық банктің монетарлық саясаты', 'Салыстырмалы артықшылықтар теориясы', 'Нарықтық сәтсіздіктер және мемлекеттік реттеу'],
      cta: 'Экономика бойынша жұмыс жазу →', step2: 'Макроэкономика, қаржы, статистика және т.б.',
    },
    en: {
      name: 'Economics', badge: 'For economics students',
      hero1: 'Economics papers and essays', hero2: 'fast, with formulas and analysis',
      desc: 'Write papers on macro- and microeconomics, finance, statistics and econometrics. AI correctly explains economic concepts and theories.',
      topics: ['Inflation and Methods of Regulation', 'Theory of Market Equilibrium', 'GDP: Structure and Calculation Methods', 'Central Bank Monetary Policy', 'Theory of Comparative Advantage', 'Market Failures and Government Regulation'],
      cta: 'Write an economics paper →', step2: 'Macroeconomics, finance, statistics, etc.',
    },
  },
  law: {
    icon: '⚖️', color: '#8b5cf6',
    ru: {
      name: 'Право', badge: 'Для юристов',
      hero1: 'Юридические статьи и СРС', hero2: 'по праву — с нормами и ссылками',
      desc: 'Создавай работы по гражданскому, уголовному, конституционному и международному праву. Корректная правовая терминология и актуальное законодательство.',
      topics: ['Принципы конституционного права РК', 'Ответственность за киберпреступления', 'Международное гуманитарное право', 'Защита прав потребителей', 'Основы уголовного процессуального права', 'Договорное право: понятие и принципы'],
      cta: 'Написать юридическую работу →', step2: 'Гражданское, уголовное, международное право и др.',
    },
    kz: {
      name: 'Құқық', badge: 'Заңгерлерге',
      hero1: 'Заңдық мақалалар мен СӨЖ', hero2: 'нормалар мен сілтемелермен',
      desc: 'Азаматтық, қылмыстық, конституциялық және халықаралық құқық бойынша жұмыстар жаса. Дұрыс құқықтық терминология.',
      topics: ['ҚР конституциялық құқығының принциптері', 'Киберқылмыс үшін жауапкершілік', 'Халықаралық гуманитарлық құқық', 'Тұтынушылардың құқықтарын қорғау', 'Қылмыстық іс жүргізу құқығының негіздері', 'Шарттық құқық: ұғым және принциптер'],
      cta: 'Заңдық жұмыс жазу →', step2: 'Азаматтық, қылмыстық, халықаралық құқық және т.б.',
    },
    en: {
      name: 'Law', badge: 'For law students',
      hero1: 'Legal papers and essays', hero2: 'with norms and citations',
      desc: 'Create papers on civil, criminal, constitutional and international law. Correct legal terminology and current legislation.',
      topics: ['Principles of Constitutional Law', 'Liability for Cybercrime', 'International Humanitarian Law', 'Consumer Rights Protection', 'Criminal Procedure Law Basics', 'Contract Law: Concept and Principles'],
      cta: 'Write a legal paper →', step2: 'Civil, criminal, international law, etc.',
    },
  },
  engineering: {
    icon: '⚙️', color: '#f59e0b',
    ru: {
      name: 'Инженерия', badge: 'Для технических специальностей',
      hero1: 'Технические статьи и СРС', hero2: 'по инженерии — точно и быстро',
      desc: 'Пиши работы по механике, электротехнике, строительству, нефтяной инженерии. ИИ корректно использует технические термины и формулы.',
      topics: ['Методы сопротивления материалов', 'Автоматизация производственных процессов', 'Нефтегазовые технологии', 'Основы термодинамики', 'Принципы работы электрических машин', 'Строительные материалы и конструкции'],
      cta: 'Написать техническую работу →', step2: 'Механика, электротехника, строительство и др.',
    },
    kz: {
      name: 'Инженерия', badge: 'Техникалық мамандықтарға',
      hero1: 'Техникалық мақалалар мен СӨЖ', hero2: 'инженерия бойынша — дәл және жылдам',
      desc: 'Механика, электротехника, құрылыс, мұнай инженериясы бойынша жұмыстар жаз. Техникалық терминдер мен формулалар дұрыс қолданылады.',
      topics: ['Материалдар кедергісінің әдістері', 'Өндірістік процестерді автоматтандыру', 'Мұнай-газ технологиялары', 'Термодинамика негіздері', 'Электрлік машиналардың жұмыс принциптері', 'Құрылыс материалдары мен конструкциялар'],
      cta: 'Техникалық жұмыс жазу →', step2: 'Механика, электротехника, құрылыс және т.б.',
    },
    en: {
      name: 'Engineering', badge: 'For engineering students',
      hero1: 'Engineering papers and essays', hero2: 'precise and fast',
      desc: 'Write papers on mechanics, electrical engineering, construction, petroleum engineering. AI correctly uses technical terms and formulas.',
      topics: ['Methods of Material Resistance', 'Automation of Production Processes', 'Oil and Gas Technologies', 'Fundamentals of Thermodynamics', 'Principles of Electrical Machines', 'Building Materials and Structures'],
      cta: 'Write an engineering paper →', step2: 'Mechanics, electrical engineering, construction, etc.',
    },
  },
  psychology: {
    icon: '🧠', color: '#ec4899',
    ru: {
      name: 'Психология', badge: 'Для психологов',
      hero1: 'Статьи и СРС по психологии', hero2: 'глубоко, грамотно, структурированно',
      desc: 'Создавай работы по общей, клинической и социальной психологии. Теории, эксперименты, психодиагностика — всё оформлено по стандартам.',
      topics: ['Теория личности Зигмунда Фрейда', 'Когнитивно-поведенческая терапия', 'Психология стресса и методы копинга', 'Социальное влияние и конформизм', 'Эмоциональный интеллект: теория и практика', 'Возрастная психология: кризисы развития'],
      cta: 'Написать работу по психологии →', step2: 'Общая, клиническая, социальная психология и др.',
    },
    kz: {
      name: 'Психология', badge: 'Психологтарға',
      hero1: 'Психология бойынша мақалалар мен СӨЖ', hero2: 'тереңдетіп және сауатты',
      desc: 'Жалпы, клиникалық және әлеуметтік психология бойынша жұмыстар жаса. Теориялар, эксперименттер, психодиагностика — стандарттарға сәйкес.',
      topics: ['Зигмунд Фрейдтің тұлға теориясы', 'Когнитивті-мінез-құлықтық терапия', 'Стрес психологиясы мен копинг стратегиялары', 'Әлеуметтік ықпал мен конформизм', 'Эмоционалдық интеллект: теория мен практика', 'Жас ерекшелік психологиясы'],
      cta: 'Психология бойынша жұмыс жазу →', step2: 'Жалпы, клиникалық, әлеуметтік психология және т.б.',
    },
    en: {
      name: 'Psychology', badge: 'For psychology students',
      hero1: 'Psychology papers and essays', hero2: 'in-depth, structured, academic',
      desc: 'Create papers on general, clinical and social psychology. Theories, experiments, psychodiagnostics — all formatted to standards.',
      topics: ['Freudian Theory of Personality', 'Cognitive-Behavioral Therapy', 'Psychology of Stress and Coping', 'Social Influence and Conformity', 'Emotional Intelligence: Theory and Practice', 'Developmental Psychology: Life Crises'],
      cta: 'Write a psychology paper →', step2: 'General, clinical, social psychology, etc.',
    },
  },
  history: {
    icon: '📜', color: '#6366f1',
    ru: {
      name: 'История', badge: 'Для историков',
      hero1: 'Исторические статьи и СРС', hero2: 'с датами, фактами и анализом',
      desc: 'Пиши работы по истории Казахстана, мировой истории, историографии. Точные факты, хронология и аналитика событий.',
      topics: ['Образование Казахского ханства', 'Вторая мировая война: причины и итоги', 'Великий Шёлковый путь', 'Советский период истории Казахстана', 'Эпоха Возрождения и её значение', 'Первая мировая война: предпосылки'],
      cta: 'Написать историческую работу →', step2: 'История Казахстана, мировая история и др.',
    },
    kz: {
      name: 'Тарих', badge: 'Тарихшыларға',
      hero1: 'Тарихи мақалалар мен СӨЖ', hero2: 'күндер, фактілер және талдаумен',
      desc: 'Қазақстан тарихы, дүниежүзілік тарих бойынша жұмыстар жаз. Дәл фактілер, хронология және оқиғаларды талдау.',
      topics: ['Қазақ хандығының құрылуы', 'Екінші дүниежүзілік соғыс: себептері мен нәтижелері', 'Ұлы Жібек жолы', 'Қазақстанның кеңестік тарихы', 'Қайта өрлеу дәуірі және оның маңызы', 'Бірінші дүниежүзілік соғыстың алғышарттары'],
      cta: 'Тарихи жұмыс жазу →', step2: 'Қазақстан тарихы, дүниежүзілік тарих және т.б.',
    },
    en: {
      name: 'History', badge: 'For history students',
      hero1: 'History papers and essays', hero2: 'with dates, facts and analysis',
      desc: 'Write papers on world history, historiography with accurate facts, chronology and event analysis.',
      topics: ['Formation of the Kazakh Khanate', 'World War II: Causes and Outcomes', 'The Great Silk Road', 'Soviet Era History', 'The Renaissance and Its Significance', 'World War I: Prerequisites'],
      cta: 'Write a history paper →', step2: 'World history, national history, etc.',
    },
  },
  it: {
    icon: '💻', color: '#06b6d4',
    ru: {
      name: 'Информатика и IT', badge: 'Для IT-студентов',
      hero1: 'Статьи по информатике и IT', hero2: 'технически грамотно, структурировано',
      desc: 'Создавай работы по программированию, алгоритмам, базам данных, кибербезопасности и искусственному интеллекту. Точные технические определения.',
      topics: ['Алгоритмы сортировки и их сложность', 'Основы машинного обучения', 'Архитектура реляционных баз данных', 'Кибербезопасность: методы защиты информации', 'Облачные вычисления: модели и сервисы', 'Разработка мобильных приложений'],
      cta: 'Написать IT-статью →', step2: 'Программирование, ИИ, базы данных и др.',
    },
    kz: {
      name: 'Информатика және IT', badge: 'IT студенттеріне',
      hero1: 'Информатика және IT бойынша мақалалар', hero2: 'техникалық дәл және құрылымды',
      desc: 'Программалау, алгоритмдер, деректер базасы, киберқауіпсіздік бойынша жұмыстар жаса. Нақты техникалық анықтамалар.',
      topics: ['Сұрыптау алгоритмдері мен күрделілігі', 'Машиналық оқытудың негіздері', 'Реляциялық деректер базасының архитектурасы', 'Киберқауіпсіздік: ақпаратты қорғау әдістері', 'Бұлтты есептеулер: модельдер мен сервистер', 'Мобильді қосымшаларды әзірлеу'],
      cta: 'IT мақаласын жазу →', step2: 'Программалау, ЖИ, деректер базасы және т.б.',
    },
    en: {
      name: 'Computer Science & IT', badge: 'For IT students',
      hero1: 'CS and IT papers', hero2: 'technically precise and structured',
      desc: 'Create papers on programming, algorithms, databases, cybersecurity and artificial intelligence. Accurate technical definitions.',
      topics: ['Sorting Algorithms and Complexity', 'Fundamentals of Machine Learning', 'Relational Database Architecture', 'Cybersecurity: Information Protection Methods', 'Cloud Computing: Models and Services', 'Mobile Application Development'],
      cta: 'Write an IT paper →', step2: 'Programming, AI, databases, etc.',
    },
  },
  business: {
    icon: '💼', color: '#f97316',
    ru: {
      name: 'Менеджмент и бизнес', badge: 'Для менеджеров',
      hero1: 'Бизнес-статьи и СРС', hero2: 'по менеджменту — профессионально',
      desc: 'Пиши работы по стратегическому менеджменту, маркетингу, финансовому анализу и управлению персоналом. Профессиональный деловой стиль.',
      topics: ['Стратегический анализ SWOT компании', 'Маркетинговая стратегия B2B', 'Управление человеческими ресурсами', 'Корпоративное управление и этика', 'Финансовый анализ деятельности предприятия', 'Управление проектами: методологии Agile'],
      cta: 'Написать бизнес-работу →', step2: 'Менеджмент, маркетинг, финансы и др.',
    },
    kz: {
      name: 'Менеджмент және бизнес', badge: 'Менеджерлерге',
      hero1: 'Бизнес мақалалары мен СӨЖ', hero2: 'менеджмент бойынша — кәсіби',
      desc: 'Стратегиялық менеджмент, маркетинг, қаржылық талдау бойынша жұмыстар жаз. Кәсіби іскерлік стиль.',
      topics: ['Компанияның SWOT стратегиялық талдауы', 'B2B маркетинг стратегиясы', 'Адам ресурстарын басқару', 'Корпоративтік басқару және этика', 'Кәсіпорынның қаржылық талдауы', 'Жоба менеджменті: Agile әдіснамасы'],
      cta: 'Бизнес жұмысын жазу →', step2: 'Менеджмент, маркетинг, қаржы және т.б.',
    },
    en: {
      name: 'Business & Management', badge: 'For business students',
      hero1: 'Business and management papers', hero2: 'professional and well-structured',
      desc: 'Write papers on strategic management, marketing, financial analysis and HR management. Professional business style.',
      topics: ['SWOT Strategic Analysis', 'B2B Marketing Strategy', 'Human Resource Management', 'Corporate Governance and Ethics', 'Financial Analysis of Enterprise Activity', 'Project Management: Agile Methodology'],
      cta: 'Write a business paper →', step2: 'Management, marketing, finance, etc.',
    },
  },
  pedagogy: {
    icon: '📚', color: '#84cc16',
    ru: {
      name: 'Педагогика', badge: 'Для педагогов',
      hero1: 'Педагогические статьи и СРС', hero2: 'методически верно и грамотно',
      desc: 'Создавай работы по теории обучения, дидактике, педагогической психологии и инклюзивному образованию. Методически выверенный текст.',
      topics: ['Современные технологии обучения', 'Инклюзивное образование: принципы', 'Методы оценки учебных достижений', 'Личностно-ориентированный подход', 'Игровые методы в обучении дошкольников', 'Дистанционное образование: плюсы и минусы'],
      cta: 'Написать педагогическую работу →', step2: 'Дидактика, педпсихология, методика и др.',
    },
    kz: {
      name: 'Педагогика', badge: 'Педагогтарға',
      hero1: 'Педагогикалық мақалалар мен СӨЖ', hero2: 'әдістемелік дұрыс',
      desc: 'Оқыту теориясы, дидактика, педагогикалық психология бойынша жұмыстар жаса. Әдістемелік тексерілген мәтін.',
      topics: ['Заманауи оқыту технологиялары', 'Инклюзивті білім беру принциптері', 'Оқу жетістіктерін бағалау әдістері', 'Тұлғаға бағытталған тәсіл', 'Мектепке дейінгілерді оқытудағы ойын әдістері', 'Қашықтықтан білім беру: артықшылықтары мен кемшіліктері'],
      cta: 'Педагогикалық жұмыс жазу →', step2: 'Дидактика, педпсихология, әдістеме және т.б.',
    },
    en: {
      name: 'Pedagogy & Education', badge: 'For education students',
      hero1: 'Education and pedagogy papers', hero2: 'methodically correct and structured',
      desc: 'Create papers on learning theory, didactics, educational psychology and inclusive education. Methodically verified text.',
      topics: ['Modern Teaching Technologies', 'Inclusive Education: Principles', 'Methods of Assessing Learning Outcomes', 'Student-Centered Learning', 'Play-Based Learning for Preschoolers', 'Distance Education: Pros and Cons'],
      cta: 'Write an education paper →', step2: 'Didactics, educational psychology, methodology, etc.',
    },
  },
  ecology: {
    icon: '🌿', color: '#22c55e',
    ru: {
      name: 'Экология', badge: 'Для экологов',
      hero1: 'Экологические статьи и СРС', hero2: 'актуально и научно обоснованно',
      desc: 'Пиши работы по охране окружающей среды, климатологии, биоэкологии и природопользованию. Актуальные данные и научные источники.',
      topics: ['Изменение климата: причины и последствия', 'Проблемы экологии Аральского моря', 'Промышленное загрязнение и методы очистки', 'Биоразнообразие и его сохранение', 'Зелёная энергетика и устойчивое развитие', 'Экологические проблемы мегаполисов'],
      cta: 'Написать экологическую работу →', step2: 'Климатология, биоэкология, природопользование и др.',
    },
    kz: {
      name: 'Экология', badge: 'Экологтарға',
      hero1: 'Экологиялық мақалалар мен СӨЖ', hero2: 'өзекті және ғылыми негізделген',
      desc: 'Қоршаған ортаны қорғау, климатология, биоэкология бойынша жұмыстар жаз. Өзекті деректер мен ғылыми дереккөздер.',
      topics: ['Климаттың өзгеруі: себептері мен салдары', 'Арал теңізінің экологиялық мәселелері', 'Өнеркәсіптік ластану мен тазарту әдістері', 'Биоалуантүрлілік және оны сақтау', 'Жасыл энергетика және тұрақты даму', 'Мегаполистердің экологиялық мәселелері'],
      cta: 'Экологиялық жұмыс жазу →', step2: 'Климатология, биоэкология, табиғат пайдалану және т.б.',
    },
    en: {
      name: 'Ecology', badge: 'For ecology students',
      hero1: 'Ecology and environmental papers', hero2: 'current and scientifically grounded',
      desc: 'Write papers on environmental protection, climatology, bioecology and environmental management. Current data and scientific sources.',
      topics: ['Climate Change: Causes and Consequences', 'Ecological Problems of the Aral Sea', 'Industrial Pollution and Treatment Methods', 'Biodiversity and Its Conservation', 'Green Energy and Sustainable Development', 'Environmental Problems of Megacities'],
      cta: 'Write an ecology paper →', step2: 'Climatology, bioecology, environmental management, etc.',
    },
  },
}

const UI = {
  ru: {
    nav: { home: 'Главная', pricing: 'Цены', faq: 'FAQ', login: 'Войти', start: 'Начать бесплатно', dashboard: 'Личный кабинет' },
    statsLangs: 'Доступные языки', statsTypes: 'Типа статьи', statsFormats: 'Формата экспорта',
    topicsTitle: 'Популярные темы для', step1t: 'Введи тему', step1d: 'Напиши название своей статьи', step2t: 'Выбери язык', step3t: 'ИИ создаёт черновик', step3d: 'Проверь текст, факты и источники перед использованием.',
    bannerT: 'Начни прямо сейчас', bannerD: 'Первая статья бесплатно. Карта не нужна.', bannerBtn: 'Зарегистрироваться →',
    footer: 'Все права защищены.', ctaNote: 'Без кредитной карты · Первая статья бесплатно',
    backHome: '← Все специальности',
    allSpecialties: 'Все специальности',
  },
  kz: {
    nav: { home: 'Басты', pricing: 'Баға', faq: 'FAQ', login: 'Кіру', start: 'Тегін бастау', dashboard: 'Кабинет' },
    statsLangs: 'Қолжетімді тілдер', statsTypes: 'Мақала түрі', statsFormats: 'Экспорт пішімі',
    topicsTitle: 'Танымал тақырыптар:', step1t: 'Тақырып енгіз', step1d: 'Мақалаңыздың атауын жазыңыз', step2t: 'Тіл таңда', step3t: 'ЖИ нобай жасайды', step3d: 'Қолданар алдында мәтінді, фактілер мен дереккөздерді тексеріңіз.',
    bannerT: 'Қазір бастаңыз', bannerD: 'Бірінші мақала тегін. Карта керек емес.', bannerBtn: 'Тіркелу →',
    footer: 'Барлық құқықтар қорғалған.', ctaNote: 'Карта керек емес · Бірінші мақала тегін',
    backHome: '← Барлық мамандықтар',
    allSpecialties: 'Барлық мамандықтар',
  },
  en: {
    nav: { home: 'Home', pricing: 'Pricing', faq: 'FAQ', login: 'Sign in', start: 'Start free', dashboard: 'Dashboard' },
    statsLangs: 'Available languages', statsTypes: 'Article types', statsFormats: 'Export formats',
    topicsTitle: 'Popular topics for', step1t: 'Enter topic', step1d: 'Write the title of your paper', step2t: 'Choose language', step3t: 'AI creates a draft', step3d: 'Review the text, facts, and sources before using it.',
    bannerT: 'Start right now', bannerD: 'First article free. No card needed.', bannerBtn: 'Sign up →',
    footer: 'All rights reserved.', ctaNote: 'No credit card · First article free',
    backHome: '← All specialties',
    allSpecialties: 'All specialties',
  },
  es: {
    nav: { home: 'Inicio', pricing: 'Precios', faq: 'FAQ', login: 'Iniciar sesión', start: 'Comenzar gratis', dashboard: 'Panel' },
    statsLangs: 'Idiomas disponibles', statsTypes: 'Tipos de artículo', statsFormats: 'Formatos de exportación',
    topicsTitle: 'Temas populares para', step1t: 'Ingresa el tema', step1d: 'Escribe el título de tu trabajo', step2t: 'Elige idioma', step3t: 'La IA crea un borrador', step3d: 'Revisa el texto, los datos y las fuentes antes de usarlo.',
    bannerT: 'Empieza ahora mismo', bannerD: 'Primer artículo gratis. Sin tarjeta.', bannerBtn: 'Registrarse →',
    footer: 'Todos los derechos reservados.', ctaNote: 'Sin tarjeta · Primer artículo gratis',
    backHome: '← Todas las especialidades',
    allSpecialties: 'Todas las especialidades',
  },
  pt: {
    nav: { home: 'Início', pricing: 'Preços', faq: 'FAQ', login: 'Entrar', start: 'Começar grátis', dashboard: 'Painel' },
    statsLangs: 'Idiomas disponíveis', statsTypes: 'Tipos de artigo', statsFormats: 'Formatos de exportação',
    topicsTitle: 'Tópicos populares para', step1t: 'Insira o tema', step1d: 'Escreva o título do seu artigo', step2t: 'Escolha o idioma', step3t: 'A IA cria um rascunho', step3d: 'Revise o texto, os fatos e as fontes antes de usar.',
    bannerT: 'Comece agora', bannerD: 'Primeiro artigo grátis. Sem cartão.', bannerBtn: 'Cadastrar →',
    footer: 'Todos os direitos reservados.', ctaNote: 'Sem cartão · Primeiro artigo grátis',
    backHome: '← Todas as especialidades',
    allSpecialties: 'Todas as especialidades',
  },
  ar: {
    nav: { home: 'الرئيسية', pricing: 'الأسعار', faq: 'FAQ', login: 'تسجيل الدخول', start: 'ابدأ مجاناً', dashboard: 'لوحة التحكم' },
    statsLangs: 'اللغات المتاحة', statsTypes: 'أنواع المقالات', statsFormats: 'صيغ التصدير',
    topicsTitle: 'مواضيع شائعة لـ', step1t: 'أدخل الموضوع', step1d: 'اكتب عنوان مقالتك', step2t: 'اختر اللغة', step3t: 'ينشئ الذكاء الاصطناعي مسودة', step3d: 'راجع النص والحقائق والمصادر قبل الاستخدام.',
    bannerT: 'ابدأ الآن', bannerD: 'المقالة الأولى مجانية. لا حاجة لبطاقة.', bannerBtn: 'التسجيل ←',
    footer: 'جميع الحقوق محفوظة.', ctaNote: 'بدون بطاقة · المقالة الأولى مجانية',
    backHome: '← جميع التخصصات',
    allSpecialties: 'جميع التخصصات',
  },
  fr: {
    nav: { home: 'Accueil', pricing: 'Tarifs', faq: 'FAQ', login: 'Se connecter', start: 'Commencer gratuitement', dashboard: 'Mon espace' },
    statsLangs: 'Langues disponibles', statsTypes: 'Types de texte', statsFormats: 'Formats d’export',
    topicsTitle: 'Sujets populaires pour', step1t: 'Entrez le sujet', step1d: "Écrivez le titre de votre article", step2t: 'Choisir la langue', step3t: "L'IA crée un brouillon", step3d: 'Vérifiez le texte, les faits et les sources avant utilisation.',
    bannerT: 'Commencez maintenant', bannerD: 'Premier article gratuit. Sans carte.', bannerBtn: "S'inscrire →",
    footer: 'Tous droits réservés.', ctaNote: 'Sans carte · Premier article gratuit',
    backHome: '← Toutes les spécialités',
    allSpecialties: 'Toutes les spécialités',
  },
  de: {
    nav: { home: 'Startseite', pricing: 'Preise', faq: 'FAQ', login: 'Anmelden', start: 'Kostenlos starten', dashboard: 'Mein Bereich' },
    statsLangs: 'Verfügbare Sprachen', statsTypes: 'Textarten', statsFormats: 'Exportformate',
    topicsTitle: 'Beliebte Themen für', step1t: 'Thema eingeben', step1d: 'Schreiben Sie den Titel Ihres Artikels', step2t: 'Sprache wählen', step3t: 'KI erstellt einen Entwurf', step3d: 'Prüfen Sie Text, Fakten und Quellen vor der Verwendung.',
    bannerT: 'Jetzt starten', bannerD: 'Erster Artikel kostenlos. Keine Karte nötig.', bannerBtn: 'Registrieren →',
    footer: 'Alle Rechte vorbehalten.', ctaNote: 'Keine Kreditkarte · Erster Artikel kostenlos',
    backHome: '← Alle Fachrichtungen',
    allSpecialties: 'Alle Fachrichtungen',
  },
}

const ALL_SPECS = Object.entries(SPECIALTIES).map(([slug, s]) => ({ slug, icon: s.icon, color: s.color }))

export default function SpecialtyPage() {
  const params = useParams()
  const slug = typeof params.specialty === 'string' ? params.specialty : ''
  const sp = SPECIALTIES[slug]

  const { locale } = useLang()
  const lang = (locale in UI) ? locale as keyof typeof UI : 'en'
  const d = sp ? (sp[lang as 'ru' | 'kz' | 'en'] ?? sp.en) : null
  const ui = UI[lang]

  const [loggedIn, setLoggedIn] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!data.session))
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!sp || !d) {
    return (
      <main style={{ fontFamily: "'Segoe UI', Arial, sans-serif", minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f9fafb', gap: 16 }}>
        <div style={{ fontSize: 48 }}>🔍</div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: 0 }}>
          {({ ru: 'Страница не найдена', kz: 'Бет табылмады', en: 'Page not found', es: 'Página no encontrada', pt: 'Página não encontrada', ar: 'الصفحة غير موجودة', fr: 'Page introuvable', de: 'Seite nicht gefunden' } as Record<string, string>)[lang] ?? 'Page not found'}
        </h1>
        <Link href="/" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>
          {({ ru: '← На главную', kz: '← Басты бетке', en: '← Home', es: '← Inicio', pt: '← Início', ar: '← الرئيسية', fr: '← Accueil', de: '← Startseite' } as Record<string, string>)[lang] ?? '← Home'}
        </Link>
      </main>
    )
  }

  const stats = [
    { v: '8', l: ui.statsLangs },
    { v: '4', l: ui.statsTypes },
    { v: '2', l: ui.statsFormats },
  ]

  const steps = [
    { n: '01', t: ui.step1t, d: ui.step1d },
    { n: '02', t: ui.step2t, d: d.step2 },
    { n: '03', t: ui.step3t, d: ui.step3d },
  ]

  return (
    <main style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: '#0f172a', color: '#0f172a', minHeight: '100vh' }}>
      <style>{`
        .sp-nav-glass { background: rgba(255,255,255,0.92) !important; backdrop-filter: blur(14px); border-bottom: 1px solid rgba(226,232,240,0.8) !important; }
        .sp-nav-dark { background: linear-gradient(140deg, #0f172a 0%, #1e1b4b 100%) !important; border-bottom: 1px solid rgba(255,255,255,0.06) !important; }
        .sp-btn-primary { background: linear-gradient(135deg, #2563eb, #7c3aed); box-shadow: 0 4px 20px rgba(99,102,241,0.35); transition: all 0.2s ease; }
        .sp-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 28px rgba(99,102,241,0.45); }
        .sp-btn-ghost { background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.25); backdrop-filter: blur(8px); transition: all 0.2s ease; }
        .sp-btn-ghost:hover { background: rgba(255,255,255,0.18); }
        .sp-stat { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); backdrop-filter: blur(10px); }
        .sp-topic { transition: all 0.18s ease; cursor: pointer; }
        .sp-topic:hover { border-color: var(--sp-color) !important; background: var(--sp-bg) !important; transform: translateY(-1px); }
        .sp-step { transition: transform 0.2s ease; }
        .sp-step:hover { transform: translateY(-3px); }
        .sp-spec-chip { transition: all 0.15s ease; }
        .sp-spec-chip:hover { transform: scale(1.04); }
        .sp-mobile-lang { display: none; }
        @media (max-width: 600px) {
          .sp-mobile-lang { display: inline-flex !important; }
          .sp-mobile-hide { display: none !important; }
          .sp-nav-pad { padding: 0 16px !important; }
          .sp-hero-pad { padding: 70px 20px 60px !important; text-align: center !important; }
          .sp-stats-wrap { padding: 16px 16px 50px !important; }
          .sp-stats-wrap > div { width: calc(50% - 5px) !important; flex: none !important; }
          .sp-section-pad { padding: 60px 20px !important; }
          .sp-topics-grid { grid-template-columns: 1fr !important; }
          .sp-steps-grid { grid-template-columns: 1fr !important; }
          .sp-specs-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .sp-cta-block { margin: 0 16px 60px !important; padding: 36px 24px !important; flex-direction: column !important; text-align: center !important; }
          .sp-footer { padding: 24px 20px !important; flex-direction: column !important; align-items: center !important; text-align: center !important; }
          .sp-hero-btns { flex-direction: column !important; align-items: stretch !important; }
          .sp-hero-btns a { text-align: center !important; }
        }
      `}</style>

      {/* NAV */}
      <nav className={`sp-nav-pad ${scrolled ? 'sp-nav-glass' : 'sp-nav-dark'}`}
        style={{ position: 'sticky', top: 0, zIndex: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 48px', height: 64, transition: 'all 0.3s ease', gap: 12 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
          <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 16 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 17, color: scrolled ? '#0f172a' : '#fff' }}>ForStudents</span>
        </Link>
        <div className="sp-mobile-hide" style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <Link href="/" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? '#475569' : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{ui.nav.home}</Link>
          <Link href="/pricing" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? '#475569' : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{ui.nav.pricing}</Link>
          <Link href="/faq" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? '#475569' : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{ui.nav.faq}</Link>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="sp-mobile-hide"><LanguageSwitcher /></span>
          <span className="sp-mobile-lang"><LanguageSwitcher compact /></span>
          {!loggedIn && (
            <Link className="sp-mobile-hide" href="/auth" style={{ fontSize: 13, fontWeight: 600, color: scrolled ? '#475569' : 'rgba(255,255,255,0.85)', textDecoration: 'none', padding: '7px 14px', borderRadius: 8, border: scrolled ? '1px solid #e2e8f0' : '1px solid rgba(255,255,255,0.25)' }}>
              {ui.nav.login}
            </Link>
          )}
          <Link href={loggedIn ? '/dashboard' : '/auth'} className="sp-btn-primary"
            style={{ padding: '8px 16px', borderRadius: 9, color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 13, whiteSpace: 'nowrap' }}>
            {loggedIn ? `→ ${ui.nav.dashboard}` : ui.nav.start}
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="sp-hero-pad" style={{ background: 'linear-gradient(140deg, #0f172a 0%, #1e1b4b 45%, #1d4ed8 100%)', padding: '90px 60px 100px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -100, right: -60, width: 460, height: 460, borderRadius: '50%', background: `radial-gradient(circle, ${sp.color}22 0%, transparent 70%)`, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -40, width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 860, margin: '0 auto' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'rgba(255,255,255,0.55)', textDecoration: 'none', marginBottom: 28, transition: 'color 0.15s' }}>
            ← {ui.backHome}
          </Link>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: sp.color + '22', border: `1px solid ${sp.color}44`, borderRadius: 100, padding: '7px 18px', fontSize: 13, color: '#fff', marginBottom: 32, backdropFilter: 'blur(10px)', fontWeight: 600 }}>
            <span style={{ fontSize: 18 }}>{sp.icon}</span>
            {d.badge}
          </div>
          <h1 style={{ fontSize: 'clamp(32px, 5vw, 64px)', fontWeight: 900, lineHeight: 1.08, letterSpacing: '-2px', margin: '0 0 20px', color: '#fff' }}>
            {d.hero1}
            <br />
            <span style={{ background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 60%, #f472b6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {d.hero2}
            </span>
          </h1>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.65)', maxWidth: 560, margin: '0 0 44px', lineHeight: 1.75 }}>{d.desc}</p>
          <div className="sp-hero-btns" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link href={loggedIn ? '/dashboard' : '/auth'} className="sp-btn-primary"
              style={{ padding: '15px 34px', borderRadius: 11, color: '#fff', fontWeight: 700, fontSize: 15, textDecoration: 'none', display: 'inline-block' }}>
              {loggedIn ? `→ ${ui.nav.dashboard}` : d.cta}
            </Link>
            <Link href="/pricing" className="sp-btn-ghost"
              style={{ padding: '15px 28px', borderRadius: 11, color: '#fff', fontSize: 14, textDecoration: 'none', display: 'inline-block' }}>
              {ui.nav.pricing}
            </Link>
          </div>
          <p style={{ marginTop: 18, fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>{ui.ctaNote}</p>
        </div>
      </section>

      {/* STATS */}
      <section style={{ background: 'linear-gradient(180deg, #1d4ed8 0%, #0f172a 100%)', padding: '0' }}>
        <div className="sp-stats-wrap" style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', padding: '0 60px 60px' }}>
          {stats.map((s, i) => (
            <div key={i} className="sp-stat" style={{ flex: '1 1 120px', textAlign: 'center', padding: '20px 16px', borderRadius: 14, maxWidth: 180 }}>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#fff', letterSpacing: '-0.5px' }}>{s.v}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* TOPICS */}
      <section className="sp-section-pad" style={{ padding: '80px 60px', background: '#fff' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ display: 'inline-block', background: sp.color + '15', border: `1px solid ${sp.color}33`, borderRadius: 100, padding: '5px 16px', fontSize: 12, color: sp.color, marginBottom: 14, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              {sp.icon} {d.name}
            </div>
            <h2 style={{ fontSize: 'clamp(24px, 3.5vw, 38px)', fontWeight: 900, color: '#0f172a', letterSpacing: '-1.2px', margin: 0 }}>
              {ui.topicsTitle} {d.name}
            </h2>
          </div>
          <div className="sp-topics-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            {d.topics.map((topic, i) => (
              <Link key={i} href={loggedIn ? '/dashboard' : '/auth'}
                className="sp-topic"
                style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', background: '#fafafa', border: '1px solid #e2e8f0', borderRadius: 12, textDecoration: 'none', color: '#0f172a', fontSize: 14, fontWeight: 500, lineHeight: 1.45, '--sp-color': sp.color, '--sp-bg': sp.color + '08' } as React.CSSProperties}>
                <span style={{ width: 32, height: 32, borderRadius: 8, background: sp.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 14 }}>{sp.icon}</span>
                {topic}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="sp-section-pad" style={{ padding: '80px 60px', background: '#f8fafc' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontSize: 'clamp(24px, 3.5vw, 38px)', fontWeight: 900, color: '#0f172a', letterSpacing: '-1.2px', margin: 0 }}>
              {({ ru: 'Как это работает', kz: 'Қалай жұмыс істейді', en: 'How it works', es: 'Cómo funciona', pt: 'Como funciona', ar: 'كيف يعمل', fr: 'Comment ça marche', de: 'Wie es funktioniert' } as Record<string, string>)[lang] ?? 'How it works'}
            </h2>
          </div>
          <div className="sp-steps-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {steps.map((s, i) => (
              <div key={i} className="sp-step" style={{ background: '#fff', borderRadius: 16, padding: '28px 22px', border: '1px solid #e2e8f0', position: 'relative', overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }}>
                <div style={{ position: 'absolute', top: -10, right: 8, fontSize: 60, fontWeight: 900, color: '#f1f5f9', lineHeight: 1, userSelect: 'none' }}>{s.n}</div>
                <div style={{ width: 40, height: 40, background: `linear-gradient(135deg, ${sp.color}, ${sp.color}cc)`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <span style={{ color: '#fff', fontWeight: 900, fontSize: 14 }}>{s.n}</span>
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 8, color: '#0f172a' }}>{s.t}</h3>
                <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6, margin: 0 }}>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ALL SPECIALTIES */}
      <section className="sp-section-pad" style={{ padding: '80px 60px', background: '#fff', borderTop: '1px solid #f1f5f9' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(22px, 3vw, 32px)', fontWeight: 900, color: '#0f172a', letterSpacing: '-1px', margin: '0 0 36px' }}>{ui.allSpecialties}</h2>
          <div className="sp-specs-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10 }}>
            {ALL_SPECS.map(({ slug: s, icon, color }) => {
              const name = (SPECIALTIES[s][lang] ?? SPECIALTIES[s].en).name
              const isActive = s === slug
              return (
                <Link key={s} href={`/for/${s}`} className="sp-spec-chip"
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '16px 12px', borderRadius: 12, textDecoration: 'none', background: isActive ? color + '15' : '#f8fafc', border: `1px solid ${isActive ? color + '44' : '#e2e8f0'}`, color: isActive ? color : '#374151', fontWeight: isActive ? 700 : 500, fontSize: 12 }}>
                  <span style={{ fontSize: 22 }}>{icon}</span>
                  {name}
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="sp-cta-block" style={{ margin: '0 60px 80px', background: `linear-gradient(135deg, #1e1b4b 0%, ${sp.color} 60%, #7c3aed 100%)`, borderRadius: 22, padding: '52px 64px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -50, right: -50, width: 240, height: 240, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h2 style={{ color: '#fff', fontSize: 'clamp(22px, 3vw, 34px)', fontWeight: 900, margin: '0 0 8px', letterSpacing: '-1px' }}>{ui.bannerT}</h2>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 15, margin: 0 }}>{ui.bannerD}</p>
        </div>
        <Link href={loggedIn ? '/dashboard' : '/auth'}
          style={{ position: 'relative', zIndex: 1, padding: '14px 36px', borderRadius: 11, background: '#fff', color: sp.color, fontWeight: 800, fontSize: 15, textDecoration: 'none', whiteSpace: 'nowrap', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', flexShrink: 0 }}>
          {loggedIn ? `→ ${ui.nav.dashboard}` : ui.bannerBtn}
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="sp-footer" style={{ borderTop: '1px solid #e2e8f0', padding: '28px 60px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, background: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 26, height: 26, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 12 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 14, color: '#0f172a' }}>ForStudents</span>
        </div>
        <p style={{ color: '#94a3b8', fontSize: 13, margin: 0 }}>© 2026 ForStudents. {ui.footer}</p>
        <div style={{ display: 'flex', gap: 18, fontSize: 13 }}>
          <Link href="/pricing" style={{ color: '#64748b', textDecoration: 'none' }}>{ui.nav.pricing}</Link>
          <Link href="/faq" style={{ color: '#64748b', textDecoration: 'none' }}>FAQ</Link>
        </div>
      </footer>
    </main>
  )
}
