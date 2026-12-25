// @ts-nocheck
'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useLang } from '@/lib/LanguageContext'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import { createClient } from '@/lib/supabase'

const termsT = {
  ru: {
    badge: 'Юридический документ',
    title: 'Пользовательское соглашение',
    subtitle: 'Условия использования платформы ForStudents',
    updated: 'Последнее обновление: 20 июня 2026 г.',
    nav: { home: 'Главная', pricing: 'Цены', faq: 'FAQ', login: 'Войти', dashboard: 'Личный кабинет', start: 'Начать бесплатно' },
    footerCopy: '© 2026 ForStudents. Все права защищены.',
    ctaTitle: 'Вопросы по соглашению?',
    ctaDesc: 'Напишите нам — ответим в течение 24 часов.',
    sections: [
      { title: '1. Общие положения', items: ['Настоящее Пользовательское соглашение (далее — «Соглашение») регулирует отношения между ИП ForStudents (БИН: 920425300171, г. Шымкент, ул. Казиева, офис 1728) и пользователем платформы ForStudents.online.', 'Регистрируясь на платформе или используя её, вы подтверждаете, что ознакомились с настоящим Соглашением и принимаете его условия в полном объёме.', 'Если вы не согласны с условиями Соглашения, вы не вправе использовать платформу.', 'Платформа предназначена для лиц старше 13 лет. Если вы младше 18 лет, использование платформы допускается только с согласия родителей или опекунов.'] },
      { title: '2. Регистрация и аккаунт', items: ['Для доступа к функциям платформы необходима регистрация с указанием актуального адреса электронной почты.', 'Вы несёте ответственность за сохранность своих учётных данных и за все действия, совершённые с вашего аккаунта.', 'Запрещается создавать более одного аккаунта на одного пользователя, а также использовать аккаунт третьих лиц.', 'При обнаружении несанкционированного доступа к вашему аккаунту вы обязаны незамедлительно уведомить нас по адресу zhumakhan2323@gmail.com.'] },
      { title: '3. Порядок использования платформы', items: ['Платформа предоставляет инструменты для генерации академических текстов с помощью искусственного интеллекта.', 'Вы вправе использовать сгенерированные материалы в личных учебных целях.', 'Перед сдачей работы на проверку убедитесь в соответствии требованиям вашего учебного заведения.', 'Платформа предоставляет услуги «как есть» (as is) без гарантии определённого академического результата.'] },
      { title: '4. Запрещённые действия', items: ['Использование платформы в коммерческих целях без письменного разрешения ForStudents.', 'Перепродажа, передача или публичное распространение сгенерированного контента.', 'Попытки взлома, обхода системы защиты или несанкционированного доступа к серверам.', 'Использование автоматизированных скриптов, ботов или инструментов для массовой генерации контента.', 'Распространение вредоносного программного обеспечения через платформу.', 'Нарушение прав интеллектуальной собственности третьих лиц.'] },
      { title: '5. Интеллектуальная собственность', items: ['Платформа ForStudents, включая программный код, дизайн и торговые марки, является собственностью ИП ForStudents.', 'Сгенерированный контент предоставляется пользователю для личного использования. ForStudents не претендует на авторские права на результаты генерации.', 'Пользователь несёт ответственность за использование сгенерированного контента в соответствии с правилами своего учебного заведения.'] },
      { title: '6. Оплата и тарифы', items: ['Условия оплаты, тарифные планы и правила возврата средств описаны в Публичной оферте, доступной по адресу https://www.forstudents.online/oferta.', 'Оплата производится через защищённые платёжные системы: Stripe, LemonSqueezy или Kaspi Pay.', 'ForStudents вправе изменять тарифные планы с уведомлением пользователей не менее чем за 7 дней.', 'Списание средств за следующий период подписки производится автоматически, если пользователь не отменил подписку до даты продления.'] },
      { title: '7. Ограничение ответственности', items: ['ForStudents не несёт ответственности за академические последствия использования сгенерированного контента.', 'ForStudents не гарантирует непрерывную работу платформы и не несёт ответственности за убытки, возникшие вследствие временной недоступности сервиса.', 'Совокупная ответственность ForStudents перед пользователем не может превышать суммы, уплаченной пользователем за последний расчётный период.', 'ForStudents не несёт ответственности за контент, сгенерированный с использованием ИИ, включая его точность, актуальность и соответствие требованиям.'] },
      { title: '8. Приостановка и прекращение доступа', items: ['ForStudents вправе приостановить или заблокировать аккаунт пользователя при нарушении настоящего Соглашения без предварительного уведомления.', 'Пользователь вправе удалить аккаунт в настройках платформы в любое время. При удалении аккаунта все данные удаляются в течение 30 дней.', 'При блокировке аккаунта за нарушение правил возврат неиспользованных средств не производится.'] },
      { title: '9. Изменения Соглашения', items: ['ForStudents вправе вносить изменения в настоящее Соглашение в одностороннем порядке.', 'При существенных изменениях пользователи уведомляются по электронной почте не менее чем за 7 дней до вступления изменений в силу.', 'Продолжение использования платформы после уведомления об изменениях означает согласие с новыми условиями.', 'Актуальная версия Соглашения размещена на странице https://www.forstudents.online/terms.'] },
      { title: '10. Применимое право и разрешение споров', items: ['Настоящее Соглашение регулируется законодательством Республики Казахстан.', 'Споры, возникающие в связи с настоящим Соглашением, разрешаются путём переговоров. При недостижении согласия — в судебном порядке по месту нахождения ForStudents (г. Шымкент).', 'Претензии направляются на zhumakhan2323@gmail.com. Срок рассмотрения претензии — 30 календарных дней.'] },
      { title: '11. Реквизиты', items: ['ИП ForStudents', 'БИН: 920425300171', 'Адрес: Казахстан, г. Шымкент, ул. Казиева, офис 1728', 'Email: zhumakhan2323@gmail.com', 'Сайт: https://www.forstudents.online'] },
    ],
  },
  kz: {
    badge: 'Заң құжаты',
    title: 'Пайдаланушы келісімі',
    subtitle: 'ForStudents платформасын пайдалану шарттары',
    updated: 'Соңғы жаңарту: 2026 жылғы 20 маусым.',
    nav: { home: 'Басты бет', pricing: 'Бағалар', faq: 'FAQ', login: 'Кіру', dashboard: 'Жеке кабинет', start: 'Тегін бастау' },
    footerCopy: '© 2026 ForStudents. Барлық құқықтар қорғалған.',
    ctaTitle: 'Келісім бойынша сұрақтарыңыз бар ма?',
    ctaDesc: 'Бізге жазыңыз — 24 сағат ішінде жауап береміз.',
    sections: [
      { title: '1. Жалпы ережелер', items: ['Осы Пайдаланушы келісімі (бұдан әрі — «Келісім») ForStudents ЖК (БСН: 920425300171, Шымкент қ., Қазиев к-сі, 1728 кеңсе) мен ForStudents.online платформасының пайдаланушысы арасындағы қатынастарды реттейді.', 'Платформада тіркелу немесе оны пайдалану арқылы сіз осы Келісіммен таныс екеніңізді және оның талаптарын толығымен қабылдайтыныңызды растайсыз.', 'Келісім талаптарымен келіспесеңіз, платформаны пайдалануға хақыңыз жоқ.'] },
      { title: '2. Тіркелу және аккаунт', items: ['Платформаның функцияларына қол жеткізу үшін тіркелу қажет.', 'Сіз аккаунт деректерінің сақталуына және аккаунтыңыздан жасалған барлық әрекеттерге жауаптысыз.', 'Бір пайдаланушыға бірнеше аккаунт жасауға тыйым салынады.', 'Аккаунтыңызға рұқсатсыз кіру анықталса, zhumakhan2323@gmail.com мекенжайына дереу хабарласуыңыз керек.'] },
      { title: '3. Платформаны пайдалану тәртібі', items: ['Платформа жасанды интеллект көмегімен академиялық мәтіндер жасауға арналған құралдар ұсынады.', 'Сіз жасалған материалдарды жеке оқу мақсаттарында пайдалануға құқылысыз.', 'Жұмысты тапсырмас бұрын оқу орны талаптарына сәйкестігін тексеріңіз.', 'Платформа қызметтерді «бар күйінде» (as is) ұсынады және белгілі бір академиялық нәтижеге кепілдік бермейді.'] },
      { title: '4. Тыйым салынған әрекеттер', items: ['ForStudents жазбаша рұқсатынсыз платформаны коммерциялық мақсатта пайдалану.', 'Жасалған контентті қайта сату, беру немесе жария тарату.', 'Серверлерге рұқсатсыз қол жеткізу немесе қорғаныс жүйесін айналып өту.', 'Жаппай контент жасау үшін автоматтандырылған сценарийлер, боттар пайдалану.', 'Зиянды бағдарламалық жасақтаманы платформа арқылы тарату.'] },
      { title: '5. Зияткерлік меншік', items: ['ForStudents платформасы, оның ішінде бағдарламалық код, дизайн және сауда белгілері ForStudents ЖК меншігі болып табылады.', 'Жасалған контент пайдаланушыға жеке пайдалануға ұсынылады. ForStudents генерация нәтижелеріне авторлық құқық талаппен шыкпайды.', 'Пайдаланушы жасалған контентті оқу орны ережелеріне сәйкес пайдалануға жауапты.'] },
      { title: '6. Төлем және тарифтер', items: ['Төлем шарттары, тариф жоспарлары және қаражатты қайтару ережелері https://www.forstudents.online/oferta мекенжайындағы Жария офертада сипатталған.', 'Төлем Stripe, LemonSqueezy немесе Kaspi Pay қауіпсіз төлем жүйелері арқылы жүзеге асырылады.', 'ForStudents пайдаланушыларды 7 күн бұрын хабардар ете отырып тариф жоспарларын өзгерту құқығын сақтайды.'] },
      { title: '7. Жауапкершілікті шектеу', items: ['ForStudents жасалған контентті пайдаланудың академиялық салдары үшін жауап бермейді.', 'ForStudents платформаның үздіксіз жұмысына кепілдік бермейді.', 'ForStudents-тің пайдаланушы алдындағы жиынтық жауапкершілігі соңғы есептік кезеңде пайдаланушы төлеген соммадан аспайды.'] },
      { title: '8. Қолжетімділікті тоқтата тұру', items: ['ForStudents осы Келісімді бұзған жағдайда аккаунтты алдын ала ескертусіз тоқтата тұруға немесе бұғаттауға құқылы.', 'Пайдаланушы кез келген уақытта платформа параметрлерінде аккаунтты жоюға құқылы.', 'Ережелерді бұзғаны үшін аккаунт бұғатталса, пайдаланылмаған қаражат қайтарылмайды.'] },
      { title: '9. Келісімге өзгерістер енгізу', items: ['ForStudents осы Келісімге бір жақты тәртіппен өзгерістер енгізу құқығын сақтайды.', 'Елеулі өзгерістер кезінде пайдаланушылар өзгерістер күшіне енуден кемінде 7 күн бұрын электрондық пошта арқылы хабарландырылады.', 'Ағымдағы Келісім нұсқасы https://www.forstudents.online/terms бетінде орналасқан.'] },
      { title: '10. Қолданылатын құқық', items: ['Осы Келісім Қазақстан Республикасының заңнамасымен реттеледі.', 'Дауларды ForStudents орналасқан жер бойынша (Шымкент қ.) сот тәртібімен шешу.', 'Талаптар zhumakhan2323@gmail.com мекенжайына жіберіледі. Талапты қарау мерзімі — 30 күнтізбелік күн.'] },
      { title: '11. Деректемелер', items: ['ForStudents ЖК', 'БСН: 920425300171', 'Мекенжайы: Қазақстан, Шымкент қ., Қазиев к-сі, 1728 кеңсе', 'Email: zhumakhan2323@gmail.com', 'Сайт: https://www.forstudents.online'] },
    ],
  },
  en: {
    badge: 'Legal Document',
    title: 'Terms of Service',
    subtitle: 'Terms and conditions for using the ForStudents platform',
    updated: 'Last updated: June 20, 2026.',
    nav: { home: 'Home', pricing: 'Pricing', faq: 'FAQ', login: 'Log in', dashboard: 'Dashboard', start: 'Start free' },
    footerCopy: '© 2026 ForStudents. All rights reserved.',
    ctaTitle: 'Questions about the Terms?',
    ctaDesc: 'Write to us — we respond within 24 hours.',
    sections: [
      { title: '1. General Provisions', items: ['These Terms of Service ("Terms") govern the relationship between ForStudents (BIN: 920425300171, Shymkent, Kaziyeva St., Office 1728) and users of the ForStudents.online platform.', 'By registering or using the platform, you confirm that you have read these Terms and accept them in full.', 'If you do not agree to these Terms, you may not use the platform.', 'The platform is intended for users aged 13 and over. Users under 18 may only use the platform with parental or guardian consent.'] },
      { title: '2. Registration and Account', items: ['Access to platform features requires registration with a valid email address.', 'You are responsible for the security of your credentials and all actions performed under your account.', 'Creating more than one account per user or using another person\'s account is prohibited.', 'If you discover unauthorized access to your account, notify us immediately at zhumakhan2323@gmail.com.'] },
      { title: '3. Permitted Use', items: ['The platform provides AI-powered tools for generating academic texts.', 'You may use generated content for personal educational purposes.', 'Before submitting work for grading, verify compliance with your institution\'s requirements.', 'The platform provides services "as is" without guaranteeing any specific academic outcome.'] },
      { title: '4. Prohibited Actions', items: ['Using the platform for commercial purposes without written permission from ForStudents.', 'Reselling, transferring, or publicly distributing generated content.', 'Attempting to hack, bypass security systems, or gain unauthorized access to servers.', 'Using automated scripts, bots, or tools for bulk content generation.', 'Distributing malware through the platform.', 'Infringing third-party intellectual property rights.'] },
      { title: '5. Intellectual Property', items: ['The ForStudents platform, including its code, design, and trademarks, is the property of ForStudents.', 'Generated content is provided to the user for personal use. ForStudents does not claim copyright over generation outputs.', 'The user is responsible for using generated content in accordance with their institution\'s academic integrity policies.'] },
      { title: '6. Payment and Plans', items: ['Payment terms, pricing plans, and refund policies are described in the Public Offer at https://www.forstudents.online/oferta.', 'Payments are processed through secure payment systems: Stripe, LemonSqueezy, or Kaspi Pay.', 'ForStudents may change pricing plans with at least 7 days\' notice to users.', 'Subscription renewal charges are applied automatically unless the user cancels before the renewal date.'] },
      { title: '7. Limitation of Liability', items: ['ForStudents is not responsible for academic consequences of using generated content.', 'ForStudents does not guarantee uninterrupted platform availability and is not liable for losses resulting from temporary service outages.', 'ForStudents\' total liability to a user shall not exceed the amount paid by the user in the last billing period.', 'ForStudents is not liable for AI-generated content, including its accuracy, currency, or compliance with requirements.'] },
      { title: '8. Suspension and Termination', items: ['ForStudents may suspend or block a user\'s account for violation of these Terms without prior notice.', 'Users may delete their account in platform settings at any time. All data is deleted within 30 days of account deletion.', 'If an account is blocked for rule violations, unused funds will not be refunded.'] },
      { title: '9. Changes to Terms', items: ['ForStudents may update these Terms unilaterally.', 'For significant changes, users will be notified by email at least 7 days before the changes take effect.', 'Continued use of the platform after notification of changes constitutes acceptance of the new terms.', 'The current version of the Terms is available at https://www.forstudents.online/terms.'] },
      { title: '10. Governing Law and Dispute Resolution', items: ['These Terms are governed by the laws of the Republic of Kazakhstan.', 'Disputes arising from these Terms shall be resolved through negotiation. If agreement is not reached, disputes shall be resolved in court at ForStudents\'s location (Shymkent).', 'Claims should be sent to zhumakhan2323@gmail.com. The claim review period is 30 calendar days.'] },
      { title: '11. Company Details', items: ['ForStudents', 'BIN: 920425300171', 'Address: Kazakhstan, Shymkent, Kaziyeva St., Office 1728', 'Email: zhumakhan2323@gmail.com', 'Website: https://www.forstudents.online'] },
    ],
  },
  es: {
    badge: 'Documento legal',
    title: 'Acuerdo de usuario',
    subtitle: 'Condiciones de uso de la plataforma ForStudents',
    updated: 'Última actualización: 20 de junio de 2026.',
    nav: { home: 'Inicio', pricing: 'Precios', faq: 'FAQ', login: 'Iniciar sesión', dashboard: 'Mi panel', start: 'Empezar gratis' },
    footerCopy: '© 2026 ForStudents. Todos los derechos reservados.',
    ctaTitle: '¿Preguntas sobre el Acuerdo?',
    ctaDesc: 'Escríbanos — respondemos en 24 horas.',
    sections: [
      { title: '1. Disposiciones generales', items: ['Este Acuerdo de usuario («Acuerdo») regula la relación entre ForStudents (BIN: 920425300171, Shymkent, calle Kaziyeva, oficina 1728) y los usuarios de la plataforma ForStudents.online.', 'Al registrarse o usar la plataforma, confirma que ha leído este Acuerdo y acepta sus condiciones en su totalidad.', 'Si no acepta las condiciones, no podrá usar la plataforma.'] },
      { title: '2. Registro y cuenta', items: ['El acceso a las funciones requiere registro con un correo electrónico válido.', 'Usted es responsable de la seguridad de sus credenciales y de todas las acciones realizadas desde su cuenta.', 'Está prohibido crear más de una cuenta por usuario o usar la cuenta de terceros.', 'Si detecta acceso no autorizado, notifíquenos de inmediato en zhumakhan2323@gmail.com.'] },
      { title: '3. Uso permitido', items: ['La plataforma proporciona herramientas de IA para generar textos académicos.', 'Puede usar el contenido generado para fines educativos personales.', 'Antes de entregar un trabajo, verifique el cumplimiento de los requisitos de su institución.', 'La plataforma presta servicios «tal cual» sin garantizar ningún resultado académico específico.'] },
      { title: '4. Acciones prohibidas', items: ['Uso de la plataforma con fines comerciales sin permiso escrito de ForStudents.', 'Reventa, transferencia o distribución pública del contenido generado.', 'Intentos de piratería informática o acceso no autorizado a los servidores.', 'Uso de scripts automatizados o bots para generación masiva de contenido.', 'Distribución de malware a través de la plataforma.'] },
      { title: '5. Propiedad intelectual', items: ['La plataforma ForStudents, incluido el código, diseño y marcas comerciales, es propiedad de ForStudents.', 'El contenido generado se proporciona al usuario para uso personal. ForStudents no reclama derechos de autor sobre los resultados de generación.', 'El usuario es responsable del uso del contenido generado conforme a las políticas de integridad académica de su institución.'] },
      { title: '6. Pago y tarifas', items: ['Las condiciones de pago, planes de precios y política de reembolsos se describen en la Oferta pública en https://www.forstudents.online/oferta.', 'Los pagos se procesan a través de sistemas seguros: Stripe, LemonSqueezy o Kaspi Pay.', 'ForStudents puede modificar los planes de precios con al menos 7 días de aviso.'] },
      { title: '7. Limitación de responsabilidad', items: ['ForStudents no es responsable de las consecuencias académicas del uso del contenido generado.', 'ForStudents no garantiza la disponibilidad continua de la plataforma.', 'La responsabilidad total de ForStudents no excederá el importe pagado por el usuario en el último período de facturación.'] },
      { title: '8. Suspensión y rescisión', items: ['ForStudents puede suspender o bloquear una cuenta por incumplimiento de este Acuerdo sin previo aviso.', 'Los usuarios pueden eliminar su cuenta en la configuración en cualquier momento.', 'Si una cuenta se bloquea por violación de las normas, los fondos no utilizados no se reembolsarán.'] },
      { title: '9. Cambios en el Acuerdo', items: ['ForStudents puede actualizar este Acuerdo de forma unilateral.', 'Para cambios significativos, los usuarios serán notificados por correo con al menos 7 días de antelación.', 'La versión actual está disponible en https://www.forstudents.online/terms.'] },
      { title: '10. Ley aplicable', items: ['Este Acuerdo se rige por las leyes de la República de Kazajistán.', 'Las reclamaciones deben enviarse a zhumakhan2323@gmail.com. Plazo de revisión: 30 días.'] },
      { title: '11. Datos de contacto', items: ['ForStudents', 'BIN: 920425300171', 'Dirección: Kazakhstan, Shymkent, calle Kaziyeva, oficina 1728', 'Email: zhumakhan2323@gmail.com'] },
    ],
  },
  pt: {
    badge: 'Documento legal',
    title: 'Acordo de usuário',
    subtitle: 'Termos e condições de uso da plataforma ForStudents',
    updated: 'Última atualização: 20 de junho de 2026.',
    nav: { home: 'Início', pricing: 'Preços', faq: 'FAQ', login: 'Entrar', dashboard: 'Meu painel', start: 'Começar grátis' },
    footerCopy: '© 2026 ForStudents. Todos os direitos reservados.',
    ctaTitle: 'Dúvidas sobre o Acordo?',
    ctaDesc: 'Escreva para nós — respondemos em 24 horas.',
    sections: [
      { title: '1. Disposições gerais', items: ['Este Acordo de usuário («Acordo») rege a relação entre ForStudents (BIN: 920425300171, Shymkent, rua Kaziyeva, escritório 1728) e os usuários da plataforma ForStudents.online.', 'Ao se registrar ou usar a plataforma, você confirma que leu este Acordo e aceita seus termos na íntegra.', 'Se não concordar com os termos, não poderá usar a plataforma.'] },
      { title: '2. Registro e conta', items: ['O acesso aos recursos requer registro com um endereço de e-mail válido.', 'Você é responsável pela segurança de suas credenciais e por todas as ações realizadas com sua conta.', 'É proibido criar mais de uma conta por usuário ou usar a conta de terceiros.', 'Em caso de acesso não autorizado, notifique-nos imediatamente em zhumakhan2323@gmail.com.'] },
      { title: '3. Uso permitido', items: ['A plataforma fornece ferramentas de IA para geração de textos acadêmicos.', 'Você pode usar o conteúdo gerado para fins educacionais pessoais.', 'Antes de entregar um trabalho, verifique a conformidade com os requisitos da sua instituição.', 'A plataforma presta serviços «como estão» sem garantir nenhum resultado acadêmico específico.'] },
      { title: '4. Ações proibidas', items: ['Uso da plataforma para fins comerciais sem permissão escrita da ForStudents.', 'Revenda, transferência ou distribuição pública do conteúdo gerado.', 'Tentativas de hacking ou acesso não autorizado aos servidores.', 'Uso de scripts automatizados ou bots para geração em massa de conteúdo.'] },
      { title: '5. Propriedade intelectual', items: ['A plataforma ForStudents, incluindo código, design e marcas, é propriedade da ForStudents.', 'O conteúdo gerado é fornecido ao usuário para uso pessoal. A ForStudents não reivindica direitos autorais sobre os resultados de geração.'] },
      { title: '6. Pagamento e planos', items: ['Os termos de pagamento, planos de preços e política de reembolso estão descritos na Oferta pública em https://www.forstudents.online/oferta.', 'Os pagamentos são processados por Stripe, LemonSqueezy ou Kaspi Pay.'] },
      { title: '7. Limitação de responsabilidade', items: ['A ForStudents não é responsável pelas consequências acadêmicas do uso do conteúdo gerado.', 'A responsabilidade total da ForStudents não excederá o valor pago pelo usuário no último período de faturamento.'] },
      { title: '8. Suspensão e rescisão', items: ['A ForStudents pode suspender ou bloquear uma conta por violação deste Acordo sem aviso prévio.', 'Os usuários podem excluir sua conta nas configurações a qualquer momento.'] },
      { title: '9. Alterações no Acordo', items: ['A ForStudents pode atualizar este Acordo de forma unilateral.', 'A versão atual está disponível em https://www.forstudents.online/terms.'] },
      { title: '10. Lei aplicável', items: ['Este Acordo é regido pelas leis da República do Cazaquistão.', 'As reclamações devem ser enviadas para zhumakhan2323@gmail.com.'] },
      { title: '11. Dados de contato', items: ['ForStudents', 'BIN: 920425300171', 'Endereço: Cazaquistão, Shymkent, rua Kaziyeva, escritório 1728', 'E-mail: zhumakhan2323@gmail.com'] },
    ],
  },
  ar: {
    badge: 'وثيقة قانونية',
    title: 'اتفاقية المستخدم',
    subtitle: 'شروط وأحكام استخدام منصة ForStudents',
    updated: 'آخر تحديث: 20 يونيو 2026.',
    nav: { home: 'الرئيسية', pricing: 'الأسعار', faq: 'FAQ', login: 'تسجيل الدخول', dashboard: 'لوحتي', start: 'ابدأ مجاناً' },
    footerCopy: '© 2026 ForStudents. جميع الحقوق محفوظة.',
    ctaTitle: 'أسئلة حول الاتفاقية؟',
    ctaDesc: 'اكتب لنا — نرد خلال 24 ساعة.',
    sections: [
      { title: '1. الأحكام العامة', items: ['تحكم اتفاقية المستخدم هذه («الاتفاقية») العلاقة بين ForStudents (BIN: 920425300171، شيمكنت، شارع كازييفا، مكتب 1728) ومستخدمي منصة ForStudents.online.', 'بالتسجيل أو استخدام المنصة، تؤكد أنك اطلعت على هذه الاتفاقية وتقبل شروطها كاملةً.', 'إذا لم توافق على الشروط، فلا يحق لك استخدام المنصة.'] },
      { title: '2. التسجيل والحساب', items: ['يتطلب الوصول إلى ميزات المنصة التسجيل بعنوان بريد إلكتروني صالح.', 'أنت مسؤول عن أمان بيانات اعتمادك وعن جميع الإجراءات المتخذة من حسابك.', 'يُحظر إنشاء أكثر من حساب واحد للمستخدم الواحد.', 'في حال اكتشاف وصول غير مصرح به، أخطرنا فورًا على zhumakhan2323@gmail.com.'] },
      { title: '3. الاستخدام المسموح', items: ['توفر المنصة أدوات مدعومة بالذكاء الاصطناعي لإنشاء النصوص الأكاديمية.', 'يحق لك استخدام المحتوى المُنشأ لأغراض تعليمية شخصية.', 'قبل تسليم العمل، تحقق من مطابقته لمتطلبات مؤسستك.', 'تقدم المنصة خدماتها «كما هي» دون ضمان أي نتيجة أكاديمية محددة.'] },
      { title: '4. الإجراءات المحظورة', items: ['استخدام المنصة لأغراض تجارية دون إذن كتابي من ForStudents.', 'إعادة بيع المحتوى المُنشأ أو نقله أو توزيعه علنًا.', 'محاولات اختراق الأنظمة أو الوصول غير المصرح به إلى الخوادم.', 'استخدام نصوص أو برامج آلية لإنشاء محتوى بالجملة.'] },
      { title: '5. الملكية الفكرية', items: ['منصة ForStudents، بما في ذلك الكود والتصميم والعلامات التجارية، هي ملك ForStudents.', 'يُقدَّم المحتوى المُنشأ للمستخدم للاستخدام الشخصي. لا تدّعي ForStudents حقوق نشر على نتائج الإنشاء.'] },
      { title: '6. الدفع والخطط', items: ['شروط الدفع وخطط الأسعار وسياسة الاسترداد مفصّلة في العرض العام على https://www.forstudents.online/oferta.', 'تتم المعالجة عبر Stripe أو LemonSqueezy أو Kaspi Pay.'] },
      { title: '7. تحديد المسؤولية', items: ['لا تتحمل ForStudents مسؤولية العواقب الأكاديمية الناتجة عن استخدام المحتوى المُنشأ.', 'لا تتجاوز المسؤولية الإجمالية لـ ForStudents تجاه المستخدم المبلغَ المدفوع في آخر فترة فوترة.'] },
      { title: '8. التعليق والإنهاء', items: ['يحق لـ ForStudents تعليق حساب المستخدم أو حظره عند انتهاك هذه الاتفاقية دون إشعار مسبق.', 'يحق للمستخدمين حذف حساباتهم في الإعدادات في أي وقت.'] },
      { title: '9. تعديلات الاتفاقية', items: ['يحق لـ ForStudents تحديث هذه الاتفاقية من جانب واحد.', 'النسخة الحالية متاحة دائمًا على https://www.forstudents.online/terms.'] },
      { title: '10. القانون المطبّق', items: ['تخضع هذه الاتفاقية لقوانين جمهورية كازاخستان.', 'ترسل الشكاوى إلى zhumakhan2323@gmail.com. مدة النظر: 30 يومًا.'] },
      { title: '11. بيانات التواصل', items: ['ForStudents', 'BIN: 920425300171', 'العنوان: كازاخستان، شيمكنت، شارع كازييفا، مكتب 1728', 'البريد الإلكتروني: zhumakhan2323@gmail.com'] },
    ],
  },
  fr: {
    badge: 'Document légal',
    title: "Accord d'utilisateur",
    subtitle: "Conditions d'utilisation de la plateforme ForStudents",
    updated: 'Dernière mise à jour : 20 juin 2026.',
    nav: { home: 'Accueil', pricing: 'Tarifs', faq: 'FAQ', login: 'Se connecter', dashboard: 'Mon espace', start: 'Commencer gratuitement' },
    footerCopy: '© 2026 ForStudents. Tous droits réservés.',
    ctaTitle: "Questions sur l'Accord ?",
    ctaDesc: 'Écrivez-nous — nous répondons dans les 24 heures.',
    sections: [
      { title: '1. Dispositions générales', items: ["Le présent Accord d'utilisateur («Accord») régit la relation entre ForStudents (BIN : 920425300171, Shymkent, rue Kaziyeva, bureau 1728) et les utilisateurs de la plateforme ForStudents.online.", "En vous inscrivant ou en utilisant la plateforme, vous confirmez avoir lu cet Accord et en accepter les conditions dans leur intégralité.", "Si vous n'acceptez pas les conditions, vous ne pouvez pas utiliser la plateforme."] },
      { title: '2. Inscription et compte', items: ["L'accès aux fonctionnalités nécessite une inscription avec une adresse e-mail valide.", 'Vous êtes responsable de la sécurité de vos identifiants et de toutes les actions effectuées depuis votre compte.', "La création de plus d'un compte par utilisateur est interdite.", 'En cas d\'accès non autorisé, contactez-nous immédiatement à zhumakhan2323@gmail.com.'] },
      { title: '3. Utilisation autorisée', items: ["La plateforme fournit des outils IA pour générer des textes académiques.", 'Vous pouvez utiliser le contenu généré à des fins éducatives personnelles.', "Avant de remettre un travail, vérifiez sa conformité aux exigences de votre établissement.", 'La plateforme fournit ses services «tels quels» sans garantir de résultat académique spécifique.'] },
      { title: '4. Actions interdites', items: ["Utilisation de la plateforme à des fins commerciales sans autorisation écrite de ForStudents.", 'Revente, transfert ou distribution publique du contenu généré.', "Tentatives de piratage ou d'accès non autorisé aux serveurs.", "Utilisation de scripts automatisés ou de bots pour la génération massive de contenu."] },
      { title: '5. Propriété intellectuelle', items: ["La plateforme ForStudents, y compris le code, le design et les marques, est la propriété de ForStudents.", "Le contenu généré est fourni à l'utilisateur pour un usage personnel. ForStudents ne revendique pas de droits d'auteur sur les résultats de génération."] },
      { title: '6. Paiement et tarifs', items: ["Les conditions de paiement, plans tarifaires et politique de remboursement sont décrits dans l'Offre publique sur https://www.forstudents.online/oferta.", 'Les paiements sont traités par Stripe, LemonSqueezy ou Kaspi Pay.'] },
      { title: '7. Limitation de responsabilité', items: ["ForStudents n'est pas responsable des conséquences académiques de l'utilisation du contenu généré.", "La responsabilité totale de ForStudents ne dépasse pas le montant payé par l'utilisateur lors de la dernière période de facturation."] },
      { title: '8. Suspension et résiliation', items: ["ForStudents peut suspendre ou bloquer un compte pour violation de cet Accord sans préavis.", "Les utilisateurs peuvent supprimer leur compte dans les paramètres à tout moment."] },
      { title: '9. Modifications de l\'Accord', items: ["ForStudents peut mettre à jour cet Accord unilatéralement.", 'La version actuelle est disponible sur https://www.forstudents.online/terms.'] },
      { title: '10. Droit applicable', items: ["Cet Accord est régi par les lois de la République du Kazakhstan.", 'Les réclamations sont envoyées à zhumakhan2323@gmail.com. Délai de traitement : 30 jours.'] },
      { title: '11. Coordonnées', items: ['ForStudents', 'BIN : 920425300171', 'Adresse : Kazakhstan, Shymkent, rue Kaziyeva, bureau 1728', 'E-mail : zhumakhan2323@gmail.com'] },
    ],
  },
  de: {
    badge: 'Rechtsdokument',
    title: 'Nutzungsvereinbarung',
    subtitle: 'Nutzungsbedingungen der ForStudents-Plattform',
    updated: 'Zuletzt aktualisiert: 20. Juni 2026.',
    nav: { home: 'Startseite', pricing: 'Preise', faq: 'FAQ', login: 'Anmelden', dashboard: 'Mein Bereich', start: 'Kostenlos starten' },
    footerCopy: '© 2026 ForStudents. Alle Rechte vorbehalten.',
    ctaTitle: 'Fragen zur Vereinbarung?',
    ctaDesc: 'Schreiben Sie uns — wir antworten innerhalb von 24 Stunden.',
    sections: [
      { title: '1. Allgemeine Bestimmungen', items: ['Diese Nutzungsvereinbarung («Vereinbarung») regelt die Beziehung zwischen ForStudents (BIN: 920425300171, Shymkent, Kaziyeva-Str., Büro 1728) und Nutzern der Plattform ForStudents.online.', 'Mit der Registrierung oder Nutzung der Plattform bestätigen Sie, diese Vereinbarung gelesen zu haben und ihr vollständig zuzustimmen.', 'Wenn Sie nicht zustimmen, dürfen Sie die Plattform nicht nutzen.'] },
      { title: '2. Registrierung und Konto', items: ['Der Zugang zu Plattformfunktionen erfordert eine Registrierung mit einer gültigen E-Mail-Adresse.', 'Sie sind für die Sicherheit Ihrer Zugangsdaten und alle Aktionen unter Ihrem Konto verantwortlich.', 'Das Erstellen von mehr als einem Konto pro Nutzer ist untersagt.', 'Bei unbefugtem Zugriff informieren Sie uns sofort unter zhumakhan2323@gmail.com.'] },
      { title: '3. Erlaubte Nutzung', items: ['Die Plattform bietet KI-gestützte Werkzeuge zur Erstellung akademischer Texte.', 'Sie dürfen generierten Inhalt für persönliche Bildungszwecke verwenden.', 'Überprüfen Sie vor der Abgabe einer Arbeit die Einhaltung der Anforderungen Ihrer Einrichtung.', 'Die Plattform erbringt Leistungen «wie besehen» ohne Garantie auf ein bestimmtes akademisches Ergebnis.'] },
      { title: '4. Verbotene Handlungen', items: ['Nutzung der Plattform zu kommerziellen Zwecken ohne schriftliche Genehmigung von ForStudents.', 'Weiterverkauf, Übertragung oder öffentliche Verbreitung von generiertem Inhalt.', 'Hacking-Versuche oder unbefugter Zugriff auf Server.', 'Verwendung automatisierter Skripte oder Bots zur Masseninhaltsgenerierung.'] },
      { title: '5. Geistiges Eigentum', items: ['Die ForStudents-Plattform einschließlich Code, Design und Marken ist Eigentum von ForStudents.', 'Generierter Inhalt wird dem Nutzer zur persönlichen Nutzung bereitgestellt. ForStudents erhebt keine Urheberrechtsansprüche auf Generierungsergebnisse.'] },
      { title: '6. Zahlung und Tarife', items: ['Zahlungsbedingungen, Preispläne und Rückerstattungsrichtlinien sind im Öffentlichen Angebot unter https://www.forstudents.online/oferta beschrieben.', 'Zahlungen werden über Stripe, LemonSqueezy oder Kaspi Pay verarbeitet.'] },
      { title: '7. Haftungsbeschränkung', items: ['ForStudents haftet nicht für akademische Konsequenzen der Nutzung von generiertem Inhalt.', 'Die Gesamthaftung von ForStudents gegenüber einem Nutzer übersteigt nicht den vom Nutzer im letzten Abrechnungszeitraum gezahlten Betrag.'] },
      { title: '8. Sperrung und Kündigung', items: ['ForStudents kann ein Nutzerkonto bei Verstoß gegen diese Vereinbarung ohne Vorankündigung sperren.', 'Nutzer können ihr Konto jederzeit in den Einstellungen löschen.'] },
      { title: '9. Änderungen der Vereinbarung', items: ['ForStudents kann diese Vereinbarung einseitig aktualisieren.', 'Die aktuelle Version ist unter https://www.forstudents.online/terms verfügbar.'] },
      { title: '10. Anwendbares Recht', items: ['Diese Vereinbarung unterliegt dem Recht der Republik Kasachstan.', 'Reklamationen werden an zhumakhan2323@gmail.com gesendet. Bearbeitungszeit: 30 Tage.'] },
      { title: '11. Kontaktdaten', items: ['ForStudents', 'BIN: 920425300171', 'Adresse: Kasachstan, Shymkent, Kaziyeva-Str., Büro 1728', 'E-Mail: zhumakhan2323@gmail.com'] },
    ],
  },
}

export default function TermsPage() {
  const { locale, isDark, theme: c } = useLang()
  const p = termsT[locale] ?? termsT.ru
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
          <Link href="/privacy" style={{ color: c.textMuted, textDecoration: 'none' }}>Privacy</Link>
          <Link href="/terms" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>Terms</Link>
        </div>
      </footer>
    </main>
  )
}
