// @ts-nocheck
'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useLang } from '@/lib/LanguageContext'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import { createClient } from '@/lib/supabase'

const ofertaT = {
  ru: {
    badge: 'Юридический документ',
    title: 'Публичная оферта',
    subtitle: 'Договор об оказании информационных услуг ForStudents',
    banner: 'Используя сайт forstudents.online или оплачивая любой тарифный план, вы соглашаетесь с условиями настоящей публичной оферты. Пожалуйста, внимательно ознакомьтесь с документом перед регистрацией.',
    ctaTitle: 'Есть вопросы по оферте?',
    ctaDesc: 'Напишите нам — ответим в течение 24 часов.',
    footerCopy: '© 2026 ForStudents. Все права защищены.',
    nav: { home: 'Главная', pricing: 'Цены', faq: 'FAQ', login: 'Войти', dashboard: 'Личный кабинет', start: 'Начать бесплатно' },
    sections: [
      { title: '1. Общие положения', items: ['1.1. Настоящий документ является публичной офертой (далее — «Оферта») на заключение договора об оказании информационных услуг между ForStudents (далее — «Исполнитель») и любым лицом, принявшим условия настоящей Оферты (далее — «Пользователь»).','1.2. Акцептом настоящей Оферты является регистрация на сайте https://www.forstudents.online и/или оплата любого тарифного плана. С момента акцепта Оферта считается заключённым договором.','1.3. Услуги оказываются исключительно через сайт https://www.forstudents.online.','1.4. Исполнитель вправе изменять условия Оферты в одностороннем порядке. Новые условия публикуются на сайте и вступают в силу с момента публикации.'] },
      { title: '2. Предмет договора', items: ['2.1. Исполнитель предоставляет Пользователю доступ к онлайн-сервису ForStudents — информационной платформе на базе искусственного интеллекта для генерации академических текстов (СРС, рефератов, эссе, курсовых работ и иных учебных материалов).','2.2. Результаты работы сервиса предоставляются в электронном виде (PDF, DOCX) и предназначены исключительно для образовательных и информационных целей.','2.3. Сервис поддерживает 8 языков: русский, казахский, английский, испанский, португальский, арабский, французский, немецкий.'] },
      { title: '3. Тарифы и порядок оплаты', items: ['3.1. Сервис предоставляется на платной и бесплатной основе согласно тарифным планам, опубликованным на странице https://www.forstudents.online/pricing.','3.2. Бесплатный тариф: 1 статья в месяц, максимальный объём — 1 500 слов.','3.3. Платные тарифы активируются немедленно после подтверждения оплаты.','3.4. Оплата производится через платёжные системы LemonSqueezy, Stripe или Kaspi Pay. Стоимость тарифов указана в USD или KZT на странице цен.','3.5. Подписка не продлевается автоматически. По истечении оплаченного периода аккаунт переходит на бесплатный тариф.'] },
      { title: '4. Возврат средств', items: ['4.1. Возврат оплаты возможен в течение 3 (трёх) календарных дней с момента оплаты при условии, что Пользователь использовал не более 1 (одной) генерации статьи в рамках оплаченного тарифа.','4.2. Для оформления возврата Пользователь должен направить письмо на адрес zhumakhan2323@gmail.com с указанием email аккаунта, даты оплаты и причины возврата.','4.3. Возврат осуществляется на исходный способ оплаты в течение 5–10 рабочих дней.','4.4. Возврат не производится, если Пользователь нарушил условия настоящей Оферты.'] },
      { title: '5. Права и обязанности сторон', items: ['5.1. Исполнитель обязуется: обеспечивать работоспособность сервиса 24/7 с допустимым перерывом до 72 часов на техническое обслуживание; хранить персональные данные пользователей в соответствии с законодательством; не передавать данные третьим лицам без согласия Пользователя.','5.2. Пользователь обязуется: использовать сервис только в личных образовательных целях; не воспроизводить, не перепродавать и не копировать сервис или его компоненты; не использовать автоматизированные средства для массового создания контента; соблюдать требования применимого законодательства.','5.3. Пользователю запрещается использовать сервис для создания контента, нарушающего законодательство Республики Казахстан или иных применимых государств.'] },
      { title: '6. Ограничение ответственности', items: ['6.1. Сервис предоставляется «как есть» (as is). Исполнитель не гарантирует академическую оригинальность сгенерированных текстов по системам антиплагиата и не несёт ответственности за оценки, полученные Пользователем.','6.2. Исполнитель не несёт ответственности за временную недоступность сервиса вследствие технических сбоев, действий третьих лиц или форс-мажора.','6.3. Максимальная совокупная ответственность Исполнителя ограничена суммой, фактически уплаченной Пользователем за текущий период подписки.','6.4. Исполнитель не несёт ответственности за использование Пользователем сгенерированного контента способами, противоречащими академической этике или законодательству.'] },
      { title: '7. Конфиденциальность и персональные данные', items: ['7.1. Регистрируясь на сайте, Пользователь соглашается на обработку своих персональных данных (адрес электронной почты, имя) в целях оказания услуг, предусмотренных настоящей Офертой.','7.2. Данные Пользователей хранятся на защищённых серверах Supabase в соответствии с требованиями GDPR и законодательства Республики Казахстан о персональных данных.','7.3. Исполнитель не продаёт и не передаёт персональные данные третьим лицам в коммерческих целях.','7.4. Пользователь вправе запросить удаление своих данных через настройки аккаунта или письмом на zhumakhan2323@gmail.com.'] },
      { title: '8. Срок действия и расторжение договора', items: ['8.1. Договор вступает в силу с момента акцепта Оферты (регистрации или оплаты) и действует до момента удаления аккаунта Пользователем.','8.2. Пользователь вправе расторгнуть договор в любой момент, удалив свой аккаунт в настройках.','8.3. Исполнитель вправе расторгнуть договор и заблокировать аккаунт Пользователя в одностороннем порядке при нарушении Пользователем условий настоящей Оферты без возврата оплаченных средств.'] },
      { title: '9. Применимое право и разрешение споров', items: ['9.1. Настоящий договор регулируется и толкуется в соответствии с законодательством Республики Казахстан.','9.2. Все споры и разногласия разрешаются путём переговоров. При невозможности достижения соглашения спор передаётся на рассмотрение в суд по месту нахождения Исполнителя.','9.3. Досудебный претензионный порядок обязателен. Срок рассмотрения претензии — 10 (десять) рабочих дней.'] },
      { title: '10. Реквизиты и контактная информация', items: ['БИН: 920425300171','Адрес: Казахстан, г. Шымкент, ул. Казиева, офис 1728','Сервис: ForStudents.online','Сайт: https://www.forstudents.online','Email: zhumakhan2323@gmail.com','Дата вступления в силу: 20 июня 2026 г.'] },
    ],
  },
  kz: {
    badge: 'Заң құжаты',
    title: 'Жария оферта',
    subtitle: 'ForStudents ақпараттық қызметтерін көрсету шарты',
    banner: 'forstudents.online сайтын пайдалана отырып немесе кез келген тарифтік жоспарды төлей отырып, сіз осы жария офертаның шарттарымен келісесіз. Тіркелмес бұрын құжатты мұқият оқыңыз.',
    ctaTitle: 'Оферта бойынша сұрақтарыңыз бар ма?',
    ctaDesc: 'Бізге жазыңыз — 24 сағат ішінде жауап береміз.',
    footerCopy: '© 2026 ForStudents. Барлық құқықтар қорғалған.',
    nav: { home: 'Басты бет', pricing: 'Бағалар', faq: 'FAQ', login: 'Кіру', dashboard: 'Жеке кабинет', start: 'Тегін бастау' },
    sections: [
      { title: '1. Жалпы ережелер', items: ['1.1. Бұл құжат ForStudents (бұдан әрі — «Орындаушы») мен осы Оферта шарттарын қабылдаған кез келген тұлға (бұдан әрі — «Пайдаланушы») арасында ақпараттық қызметтерді көрсету шартын жасасуға арналған жария оферта (бұдан әрі — «Оферта») болып табылады.','1.2. Офертаны акцепттеу https://www.forstudents.online сайтында тіркелу және/немесе кез келген тарифтік жоспарды төлеу болып табылады. Акцепттеу сәтінен бастап Оферта жасалған шарт болып саналады.','1.3. Қызметтер тек https://www.forstudents.online сайты арқылы ғана көрсетіледі.','1.4. Орындаушы Оферта шарттарын біржақты тәртіппен өзгертуге құқылы. Жаңа шарттар сайтта жарияланады және жариялану сәтінен бастап күшіне енеді.'] },
      { title: '2. Шарттың пәні', items: ['2.1. Орындаушы Пайдаланушыға ForStudents онлайн-сервисіне — академиялық мәтіндерді (СӨЖ, рефераттар, эсселер, курстық жұмыстар және басқа да оқу материалдары) жасауға арналған жасанды интеллект негізіндегі ақпараттық платформаға — қол жеткізуді береді.','2.2. Сервис нәтижелері электронды түрде (PDF, DOCX) беріледі және тек білім беру мен ақпараттық мақсаттарға арналған.','2.3. Сервис 8 тілді қолдайды: орыс, қазақ, ағылшын, испан, португал, араб, француз, неміс.'] },
      { title: '3. Тарифтер мен төлем тәртібі', items: ['3.1. Сервис https://www.forstudents.online/pricing бетінде жарияланған тарифтік жоспарларға сәйкес ақылы және тегін негізде ұсынылады.','3.2. Тегін тариф: айына 1 мақала, максималды көлемі — 1 500 сөз.','3.3. Ақылы тарифтер төлем расталғаннан кейін бірден іске қосылады.','3.4. Төлем LemonSqueezy, Stripe немесе Kaspi Pay арқылы жүзеге асырылады. Тарифтердің құны бағалар бетінде USD немесе KZT-де көрсетілген.','3.5. Жазылым автоматты түрде жаңартылмайды. Төленген кезең аяқталғаннан кейін аккаунт тегін тарифке ауысады.'] },
      { title: '4. Қаражатты қайтару', items: ['4.1. Төлем жасалған күннен бастап 3 (үш) күнтізбелік күн ішінде қайтару мүмкін, егер Пайдаланушы төленген тарифте 1 (бір) мақала жасаудан аспаса.','4.2. Қайтаруды рәсімдеу үшін Пайдаланушы аккаунт электрондық поштасын, төлем күнін және қайтару себебін көрсете отырып zhumakhan2323@gmail.com мекенжайына хат жіберуі керек.','4.3. Қайтару 5–10 жұмыс күні ішінде бастапқы төлем әдісіне жүзеге асырылады.','4.4. Пайдаланушы осы Оферта шарттарын бұзған жағдайда қайтару жүргізілмейді.'] },
      { title: '5. Тараптардың құқықтары мен міндеттері', items: ['5.1. Орындаушы міндеттенеді: сервистің тәулік бойы жұмысын қамтамасыз ету (техникалық үзіліс 72 сағатқа дейін); пайдаланушылардың жеке деректерін заңнамаға сәйкес сақтау; Пайдаланушының келісімінсіз деректерді үшінші тұлғаларға бермеу.','5.2. Пайдаланушы міндеттенеді: сервисті тек жеке білім беру мақсаттарында пайдалану; сервисті немесе оның компоненттерін көшірмеу, қайта сатпау; мазмұнды жаппай жасауға арналған автоматтандырылған құралдарды пайдаланбау; қолданыстағы заңнама талаптарын сақтау.','5.3. Пайдаланушыға Қазақстан Республикасының немесе басқа мемлекеттердің заңнамасын бұзатын мазмұн жасау үшін сервисті пайдалануға тыйым салынады.'] },
      { title: '6. Жауапкершілікті шектеу', items: ['6.1. Сервис «бар күйінде» (as is) ұсынылады. Орындаушы жасалған мәтіндердің антиплагиат жүйелерінде академиялық түпнұсқалығына кепілдік бермейді және Пайдаланушы алған бағаларға жауапты болмайды.','6.2. Орындаушы техникалық ақаулар, үшінші тұлғалардың әрекеттері немесе форс-мажор салдарынан сервистің уақытша қолжетімсіздігіне жауапты болмайды.','6.3. Орындаушының максималды жиынтық жауапкершілігі Пайдаланушының ағымдағы жазылым кезеңі үшін нақты төлеген сомасымен шектеледі.','6.4. Орындаушы Пайдаланушының жасалған мазмұнды академиялық этикаға немесе заңнамаға қайшы тәсілдермен пайдалануына жауапты болмайды.'] },
      { title: '7. Құпиялылық және жеке деректер', items: ['7.1. Сайтта тіркеле отырып, Пайдаланушы осы Офертада көзделген қызметтерді көрсету мақсатында жеке деректерін (электрондық пошта мекенжайы, аты) өңдеуге келісім береді.','7.2. Пайдаланушы деректері GDPR талаптарына және Қазақстан Республикасының жеке деректер туралы заңнамасына сәйкес Supabase қауіпсіз серверлерінде сақталады.','7.3. Орындаушы жеке деректерді коммерциялық мақсатта үшінші тұлғаларға сатпайды немесе бермейді.','7.4. Пайдаланушы аккаунт параметрлері арқылы немесе zhumakhan2323@gmail.com мекенжайына хат жіберу арқылы деректерін жоюды сұрай алады.'] },
      { title: '8. Шарттың қолданылу мерзімі мен бұзылуы', items: ['8.1. Шарт Офертаны акцепттеу сәтінен (тіркелу немесе төлем) бастап күшіне енеді және Пайдаланушы аккаунтын жойғанға дейін қолданылады.','8.2. Пайдаланушы параметрлердегі аккаунтын жою арқылы шартты кез келген уақытта бұза алады.','8.3. Орындаушы Пайдаланушы осы Оферта шарттарын бұзған жағдайда төленген соманы қайтармастан шартты біржақты тәртіппен бұзуға және аккаунтты блоктауға құқылы.'] },
      { title: '9. Қолданыстағы құқық және дауларды шешу', items: ['9.1. Бұл шарт Қазақстан Республикасының заңнамасына сәйкес реттеледі және түсіндіріледі.','9.2. Осы шарттан туындайтын барлық даулар келіссөздер арқылы шешіледі. Келісімге қол жеткізу мүмкін болмаған жағдайда, дау Орындаушының орналасқан жері бойынша сотқа беріледі.','9.3. Сотқа дейінгі талап тәртібі міндетті. Талапты қарау мерзімі — 10 (он) жұмыс күні.'] },
      { title: '10. Деректемелер мен байланыс ақпараты', items: ['БСН: 920425300171','Мекенжайы: Қазақстан, Шымкент қ., Қазиев к-сі, 1728 кеңсе','Сервис: ForStudents.online','Сайт: https://www.forstudents.online','Email: zhumakhan2323@gmail.com','Күшіне ену күні: 2026 жылғы 20 маусым.'] },
    ],
  },
  en: {
    badge: 'Legal Document',
    title: 'Public Offer Agreement',
    subtitle: 'Information Services Agreement for ForStudents',
    banner: 'By using forstudents.online or paying for any subscription plan, you agree to the terms of this public offer. Please read this document carefully before registering.',
    ctaTitle: 'Questions about the agreement?',
    ctaDesc: 'Write to us — we respond within 24 hours.',
    footerCopy: '© 2026 ForStudents. All rights reserved.',
    nav: { home: 'Home', pricing: 'Pricing', faq: 'FAQ', login: 'Log in', dashboard: 'Dashboard', start: 'Start free' },
    sections: [
      { title: '1. General Provisions', items: ['1.1. This document is a public offer (hereinafter "Offer") to conclude an information services agreement between ForStudents (hereinafter "Provider") and any person who accepts its terms (hereinafter "User").','1.2. Acceptance of this Offer is constituted by registration on https://www.forstudents.online and/or payment of any subscription plan. From the moment of acceptance, the Offer is deemed a concluded agreement.','1.3. Services are provided exclusively through the website https://www.forstudents.online.','1.4. The Provider reserves the right to amend the terms of the Offer unilaterally. Updated terms are published on the website and take effect from the date of publication.'] },
      { title: '2. Subject of Agreement', items: ['2.1. The Provider grants the User access to the ForStudents online service — an AI-powered information platform for generating academic texts (research papers, essays, coursework, and other educational materials).','2.2. The results of the service are provided in electronic form (PDF, DOCX) and are intended exclusively for educational and informational purposes.','2.3. The service supports 8 languages: Russian, Kazakh, English, Spanish, Portuguese, Arabic, French, German.'] },
      { title: '3. Pricing and Payment', items: ['3.1. The service is provided on a free and paid basis according to plans published at https://www.forstudents.online/pricing.','3.2. Free plan: 1 article per month, maximum 1,500 words.','3.3. Paid plans are activated immediately upon payment confirmation.','3.4. Payment is processed via LemonSqueezy, Stripe, or Kaspi Pay. Prices are listed in USD or KZT on the pricing page.','3.5. Subscriptions do not auto-renew. After the paid period expires, the account reverts to the free plan.'] },
      { title: '4. Refund Policy', items: ['4.1. A refund is available within 3 (three) calendar days of payment, provided the User has used no more than 1 (one) article generation under the paid plan.','4.2. To request a refund, the User must email zhumakhan2323@gmail.com with the account email, payment date, and reason.','4.3. Refunds are returned to the original payment method within 5–10 business days.','4.4. No refund will be issued if the User has violated the terms of this Offer.'] },
      { title: '5. Rights and Obligations', items: ['5.1. The Provider undertakes to: maintain 24/7 service availability with permissible downtime of up to 72 hours for maintenance; store user personal data in accordance with applicable law; not transfer data to third parties without the User\'s consent.','5.2. The User undertakes to: use the service only for personal educational purposes; not reproduce, resell, or copy the service or its components; not use automated means for mass content generation; comply with applicable laws.','5.3. The User is prohibited from using the service to generate content that violates the laws of the Republic of Kazakhstan or other applicable jurisdictions.'] },
      { title: '6. Limitation of Liability', items: ['6.1. The service is provided "as is". The Provider does not guarantee the academic originality of generated texts in plagiarism detection systems and is not liable for grades received by the User.','6.2. The Provider is not liable for temporary service unavailability due to technical failures, third-party actions, or force majeure.','6.3. The Provider\'s maximum aggregate liability is limited to the amount actually paid by the User for the current subscription period.','6.4. The Provider is not responsible for the User\'s use of generated content in ways that contradict academic ethics or applicable law.'] },
      { title: '7. Privacy and Personal Data', items: ['7.1. By registering, the User consents to the processing of their personal data (email address, name) for the purpose of providing services set out in this Offer.','7.2. User data is stored on Supabase\'s secure servers in accordance with GDPR and the personal data laws of the Republic of Kazakhstan.','7.3. The Provider does not sell or transfer personal data to third parties for commercial purposes.','7.4. The User may request deletion of their data via account settings or by emailing zhumakhan2323@gmail.com.'] },
      { title: '8. Term and Termination', items: ['8.1. The agreement takes effect upon acceptance of the Offer (registration or payment) and remains in force until the User deletes their account.','8.2. The User may terminate the agreement at any time by deleting their account in the settings.','8.3. The Provider may unilaterally terminate the agreement and block the User\'s account for violation of the terms of this Offer, without refunding paid amounts.'] },
      { title: '9. Governing Law and Dispute Resolution', items: ['9.1. This agreement is governed by and construed in accordance with the laws of the Republic of Kazakhstan.','9.2. All disputes shall be resolved through negotiation. If no agreement is reached, the dispute shall be submitted to a court at the Provider\'s location.','9.3. Pre-trial dispute resolution is mandatory. The period for responding to a claim is 10 (ten) business days.'] },
      { title: '10. Contact Information', items: ['Business ID (BIN): 920425300171','Address: Kazakhstan, Shymkent, Kaziyeva St., Office 1728','Service: ForStudents.online','Website: https://www.forstudents.online','Email: zhumakhan2323@gmail.com','Effective date: June 20, 2026.'] },
    ],
  },
  es: {
    badge: 'Documento legal',
    title: 'Oferta pública',
    subtitle: 'Contrato de servicios de información de ForStudents',
    banner: 'Al utilizar forstudents.online o pagar cualquier plan de suscripción, usted acepta los términos de esta oferta pública. Por favor, lea este documento cuidadosamente antes de registrarse.',
    ctaTitle: '¿Preguntas sobre la oferta?',
    ctaDesc: 'Escríbanos — respondemos en 24 horas.',
    footerCopy: '© 2026 ForStudents. Todos los derechos reservados.',
    nav: { home: 'Inicio', pricing: 'Precios', faq: 'FAQ', login: 'Iniciar sesión', dashboard: 'Mi panel', start: 'Empezar gratis' },
    sections: [
      { title: '1. Disposiciones generales', items: ['1.1. Este documento constituye una oferta pública (en adelante "Oferta") para celebrar un contrato de servicios de información entre ForStudents (en adelante "Proveedor") y cualquier persona que acepte sus términos (en adelante "Usuario").','1.2. La aceptación de esta Oferta se produce mediante el registro en https://www.forstudents.online y/o el pago de cualquier plan de suscripción. A partir del momento de la aceptación, la Oferta se considera un contrato celebrado.','1.3. Los servicios se prestan exclusivamente a través del sitio web https://www.forstudents.online.','1.4. El Proveedor se reserva el derecho de modificar los términos de la Oferta unilateralmente. Los nuevos términos se publican en el sitio web y entran en vigor desde la fecha de publicación.'] },
      { title: '2. Objeto del contrato', items: ['2.1. El Proveedor otorga al Usuario acceso al servicio en línea ForStudents — una plataforma de información basada en inteligencia artificial para generar textos académicos (trabajos de investigación, ensayos, trabajos de curso y otros materiales educativos).','2.2. Los resultados del servicio se proporcionan en formato electrónico (PDF, DOCX) y están destinados exclusivamente a fines educativos e informativos.','2.3. El servicio admite 8 idiomas: ruso, kazajo, inglés, español, portugués, árabe, francés, alemán.'] },
      { title: '3. Precios y forma de pago', items: ['3.1. El servicio se presta de forma gratuita y de pago según los planes publicados en https://www.forstudents.online/pricing.','3.2. Plan gratuito: 1 artículo al mes, máximo 1.500 palabras.','3.3. Los planes de pago se activan inmediatamente tras la confirmación del pago.','3.4. El pago se realiza a través de LemonSqueezy, Stripe o Kaspi Pay. Los precios están indicados en USD o KZT en la página de precios.','3.5. Las suscripciones no se renuevan automáticamente. Al expirar el período pagado, la cuenta vuelve al plan gratuito.'] },
      { title: '4. Política de reembolso', items: ['4.1. Se puede solicitar un reembolso dentro de los 3 (tres) días naturales desde el pago, siempre que el Usuario haya utilizado no más de 1 (una) generación de artículo bajo el plan pagado.','4.2. Para solicitar un reembolso, el Usuario debe enviar un correo a zhumakhan2323@gmail.com indicando el email de la cuenta, la fecha de pago y el motivo.','4.3. Los reembolsos se procesan al método de pago original en un plazo de 5 a 10 días hábiles.','4.4. No se realizará reembolso si el Usuario ha incumplido los términos de esta Oferta.'] },
      { title: '5. Derechos y obligaciones de las partes', items: ['5.1. El Proveedor se compromete a: garantizar la disponibilidad del servicio 24/7 con un tiempo de inactividad permitido de hasta 72 horas para mantenimiento; almacenar los datos personales de acuerdo con la legislación aplicable; no transferir datos a terceros sin el consentimiento del Usuario.','5.2. El Usuario se compromete a: utilizar el servicio únicamente con fines educativos personales; no reproducir, revender ni copiar el servicio o sus componentes; no utilizar medios automatizados para la generación masiva de contenido; cumplir con las leyes aplicables.','5.3. El Usuario tiene prohibido utilizar el servicio para generar contenido que infrinja las leyes de la República de Kazajistán u otras jurisdicciones aplicables.'] },
      { title: '6. Limitación de responsabilidad', items: ['6.1. El servicio se proporciona "tal cual" (as is). El Proveedor no garantiza la originalidad académica de los textos generados en sistemas antiplagio y no es responsable de las calificaciones del Usuario.','6.2. El Proveedor no es responsable de la indisponibilidad temporal del servicio por fallos técnicos, acciones de terceros o fuerza mayor.','6.3. La responsabilidad máxima del Proveedor se limita al importe efectivamente pagado por el Usuario para el período de suscripción actual.','6.4. El Proveedor no es responsable del uso que el Usuario haga del contenido generado de forma contraria a la ética académica o a la legislación aplicable.'] },
      { title: '7. Privacidad y datos personales', items: ['7.1. Al registrarse, el Usuario consiente el tratamiento de sus datos personales (correo electrónico, nombre) con el fin de prestar los servicios establecidos en esta Oferta.','7.2. Los datos de los usuarios se almacenan en los servidores seguros de Supabase de conformidad con el RGPD y la legislación de la República de Kazajistán sobre datos personales.','7.3. El Proveedor no vende ni transfiere datos personales a terceros con fines comerciales.','7.4. El Usuario puede solicitar la eliminación de sus datos a través de la configuración de la cuenta o enviando un correo a zhumakhan2323@gmail.com.'] },
      { title: '8. Vigencia y rescisión del contrato', items: ['8.1. El contrato entra en vigor desde el momento de la aceptación de la Oferta (registro o pago) y permanece vigente hasta que el Usuario elimine su cuenta.','8.2. El Usuario puede rescindir el contrato en cualquier momento eliminando su cuenta en la configuración.','8.3. El Proveedor puede rescindir unilateralmente el contrato y bloquear la cuenta del Usuario en caso de incumplimiento de los términos de esta Oferta, sin reembolso de los importes pagados.'] },
      { title: '9. Legislación aplicable y resolución de disputas', items: ['9.1. Este contrato se rige e interpreta de acuerdo con las leyes de la República de Kazajistán.','9.2. Todas las disputas se resolverán mediante negociación. Si no se alcanza un acuerdo, la disputa se someterá a un tribunal en el lugar del Proveedor.','9.3. La resolución previa de disputas es obligatoria. El plazo para responder a una reclamación es de 10 (diez) días hábiles.'] },
      { title: '10. Datos de contacto', items: ['BIN (número de identificación): 920425300171','Dirección: Kazajistán, Shymkent, calle Kaziyeva, oficina 1728','Servicio: ForStudents.online','Sitio web: https://www.forstudents.online','Email: zhumakhan2323@gmail.com','Fecha de entrada en vigor: 20 de junio de 2026.'] },
    ],
  },
  pt: {
    badge: 'Documento legal',
    title: 'Oferta pública',
    subtitle: 'Contrato de serviços de informação da ForStudents',
    banner: 'Ao usar forstudents.online ou pagar qualquer plano de assinatura, você concorda com os termos desta oferta pública. Por favor, leia este documento cuidadosamente antes de se registrar.',
    ctaTitle: 'Dúvidas sobre a oferta?',
    ctaDesc: 'Escreva para nós — respondemos em 24 horas.',
    footerCopy: '© 2026 ForStudents. Todos os direitos reservados.',
    nav: { home: 'Início', pricing: 'Preços', faq: 'FAQ', login: 'Entrar', dashboard: 'Meu painel', start: 'Começar grátis' },
    sections: [
      { title: '1. Disposições gerais', items: ['1.1. Este documento constitui uma oferta pública (doravante "Oferta") para celebrar um contrato de serviços de informação entre ForStudents (doravante "Prestador") e qualquer pessoa que aceite seus termos (doravante "Usuário").','1.2. A aceitação desta Oferta ocorre mediante o registro em https://www.forstudents.online e/ou o pagamento de qualquer plano de assinatura. A partir do momento da aceitação, a Oferta é considerada um contrato celebrado.','1.3. Os serviços são prestados exclusivamente por meio do site https://www.forstudents.online.','1.4. O Prestador reserva-se o direito de alterar os termos da Oferta unilateralmente. Os novos termos são publicados no site e entram em vigor a partir da data de publicação.'] },
      { title: '2. Objeto do contrato', items: ['2.1. O Prestador concede ao Usuário acesso ao serviço online ForStudents — uma plataforma de informação baseada em inteligência artificial para geração de textos acadêmicos (trabalhos de pesquisa, redações, trabalhos de curso e outros materiais educacionais).','2.2. Os resultados do serviço são fornecidos em formato eletrônico (PDF, DOCX) e destinam-se exclusivamente a fins educacionais e informativos.','2.3. O serviço suporta 8 idiomas: russo, cazaque, inglês, espanhol, português, árabe, francês, alemão.'] },
      { title: '3. Preços e forma de pagamento', items: ['3.1. O serviço é fornecido de forma gratuita e paga conforme os planos publicados em https://www.forstudents.online/pricing.','3.2. Plano gratuito: 1 artigo por mês, máximo de 1.500 palavras.','3.3. Os planos pagos são ativados imediatamente após a confirmação do pagamento.','3.4. O pagamento é processado via LemonSqueezy, Stripe ou Kaspi Pay. Os preços estão indicados em USD ou KZT na página de preços.','3.5. As assinaturas não se renovam automaticamente. Após o vencimento do período pago, a conta retorna ao plano gratuito.'] },
      { title: '4. Política de reembolso', items: ['4.1. O reembolso está disponível dentro de 3 (três) dias corridos a partir do pagamento, desde que o Usuário tenha utilizado no máximo 1 (uma) geração de artigo no plano pago.','4.2. Para solicitar o reembolso, o Usuário deve enviar um e-mail para zhumakhan2323@gmail.com informando o e-mail da conta, a data do pagamento e o motivo.','4.3. Os reembolsos são processados para o método de pagamento original em 5 a 10 dias úteis.','4.4. O reembolso não será concedido se o Usuário tiver violado os termos desta Oferta.'] },
      { title: '5. Direitos e obrigações das partes', items: ['5.1. O Prestador compromete-se a: garantir a disponibilidade do serviço 24/7 com tempo de inatividade permitido de até 72 horas para manutenção; armazenar os dados pessoais dos usuários de acordo com a legislação aplicável; não transferir dados a terceiros sem o consentimento do Usuário.','5.2. O Usuário compromete-se a: usar o serviço apenas para fins educacionais pessoais; não reproduzir, revender ou copiar o serviço ou seus componentes; não usar meios automatizados para geração em massa de conteúdo; cumprir as leis aplicáveis.','5.3. O Usuário está proibido de usar o serviço para gerar conteúdo que viole as leis da República do Cazaquistão ou outras jurisdições aplicáveis.'] },
      { title: '6. Limitação de responsabilidade', items: ['6.1. O serviço é fornecido "como está" (as is). O Prestador não garante a originalidade acadêmica dos textos gerados em sistemas de detecção de plágio e não é responsável pelas notas obtidas pelo Usuário.','6.2. O Prestador não é responsável pela indisponibilidade temporária do serviço devido a falhas técnicas, ações de terceiros ou força maior.','6.3. A responsabilidade máxima do Prestador limita-se ao valor efetivamente pago pelo Usuário para o período de assinatura atual.','6.4. O Prestador não é responsável pelo uso que o Usuário fizer do conteúdo gerado de forma contrária à ética acadêmica ou à legislação aplicável.'] },
      { title: '7. Privacidade e dados pessoais', items: ['7.1. Ao se registrar, o Usuário consente com o processamento de seus dados pessoais (endereço de e-mail, nome) com a finalidade de prestar os serviços estabelecidos nesta Oferta.','7.2. Os dados dos usuários são armazenados nos servidores seguros da Supabase em conformidade com o RGPD e a legislação da República do Cazaquistão sobre dados pessoais.','7.3. O Prestador não vende nem transfere dados pessoais a terceiros para fins comerciais.','7.4. O Usuário pode solicitar a exclusão de seus dados nas configurações da conta ou enviando um e-mail para zhumakhan2323@gmail.com.'] },
      { title: '8. Vigência e rescisão do contrato', items: ['8.1. O contrato entra em vigor a partir do momento da aceitação da Oferta (registro ou pagamento) e permanece válido até que o Usuário exclua sua conta.','8.2. O Usuário pode rescindir o contrato a qualquer momento excluindo sua conta nas configurações.','8.3. O Prestador pode rescindir unilateralmente o contrato e bloquear a conta do Usuário por violação dos termos desta Oferta, sem reembolso dos valores pagos.'] },
      { title: '9. Legislação aplicável e resolução de disputas', items: ['9.1. Este contrato é regido e interpretado de acordo com as leis da República do Cazaquistão.','9.2. Todas as disputas serão resolvidas por negociação. Caso não seja alcançado um acordo, a disputa será submetida a um tribunal no local do Prestador.','9.3. A resolução prévia de disputas é obrigatória. O prazo para responder a uma reclamação é de 10 (dez) dias úteis.'] },
      { title: '10. Informações de contato', items: ['BIN (número de identificação): 920425300171','Endereço: Cazaquistão, Shymkent, rua Kaziyeva, escritório 1728','Serviço: ForStudents.online','Site: https://www.forstudents.online','E-mail: zhumakhan2323@gmail.com','Data de entrada em vigor: 20 de junho de 2026.'] },
    ],
  },
  ar: {
    badge: 'وثيقة قانونية',
    title: 'العرض العام',
    subtitle: 'اتفاقية خدمات المعلومات لـ ForStudents',
    banner: 'باستخدام موقع forstudents.online أو الدفع مقابل أي خطة اشتراك، فإنك توافق على شروط هذا العرض العام. يُرجى قراءة هذه الوثيقة بعناية قبل التسجيل.',
    ctaTitle: 'هل لديك أسئلة حول العرض؟',
    ctaDesc: 'اكتب لنا — نرد خلال 24 ساعة.',
    footerCopy: '© 2026 ForStudents. جميع الحقوق محفوظة.',
    nav: { home: 'الرئيسية', pricing: 'الأسعار', faq: 'FAQ', login: 'تسجيل الدخول', dashboard: 'لوحتي', start: 'ابدأ مجاناً' },
    sections: [
      { title: '1. الأحكام العامة', items: ['1.1. تُعدّ هذه الوثيقة عرضاً عاماً (المشار إليه بـ "العرض") لإبرام عقد خدمات معلومات بين ForStudents (المشار إليها بـ "مقدّم الخدمة") وأي شخص يقبل شروطه (المشار إليه بـ "المستخدم").','1.2. يُعدّ قبول هذا العرض بالتسجيل في https://www.forstudents.online و/أو الدفع مقابل أي خطة اشتراك. ومنذ لحظة القبول، يُعتبر العرض عقداً مُبرماً.','1.3. تُقدَّم الخدمات حصراً عبر الموقع الإلكتروني https://www.forstudents.online.','1.4. يحتفظ مقدّم الخدمة بحق تعديل شروط العرض من جانب واحد. تُنشر الشروط الجديدة على الموقع وتسري من تاريخ النشر.'] },
      { title: '2. موضوع العقد', items: ['2.1. يمنح مقدّم الخدمة المستخدمَ حق الوصول إلى الخدمة الإلكترونية ForStudents — منصة معلوماتية مدعومة بالذكاء الاصطناعي لإنشاء نصوص أكاديمية (أوراق بحثية ومقالات وأعمال دراسية ومواد تعليمية أخرى).','2.2. تُقدَّم نتائج الخدمة بصيغة إلكترونية (PDF, DOCX) وهي مخصصة حصراً للأغراض التعليمية والمعلوماتية.','2.3. تدعم الخدمة 8 لغات: الروسية، والكازاخية، والإنجليزية، والإسبانية، والبرتغالية، والعربية، والفرنسية، والألمانية.'] },
      { title: '3. الأسعار وطريقة الدفع', items: ['3.1. تُقدَّم الخدمة بصورة مجانية ومدفوعة وفقاً لخطط الأسعار المنشورة على https://www.forstudents.online/pricing.','3.2. الخطة المجانية: مقالة واحدة شهرياً، بحد أقصى 1,500 كلمة.','3.3. تُفعَّل الخطط المدفوعة فور تأكيد الدفع.','3.4. يتم الدفع عبر LemonSqueezy أو Stripe أو Kaspi Pay. الأسعار مدرجة بالدولار الأمريكي أو التنغي في صفحة الأسعار.','3.5. لا تُجدَّد الاشتراكات تلقائياً. بعد انتهاء الفترة المدفوعة، يعود الحساب إلى الخطة المجانية.'] },
      { title: '4. سياسة الاسترداد', items: ['4.1. يمكن طلب الاسترداد خلال 3 (ثلاثة) أيام تقويمية من تاريخ الدفع، شريطة ألا يكون المستخدم قد استخدم أكثر من مقال واحد في إطار الخطة المدفوعة.','4.2. لطلب الاسترداد، يجب إرسال بريد إلكتروني إلى zhumakhan2323@gmail.com مع ذكر البريد الإلكتروني للحساب وتاريخ الدفع وسبب الاسترداد.','4.3. تُعاد المبالغ إلى وسيلة الدفع الأصلية في غضون 5 إلى 10 أيام عمل.','4.4. لن يُجرى أي استرداد إذا انتهك المستخدم شروط هذا العرض.'] },
      { title: '5. حقوق والتزامات الطرفين', items: ['5.1. يلتزم مقدّم الخدمة بـ: ضمان توافر الخدمة على مدار الساعة مع وقت توقف مسموح به يصل إلى 72 ساعة للصيانة؛ تخزين البيانات الشخصية وفقاً للقانون؛ عدم نقل البيانات إلى أطراف ثالثة دون موافقة المستخدم.','5.2. يلتزم المستخدم بـ: استخدام الخدمة للأغراض التعليمية الشخصية فحسب؛ عدم إعادة إنتاج الخدمة أو إعادة بيعها أو نسخها؛ عدم استخدام الوسائل الآلية لإنشاء المحتوى بالجملة؛ الامتثال للقوانين المعمول بها.','5.3. يُحظر على المستخدم استخدام الخدمة لإنشاء محتوى ينتهك قوانين جمهورية كازاخستان أو الولايات القضائية الأخرى.'] },
      { title: '6. تحديد المسؤولية', items: ['6.1. تُقدَّم الخدمة "كما هي" (as is). لا يضمن مقدّم الخدمة الأصالة الأكاديمية للنصوص المُنشأة في أنظمة كشف الانتحال ولا يتحمل مسؤولية الدرجات التي يحصل عليها المستخدم.','6.2. لا يُسأل مقدّم الخدمة عن عدم توافر الخدمة مؤقتاً بسبب أعطال تقنية أو قوة قاهرة.','6.3. تقتصر المسؤولية القصوى لمقدّم الخدمة على المبلغ الذي دفعه المستخدم لفترة الاشتراك الحالية.','6.4. لا يُسأل مقدّم الخدمة عن استخدام المستخدم للمحتوى بطرق تتعارض مع أخلاقيات البحث العلمي أو القانون.'] },
      { title: '7. الخصوصية والبيانات الشخصية', items: ['7.1. بالتسجيل في الموقع، يوافق المستخدم على معالجة بياناته الشخصية (البريد الإلكتروني، الاسم) بغرض تقديم الخدمات المنصوص عليها في هذا العرض.','7.2. تُخزَّن بيانات المستخدمين على خوادم Supabase الآمنة وفقاً للائحة GDPR وتشريعات جمهورية كازاخستان المتعلقة بالبيانات الشخصية.','7.3. لا يبيع مقدّم الخدمة البيانات الشخصية ولا ينقلها إلى أطراف ثالثة لأغراض تجارية.','7.4. يجوز للمستخدم طلب حذف بياناته عبر إعدادات الحساب أو بإرسال بريد إلكتروني إلى zhumakhan2323@gmail.com.'] },
      { title: '8. مدة العقد وإنهاؤه', items: ['8.1. يسري العقد من لحظة قبول العرض (التسجيل أو الدفع) ويظل نافذاً حتى يحذف المستخدم حسابه.','8.2. يجوز للمستخدم إنهاء العقد في أي وقت بحذف حسابه في الإعدادات.','8.3. يجوز لمقدّم الخدمة إنهاء العقد من جانب واحد وتعليق حساب المستخدم في حال انتهاك شروط هذا العرض، دون رد المبالغ المدفوعة.'] },
      { title: '9. القانون المعمول به وتسوية النزاعات', items: ['9.1. يخضع هذا العقد ويُفسَّر وفقاً لقوانين جمهورية كازاخستان.','9.2. تُحلّ جميع النزاعات عبر التفاوض. وفي حال تعذّر التوصل إلى اتفاق، يُحال النزاع إلى المحكمة المختصة في موقع مقدّم الخدمة.','9.3. التسوية السابقة للتقاضي إلزامية. مدة الرد على الشكوى 10 (عشرة) أيام عمل.'] },
      { title: '10. بيانات الاتصال', items: ['رقم التعريف التجاري (BIN): 920425300171','العنوان: كازاخستان، شيمكنت، شارع كازييفا، مكتب 1728','الخدمة: ForStudents.online','الموقع الإلكتروني: https://www.forstudents.online','البريد الإلكتروني: zhumakhan2323@gmail.com','تاريخ السريان: 20 يونيو 2026.'] },
    ],
  },
  fr: {
    badge: 'Document légal',
    title: 'Offre publique',
    subtitle: "Contrat de services d'information ForStudents",
    banner: "En utilisant forstudents.online ou en payant un abonnement, vous acceptez les termes de la présente offre publique. Veuillez lire attentivement ce document avant de vous inscrire.",
    ctaTitle: "Des questions sur l'offre ?",
    ctaDesc: 'Écrivez-nous — nous répondons dans les 24 heures.',
    footerCopy: '© 2026 ForStudents. Tous droits réservés.',
    nav: { home: 'Accueil', pricing: 'Tarifs', faq: 'FAQ', login: 'Se connecter', dashboard: 'Mon espace', start: 'Commencer gratuitement' },
    sections: [
      { title: '1. Dispositions générales', items: ["1.1. Ce document constitue une offre publique (ci-après \"Offre\") pour conclure un contrat de services d'information entre ForStudents (ci-après \"Prestataire\") et toute personne acceptant ses termes (ci-après \"Utilisateur\").","1.2. L'acceptation de cette Offre se fait par l'inscription sur https://www.forstudents.online et/ou le paiement d'un abonnement. À partir du moment de l'acceptation, l'Offre est réputée contrat conclu.",'1.3. Les services sont fournis exclusivement via le site https://www.forstudents.online.',"1.4. Le Prestataire se réserve le droit de modifier les termes de l'Offre unilatéralement. Les nouveaux termes sont publiés sur le site et entrent en vigueur à compter de la date de publication."] },
      { title: '2. Objet du contrat', items: ["2.1. Le Prestataire accorde à l'Utilisateur l'accès au service en ligne ForStudents — une plateforme d'information basée sur l'intelligence artificielle pour la génération de textes académiques (travaux de recherche, dissertations, travaux de cours et autres matériaux pédagogiques).",'2.2. Les résultats du service sont fournis en format électronique (PDF, DOCX) et sont destinés exclusivement à des fins éducatives et informatives.','2.3. Le service prend en charge 8 langues : russe, kazakh, anglais, espagnol, portugais, arabe, français, allemand.'] },
      { title: '3. Tarifs et modalités de paiement', items: ['3.1. Le service est fourni à titre gratuit et payant selon les plans publiés sur https://www.forstudents.online/pricing.','3.2. Plan gratuit : 1 article par mois, maximum 1 500 mots.','3.3. Les plans payants sont activés immédiatement après confirmation du paiement.','3.4. Le paiement est effectué via LemonSqueezy, Stripe ou Kaspi Pay. Les prix sont indiqués en USD ou KZT sur la page des tarifs.',"3.5. Les abonnements ne se renouvellent pas automatiquement. À l'expiration de la période payée, le compte revient au plan gratuit."] },
      { title: '4. Politique de remboursement', items: ["4.1. Un remboursement est possible dans les 3 (trois) jours calendaires suivant le paiement, à condition que l'Utilisateur n'ait utilisé qu'au plus 1 (une) génération d'article dans le cadre du plan payé.",'4.2. Pour demander un remboursement, envoyer un e-mail à zhumakhan2323@gmail.com en indiquant l\'adresse e-mail du compte, la date de paiement et le motif.','4.3. Les remboursements sont effectués sur le mode de paiement d\'origine dans un délai de 5 à 10 jours ouvrables.',"4.4. Aucun remboursement ne sera effectué si l'Utilisateur a violé les termes de cette Offre."] },
      { title: '5. Droits et obligations des parties', items: ["5.1. Le Prestataire s'engage à : garantir la disponibilité du service 24h/24 et 7j/7 avec une indisponibilité autorisée jusqu'à 72 heures pour maintenance ; stocker les données personnelles conformément à la législation applicable ; ne pas transférer de données à des tiers sans le consentement de l'Utilisateur.","5.2. L'Utilisateur s'engage à : utiliser le service uniquement à des fins éducatives personnelles ; ne pas reproduire, revendre ou copier le service ; ne pas utiliser de moyens automatisés pour la génération de contenu en masse ; respecter les lois applicables.","5.3. L'Utilisateur est interdit d'utiliser le service pour générer du contenu qui viole les lois de la République du Kazakhstan ou d'autres juridictions applicables."] },
      { title: '6. Limitation de responsabilité', items: ['6.1. Le service est fourni "tel quel" (as is). Le Prestataire ne garantit pas l\'originalité académique des textes générés dans les systèmes de détection de plagiat et n\'est pas responsable des notes obtenues par l\'Utilisateur.','6.2. Le Prestataire n\'est pas responsable de l\'indisponibilité temporaire du service due à des défaillances techniques, des actions de tiers ou un cas de force majeure.','6.3. La responsabilité totale maximale du Prestataire est limitée au montant effectivement payé par l\'Utilisateur pour la période d\'abonnement en cours.',"6.4. Le Prestataire n'est pas responsable de l'utilisation du contenu généré de manière contraire à l'éthique académique ou à la législation applicable."] },
      { title: '7. Confidentialité et données personnelles', items: ["7.1. En s'inscrivant, l'Utilisateur consent au traitement de ses données personnelles (adresse e-mail, nom) aux fins de la fourniture des services prévus par cette Offre.",'7.2. Les données des utilisateurs sont stockées sur les serveurs sécurisés de Supabase conformément au RGPD et à la législation de la République du Kazakhstan sur les données personnelles.','7.3. Le Prestataire ne vend ni ne transfère les données personnelles à des tiers à des fins commerciales.',"7.4. L'Utilisateur peut demander la suppression de ses données via les paramètres du compte ou en envoyant un e-mail à zhumakhan2323@gmail.com."] },
      { title: '8. Durée et résiliation du contrat', items: ["8.1. Le contrat prend effet dès l'acceptation de l'Offre (inscription ou paiement) et reste en vigueur jusqu'à la suppression du compte par l'Utilisateur.",'8.2. L\'Utilisateur peut résilier le contrat à tout moment en supprimant son compte dans les paramètres.',"8.3. Le Prestataire peut résilier unilatéralement le contrat et bloquer le compte de l'Utilisateur en cas de violation des termes de cette Offre, sans remboursement des sommes versées."] },
      { title: '9. Droit applicable et règlement des litiges', items: ['9.1. Ce contrat est régi et interprété conformément aux lois de la République du Kazakhstan.','9.2. Tous les litiges seront résolus par négociation. À défaut d\'accord, le litige sera soumis à un tribunal au lieu d\'établissement du Prestataire.','9.3. Le règlement préalable des litiges est obligatoire. Le délai de réponse à une réclamation est de 10 (dix) jours ouvrables.'] },
      { title: '10. Coordonnées', items: ['BIN (numéro d\'identification) : 920425300171','Adresse : Kazakhstan, Shymkent, rue Kaziyeva, bureau 1728','Service : ForStudents.online','Site web : https://www.forstudents.online','E-mail : zhumakhan2323@gmail.com','Date d\'entrée en vigueur : 20 juin 2026.'] },
    ],
  },
  de: {
    badge: 'Rechtsdokument',
    title: 'Öffentliches Angebot',
    subtitle: 'Vertrag über Informationsdienstleistungen von ForStudents',
    banner: 'Durch die Nutzung von forstudents.online oder die Bezahlung eines Abonnements stimmen Sie den Bedingungen dieses öffentlichen Angebots zu. Bitte lesen Sie dieses Dokument sorgfältig, bevor Sie sich registrieren.',
    ctaTitle: 'Fragen zum Angebot?',
    ctaDesc: 'Schreiben Sie uns — wir antworten innerhalb von 24 Stunden.',
    footerCopy: '© 2026 ForStudents. Alle Rechte vorbehalten.',
    nav: { home: 'Startseite', pricing: 'Preise', faq: 'FAQ', login: 'Anmelden', dashboard: 'Mein Bereich', start: 'Kostenlos starten' },
    sections: [
      { title: '1. Allgemeine Bestimmungen', items: ['1.1. Dieses Dokument stellt ein öffentliches Angebot (nachfolgend "Angebot") zum Abschluss eines Informationsdienstleistungsvertrags zwischen ForStudents (nachfolgend "Anbieter") und jeder Person dar, die seine Bedingungen akzeptiert (nachfolgend "Nutzer").','1.2. Die Annahme dieses Angebots erfolgt durch die Registrierung auf https://www.forstudents.online und/oder die Zahlung eines Abonnements. Ab dem Zeitpunkt der Annahme gilt das Angebot als abgeschlossener Vertrag.','1.3. Dienste werden ausschließlich über die Website https://www.forstudents.online erbracht.','1.4. Der Anbieter behält sich das Recht vor, die Bedingungen des Angebots einseitig zu ändern. Neue Bedingungen werden auf der Website veröffentlicht und treten ab dem Veröffentlichungsdatum in Kraft.'] },
      { title: '2. Vertragsgegenstand', items: ['2.1. Der Anbieter gewährt dem Nutzer Zugang zum Online-Dienst ForStudents — einer KI-basierten Informationsplattform zur Erstellung akademischer Texte (Forschungsarbeiten, Aufsätze, Hausarbeiten und andere Lernmaterialien).','2.2. Die Ergebnisse des Dienstes werden in elektronischer Form (PDF, DOCX) bereitgestellt und sind ausschließlich für Bildungs- und Informationszwecke bestimmt.','2.3. Der Dienst unterstützt 8 Sprachen: Russisch, Kasachisch, Englisch, Spanisch, Portugiesisch, Arabisch, Französisch, Deutsch.'] },
      { title: '3. Preise und Zahlungsmodalitäten', items: ['3.1. Der Dienst wird kostenlos und kostenpflichtig gemäß den unter https://www.forstudents.online/pricing veröffentlichten Plänen bereitgestellt.','3.2. Kostenloser Plan: 3 Artikel pro Monat, maximal 1.500 Wörter.','3.3. Kostenpflichtige Pläne werden unmittelbar nach Zahlungsbestätigung aktiviert.','3.4. Die Zahlung erfolgt über LemonSqueezy, Stripe oder Kaspi Pay. Die Preise sind auf der Preisseite in USD oder KZT angegeben.','3.5. Abonnements verlängern sich nicht automatisch. Nach Ablauf des bezahlten Zeitraums kehrt das Konto zum kostenlosen Plan zurück.'] },
      { title: '4. Rückerstattungsrichtlinie', items: ['4.1. Eine Rückerstattung ist innerhalb von 3 (drei) Kalendertagen ab dem Zahlungsdatum möglich, sofern der Nutzer nicht mehr als 1 (einen) Artikel im Rahmen des kostenpflichtigen Plans generiert hat.','4.2. Um eine Rückerstattung anzufordern, muss der Nutzer eine E-Mail an zhumakhan2323@gmail.com senden mit der Konto-E-Mail, dem Zahlungsdatum und dem Grund.','4.3. Rückerstattungen werden innerhalb von 5 bis 10 Werktagen auf die ursprüngliche Zahlungsmethode vorgenommen.','4.4. Keine Rückerstattung erfolgt, wenn der Nutzer die Bedingungen dieses Angebots verletzt hat.'] },
      { title: '5. Rechte und Pflichten der Parteien', items: ['5.1. Der Anbieter verpflichtet sich: die Dienstverfügbarkeit rund um die Uhr zu gewährleisten, mit zulässigen Ausfallzeiten von bis zu 72 Stunden für Wartungsarbeiten; personenbezogene Daten in Übereinstimmung mit dem anwendbaren Recht zu speichern; keine Daten ohne Zustimmung des Nutzers an Dritte weiterzugeben.','5.2. Der Nutzer verpflichtet sich: den Dienst nur für persönliche Bildungszwecke zu nutzen; den Dienst oder seine Komponenten nicht zu reproduzieren, weiterzuverkaufen oder zu kopieren; keine automatisierten Mittel zur Masseninhaltsgenerierung zu verwenden; die geltenden Gesetze einzuhalten.','5.3. Es ist dem Nutzer untersagt, den Dienst zur Erstellung von Inhalten zu verwenden, die gegen die Gesetze der Republik Kasachstan oder andere anwendbare Rechtsordnungen verstoßen.'] },
      { title: '6. Haftungsbeschränkung', items: ['6.1. Der Dienst wird "wie besehen" (as is) bereitgestellt. Der Anbieter garantiert nicht die akademische Originalität der generierten Texte in Plagiatserkennungssystemen und haftet nicht für die vom Nutzer erzielten Noten.','6.2. Der Anbieter haftet nicht für vorübergehende Nichtverfügbarkeit des Dienstes aufgrund technischer Ausfälle, Handlungen Dritter oder höherer Gewalt.','6.3. Die maximale Gesamthaftung des Anbieters ist auf den vom Nutzer tatsächlich für den laufenden Abonnementzeitraum gezahlten Betrag beschränkt.','6.4. Der Anbieter ist nicht verantwortlich für die Verwendung des generierten Inhalts auf eine Weise, die der akademischen Ethik oder dem anwendbaren Recht widerspricht.'] },
      { title: '7. Datenschutz und personenbezogene Daten', items: ['7.1. Durch die Registrierung stimmt der Nutzer der Verarbeitung seiner personenbezogenen Daten (E-Mail-Adresse, Name) zum Zweck der Erbringung der in diesem Angebot vorgesehenen Dienste zu.','7.2. Nutzerdaten werden auf den sicheren Servern von Supabase gemäß der DSGVO und den Datenschutzgesetzen der Republik Kasachstan gespeichert.','7.3. Der Anbieter verkauft oder überträgt personenbezogene Daten nicht an Dritte zu kommerziellen Zwecken.','7.4. Der Nutzer kann die Löschung seiner Daten über die Kontoeinstellungen oder per E-Mail an zhumakhan2323@gmail.com beantragen.'] },
      { title: '8. Laufzeit und Kündigung des Vertrags', items: ['8.1. Der Vertrag tritt mit der Annahme des Angebots (Registrierung oder Zahlung) in Kraft und bleibt bis zur Löschung des Kontos durch den Nutzer gültig.','8.2. Der Nutzer kann den Vertrag jederzeit durch Löschen seines Kontos in den Einstellungen kündigen.','8.3. Der Anbieter kann den Vertrag einseitig kündigen und das Konto des Nutzers sperren, wenn der Nutzer gegen die Bedingungen dieses Angebots verstößt, ohne gezahlte Beträge zu erstatten.'] },
      { title: '9. Anwendbares Recht und Streitbeilegung', items: ['9.1. Dieser Vertrag unterliegt den Gesetzen der Republik Kasachstan und ist in Übereinstimmung damit auszulegen.','9.2. Alle Streitigkeiten werden durch Verhandlung beigelegt. Kann keine Einigung erzielt werden, wird die Streitigkeit einem Gericht am Sitz des Anbieters vorgelegt.','9.3. Die vorgerichtliche Streitbeilegung ist obligatorisch. Die Frist zur Beantwortung einer Reklamation beträgt 10 (zehn) Werktage.'] },
      { title: '10. Kontaktdaten', items: ['BIN (Unternehmenskennnummer): 920425300171','Adresse: Kasachstan, Shymkent, Kaziyeva-Str., Büro 1728','Dienst: ForStudents.online','Website: https://www.forstudents.online','E-Mail: zhumakhan2323@gmail.com','Datum des Inkrafttretens: 20. Juni 2026.'] },
    ],
  },
}

export default function OfertaPage() {
  const { locale } = useLang()
  const p = ofertaT[locale] ?? ofertaT.ru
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
    <main dir={isRtl ? 'rtl' : 'ltr'} style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: '#f8fafc', color: '#0f172a', minHeight: '100vh' }}>
      <style>{`
        .nav-glass { background: rgba(255,255,255,0.95) !important; backdrop-filter: blur(14px); border-bottom: 1px solid rgba(226,232,240,0.8) !important; }
        .nav-transparent { background: linear-gradient(140deg, #0f172a 0%, #1e1b4b 100%) !important; border-bottom: 1px solid rgba(255,255,255,0.06) !important; }
        @media (max-width: 600px) {
          .oferta-nav-links { display: none !important; }
          .oferta-nav { padding: 0 16px !important; }
          .oferta-hero { padding: 60px 20px 40px !important; }
          .oferta-content { padding: 0 16px 60px !important; }
          .oferta-footer { padding: 20px 16px !important; flex-direction: column !important; align-items: center !important; text-align: center !important; }
        }
      `}</style>

      {/* NAV */}
      <nav className={`oferta-nav ${scrolled ? 'nav-glass' : 'nav-transparent'}`}
        style={{ position: 'sticky', top: 0, zIndex: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 48px', height: 68, transition: 'all 0.3s ease', gap: 16 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
          <div style={{ width: 34, height: 34, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 17 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: scrolled ? '#0f172a' : '#fff' }}>ForStudents</span>
        </Link>
        <div className="oferta-nav-links" style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
          <Link href="/" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? '#475569' : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.home}</Link>
          <Link href="/pricing" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? '#475569' : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.pricing}</Link>
          <Link href="/faq" style={{ fontSize: 14, fontWeight: 500, color: scrolled ? '#475569' : 'rgba(255,255,255,0.75)', textDecoration: 'none' }}>{p.nav.faq}</Link>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="pub-nav-extras"><LanguageSwitcher /></span>
          <span className="mobile-lang"><LanguageSwitcher compact /></span>
          {!loggedIn && (
            <Link className="oferta-nav-links" href="/auth" style={{ fontSize: 14, fontWeight: 600, color: scrolled ? '#475569' : 'rgba(255,255,255,0.85)', textDecoration: 'none', padding: '8px 16px', borderRadius: 8, border: scrolled ? '1px solid #e2e8f0' : '1px solid rgba(255,255,255,0.25)' }}>
              {p.nav.login}
            </Link>
          )}
          <Link href={loggedIn ? '/dashboard' : '/auth'} className="pub-nav-cta"
            style={{ padding: '9px 18px', borderRadius: 9, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: 14, whiteSpace: 'nowrap', boxShadow: '0 2px 8px rgba(99,102,241,0.35)' }}>
            {loggedIn ? `→ ${p.nav.dashboard}` : p.nav.start}
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="oferta-hero" style={{ background: 'linear-gradient(140deg, #0f172a 0%, #1e1b4b 50%, #1d4ed8 100%)', padding: '80px 60px 70px', textAlign: 'center' }}>
        <div className="g-fade-down" style={{ display: 'inline-block', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 100, padding: '5px 16px', fontSize: 12, color: 'rgba(255,255,255,0.9)', marginBottom: 20, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          {p.badge}
        </div>
        <h1 style={{ fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 900, color: '#fff', letterSpacing: '-2px', margin: '0 0 16px' }}>
          {p.title.split(' ').map((w, i) => (
            <span key={i} className="g-word" style={{ animationDelay: `${0.05 + i * 0.08}s` }}>{w}</span>
          ))}
        </h1>
        <p className="g-fade-up" style={{ fontSize: 16, color: 'rgba(255,255,255,0.6)', margin: 0, animationDelay: '0.35s' }}>{p.subtitle}</p>
      </section>

      {/* CONTENT */}
      <section className="oferta-content" style={{ maxWidth: 780, margin: '0 auto', padding: '60px 24px 80px' }}>
        <div className="g-reveal" style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 12, padding: '16px 20px', marginBottom: 40, fontSize: 14, color: '#1e40af', lineHeight: 1.6 }}>
          {p.banner}
        </div>

        {p.sections.map((section, si) => (
          <div key={si} className="g-reveal" style={{ marginBottom: 40, transitionDelay: `${si * 0.06}s` }}>
            <h2 style={{ fontSize: 18, fontWeight: 900, color: '#0f172a', marginBottom: 16, paddingBottom: 12, borderBottom: '2px solid #e2e8f0' }}>
              {section.title}
            </h2>
            <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }}>
              {section.items.map((item, ii) => (
                <div key={ii} style={{ padding: '14px 24px', borderBottom: ii < section.items.length - 1 ? '1px solid #f1f5f9' : 'none', fontSize: 14, color: '#475569', lineHeight: 1.75 }}>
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
      <footer className="oferta-footer" style={{ borderTop: '1px solid #e2e8f0', padding: '28px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, background: '#fff', fontSize: 13 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 13 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, color: '#0f172a' }}>ForStudents</span>
        </div>
        <p style={{ color: '#94a3b8', margin: 0 }}>{p.footerCopy}</p>
        <div style={{ display: 'flex', gap: 20 }}>
          <Link href="/pricing" style={{ color: '#64748b', textDecoration: 'none' }}>{p.nav.pricing}</Link>
          <Link href="/oferta" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>Оферта</Link>
          <Link href="/auth" style={{ color: '#64748b', textDecoration: 'none' }}>{p.nav.login}</Link>
        </div>
      </footer>
    </main>
  )
}
