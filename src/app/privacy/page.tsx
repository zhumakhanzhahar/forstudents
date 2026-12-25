// @ts-nocheck
'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useLang } from '@/lib/LanguageContext'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import { createClient } from '@/lib/supabase'

const privacyT = {
  ru: {
    badge: 'Юридический документ',
    title: 'Политика конфиденциальности',
    subtitle: 'Как ForStudents собирает, использует и защищает ваши данные',
    updated: 'Последнее обновление: 20 июня 2026 г.',
    nav: { home: 'Главная', pricing: 'Цены', faq: 'FAQ', login: 'Войти', dashboard: 'Личный кабинет', start: 'Начать бесплатно' },
    footerCopy: '© 2026 ForStudents. Все права защищены.',
    ctaTitle: 'Вопросы о конфиденциальности?',
    ctaDesc: 'Напишите нам — ответим в течение 24 часов.',
    sections: [
      { title: '1. Какие данные мы собираем', items: ['Адрес электронной почты — используется для регистрации и входа в аккаунт.', 'Имя пользователя — указывается при регистрации по желанию.', 'Данные об использовании сервиса — темы сгенерированных статей, количество генераций, выбранный язык.', 'Технические данные — IP-адрес, тип браузера, операционная система, время посещения (автоматически через Vercel Analytics).', 'Платёжные данные — обрабатываются исключительно платёжными системами Stripe, LemonSqueezy или Kaspi Pay. ForStudents не хранит данные банковских карт.'] },
      { title: '2. Как мы используем ваши данные', items: ['Для предоставления доступа к сервису и аутентификации пользователя.', 'Для отправки технических уведомлений, связанных с работой аккаунта.', 'Для улучшения качества платформы и персонализации опыта (например, запоминание выбранного языка).', 'Для выполнения юридических обязательств в соответствии с законодательством Республики Казахстан.', 'Мы не продаём ваши данные третьим лицам и не используем их в рекламных целях.'] },
      { title: '3. Хранение данных', items: ['Данные хранятся на защищённых серверах Supabase (AWS, ЕС) в соответствии с требованиями GDPR.', 'Данные аккаунта хранятся до момента удаления аккаунта пользователем.', 'Технические логи хранятся не более 90 дней.', 'При удалении аккаунта все персональные данные удаляются в течение 30 дней.'] },
      { title: '4. Передача данных третьим лицам', items: ['Supabase — хранение базы данных и аутентификация.', 'Vercel — хостинг платформы и технические логи.', 'Stripe / LemonSqueezy / Kaspi Pay — обработка платежей.', 'Мы передаём минимально необходимые данные и только проверенным партнёрам, соблюдающим стандарты защиты данных.', 'Мы не передаём данные государственным органам, кроме случаев, предусмотренных законом.'] },
      { title: '5. Файлы cookie', items: ['Мы используем необходимые cookies для аутентификации (сессионный токен Supabase).', 'Cookies предпочтений сохраняют выбранный язык и тему интерфейса.', 'Мы не используем рекламные или отслеживающие cookies третьих сторон.', 'Вы можете отключить cookies в настройках браузера, однако это может нарушить работу сервиса.'] },
      { title: '6. Права пользователя', items: ['Право на доступ — вы можете запросить список хранимых данных через email.', 'Право на исправление — вы можете обновить данные профиля в настройках аккаунта.', 'Право на удаление — вы можете удалить аккаунт и все связанные данные в настройках.', 'Право на экспорт — вы можете запросить копию своих данных, написав на zhumakhan2323@gmail.com.', 'Право на отзыв согласия — вы можете отозвать согласие на обработку данных, удалив аккаунт.'] },
      { title: '7. Безопасность данных', items: ['Все соединения защищены протоколом HTTPS/TLS.', 'Пароли не хранятся в открытом виде — используется защищённая аутентификация Supabase Auth.', 'Доступ к базе данных ограничен и защищён Row Level Security (RLS).', 'Мы регулярно проводим проверку безопасности и устраняем уязвимости.'] },
      { title: '8. Изменения политики', items: ['Мы вправе обновлять настоящую Политику конфиденциальности в одностороннем порядке.', 'При существенных изменениях пользователи уведомляются по email не менее чем за 7 дней.', 'Актуальная версия всегда доступна на странице https://www.forstudents.online/privacy.'] },
      { title: '9. Контакт', items: ['По всем вопросам, связанным с обработкой персональных данных, обращайтесь:', 'Email: zhumakhan2323@gmail.com', 'Адрес: Казахстан, г. Шымкент, ул. Казиева, офис 1728', 'БИН: 920425300171'] },
    ],
  },
  kz: {
    badge: 'Заң құжаты',
    title: 'Құпиялылық саясаты',
    subtitle: 'ForStudents сіздің деректеріңізді қалай жинайды, пайдаланады және қорғайды',
    updated: 'Соңғы жаңарту: 2026 жылғы 20 маусым.',
    nav: { home: 'Басты бет', pricing: 'Бағалар', faq: 'FAQ', login: 'Кіру', dashboard: 'Жеке кабинет', start: 'Тегін бастау' },
    footerCopy: '© 2026 ForStudents. Барлық құқықтар қорғалған.',
    ctaTitle: 'Құпиялылық бойынша сұрақтарыңыз бар ма?',
    ctaDesc: 'Бізге жазыңыз — 24 сағат ішінде жауап береміз.',
    sections: [
      { title: '1. Біз қандай деректер жинаймыз', items: ['Электрондық пошта мекенжайы — аккаунтты тіркеу және кіру үшін пайдаланылады.', 'Пайдаланушы аты — тіркелу кезінде өз қалауы бойынша көрсетіледі.', 'Сервисті пайдалану деректері — жасалған мақалалардың тақырыптары, генерациялар саны, таңдалған тіл.', 'Техникалық деректер — IP-мекенжай, браузер түрі, операциялық жүйе, кіру уақыты.', 'Төлем деректері — Stripe, LemonSqueezy немесе Kaspi Pay арқылы өңделеді. ForStudents банк картасының деректерін сақтамайды.'] },
      { title: '2. Деректеріңізді қалай пайдаланамыз', items: ['Сервиске қол жеткізуді қамтамасыз ету және пайдаланушыны аутентификациялау үшін.', 'Аккаунттың жұмысына қатысты техникалық хабарламалар жіберу үшін.', 'Платформа сапасын жақсарту және тәжірибені жекелендіру үшін.', 'Қазақстан Республикасының заңнамасына сәйкес заңды міндеттемелерді орындау үшін.', 'Біз деректеріңізді үшінші тұлғаларға сатпаймыз және жарнамалық мақсатта пайдаланбаймыз.'] },
      { title: '3. Деректерді сақтау', items: ['Деректер GDPR талаптарына сәйкес Supabase (AWS, ЕО) қауіпсіз серверлерінде сақталады.', 'Аккаунт деректері пайдаланушы аккаунтты жойғанға дейін сақталады.', 'Техникалық журналдар 90 күннен аспайтын мерзімде сақталады.', 'Аккаунтты жою кезінде барлық жеке деректер 30 күн ішінде жойылады.'] },
      { title: '4. Деректерді үшінші тұлғаларға беру', items: ['Supabase — дерекқорды сақтау және аутентификация.', 'Vercel — платформаны орналастыру және техникалық журналдар.', 'Stripe / LemonSqueezy / Kaspi Pay — төлемдерді өңдеу.', 'Біз деректердің минималды мөлшерін ғана беріп, деректерді қорғау стандарттарын сақтайтын тексерілген серіктестерге жолдаймыз.'] },
      { title: '5. Cookie файлдары', items: ['Аутентификация үшін қажетті cookie файлдарын пайдаланамыз (Supabase сессия токені).', 'Артықшылық cookie файлдары таңдалған тіл мен интерфейс тақырыбын сақтайды.', 'Үшінші тараптың жарнамалық немесе бақылаушы cookie файлдарын пайдаланбаймыз.'] },
      { title: '6. Пайдаланушының құқықтары', items: ['Қол жеткізу құқығы — сақталған деректер тізімін email арқылы сұрата аласыз.', 'Түзету құқығы — профиль деректерін аккаунт параметрлерінде жаңарта аласыз.', 'Жою құқығы — аккаунт пен барлық деректерді параметрлерде жоя аласыз.', 'Экспорт құқығы — zhumakhan2323@gmail.com мекенжайына жазу арқылы деректер көшірмесін сұрата аласыз.'] },
      { title: '7. Деректер қауіпсіздігі', items: ['Барлық қосылымдар HTTPS/TLS протоколымен қорғалған.', 'Құпия сөздер ашық түрде сақталмайды — Supabase Auth қорғалған аутентификациясы пайдаланылады.', 'Дерекқорға қол жеткізу Row Level Security (RLS) арқылы шектелген.'] },
      { title: '8. Саясатты өзгерту', items: ['Біз осы Құпиялылық саясатын біржақты тәртіппен жаңарту құқығын сақтаймыз.', 'Елеулі өзгерістер болған жағдайда пайдаланушылар кемінде 7 күн бұрын email арқылы хабарландырылады.', 'Ағымдағы нұсқа https://www.forstudents.online/privacy бетінде қолжетімді.'] },
      { title: '9. Байланыс', items: ['Жеке деректерді өңдеуге қатысты барлық сұрақтар бойынша хабарласыңыз:', 'Email: zhumakhan2323@gmail.com', 'Мекенжайы: Қазақстан, Шымкент қ., Қазиев к-сі, 1728 кеңсе', 'БСН: 920425300171'] },
    ],
  },
  en: {
    badge: 'Legal Document',
    title: 'Privacy Policy',
    subtitle: 'How ForStudents collects, uses and protects your data',
    updated: 'Last updated: June 20, 2026.',
    nav: { home: 'Home', pricing: 'Pricing', faq: 'FAQ', login: 'Log in', dashboard: 'Dashboard', start: 'Start free' },
    footerCopy: '© 2026 ForStudents. All rights reserved.',
    ctaTitle: 'Questions about privacy?',
    ctaDesc: 'Write to us — we respond within 24 hours.',
    sections: [
      { title: '1. Data We Collect', items: ['Email address — used for account registration and login.', 'Username — provided optionally at registration.', 'Usage data — topics of generated articles, number of generations, selected language.', 'Technical data — IP address, browser type, OS, visit time (automatically via Vercel Analytics).', 'Payment data — processed exclusively by Stripe, LemonSqueezy, or Kaspi Pay. ForStudents does not store card data.'] },
      { title: '2. How We Use Your Data', items: ['To provide access to the service and authenticate users.', 'To send technical notifications related to account activity.', 'To improve platform quality and personalize the experience (e.g., remembering language preference).', 'To fulfill legal obligations under the laws of the Republic of Kazakhstan.', 'We do not sell your data to third parties or use it for advertising.'] },
      { title: '3. Data Storage', items: ['Data is stored on secure Supabase servers (AWS, EU) in compliance with GDPR.', 'Account data is retained until the user deletes their account.', 'Technical logs are retained for no more than 90 days.', 'Upon account deletion, all personal data is removed within 30 days.'] },
      { title: '4. Third-Party Data Sharing', items: ['Supabase — database storage and authentication.', 'Vercel — platform hosting and technical logs.', 'Stripe / LemonSqueezy / Kaspi Pay — payment processing.', 'We share only the minimum necessary data with verified partners who comply with data protection standards.', 'We do not share data with government authorities except as required by law.'] },
      { title: '5. Cookies', items: ['We use necessary cookies for authentication (Supabase session token).', 'Preference cookies store your selected language and UI theme.', 'We do not use third-party advertising or tracking cookies.', 'You may disable cookies in your browser settings, though this may affect service functionality.'] },
      { title: '6. User Rights', items: ['Right of access — you may request a list of stored data via email.', 'Right of correction — you may update profile data in account settings.', 'Right of deletion — you may delete your account and all related data in settings.', 'Right of export — you may request a copy of your data by emailing zhumakhan2323@gmail.com.', 'Right to withdraw consent — you may withdraw consent by deleting your account.'] },
      { title: '7. Data Security', items: ['All connections are secured with HTTPS/TLS.', 'Passwords are never stored in plain text — Supabase Auth is used for secure authentication.', 'Database access is restricted and protected by Row Level Security (RLS).', 'We conduct regular security reviews and promptly address vulnerabilities.'] },
      { title: '8. Policy Changes', items: ['We may update this Privacy Policy unilaterally.', 'For significant changes, users will be notified by email at least 7 days in advance.', 'The current version is always available at https://www.forstudents.online/privacy.'] },
      { title: '9. Contact', items: ['For all questions related to personal data processing:', 'Email: zhumakhan2323@gmail.com', 'Address: Kazakhstan, Shymkent, Kaziyeva St., Office 1728', 'BIN: 920425300171'] },
    ],
  },
  es: {
    badge: 'Documento legal',
    title: 'Política de privacidad',
    subtitle: 'Cómo ForStudents recopila, usa y protege sus datos',
    updated: 'Última actualización: 20 de junio de 2026.',
    nav: { home: 'Inicio', pricing: 'Precios', faq: 'FAQ', login: 'Iniciar sesión', dashboard: 'Mi panel', start: 'Empezar gratis' },
    footerCopy: '© 2026 ForStudents. Todos los derechos reservados.',
    ctaTitle: '¿Preguntas sobre privacidad?',
    ctaDesc: 'Escríbanos — respondemos en 24 horas.',
    sections: [
      { title: '1. Datos que recopilamos', items: ['Dirección de correo electrónico — para registro e inicio de sesión.', 'Nombre de usuario — proporcionado opcionalmente al registrarse.', 'Datos de uso — temas de artículos generados, número de generaciones, idioma seleccionado.', 'Datos técnicos — dirección IP, tipo de navegador, SO, hora de visita.', 'Datos de pago — procesados exclusivamente por Stripe, LemonSqueezy o Kaspi Pay. ForStudents no almacena datos de tarjetas.'] },
      { title: '2. Cómo usamos sus datos', items: ['Para proporcionar acceso al servicio y autenticar usuarios.', 'Para enviar notificaciones técnicas relacionadas con la cuenta.', 'Para mejorar la plataforma y personalizar la experiencia.', 'Para cumplir obligaciones legales conforme a la legislación de la República de Kazajistán.', 'No vendemos sus datos a terceros ni los usamos con fines publicitarios.'] },
      { title: '3. Almacenamiento de datos', items: ['Los datos se almacenan en servidores seguros de Supabase (AWS, UE) conforme al RGPD.', 'Los datos de cuenta se conservan hasta que el usuario elimina su cuenta.', 'Los registros técnicos se conservan no más de 90 días.', 'Al eliminar la cuenta, todos los datos personales se eliminan en 30 días.'] },
      { title: '4. Compartir datos con terceros', items: ['Supabase — almacenamiento de base de datos y autenticación.', 'Vercel — alojamiento de la plataforma y registros técnicos.', 'Stripe / LemonSqueezy / Kaspi Pay — procesamiento de pagos.', 'Compartimos solo los datos mínimos necesarios con socios verificados que cumplen los estándares de protección de datos.'] },
      { title: '5. Cookies', items: ['Usamos cookies necesarias para la autenticación (token de sesión de Supabase).', 'Las cookies de preferencias guardan el idioma y tema de interfaz seleccionados.', 'No usamos cookies publicitarias ni de rastreo de terceros.'] },
      { title: '6. Derechos del usuario', items: ['Derecho de acceso — puede solicitar la lista de datos almacenados por correo.', 'Derecho de rectificación — puede actualizar los datos del perfil en la configuración.', 'Derecho de eliminación — puede eliminar su cuenta y todos los datos en la configuración.', 'Derecho de exportación — puede solicitar una copia de sus datos escribiendo a zhumakhan2323@gmail.com.'] },
      { title: '7. Seguridad de los datos', items: ['Todas las conexiones están protegidas con HTTPS/TLS.', 'Las contraseñas nunca se almacenan en texto plano — se usa Supabase Auth.', 'El acceso a la base de datos está restringido por Row Level Security (RLS).'] },
      { title: '8. Cambios en la política', items: ['Podemos actualizar esta Política de privacidad unilateralmente.', 'Para cambios significativos, los usuarios serán notificados por correo con al menos 7 días de antelación.', 'La versión actual siempre está disponible en https://www.forstudents.online/privacy.'] },
      { title: '9. Contacto', items: ['Para todas las preguntas relacionadas con el procesamiento de datos personales:', 'Email: zhumakhan2323@gmail.com', 'Dirección: Kazakhstan, Shymkent, calle Kaziyeva, oficina 1728', 'BIN: 920425300171'] },
    ],
  },
  pt: {
    badge: 'Documento legal',
    title: 'Política de privacidade',
    subtitle: 'Como a ForStudents coleta, usa e protege seus dados',
    updated: 'Última atualização: 20 de junho de 2026.',
    nav: { home: 'Início', pricing: 'Preços', faq: 'FAQ', login: 'Entrar', dashboard: 'Meu painel', start: 'Começar grátis' },
    footerCopy: '© 2026 ForStudents. Todos os direitos reservados.',
    ctaTitle: 'Dúvidas sobre privacidade?',
    ctaDesc: 'Escreva para nós — respondemos em 24 horas.',
    sections: [
      { title: '1. Dados que coletamos', items: ['Endereço de e-mail — para registro e login na conta.', 'Nome de usuário — fornecido opcionalmente no cadastro.', 'Dados de uso — tópicos de artigos gerados, número de gerações, idioma selecionado.', 'Dados técnicos — endereço IP, tipo de navegador, SO, horário de acesso.', 'Dados de pagamento — processados exclusivamente pelo Stripe, LemonSqueezy ou Kaspi Pay. A ForStudents não armazena dados de cartão.'] },
      { title: '2. Como usamos seus dados', items: ['Para fornecer acesso ao serviço e autenticar usuários.', 'Para enviar notificações técnicas relacionadas à conta.', 'Para melhorar a plataforma e personalizar a experiência.', 'Para cumprir obrigações legais conforme a legislação da República do Cazaquistão.', 'Não vendemos seus dados a terceiros nem os usamos para fins publicitários.'] },
      { title: '3. Armazenamento de dados', items: ['Os dados são armazenados em servidores seguros da Supabase (AWS, UE) em conformidade com o RGPD.', 'Os dados da conta são mantidos até que o usuário exclua sua conta.', 'Os registros técnicos são mantidos por no máximo 90 dias.', 'Ao excluir a conta, todos os dados pessoais são removidos em 30 dias.'] },
      { title: '4. Compartilhamento de dados com terceiros', items: ['Supabase — armazenamento de banco de dados e autenticação.', 'Vercel — hospedagem da plataforma e registros técnicos.', 'Stripe / LemonSqueezy / Kaspi Pay — processamento de pagamentos.', 'Compartilhamos apenas os dados mínimos necessários com parceiros verificados que cumprem os padrões de proteção de dados.'] },
      { title: '5. Cookies', items: ['Usamos cookies necessários para autenticação (token de sessão do Supabase).', 'Cookies de preferências armazenam o idioma e tema da interface selecionados.', 'Não usamos cookies publicitários ou de rastreamento de terceiros.'] },
      { title: '6. Direitos do usuário', items: ['Direito de acesso — você pode solicitar a lista de dados armazenados por e-mail.', 'Direito de correção — você pode atualizar os dados do perfil nas configurações.', 'Direito de exclusão — você pode excluir sua conta e todos os dados nas configurações.', 'Direito de exportação — você pode solicitar uma cópia dos seus dados enviando e-mail para zhumakhan2323@gmail.com.'] },
      { title: '7. Segurança dos dados', items: ['Todas as conexões são protegidas com HTTPS/TLS.', 'As senhas nunca são armazenadas em texto simples — é usado o Supabase Auth.', 'O acesso ao banco de dados é restrito por Row Level Security (RLS).'] },
      { title: '8. Alterações na política', items: ['Podemos atualizar esta Política de privacidade unilateralmente.', 'Para alterações significativas, os usuários serão notificados por e-mail com pelo menos 7 dias de antecedência.', 'A versão atual está sempre disponível em https://www.forstudents.online/privacy.'] },
      { title: '9. Contato', items: ['Para todas as questões relacionadas ao processamento de dados pessoais:', 'E-mail: zhumakhan2323@gmail.com', 'Endereço: Cazaquistão, Shymkent, rua Kaziyeva, escritório 1728', 'BIN: 920425300171'] },
    ],
  },
  ar: {
    badge: 'وثيقة قانونية',
    title: 'سياسة الخصوصية',
    subtitle: 'كيف تجمع ForStudents بياناتك وتستخدمها وتحميها',
    updated: 'آخر تحديث: 20 يونيو 2026.',
    nav: { home: 'الرئيسية', pricing: 'الأسعار', faq: 'FAQ', login: 'تسجيل الدخول', dashboard: 'لوحتي', start: 'ابدأ مجاناً' },
    footerCopy: '© 2026 ForStudents. جميع الحقوق محفوظة.',
    ctaTitle: 'أسئلة حول الخصوصية؟',
    ctaDesc: 'اكتب لنا — نرد خلال 24 ساعة.',
    sections: [
      { title: '1. البيانات التي نجمعها', items: ['عنوان البريد الإلكتروني — للتسجيل وتسجيل الدخول.', 'اسم المستخدم — يُقدَّم اختيارياً عند التسجيل.', 'بيانات الاستخدام — مواضيع المقالات المُنشأة، عدد عمليات الإنشاء، اللغة المختارة.', 'البيانات التقنية — عنوان IP، نوع المتصفح، نظام التشغيل، وقت الزيارة.', 'بيانات الدفع — تُعالَج حصراً من قِبَل Stripe أو LemonSqueezy أو Kaspi Pay. لا تخزّن ForStudents بيانات البطاقات المصرفية.'] },
      { title: '2. كيف نستخدم بياناتك', items: ['لتوفير الوصول إلى الخدمة ومصادقة المستخدمين.', 'لإرسال الإشعارات التقنية المتعلقة بالحساب.', 'لتحسين المنصة وتخصيص التجربة.', 'للوفاء بالالتزامات القانونية وفق قوانين جمهورية كازاخستان.', 'لا نبيع بياناتك لأطراف ثالثة ولا نستخدمها لأغراض إعلانية.'] },
      { title: '3. تخزين البيانات', items: ['تُخزَّن البيانات على خوادم Supabase الآمنة (AWS، الاتحاد الأوروبي) وفقاً للائحة GDPR.', 'تُحتفظ ببيانات الحساب حتى يحذف المستخدم حسابه.', 'تُحتفظ بالسجلات التقنية لمدة لا تتجاوز 90 يوماً.', 'عند حذف الحساب، تُحذف جميع البيانات الشخصية خلال 30 يوماً.'] },
      { title: '4. مشاركة البيانات مع أطراف ثالثة', items: ['Supabase — تخزين قاعدة البيانات والمصادقة.', 'Vercel — استضافة المنصة والسجلات التقنية.', 'Stripe / LemonSqueezy / Kaspi Pay — معالجة المدفوعات.', 'نشارك فقط الحد الأدنى الضروري من البيانات مع شركاء موثوقين يلتزمون بمعايير حماية البيانات.'] },
      { title: '5. ملفات تعريف الارتباط (Cookies)', items: ['نستخدم ملفات تعريف الارتباط الضرورية للمصادقة (رمز جلسة Supabase).', 'تحفظ ملفات تعريف التفضيلات اللغة والثيم المختارَين.', 'لا نستخدم ملفات تعريف إعلانية أو تتبعية من أطراف ثالثة.'] },
      { title: '6. حقوق المستخدم', items: ['حق الوصول — يمكنك طلب قائمة البيانات المخزّنة عبر البريد الإلكتروني.', 'حق التصحيح — يمكنك تحديث بيانات الملف الشخصي في إعدادات الحساب.', 'حق الحذف — يمكنك حذف حسابك وجميع البيانات في الإعدادات.', 'حق التصدير — يمكنك طلب نسخة من بياناتك بإرسال بريد إلى zhumakhan2323@gmail.com.'] },
      { title: '7. أمان البيانات', items: ['جميع الاتصالات محمية بـ HTTPS/TLS.', 'لا تُخزَّن كلمات المرور كنص عادي — يُستخدَم Supabase Auth للمصادقة الآمنة.', 'يقتصر الوصول إلى قاعدة البيانات وفق Row Level Security (RLS).'] },
      { title: '8. تغييرات السياسة', items: ['يحق لنا تحديث سياسة الخصوصية من جانب واحد.', 'في حال التغييرات الجوهرية، يُبلَّغ المستخدمون بالبريد الإلكتروني قبل 7 أيام على الأقل.', 'النسخة الحالية متاحة دائماً على https://www.forstudents.online/privacy.'] },
      { title: '9. التواصل', items: ['لجميع الأسئلة المتعلقة بمعالجة البيانات الشخصية:', 'البريد الإلكتروني: zhumakhan2323@gmail.com', 'العنوان: كازاخستان، شيمكنت، شارع كازييفا، مكتب 1728', 'BIN: 920425300171'] },
    ],
  },
  fr: {
    badge: 'Document légal',
    title: 'Politique de confidentialité',
    subtitle: 'Comment ForStudents collecte, utilise et protège vos données',
    updated: 'Dernière mise à jour : 20 juin 2026.',
    nav: { home: 'Accueil', pricing: 'Tarifs', faq: 'FAQ', login: 'Se connecter', dashboard: 'Mon espace', start: 'Commencer gratuitement' },
    footerCopy: '© 2026 ForStudents. Tous droits réservés.',
    ctaTitle: 'Questions sur la confidentialité ?',
    ctaDesc: 'Écrivez-nous — nous répondons dans les 24 heures.',
    sections: [
      { title: '1. Données collectées', items: ["Adresse e-mail — pour l'inscription et la connexion.", "Nom d'utilisateur — fourni facultativement à l'inscription.", "Données d'utilisation — sujets des articles générés, nombre de générations, langue sélectionnée.", "Données techniques — adresse IP, type de navigateur, OS, heure de visite.", "Données de paiement — traitées exclusivement par Stripe, LemonSqueezy ou Kaspi Pay. ForStudents ne stocke pas les données de carte bancaire."] },
      { title: '2. Utilisation de vos données', items: ["Pour fournir l'accès au service et authentifier les utilisateurs.", 'Pour envoyer des notifications techniques liées au compte.', "Pour améliorer la plateforme et personnaliser l'expérience.", 'Pour respecter les obligations légales conformément à la législation de la République du Kazakhstan.', 'Nous ne vendons pas vos données à des tiers et ne les utilisons pas à des fins publicitaires.'] },
      { title: '3. Stockage des données', items: ['Les données sont stockées sur les serveurs sécurisés de Supabase (AWS, UE) conformément au RGPD.', "Les données du compte sont conservées jusqu'à la suppression par l'utilisateur.", 'Les journaux techniques sont conservés au maximum 90 jours.', 'Lors de la suppression du compte, toutes les données personnelles sont supprimées dans les 30 jours.'] },
      { title: '4. Partage avec des tiers', items: ['Supabase — stockage de la base de données et authentification.', 'Vercel — hébergement de la plateforme et journaux techniques.', 'Stripe / LemonSqueezy / Kaspi Pay — traitement des paiements.', 'Nous partageons uniquement les données minimales nécessaires avec des partenaires vérifiés respectant les normes de protection des données.'] },
      { title: '5. Cookies', items: ["Nous utilisons des cookies nécessaires à l'authentification (jeton de session Supabase).", "Les cookies de préférences enregistrent la langue et le thème d'interface sélectionnés.", "Nous n'utilisons pas de cookies publicitaires ou de suivi tiers."] },
      { title: '6. Droits des utilisateurs', items: ["Droit d'accès — vous pouvez demander la liste des données stockées par e-mail.", 'Droit de rectification — vous pouvez mettre à jour les données du profil dans les paramètres.', 'Droit de suppression — vous pouvez supprimer votre compte et toutes les données dans les paramètres.', "Droit d'exportation — vous pouvez demander une copie de vos données en écrivant à zhumakhan2323@gmail.com."] },
      { title: '7. Sécurité des données', items: ['Toutes les connexions sont sécurisées par HTTPS/TLS.', 'Les mots de passe ne sont jamais stockés en clair — Supabase Auth est utilisé.', "L'accès à la base de données est restreint par Row Level Security (RLS)."] },
      { title: '8. Modifications de la politique', items: ['Nous pouvons mettre à jour cette Politique de confidentialité unilatéralement.', 'Pour les changements importants, les utilisateurs seront notifiés par e-mail au moins 7 jours à l\'avance.', 'La version actuelle est toujours disponible sur https://www.forstudents.online/privacy.'] },
      { title: '9. Contact', items: ['Pour toutes questions relatives au traitement des données personnelles :', 'E-mail : zhumakhan2323@gmail.com', 'Adresse : Kazakhstan, Shymkent, rue Kaziyeva, bureau 1728', 'BIN : 920425300171'] },
    ],
  },
  de: {
    badge: 'Rechtsdokument',
    title: 'Datenschutzerklärung',
    subtitle: 'Wie ForStudents Ihre Daten erfasst, verwendet und schützt',
    updated: 'Zuletzt aktualisiert: 20. Juni 2026.',
    nav: { home: 'Startseite', pricing: 'Preise', faq: 'FAQ', login: 'Anmelden', dashboard: 'Mein Bereich', start: 'Kostenlos starten' },
    footerCopy: '© 2026 ForStudents. Alle Rechte vorbehalten.',
    ctaTitle: 'Fragen zum Datenschutz?',
    ctaDesc: 'Schreiben Sie uns — wir antworten innerhalb von 24 Stunden.',
    sections: [
      { title: '1. Erhobene Daten', items: ['E-Mail-Adresse — für Kontoregistrierung und Anmeldung.', 'Benutzername — optional bei der Registrierung angegeben.', 'Nutzungsdaten — Themen generierter Artikel, Anzahl der Generierungen, gewählte Sprache.', 'Technische Daten — IP-Adresse, Browsertyp, Betriebssystem, Besuchszeit.', 'Zahlungsdaten — ausschließlich von Stripe, LemonSqueezy oder Kaspi Pay verarbeitet. ForStudents speichert keine Kartenrohdaten.'] },
      { title: '2. Verwendung Ihrer Daten', items: ['Zur Bereitstellung des Dienstzugangs und Authentifizierung der Nutzer.', 'Zum Versenden technischer Benachrichtigungen bezüglich des Kontos.', 'Zur Verbesserung der Plattform und Personalisierung des Nutzererlebnisses.', 'Zur Erfüllung rechtlicher Verpflichtungen gemäß den Gesetzen der Republik Kasachstan.', 'Wir verkaufen Ihre Daten nicht an Dritte und verwenden sie nicht für Werbezwecke.'] },
      { title: '3. Datenspeicherung', items: ['Daten werden auf sicheren Supabase-Servern (AWS, EU) gemäß DSGVO gespeichert.', 'Kontodaten werden bis zur Löschung durch den Nutzer aufbewahrt.', 'Technische Protokolle werden maximal 90 Tage aufbewahrt.', 'Bei Kontolöschung werden alle personenbezogenen Daten innerhalb von 30 Tagen gelöscht.'] },
      { title: '4. Datenweitergabe an Dritte', items: ['Supabase — Datenbankspeicherung und Authentifizierung.', 'Vercel — Plattformhosting und technische Protokolle.', 'Stripe / LemonSqueezy / Kaspi Pay — Zahlungsabwicklung.', 'Wir geben nur die minimal erforderlichen Daten an geprüfte Partner weiter, die Datenschutzstandards einhalten.'] },
      { title: '5. Cookies', items: ['Wir verwenden notwendige Cookies zur Authentifizierung (Supabase-Sitzungstoken).', 'Präferenz-Cookies speichern die gewählte Sprache und das UI-Thema.', 'Wir verwenden keine Werbe- oder Tracking-Cookies von Drittanbietern.'] },
      { title: '6. Nutzerrechte', items: ['Auskunftsrecht — Sie können eine Liste der gespeicherten Daten per E-Mail anfordern.', 'Berichtigungsrecht — Sie können Profildaten in den Kontoeinstellungen aktualisieren.', 'Löschungsrecht — Sie können Ihr Konto und alle Daten in den Einstellungen löschen.', 'Exportrecht — Sie können eine Kopie Ihrer Daten unter zhumakhan2323@gmail.com anfordern.'] },
      { title: '7. Datensicherheit', items: ['Alle Verbindungen sind mit HTTPS/TLS gesichert.', 'Passwörter werden nie im Klartext gespeichert — Supabase Auth wird verwendet.', 'Der Datenbankzugriff ist durch Row Level Security (RLS) eingeschränkt.'] },
      { title: '8. Änderungen der Richtlinie', items: ['Wir können diese Datenschutzerklärung einseitig aktualisieren.', 'Bei wesentlichen Änderungen werden Nutzer mindestens 7 Tage im Voraus per E-Mail benachrichtigt.', 'Die aktuelle Version ist immer unter https://www.forstudents.online/privacy verfügbar.'] },
      { title: '9. Kontakt', items: ['Für alle Fragen zur Verarbeitung personenbezogener Daten:', 'E-Mail: zhumakhan2323@gmail.com', 'Adresse: Kasachstan, Shymkent, Kaziyeva-Str., Büro 1728', 'BIN: 920425300171'] },
    ],
  },
}

export default function PrivacyPage() {
  const { locale, isDark, theme: c } = useLang()
  const p = privacyT[locale] ?? privacyT.ru
  const isRtl = locale === 'ar'
  const [loggedIn, setLoggedIn] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!data.session))
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll, { passive: true })
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.08 }
    )
    document.querySelectorAll('.g-reveal').forEach(el => obs.observe(el))
    return () => { window.removeEventListener('scroll', onScroll); obs.disconnect() }
  }, [])

  return (
    <main dir={isRtl ? 'rtl' : 'ltr'} style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: c.bg, color: c.text, minHeight: '100vh' }}>
      <style>{`
        .nav-glass { background: rgba(255,255,255,0.95) !important; backdrop-filter: blur(14px); border-bottom: 1px solid rgba(226,232,240,0.8) !important; }
        .nav-dark-glass { background: rgba(15,23,42,0.96) !important; backdrop-filter: blur(14px); border-bottom: 1px solid rgba(255,255,255,0.07) !important; }
        .nav-transparent { background: linear-gradient(140deg, #0f172a 0%, #1e1b4b 100%) !important; border-bottom: 1px solid rgba(255,255,255,0.06) !important; }
        @media (max-width: 600px) {
          .legal-nav-links { display: none !important; }
          .legal-nav { padding: 0 16px !important; }
          .legal-hero { padding: 60px 20px 40px !important; }
          .legal-content { padding: 0 16px 60px !important; }
          .legal-footer { padding: 20px 16px !important; flex-direction: column !important; align-items: center !important; text-align: center !important; }
        }
      `}</style>

      {/* NAV */}
      <nav className={`legal-nav ${scrolled ? (isDark ? 'nav-dark-glass' : 'nav-glass') : 'nav-transparent'}`}
        style={{ position: 'sticky', top: 0, zIndex: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 48px', height: 68, transition: 'all 0.3s ease', gap: 16 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
          <div style={{ width: 34, height: 34, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 17 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: scrolled ? c.text : '#fff' }}>ForStudents</span>
        </Link>
        <div className="legal-nav-links" style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
          <Link href="/" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? c.textMuted : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.home}</Link>
          <Link href="/pricing" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? c.textMuted : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.pricing}</Link>
          <Link href="/faq" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? c.textMuted : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.faq}</Link>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <LanguageSwitcher />
          <Link href={loggedIn ? '/dashboard' : '/auth'}
            style={{ padding: '9px 18px', borderRadius: 9, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 14, whiteSpace: 'nowrap' }}>
            {loggedIn ? `→ ${p.nav.dashboard}` : p.nav.start}
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="legal-hero" style={{ background: 'linear-gradient(140deg, #0f172a 0%, #1e1b4b 50%, #1d4ed8 100%)', padding: '80px 60px 70px', textAlign: 'center' }}>
        <div className="g-fade-down" style={{ display: 'inline-block', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 100, padding: '5px 16px', fontSize: 12, color: 'rgba(255,255,255,0.9)', marginBottom: 20, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          {p.badge}
        </div>
        <h1 style={{ fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 900, color: '#fff', letterSpacing: '-2px', margin: '0 0 16px' }}>
          {p.title.split(' ').map((w, i) => (
            <span key={i} className="g-word" style={{ animationDelay: `${0.05 + i * 0.08}s` }}>{w}</span>
          ))}
        </h1>
        <p className="g-fade-up" style={{ fontSize: 16, color: 'rgba(255,255,255,0.6)', margin: '0 0 12px', animationDelay: '0.35s' }}>{p.subtitle}</p>
        <p className="g-fade-up" style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', margin: 0, animationDelay: '0.45s' }}>{p.updated}</p>
      </section>

      {/* CONTENT */}
      <section className="legal-content" style={{ maxWidth: 780, margin: '0 auto', padding: '60px 24px 80px' }}>
        {p.sections.map((section, si) => (
          <div key={si} className="g-reveal" style={{ marginBottom: 40, transitionDelay: `${si * 0.06}s` }}>
            <h2 style={{ fontSize: 18, fontWeight: 900, color: c.text, marginBottom: 16, paddingBottom: 12, borderBottom: `2px solid ${c.border}` }}>
              {section.title}
            </h2>
            <div style={{ background: c.card, borderRadius: 16, border: `1px solid ${c.border}`, overflow: 'hidden', boxShadow: `0 1px 6px ${c.shadow}` }}>
              {section.items.map((item, ii) => (
                <div key={ii} style={{ padding: '14px 24px', borderBottom: ii < section.items.length - 1 ? `1px solid ${c.border}` : 'none', fontSize: 14, color: c.textMuted, lineHeight: 1.75 }}>
                  {item}
                </div>
              ))}
            </div>
          </div>
        ))}

        <div style={{ background: 'linear-gradient(135deg, #1e1b4b, #2563eb)', borderRadius: 20, padding: '40px 36px', textAlign: 'center', color: '#fff', marginTop: 16 }}>
          <h3 style={{ fontSize: 22, fontWeight: 900, margin: '0 0 10px', letterSpacing: '-0.5px' }}>{p.ctaTitle}</h3>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', margin: '0 0 24px' }}>{p.ctaDesc}</p>
          <a href="mailto:zhumakhan2323@gmail.com"
            style={{ display: 'inline-block', padding: '12px 28px', borderRadius: 10, background: '#fff', color: '#2563eb', fontWeight: 800, fontSize: 14, textDecoration: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.2)' }}>
            zhumakhan2323@gmail.com
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="legal-footer" style={{ borderTop: `1px solid ${c.border}`, padding: '28px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, background: c.card, fontSize: 13 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 13 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, color: c.text }}>ForStudents</span>
        </div>
        <p style={{ color: c.textLight, margin: 0 }}>{p.footerCopy}</p>
        <div style={{ display: 'flex', gap: 20 }}>
          <Link href="/pricing" style={{ color: c.textMuted, textDecoration: 'none' }}>{p.nav.pricing}</Link>
          <Link href="/oferta" style={{ color: c.textMuted, textDecoration: 'none' }}>Оферта</Link>
          <Link href="/privacy" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>Privacy</Link>
          <Link href="/terms" style={{ color: c.textMuted, textDecoration: 'none' }}>Terms</Link>
        </div>
      </footer>
    </main>
  )
}
