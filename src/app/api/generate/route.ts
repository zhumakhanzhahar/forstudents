// @ts-nocheck
import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'
import { ANTHROPIC_MODEL } from '@/lib/anthropic'
import { createServerSupabaseClient } from '@/lib/supabase'
import type { ArticleType, ArticleSection } from '@/types/database'
import { PLAN_LIMITS } from '@/types/database'
import { fetchScientificSources, formatSourcesForPrompt } from '@/lib/research'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

type Lang = 'ru' | 'kz' | 'en' | 'es' | 'pt' | 'ar' | 'fr' | 'de'
type CitationStyle = 'gost' | 'apa' | 'mla'

const TYPE_NAMES: Record<Lang, Record<ArticleType, string>> = {
  ru: { overview: 'обзорную', research: 'исследовательскую', comparative: 'сравнительную', critical: 'критическую' },
  kz: { overview: 'шолу', research: 'зерттеу', comparative: 'салыстырмалы', critical: 'сыни' },
  en: { overview: 'overview', research: 'research', comparative: 'comparative', critical: 'critical' },
  es: { overview: 'de revisión', research: 'de investigación', comparative: 'comparativo', critical: 'crítico' },
  pt: { overview: 'de revisão', research: 'de pesquisa', comparative: 'comparativo', critical: 'crítico' },
  ar: { overview: 'استعراضية', research: 'بحثية', comparative: 'مقارنة', critical: 'نقدية' },
  fr: { overview: 'de revue', research: 'de recherche', comparative: 'comparatif', critical: 'critique' },
  de: { overview: 'übersichtlich', research: 'forschend', comparative: 'vergleichend', critical: 'kritisch' },
}

const TYPE_STRUCTURE: Record<Lang, Record<ArticleType, string>> = {
  ru: {
    overview:    'Раздел 1 — общая характеристика и история темы. Раздел 2 — основные направления, подходы и современное состояние. Раздел 3 — перспективы и тенденции развития. Стиль: нейтральный, информационный обзор.',
    research:    'Раздел 1 — постановка проблемы, цель исследования и методология. Раздел 2 — анализ данных, результаты и их интерпретация. Раздел 3 — обсуждение результатов, выводы и практические рекомендации. Стиль: строго научный, с опорой на данные.',
    comparative: 'Раздел 1 — характеристика первого сравниваемого объекта/подхода/концепции. Раздел 2 — характеристика второго объекта/подхода и сравнительный анализ по конкретным критериям. Раздел 3 — итоговое сравнение: сходства, различия, преимущества и недостатки каждого. Стиль: аналитический, с чёткими критериями сравнения.',
    critical:    'Раздел 1 — изложение основных позиций, теорий и подходов по теме. Раздел 2 — критический анализ: выявление сильных сторон, противоречий и ключевых недостатков. Раздел 3 — альтернативные точки зрения и аргументированная авторская позиция. Стиль: критически-аналитический, с чёткой позицией.',
  },
  kz: {
    overview:    '1-бөлім — жалпы сипаттама мен тарих. 2-бөлім — негізгі бағыттар мен қазіргі жағдай. 3-бөлім — даму болашағы мен үрдістер. Стиль: бейтарап, ақпараттық.',
    research:    '1-бөлім — мәселе қою, мақсат және әдіснама. 2-бөлім — деректерді талдау мен нәтижелер. 3-бөлім — қорытындылар мен практикалық ұсынымдар. Стиль: қатаң ғылыми.',
    comparative: '1-бөлім — бірінші салыстырылатын нысан/тәсіл сипаттамасы. 2-бөлім — екінші нысан сипаттамасы және салыстырмалы талдау. 3-бөлім — қорытынды: ұқсастықтар, айырмашылықтар, артықшылықтар. Стиль: аналитикалық.',
    critical:    '1-бөлім — негізгі позициялар мен теорияларға шолу. 2-бөлім — сыни талдау: күшті және әлсіз жақтар. 3-бөлім — балама көзқарастар мен авторлық позиция. Стиль: сыни-аналитикалық.',
  },
  en: {
    overview:    'Section 1 — general background, context and history of the topic. Section 2 — main approaches, trends and current state. Section 3 — future perspectives and development outlook. Style: neutral, informative survey.',
    research:    'Section 1 — problem statement, research objectives and methodology. Section 2 — data analysis, findings and their interpretation. Section 3 — discussion of results, conclusions and practical recommendations. Style: strictly scientific, evidence-based.',
    comparative: 'Section 1 — description of the first compared object/approach/concept (its characteristics and features). Section 2 — description of the second object/approach and comparative analysis by specific criteria. Section 3 — final comparison: similarities, differences, advantages and disadvantages of each. Style: analytical, with clear comparison criteria.',
    critical:    'Section 1 — overview of the main positions, theories and approaches on the topic. Section 2 — critical analysis: identifying strengths, contradictions and key shortcomings. Section 3 — alternative viewpoints and a clearly argued author position. Style: critically analytical, taking a clear stance.',
  },
  es: {
    overview:    'Sección 1 — contexto general e historia del tema. Sección 2 — principales enfoques y estado actual. Sección 3 — perspectivas futuras y tendencias. Estilo: neutral e informativo.',
    research:    'Sección 1 — planteamiento del problema, objetivos y metodología. Sección 2 — análisis de datos y resultados. Sección 3 — discusión, conclusiones y recomendaciones. Estilo: científico, basado en evidencia.',
    comparative: 'Sección 1 — descripción del primer objeto/enfoque comparado. Sección 2 — descripción del segundo enfoque y análisis comparativo. Sección 3 — comparación final: similitudes, diferencias, ventajas y desventajas. Estilo: analítico.',
    critical:    'Sección 1 — revisión de posiciones y teorías principales. Sección 2 — análisis crítico: fortalezas y debilidades. Sección 3 — perspectivas alternativas y posición argumentada. Estilo: crítico-analítico.',
  },
  pt: {
    overview:    'Seção 1 — contexto geral e história do tema. Seção 2 — principais abordagens e estado atual. Seção 3 — perspectivas futuras e tendências. Estilo: neutro e informativo.',
    research:    'Seção 1 — problema, objetivos e metodologia. Seção 2 — análise de dados e resultados. Seção 3 — discussão, conclusões e recomendações. Estilo: científico.',
    comparative: 'Seção 1 — descrição do primeiro objeto/abordagem. Seção 2 — descrição do segundo e análise comparativa. Seção 3 — comparação final: semelhanças, diferenças, vantagens. Estilo: analítico.',
    critical:    'Seção 1 — revisão de posições e teorias. Seção 2 — análise crítica: pontos fortes e fracos. Seção 3 — perspectivas alternativas e posição argumentada. Estilo: crítico-analítico.',
  },
  ar: {
    overview:    'القسم 1 — الخلفية العامة وتاريخ الموضوع. القسم 2 — الاتجاهات الرئيسية والوضع الراهن. القسم 3 — التوجهات المستقبلية. الأسلوب: محايد وإعلامي.',
    research:    'القسم 1 — صياغة المشكلة والمنهجية. القسم 2 — تحليل البيانات والنتائج. القسم 3 — الاستنتاجات والتوصيات. الأسلوب: علمي دقيق.',
    comparative: 'القسم 1 — وصف المقاربة/المفهوم الأول. القسم 2 — وصف الثاني والتحليل المقارن. القسم 3 — المقارنة النهائية: أوجه التشابه والاختلاف والمزايا. الأسلوب: تحليلي.',
    critical:    'القسم 1 — استعراض المواقف والنظريات الرئيسية. القسم 2 — التحليل النقدي: نقاط القوة والضعف. القسم 3 — وجهات النظر البديلة والموقف المُبرهن. الأسلوب: نقدي-تحليلي.',
  },
  fr: {
    overview:    'Section 1 — contexte général et histoire du sujet. Section 2 — principales approches, tendances et état actuel. Section 3 — perspectives futures et développement. Style: neutre et informatif.',
    research:    'Section 1 — formulation du problème, objectifs et méthodologie. Section 2 — analyse des données, résultats et interprétation. Section 3 — discussion des résultats, conclusions et recommandations pratiques. Style: strictement scientifique, basé sur les données.',
    comparative: 'Section 1 — description du premier objet/approche/concept. Section 2 — description du second objet et analyse comparative selon des critères précis. Section 3 — comparaison finale : similitudes, différences, avantages et inconvénients. Style: analytique avec critères clairs.',
    critical:    'Section 1 — présentation des positions, théories et approches principales. Section 2 — analyse critique : points forts, contradictions et lacunes. Section 3 — points de vue alternatifs et position argumentée de l\'auteur. Style: critique-analytique.',
  },
  de: {
    overview:    'Abschnitt 1 — allgemeiner Hintergrund und Geschichte des Themas. Abschnitt 2 — Hauptansätze, Trends und aktueller Stand. Abschnitt 3 — Zukunftsperspektiven und Entwicklungsaussichten. Stil: neutral und informativ.',
    research:    'Abschnitt 1 — Problemstellung, Forschungsziele und Methodik. Abschnitt 2 — Datenanalyse, Ergebnisse und deren Interpretation. Abschnitt 3 — Diskussion der Ergebnisse, Schlussfolgerungen und praktische Empfehlungen. Stil: streng wissenschaftlich, evidenzbasiert.',
    comparative: 'Abschnitt 1 — Beschreibung des ersten verglichenen Objekts/Ansatzes/Konzepts. Abschnitt 2 — Beschreibung des zweiten Objekts und Vergleichsanalyse nach spezifischen Kriterien. Abschnitt 3 — Abschließender Vergleich: Gemeinsamkeiten, Unterschiede, Vor- und Nachteile. Stil: analytisch mit klaren Vergleichskriterien.',
    critical:    'Abschnitt 1 — Überblick über die wichtigsten Positionen, Theorien und Ansätze. Abschnitt 2 — Kritische Analyse: Stärken, Widersprüche und wesentliche Schwächen. Abschnitt 3 — Alternative Standpunkte und klar begründete Autorenposition. Stil: kritisch-analytisch.',
  },
}

const CITATION_GUIDE: Record<Lang, Record<CitationStyle, string>> = {
  ru: {
    gost: 'ВАЖНО ПО ССЫЛКАМ: В тексте статьи после каждого утверждения, основанного на источнике, добавляй внутритекстовую ссылку в квадратных скобках: [1], [2], [1, с. 45] и т.д. Номера должны строго соответствовать нумерации в списке литературы ниже. Каждый источник должен быть упомянут в тексте хотя бы один раз.\nREFERENCES: Оформи 5–8 источников по ГОСТ: Фамилия И.О. Название / И.О. Фамилия. — Город: Издательство, Год. — Страниц с. | ...',
    apa:  'ВАЖНО ПО ССЫЛКАМ: В тексте статьи после каждого утверждения, основанного на источнике, добавляй внутритекстовую ссылку в формате APA: (Фамилия, Год) или (Фамилия, Год, с. 45). Автор и год должны совпадать с соответствующим источником в списке литературы.\nREFERENCES: Оформи 5–8 источников по APA: Lastname, F. M. (Year). Title of work. Publisher. | ...',
    mla:  'ВАЖНО ПО ССЫЛКАМ: В тексте статьи после каждого утверждения, основанного на источнике, добавляй внутритекстовую ссылку в формате MLA: (Фамилия Страница). Автор должен совпадать с соответствующим источником в списке литературы.\nREFERENCES: Оформи 5–8 источников по MLA: Lastname, Firstname. "Title." Journal, vol., no., Year, pp. | ...',
  },
  kz: {
    gost: 'СІЛТЕМЕЛЕР БОЙЫНША МАҢЫЗДЫ: Мақала мәтінінде дереккөзге негізделген әрбір тұжырымнан кейін тік жақшада сілтеме қой: [1], [2], [1, б. 45] т.б. Нөмірлер төмендегі әдебиет тізімімен сәйкес болуы керек.\nREFERENCES: 5–8 дереккөзді ГОСТ бойынша рәсімде: Тегі А.Т. Атауы. — Қ.: Баспа, Жыл. | ...',
    apa:  'СІЛТЕМЕЛЕР БОЙЫНША МАҢЫЗДЫ: Мақала мәтінінде дереккөзге негізделген әрбір тұжырымнан кейін APA форматында сілтеме қой: (Тегі, Жыл). Автор мен жыл әдебиет тізімімен сәйкес болуы керек.\nREFERENCES: 5–8 дереккөзді APA бойынша рәсімде: Lastname, F. (Year). Title. Publisher. | ...',
    mla:  'СІЛТЕМЕЛЕР БОЙЫНША МАҢЫЗДЫ: Мақала мәтінінде дереккөзге негізделген әрбір тұжырымнан кейін MLA форматында сілтеме қой: (Тегі Бет). Автор әдебиет тізімімен сәйкес болуы керек.\nREFERENCES: 5–8 дереккөзді MLA бойынша рәсімде: Lastname, F. "Title." Journal, Year. | ...',
  },
  en: {
    gost: 'IMPORTANT FOR CITATIONS: In the article text, after every statement based on a source, add an in-text citation in square brackets: [1], [2], [1, p. 45], etc. Numbers must strictly match the numbering in the references list below. Every source must be cited at least once in the text.\nREFERENCES: Format 5–8 references using GOST: Lastname I.O. Title. — City: Publisher, Year. — N p. | ...',
    apa:  'IMPORTANT FOR CITATIONS: In the article text, after every statement based on a source, add an in-text citation in APA format: (Lastname, Year) or (Lastname, Year, p. 45). Author and year must match the corresponding entry in the references list.\nREFERENCES: Format 5–8 references using APA 7th ed.: Lastname, F. M. (Year). Title of work. Publisher. https://doi.org/... | ...',
    mla:  'IMPORTANT FOR CITATIONS: In the article text, after every statement based on a source, add an in-text citation in MLA format: (Lastname Page). Author must match the corresponding entry in the references list.\nREFERENCES: Format 5–8 references using MLA 9th ed.: Lastname, Firstname. "Title of Article." Title of Periodical, Day Month Year, Pages. | ...',
  },
  es: {
    gost: 'IMPORTANTE PARA CITAS: En el texto del artículo, tras cada afirmación basada en una fuente, añade una cita en corchetes: [1], [2], [1, p. 45], etc. Los números deben coincidir estrictamente con la numeración de la lista de referencias.\nREFERENCES: Formatea 5–8 referencias estilo ГОСТ: Apellido N. Título. — Ciudad: Editorial, Año. — N p. | ...',
    apa:  'IMPORTANTE PARA CITAS: En el texto del artículo, tras cada afirmación basada en una fuente, añade una cita en formato APA: (Apellido, Año) o (Apellido, Año, p. 45). El autor y el año deben coincidir con la entrada correspondiente en las referencias.\nREFERENCES: Formatea 5–8 referencias según APA 7.ª ed.: Apellido, N. (Año). Título. Editorial. | ...',
    mla:  'IMPORTANTE PARA CITAS: En el texto del artículo, tras cada afirmación basada en una fuente, añade una cita en formato MLA: (Apellido Página). El autor debe coincidir con la entrada correspondiente en las referencias.\nREFERENCES: Formatea 5–8 referencias según MLA 9.ª ed.: Apellido, Nombre. "Título." Revista, vol., núm., Año, pp. | ...',
  },
  pt: {
    gost: 'IMPORTANTE PARA CITAÇÕES: No texto do artigo, após cada afirmação baseada em uma fonte, adicione uma citação entre colchetes: [1], [2], [1, p. 45], etc. Os números devem corresponder estritamente à numeração da lista de referências.\nREFERENCES: Formate 5–8 referências estilo ГОСТ: Sobrenome N. Título. — Cidade: Editora, Ano. — N p. | ...',
    apa:  'IMPORTANTE PARA CITAÇÕES: No texto do artigo, após cada afirmação baseada em uma fonte, adicione uma citação no formato APA: (Sobrenome, Ano) ou (Sobrenome, Ano, p. 45). O autor e o ano devem coincidir com a entrada correspondente nas referências.\nREFERENCES: Formate 5–8 referências segundo APA 7.ª ed.: Sobrenome, N. (Ano). Título. Editora. | ...',
    mla:  'IMPORTANTE PARA CITAÇÕES: No texto do artigo, após cada afirmação baseada em uma fonte, adicione uma citação no formato MLA: (Sobrenome Página). O autor deve coincidir com a entrada correspondente nas referências.\nREFERENCES: Formate 5–8 referências segundo MLA 9.ª ed.: Sobrenome, Nome. "Título." Periódico, vol., n.º, Ano, pp. | ...',
  },
  ar: {
    gost: 'مهم للاستشهادات: في نص المقالة، بعد كل جملة مستندة إلى مصدر، أضف استشهاداً داخلياً بين قوسين معقوفين: [1]، [2]، [1، ص 45] إلخ. يجب أن تتطابق الأرقام تماماً مع ترقيم قائمة المراجع أدناه.\nREFERENCES: نسّق 5–8 مراجع وفق ГОСТ: اللقب، الاسم. العنوان. — المدينة: الناشر، السنة. | ...',
    apa:  'مهم للاستشهادات: في نص المقالة، بعد كل جملة مستندة إلى مصدر، أضف استشهاداً داخلياً بصيغة APA: (اللقب، السنة) أو (اللقب، السنة، ص 45). يجب أن يتطابق المؤلف والسنة مع المدخل المقابل في قائمة المراجع.\nREFERENCES: نسّق 5–8 مراجع وفق APA الإصدار السابع: اللقب، الحرف الأول. (السنة). العنوان. الناشر. | ...',
    mla:  'مهم للاستشهادات: في نص المقالة، بعد كل جملة مستندة إلى مصدر، أضف استشهاداً داخلياً بصيغة MLA: (اللقب الصفحة). يجب أن يتطابق المؤلف مع المدخل المقابل في قائمة المراجع.\nREFERENCES: نسّق 5–8 مراجع وفق MLA الإصدار التاسع: اللقب، الاسم. "عنوان المقالة." المجلة، السنة، الصفحات. | ...',
  },
  fr: {
    gost: 'IMPORTANT POUR LES CITATIONS : Dans le texte de l\'article, après chaque affirmation basée sur une source, ajoutez une citation entre crochets : [1], [2], [1, p. 45], etc. Les numéros doivent correspondre strictement à la numérotation de la liste de références.\nREFERENCES: Formatez 5–8 références selon GOST : Nom P. Titre. — Ville : Éditeur, Année. — N p. | ...',
    apa:  'IMPORTANT POUR LES CITATIONS : Dans le texte de l\'article, après chaque affirmation basée sur une source, ajoutez une citation au format APA : (Nom, Année) ou (Nom, Année, p. 45). L\'auteur et l\'année doivent correspondre à l\'entrée correspondante dans les références.\nREFERENCES: Formatez 5–8 références selon APA 7e éd. : Nom, P. (Année). Titre. Éditeur. https://doi.org/... | ...',
    mla:  'IMPORTANT POUR LES CITATIONS : Dans le texte de l\'article, après chaque affirmation basée sur une source, ajoutez une citation au format MLA : (Nom Page). L\'auteur doit correspondre à l\'entrée correspondante dans les références.\nREFERENCES: Formatez 5–8 références selon MLA 9e éd. : Nom, Prénom. "Titre de l\'article." Titre du périodique, vol., n°, Année, pp. | ...',
  },
  de: {
    gost: 'WICHTIG FÜR ZITATE: Im Artikeltext nach jeder quellengestützten Aussage eine Quellenangabe in eckigen Klammern einfügen: [1], [2], [1, S. 45] usw. Die Nummern müssen strikt der Nummerierung im Literaturverzeichnis entsprechen.\nREFERENCES: Formatieren Sie 5–8 Quellen nach GOST: Nachname V. Titel. — Stadt: Verlag, Jahr. — N S. | ...',
    apa:  'WICHTIG FÜR ZITATE: Im Artikeltext nach jeder quellengestützten Aussage eine Quellenangabe im APA-Format einfügen: (Nachname, Jahr) oder (Nachname, Jahr, S. 45). Autor und Jahr müssen dem entsprechenden Eintrag im Literaturverzeichnis entsprechen.\nREFERENCES: Formatieren Sie 5–8 Quellen nach APA 7. Aufl.: Nachname, V. (Jahr). Titel. Verlag. https://doi.org/... | ...',
    mla:  'WICHTIG FÜR ZITATE: Im Artikeltext nach jeder quellengestützten Aussage eine Quellenangabe im MLA-Format einfügen: (Nachname Seite). Der Autor muss dem entsprechenden Eintrag im Literaturverzeichnis entsprechen.\nREFERENCES: Formatieren Sie 5–8 Quellen nach MLA 9. Aufl.: Nachname, Vorname. "Titel." Zeitschrift, Bd., Nr., Jahr, S. | ...',
  },
}

const SPEC_NAMES: Record<string, Record<Lang, string>> = {
  medicine:    { ru: 'Медицина', kz: 'Медицина', en: 'Medicine', es: 'Medicina', pt: 'Medicina', ar: 'الطب', fr: 'Médecine', de: 'Medizin' },
  economics:   { ru: 'Экономика', kz: 'Экономика', en: 'Economics', es: 'Economía', pt: 'Economia', ar: 'الاقتصاد', fr: 'Économie', de: 'Wirtschaft' },
  law:         { ru: 'Право', kz: 'Құқық', en: 'Law', es: 'Derecho', pt: 'Direito', ar: 'القانون', fr: 'Droit', de: 'Recht' },
  engineering: { ru: 'Инженерия', kz: 'Инженерия', en: 'Engineering', es: 'Ingeniería', pt: 'Engenharia', ar: 'الهندسة', fr: 'Ingénierie', de: 'Ingenieurwesen' },
  psychology:  { ru: 'Психология', kz: 'Психология', en: 'Psychology', es: 'Psicología', pt: 'Psicologia', ar: 'علم النفس', fr: 'Psychologie', de: 'Psychologie' },
  history:     { ru: 'История', kz: 'Тарих', en: 'History', es: 'Historia', pt: 'História', ar: 'التاريخ', fr: 'Histoire', de: 'Geschichte' },
  it:          { ru: 'Информатика и IT', kz: 'IT', en: 'Computer Science & IT', es: 'Informática', pt: 'Informática', ar: 'تقنية المعلومات', fr: 'Informatique', de: 'Informatik' },
  business:    { ru: 'Менеджмент и бизнес', kz: 'Менеджмент', en: 'Business & Management', es: 'Gestión de empresas', pt: 'Gestão de negócios', ar: 'إدارة الأعمال', fr: 'Commerce et gestion', de: 'Wirtschaft und Management' },
  pedagogy:    { ru: 'Педагогика', kz: 'Педагогика', en: 'Education & Pedagogy', es: 'Pedagogía', pt: 'Pedagogia', ar: 'التربية', fr: 'Pédagogie', de: 'Pädagogik' },
  ecology:     { ru: 'Экология', kz: 'Экология', en: 'Ecology', es: 'Ecología', pt: 'Ecologia', ar: 'علم البيئة', fr: 'Écologie', de: 'Ökologie' },
}

const SPEC_HINT: Record<Lang, (name: string) => string> = {
  ru: n => `\nОбласть знаний: ${n}. Используй профессиональную терминологию этой дисциплины, приводи примеры и понятия из данной области.`,
  kz: n => `\nБілім саласы: ${n}. Осы пәннің кәсіби терминологиясын қолдан.`,
  en: n => `\nField of study: ${n}. Use professional terminology of this discipline and provide field-specific examples.`,
  es: n => `\nCampo de estudio: ${n}. Utiliza terminología profesional de esta disciplina y ejemplos del campo.`,
  pt: n => `\nÁrea de estudo: ${n}. Use a terminologia profissional desta disciplina e exemplos da área.`,
  ar: n => `\nمجال الدراسة: ${n}. استخدم المصطلحات المهنية لهذا التخصص وأمثلة من هذا المجال.`,
  fr: n => `\nDomaine d'étude : ${n}. Utilisez la terminologie professionnelle de cette discipline avec des exemples du domaine.`,
  de: n => `\nStudienbereich: ${n}. Verwenden Sie die Fachterminologie dieser Disziplin und fachspezifische Beispiele.`,
}

function getWordRange(wc: number) {
  if (wc <= 1500) return { ru: '1 250–1 500 слов', kz: '1 250–1 500 сөз', en: '1,250–1,500 words', es: '1.250–1.500 palabras', pt: '1.250–1.500 palavras', ar: '1250–1500 كلمة', fr: '1 250–1 500 mots', de: '1.250–1.500 Wörter' }
  if (wc <= 2500) return { ru: '2 250–2 500 слов', kz: '2 250–2 500 сөз', en: '2,250–2,500 words', es: '2.250–2.500 palabras', pt: '2.250–2.500 palavras', ar: '2250–2500 كلمة', fr: '2 250–2 500 mots', de: '2.250–2.500 Wörter' }
  return { ru: '3 000–3 500 слов', kz: '3 000–3 500 сөз', en: '3,000–3,500 words', es: '3.000–3.500 palabras', pt: '3.000–3.500 palavras', ar: '3000–3500 كلمة', fr: '3 000–3 500 mots', de: '3.000–3.500 Wörter' }
}

function buildPrompt(lang: Lang, type: ArticleType, wordCount: number, citationStyle: CitationStyle) {
  const targetWords = wordCount <= 1500 ? 1500 : wordCount <= 2500 ? 2500 : 3500
  const sectionWords = Math.round((targetWords * 0.75) / 3)
  const abstractWords = Math.round(targetWords * 0.07)
  const conclusionWords = Math.round(targetWords * 0.1)
  const refGuide = CITATION_GUIDE[lang][citationStyle]
  const wRange = getWordRange(wordCount)

  const typeGuide = TYPE_STRUCTURE[lang][type]

  if (lang === 'en') {
    return `You are an academic writer. Write a ${TYPE_NAMES.en[type]} article in English (${wRange.en} total) strictly in this format (labels required).

ARTICLE TYPE REQUIREMENTS: ${typeGuide}

TITLE: Full article title
KEYWORDS: word1, word2, word3
ABSTRACT: Abstract text (~${abstractWords} words)
HEADING_1: First section title
CONTENT_1: First section text (~${sectionWords} words, 3 paragraphs)
HEADING_2: Second section title
CONTENT_2: Second section text (~${sectionWords} words, 3 paragraphs)
HEADING_3: Third section title
CONTENT_3: Third section text (~${sectionWords} words, 3 paragraphs)
CONCLUSION: Conclusion text (~${conclusionWords} words)
${refGuide}

No extra text outside this format. Write in plain text only — do not use any markdown (no **, *, #, -, >, etc.).`
  }

  if (lang === 'kz') {
    return `Сен — академиялық автор. ${TYPE_NAMES.kz[type]} мақаланы қазақ тілінде жаз (${wRange.kz}) міндетті түрде осы форматта (белгілер міндетті).

МАҚАЛА ТҮРІНІҢ ТАЛАПТАРЫ: ${typeGuide}

TITLE: Мақаланың толық атауы
KEYWORDS: сөз1, сөз2, сөз3
ABSTRACT: Аннотация мәтіні (~${abstractWords} сөз)
HEADING_1: Бірінші бөлімнің атауы
CONTENT_1: Бірінші бөлімнің мәтіні (~${sectionWords} сөз, 3 абзац)
HEADING_2: Екінші бөлімнің атауы
CONTENT_2: Екінші бөлімнің мәтіні (~${sectionWords} сөз, 3 абзац)
HEADING_3: Үшінші бөлімнің атауы
CONTENT_3: Үшінші бөлімнің мәтіні (~${sectionWords} сөз, 3 абзац)
CONCLUSION: Қорытынды мәтіні (~${conclusionWords} сөз)
${refGuide}

Осы форматтан тыс ешқандай мәтін жазба. Тек қарапайым мәтін — markdown белгілерін қолданба (**, *, #, -, > т.б.).`
  }

  if (lang === 'es') {
    return `Eres un escritor académico. Escribe un artículo ${TYPE_NAMES.es[type]} en español (${wRange.es}) estrictamente en este formato (etiquetas obligatorias).

REQUISITOS DEL TIPO DE ARTÍCULO: ${typeGuide}

TITLE: Título completo del artículo
KEYWORDS: palabra1, palabra2, palabra3
ABSTRACT: Texto del resumen (~${abstractWords} palabras)
HEADING_1: Título de la primera sección
CONTENT_1: Texto de la primera sección (~${sectionWords} palabras, 3 párrafos)
HEADING_2: Título de la segunda sección
CONTENT_2: Texto de la segunda sección (~${sectionWords} palabras, 3 párrafos)
HEADING_3: Título de la tercera sección
CONTENT_3: Texto de la tercera sección (~${sectionWords} palabras, 3 párrafos)
CONCLUSION: Texto de conclusión (~${conclusionWords} palabras)
${refGuide}

Sin texto adicional fuera de este formato. Solo texto plano — sin markdown (sin **, *, #, -, >, etc.).`
  }

  if (lang === 'pt') {
    return `Você é um escritor acadêmico. Escreva um artigo ${TYPE_NAMES.pt[type]} em português (${wRange.pt}) estritamente neste formato (rótulos obrigatórios).

REQUISITOS DO TIPO DE ARTIGO: ${typeGuide}

TITLE: Título completo do artigo
KEYWORDS: palavra1, palavra2, palavra3
ABSTRACT: Texto do resumo (~${abstractWords} palavras)
HEADING_1: Título da primeira seção
CONTENT_1: Texto da primeira seção (~${sectionWords} palavras, 3 parágrafos)
HEADING_2: Título da segunda seção
CONTENT_2: Texto da segunda seção (~${sectionWords} palavras, 3 parágrafos)
HEADING_3: Título da terceira seção
CONTENT_3: Texto da terceira seção (~${sectionWords} palavras, 3 parágrafos)
CONCLUSION: Texto de conclusão (~${conclusionWords} palavras)
${refGuide}

Sem texto adicional fora deste formato. Apenas texto simples — sem markdown (sem **, *, #, -, >, etc.).`
  }

  if (lang === 'ar') {
    return `أنت كاتب أكاديمي. اكتب مقالة ${TYPE_NAMES.ar[type]} باللغة العربية (${wRange.ar}) بهذا التنسيق بالضبط (التسميات إلزامية).

متطلبات نوع المقالة: ${typeGuide}

TITLE: العنوان الكامل للمقالة
KEYWORDS: كلمة1، كلمة2، كلمة3
ABSTRACT: نص الملخص (~${abstractWords} كلمة)
HEADING_1: عنوان القسم الأول
CONTENT_1: نص القسم الأول (~${sectionWords} كلمة، 3 فقرات)
HEADING_2: عنوان القسم الثاني
CONTENT_2: نص القسم الثاني (~${sectionWords} كلمة، 3 فقرات)
HEADING_3: عنوان القسم الثالث
CONTENT_3: نص القسم الثالث (~${sectionWords} كلمة، 3 فقرات)
CONCLUSION: نص الخاتمة (~${conclusionWords} كلمة)
${refGuide}

لا نص إضافي خارج هذا التنسيق. نص عادي فقط — بدون markdown (بدون ** أو * أو # أو - أو > إلخ).`
  }

  if (lang === 'fr') {
    return `Vous êtes un rédacteur académique. Écrivez un article ${TYPE_NAMES.fr[type]} en français (${wRange.fr}) strictement dans ce format (étiquettes obligatoires).

EXIGENCES DU TYPE D'ARTICLE : ${typeGuide}

TITLE: Titre complet de l'article
KEYWORDS: mot1, mot2, mot3
ABSTRACT: Texte du résumé (~${abstractWords} mots)
HEADING_1: Titre de la première section
CONTENT_1: Texte de la première section (~${sectionWords} mots, 3 paragraphes)
HEADING_2: Titre de la deuxième section
CONTENT_2: Texte de la deuxième section (~${sectionWords} mots, 3 paragraphes)
HEADING_3: Titre de la troisième section
CONTENT_3: Texte de la troisième section (~${sectionWords} mots, 3 paragraphes)
CONCLUSION: Texte de la conclusion (~${conclusionWords} mots)
${refGuide}

Aucun texte supplémentaire en dehors de ce format. Texte brut uniquement — sans markdown (sans **, *, #, -, >, etc.).`
  }

  if (lang === 'de') {
    return `Sie sind ein akademischer Autor. Schreiben Sie einen ${TYPE_NAMES.de[type]} Artikel auf Deutsch (${wRange.de}) strikt in diesem Format (Beschriftungen erforderlich).

ANFORDERUNGEN AN DEN ARTIKELTYP: ${typeGuide}

TITLE: Vollständiger Artikeltitel
KEYWORDS: Wort1, Wort2, Wort3
ABSTRACT: Zusammenfassungstext (~${abstractWords} Wörter)
HEADING_1: Titel des ersten Abschnitts
CONTENT_1: Text des ersten Abschnitts (~${sectionWords} Wörter, 3 Absätze)
HEADING_2: Titel des zweiten Abschnitts
CONTENT_2: Text des zweiten Abschnitts (~${sectionWords} Wörter, 3 Absätze)
HEADING_3: Titel des dritten Abschnitts
CONTENT_3: Text des dritten Abschnitts (~${sectionWords} Wörter, 3 Absätze)
CONCLUSION: Fazittext (~${conclusionWords} Wörter)
${refGuide}

Kein zusätzlicher Text außerhalb dieses Formats. Nur reiner Text — kein Markdown (kein **, *, #, -, >, usw.).`
  }

  return `Ты — академический автор. Напиши ${TYPE_NAMES.ru[type]} статью на русском языке (${wRange.ru}) строго в следующем формате (метки обязательны).

ТРЕБОВАНИЯ К ТИПУ СТАТЬИ: ${typeGuide}

TITLE: Полное название статьи
KEYWORDS: слово1, слово2, слово3
ABSTRACT: Текст аннотации (~${abstractWords} слов)
HEADING_1: Название первого раздела
CONTENT_1: Текст первого раздела (~${sectionWords} слов, 3 абзаца)
HEADING_2: Название второго раздела
CONTENT_2: Текст второго раздела (~${sectionWords} слов, 3 абзаца)
HEADING_3: Название третьего раздела
CONTENT_3: Текст третьего раздела (~${sectionWords} слов, 3 абзаца)
CONCLUSION: Текст заключения (~${conclusionWords} слов)
${refGuide}

Никаких лишних слов кроме этого формата. Пиши чистым текстом — никакой markdown-разметки (никаких **, *, #, -, > и т.п.).`
}

function parseArticle(raw: string, topic: string, type: ArticleType) {
  const get = (key: string) => {
    const match = raw.match(new RegExp(`${key}:\\s*([\\s\\S]*?)(?=\\n[A-Z][A-Z_0-9]*:|$)`))
    return match ? match[1].trim() : ''
  }

  const sections: ArticleSection[] = [
    { heading: get('HEADING_1'), content: get('CONTENT_1') },
    { heading: get('HEADING_2'), content: get('CONTENT_2') },
    { heading: get('HEADING_3'), content: get('CONTENT_3') },
  ].filter(s => s.heading && s.content)

  const allText = [get('ABSTRACT'), ...sections.map(s => s.content), get('CONCLUSION')].join(' ')
  const wordCount = allText.split(/\s+/).filter(Boolean).length

  return {
    title: get('TITLE') || topic,
    topic,
    type,
    abstract: get('ABSTRACT') || null,
    keywords: get('KEYWORDS').split(',').map(k => k.trim()).filter(Boolean),
    content: sections,
    conclusion: get('CONCLUSION') || null,
    refs: get('REFERENCES').split('|').map(r => r.trim()).filter(Boolean),
    word_count: wordCount,
    is_public: false,
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles').select('*').eq('id', user.id).single() as { data: any, error: any }

    if (profileError || !profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Auto-downgrade if paid plan expired
    if (profile.plan !== 'free' && profile.plan_expires_at) {
      if (new Date(profile.plan_expires_at) < new Date()) {
        return NextResponse.json({ error: 'PLAN_EXPIRED', needsUpgrade: true }, { status: 402 })
      }
    }

    const limit = PLAN_LIMITS[profile.plan as keyof typeof PLAN_LIMITS]
    const usedThisMonth = new Date(profile.articles_reset_at) <= new Date()
      ? 0
      : profile.articles_used_this_month
    if (limit !== -1 && usedThisMonth >= limit) {
      return NextResponse.json({ error: 'Лимит статей исчерпан', plan: profile.plan, limit, used: usedThisMonth }, { status: 429 })
    }

    const { topic, type, lang = 'ru', wordCount = 1500, citationStyle = 'gost', specialty = '' }: {
      topic: string
      type: ArticleType
      lang: Lang
      wordCount: number
      citationStyle: CitationStyle
      specialty: string
    } = await request.json()

    if (!topic?.trim() || !type) {
      return NextResponse.json({ error: 'Topic and type are required' }, { status: 400 })
    }
    if (topic.length > 500) {
      return NextResponse.json({ error: 'Topic too long (max 500 characters)' }, { status: 400 })
    }

    // Enforce per-plan word count limits
    const PLAN_MAX_WORDS: Record<string, number> = { free: 1500, basic: 2500, student: 3100, pro: 3100 }
    const planMaxWords = PLAN_MAX_WORDS[profile.plan as string] ?? 1500
    const allowedCounts = ([1500, 2500, 3100] as const).filter(w => w <= planMaxWords)
    const validWordCount: 1500 | 2500 | 3100 =
      (allowedCounts as number[]).includes(wordCount)
        ? (wordCount as 1500 | 2500 | 3100)
        : allowedCounts[allowedCounts.length - 1]

    const validLang: Lang = ['ru', 'kz', 'en', 'es', 'pt', 'ar', 'fr', 'de'].includes(lang) ? lang as Lang : 'ru'
    const validCitation: CitationStyle = ['gost', 'apa', 'mla'].includes(citationStyle) ? citationStyle as CitationStyle : 'gost'

    const specName = specialty && SPEC_NAMES[specialty] ? SPEC_NAMES[specialty][validLang] ?? '' : ''
    const specSuffix = specName ? SPEC_HINT[validLang](specName) : ''

    // Fetch real scientific sources in parallel before calling Claude
    const sourcePapers = await fetchScientificSources(topic).catch(() => [])
    const sourcesContext = formatSourcesForPrompt(sourcePapers)

    const topicInstruction =
      validLang === 'en' ? `Write a ${TYPE_NAMES.en[type]} article in English on the topic: ${topic}. IMPORTANT: Write the entire article in English regardless of the language in which the topic was provided.${specSuffix}` :
      validLang === 'kz' ? `Тақырып бойынша ${TYPE_NAMES.kz[type]} мақаланы қазақ тілінде жаз: ${topic}. МАҢЫЗДЫ: Тақырып қандай тілде берілгеніне қарамастан, бүкіл мақаланы қазақ тілінде жаз.${specSuffix}` :
      validLang === 'es' ? `Escribe un artículo ${TYPE_NAMES.es[type]} en español sobre el tema: ${topic}. IMPORTANTE: Escribe todo el artículo en español, independientemente del idioma en que se proporcionó el tema.${specSuffix}` :
      validLang === 'pt' ? `Escreva um artigo ${TYPE_NAMES.pt[type]} em português sobre o tema: ${topic}. IMPORTANTE: Escreva o artigo inteiro em português, independentemente do idioma em que o tema foi fornecido.${specSuffix}` :
      validLang === 'ar' ? `اكتب مقالة ${TYPE_NAMES.ar[type]} باللغة العربية حول موضوع: ${topic}. مهم: اكتب المقالة كاملة باللغة العربية بغض النظر عن اللغة التي قُدِّم بها الموضوع.${specSuffix}` :
      validLang === 'fr' ? `Rédigez un article ${TYPE_NAMES.fr[type]} en français sur le sujet : ${topic}. IMPORTANT : Rédigez l'intégralité de l'article en français, quelle que soit la langue dans laquelle le sujet a été fourni.${specSuffix}` :
      validLang === 'de' ? `Schreiben Sie einen ${TYPE_NAMES.de[type]} Artikel auf Deutsch zum Thema: ${topic}. WICHTIG: Schreiben Sie den gesamten Artikel auf Deutsch, unabhängig von der Sprache, in der das Thema angegeben wurde.${specSuffix}` :
      `Напиши ${TYPE_NAMES.ru[type]} статью на русском языке на тему: ${topic}. ВАЖНО: Пиши всю статью на русском языке, независимо от того, на каком языке указана тема.${specSuffix}`

    const userMessage = sourcesContext
      ? `${sourcesContext}${topicInstruction}\n\nIMPORTANT: Integrate the scientific sources above into the article body. Cite them by number [1], [2], etc. in the text, and include them in the REFERENCES section using the required citation style.`
      : topicInstruction

    const message = await anthropic.messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: 8192,
      system: buildPrompt(validLang, type, validWordCount, validCitation),
      messages: [{ role: 'user', content: userMessage }],
    })

    const raw = message.content.find(b => b.type === 'text')?.text ?? ''
    if (!raw) throw new Error('Empty response from Claude')

    const parsed = parseArticle(raw, topic, type)

    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    )
    const { data: article, error: insertError } = await admin
      .from('articles')
      .insert({ ...parsed, user_id: user.id } as any)
      .select()
      .single()

    if (insertError) throw insertError

    const { data: newUsed, error: quotaError } = await admin.rpc('consume_article_quota', {
      p_user_id: user.id,
    })

    if (quotaError || newUsed === null) {
      const { error: cleanupError } = await admin.from('articles').delete().eq('id', article.id)
      if (cleanupError) console.error('[api/generate] Failed to remove uncharged article', cleanupError)
      console.error('[api/generate] Failed to consume article quota', quotaError ?? 'Profile not found')
      return NextResponse.json({ error: 'GENERATION_FAILED' }, { status: 500 })
    }

    if (newUsed < 0) {
      const { error: cleanupError } = await admin.from('articles').delete().eq('id', article.id)
      if (cleanupError) console.error('[api/generate] Failed to remove over-limit article', cleanupError)
      return NextResponse.json({
        error: 'Лимит статей исчерпан',
        plan: profile.plan,
        limit,
        used: Math.abs(newUsed),
      }, { status: 429 })
    }

    // Send email notification when limit is nearly reached
    const limit2 = PLAN_LIMITS[profile.plan as keyof typeof PLAN_LIMITS]
    if (limit2 !== -1 && user.email) {
      const remaining = limit2 - newUsed
      if (remaining === 1 || remaining === 2) {
        // fire-and-forget, don't await
        fetch(`${request.nextUrl.origin}/api/notify-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: request.headers.get('cookie') || '' },
          body: JSON.stringify({ type: 'limit_warning', data: { remaining } }),
        }).catch(() => {})
      } else if (remaining === 0) {
        fetch(`${request.nextUrl.origin}/api/notify-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: request.headers.get('cookie') || '' },
          body: JSON.stringify({ type: 'limit_zero' }),
        }).catch(() => {})
      }
    }

    return NextResponse.json({ article, used: newUsed })
  } catch (error: unknown) {
    console.error('[api/generate] Request failed', error)
    const isProviderError = error instanceof Anthropic.APIError
    return NextResponse.json(
      { error: isProviderError ? 'AI_SERVICE_ERROR' : 'GENERATION_FAILED' },
      { status: isProviderError ? 502 : 500 },
    )
  }
}
