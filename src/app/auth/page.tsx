// @ts-nocheck
'use client'
import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useLang } from '@/lib/LanguageContext'
import LanguageSwitcher from '@/components/LanguageSwitcher'

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com','guerrillamail.com','guerrillamailblock.com','guerrillamail.info',
  'guerrillamail.biz','guerrillamail.de','guerrillamail.net','guerrillamail.org',
  'tempmail.com','temp-mail.org','temp-mail.io','throwam.com','throwaway.email',
  '10minutemail.com','10minutemail.net','10minutemail.org','minutemail.com',
  'yopmail.com','yopmail.fr','yopmail.net','cool.fr.nf','jetable.fr.nf',
  'nospam.ze.tc','nomail.xl.cx','mega.zik.dj','speed.1s.fr','courriel.fr.nf',
  'moncourrier.fr.nf','monemail.fr.nf','monmail.fr.nf','sharklasers.com',
  'guerrillamailblock.com','grr.la','guerrillamail.info','spam4.me','mailnull.com',
  'maildrop.cc','dispostable.com','discardmail.com','discardmail.de',
  'mailnesia.com','mailnull.com','trashmail.at','trashmail.com','trashmail.me',
  'trashmail.net','trashmail.org','trashmail.io','trashemail.de','trash-mail.at',
  'discard.email','fakeinbox.com','fakeinbox.net','throwam.com','tempr.email',
  'discard.email','mailboxy.fun','getnada.com','nada.email','spamgourmet.com',
  'spamgourmet.net','spamgourmet.org','spamhereplease.com','mailscrap.com',
  'getonemail.com','getonemail.net','mailnew.com','tempe-mail.com',
  'spamfree24.org','spamfree24.de','spamfree.eu','spam.la','antispam.de',
  'baxomale.ht.cx','beefmilk.com','binkmail.com','bio-muesli.net',
  'bobmail.info','bodhi.lawlita.com','bofthew.com','bouncr.com','brefmail.com',
  'broadbandninja.com','bsnow.net','bspamfree.org','bugmenot.com',
  'bulkemailsolutions.com','bum.net','bumpymail.com','casualdx.com',
  'centermail.com','centermail.net','chogmail.com','choicemail1.com',
  'clixser.com','cmail.club','cmail.com','coieo.com','cool.fr.nf',
  'disablemail.com','discard.email','discardmail.com','discardmail.de',
  'disposableaddress.com','disposableinbox.com','dispose.it',
  'dodgeit.com','dodgemail.de','dontreg.com','dontsendmespam.de',
  'drdrb.com','dump-email.info','dumpandfuck.com','dumpmail.de',
  'dumpyemail.com','e4ward.com','email60.com','emailfake.com',
  'emailias.com','emailinfive.com','emailkutu.com','emailmiser.com',
  'emailsensei.com','emailtemporanea.com','emailtemporanea.net',
  'emailtemporario.com.br','emailthe.net','emailto.de','emailwarden.com',
  'emailx.at.hm','emailxfer.com','emkei.cz','emz.net','ephemail.net',
  'etranquil.com','etranquil.net','etranquil.org','explodemail.com',
  'fakeinformation.com','fakemail.fr','fakemailz.com','fammix.com',
  'fansworldwide.de','fantasymail.de','fastacura.com','fastchevy.com',
  'fastchrysler.com','fastkawasaki.com','fastmazda.com','fastmitsubishi.com',
  'fastnissan.com','fastsubaru.com','fastsuzuki.com','fasttoyota.com',
  'fastyamaha.com','filzmail.com','fizmail.com','fleckens.hu','flo.pm',
  'flyspam.com','footard.com','forspam.net','fr33mail.info','frapmail.com',
  'free-email.cf','freemails.ga','fuckingduh.com','fudgerub.com',
  'funnymail.de','furzauflunge.de','fux0ringduh.com','galaxy.tv',
  'gally.jp','garbagemail.org','gehensiemirnichtaufdensack.de',
  'get-mail.cf','get1mail.com','getairmail.com','getmails.eu',
  'getonemail.com','ghosttexter.de','girlsundertheinfluence.com',
  'gishpuppy.com','gmailni.com','gnmail.com','goemailgo.com',
  'gotmail.net','gotmail.org','grangmi.com','great-host.in',
  'grr.la','gsrv.co.uk','gustr.com','h8s.org','hailmail.net',
  'harakirimail.com','hat-geld.de','hatespam.org','herp.in',
  'hmamail.com','hochsitze.com','hopemail.biz','hotpop.com','hulapla.de',
  'ihateyoualot.info','iheartspam.org','ikbenspamvrij.nl','imails.info',
  'inboxalias.com','inboxbear.com','inboxclean.com','inboxclean.org',
  'incognitomail.com','incognitomail.net','incognitomail.org','inoutmail.de',
  'inoutmail.eu','inoutmail.info','inoutmail.net','insorg.org',
  'instant-mail.de','ipoo.org','irish2me.com','iwi.net','jetable.com',
  'jetable.fr.nf','jetable.net','jetable.org','jetable.pp.ua',
  'jnxjn.com','josse.ltd','junk1.tk','junkmail.com','junkmail.gq',
  'jupimail.com','kasmail.com','kaspop.com','killmail.com','killmail.net',
  'klassmaster.com','klassmaster.net','koszmail.pl','kurzepost.de',
  'lavabit.com','letthemeatspam.com','lhsdv.com','ligsb.com',
  'link2mail.net','litedrop.com','lol.ovpn.to','lolfreak.net',
  'lookugly.com','lortemail.dk','lroid.com','lukop.dk','m21.cc',
  'mail-filter.com','mail-temporaire.fr','mail.by','mail.mezimages.net',
  'mail4trash.com','mailbidon.com','mailbiz.biz','mailblocks.com',
  'mailbucket.org','mailcat.biz','mailcatch.com','mailcx.ru',
  'mailde.de','mailde.info','mailexpire.com','mailf5.com',
  'mailforspam.com','mailfreeonline.com','mailfs.com','mailguard.me',
  'mailhazard.com','mailhazard.us','mailimate.com','mailin8r.com',
  'mailinatar.com','mailinator.net','mailinator.org','mailinator.us',
  'mailinator2.com','mailincubator.com','mailismagic.com','mailme.ir',
  'mailme.lv','mailme24.com','mailmetrash.com','mailmoth.com',
  'mailnew.com','mailnull.com','mailpick.biz','mailpluss.com',
  'mailproxsy.com','mailquack.com','mailrock.biz','mailscrap.com',
  'mailseal.de','mailshell.com','mailsiphon.com','mailslapping.com',
  'mailslite.com','mailsnare.net','mailsort.me','mailtemp.info',
  'mailtemporal.com','mailtome.de','mailtothis.com','mailtrash.net',
  'mailtrix.net','mailtv.net','mailzilla.com','mailzilla.org',
  'mbx.cc','mega.zik.dj','meltmail.com','messagebeamer.de',
  'mezimages.net','mfc-markt.de','minemail.in','mintemail.com',
  'mjukglass.nu','ml8.ca','mm.st','moakt.cc','moakt.co','moakt.com',
  'moakt.ws','moburl.com','moncourrier.fr.nf','monemail.fr.nf',
  'monmail.fr.nf','monumentmail.com','msa.minsmail.com','mt2009.com',
  'mt2014.com','mt2015.com','mycard.net.ua','mycleaninbox.net',
  'myemailboxy.com','myfaceb00k.com','myfastmail.com','mynetstore.de',
  'mypacks.net','mypartyclip.de','myphantomemail.com','mysamp.de',
  'mytempemail.com','mytempmail.com','mytrashmail.com','nabuma.com',
  'neomailbox.com','nepwk.com','nervmich.net','nervtmich.net',
  'netmails.com','netmails.net','netzidiot.de','nevermail.de',
  'nice-4u.com','nincsmail.hu','nnh.com','no-spam.ws','noblepioneer.com',
  'nobulk.com','nodezine.com','nogmailspam.info','nojunk.ml',
  'nomail.pw','nomail.xl.cx','nomail2me.com','nomorespamemails.com',
  'nonspam.eu','nonspammer.de','noref.in','norseforce.com',
  'nospamfor.us','nospammail.net','nospamthanks.info','notmailinator.com',
  'notypings.com','nowmymail.com','nowhere.org','nthpost.com',
  'nwldx.com','nwytg.com','o2.co.uk','objectmail.com','obobbo.com',
  'odaymail.com','odnorazovoe.ru','one-time.email','oneoffemail.com',
  'onewaymail.com','online.ms','onqin.com','opayq.com','opentrash.com',
  'optemail.com','orange.fr','otherinbox.comsafe-mail.net','ourklips.com',
  'ourpreviewdomain.com','owlpic.com','pancakemail.com','paplease.com',
  'pjjkp.com','plexolan.de','poczta.onet.pl','politikerclub.de',
  'popesodomy.com','postinbox.com','postpro.net','ppetw.com','privacy.net',
  'probemail.com','proxymail.eu','prtnx.com','prtz.eu','punkass.com',
  'put2.net','putthisinyourspamdatabase.com','pwrby.com','qisdo.com',
  'qisoa.com','qoika.com','qq.com','r3lq3.com','raakim.com',
  'rcpt.at','recode.me','recursor.net','recyclemail.dk','regbypass.com',
  'regbypass.comsafe-mail.net','rejectmail.com','relist.com','remail.cf',
  'removeymail.com','renraku.in','rhyta.com','richfinances.pw',
  'rklips.com','rmqkr.net','rn.com','rng.com','rofl.ms','rppkn.com',
  'rtrtr.com','s0ny.net','safe-mail.net','safetypost.de','sandelf.de',
  'sast.ro','scatmail.com','schafmail.de','schrott-email.de',
  'secretemail.de','secure-email.org','secured-link.net','seekapps.com',
  'selfdestructingmail.com','selfdestructingmail.org','sendspamhere.com',
  'senseless-entertainment.com','services391.com','sharedmailbox.org',
  'shieldedmail.com','shitmail.me','shitmail.org','shitware.nl',
  'shmeriously.com','shortmail.net','sibmail.com','singlespeak.com',
  'skeefmail.com','slapsfromlastnight.com','slopsbox.com','slothmail.net',
  'slushmail.com','smapfree24.com','smapfree24.de','smapfree24.eu',
  'smapfree24.info','smapfree24.org','smellfear.com','smellrear.com',
  'snakemail.com','sneakemail.com','sneakmail.de','snkmail.com',
  'sofimail.com','sofort-mail.de','softpls.asia','sogetthis.com',
  'soMEone.eu','spam.la','spam.su','spam4.me','spamavert.com',
  'spambob.com','spambob.net','spambob.org','spambog.com','spambog.de',
  'spambog.ru','spambox.info','spambox.irishspringrealty.com',
  'spambox.us','spamcannon.com','spamcannon.net','spamcero.com',
  'spamcon.org','spamcorptastic.com','spamcowboy.com','spamcowboy.net',
  'spamcowboy.org','spamday.com','spamex.com','spamfree.eu',
  'spamfree24.de','spamfree24.eu','spamfree24.info','spamfree24.org',
  'spamgourmet.com','spamgourmet.net','spamgourmet.org','spamhereplease.com',
  'spamhole.com','spamify.com','spaminator.de','spamkill.info',
  'spaml.com','spaml.de','spammotel.com','spammy.host','spamoff.de',
  'spamortega.com','spamotron.com','spampoison.com','spamrock.com',
  'spamspot.com','spamslicer.com','spamstack.net','spamthis.co.uk',
  'spamthisplease.com','spamtrail.com','spamtrap.ro','spamtroll.net',
  'speed.1s.fr','spr.io','stuffmail.de','suburbanthug.com',
  'supergreatmail.com','supermailer.jp','superrito.com','superstachel.de',
  'suremail.info','sweetxxx.de','tafmail.com','tagmyfriend.com',
  'talkinator.com','tapchicuoihanoi.com','teewars.org','teleworm.com',
  'teleworm.us','temp-mail.de','temp-mail.org','temp.bartdevos.be',
  'tempalias.com','tempcloud.in','tempe-mail.com','tempinbox.co.uk',
  'tempinbox.com','tempm.com','tempomail.fr','temporamail.com',
  'temporalmail.com','temporaryemail.net','temporaryemail.us',
  'temporaryforwarding.com','temporaryinbox.com','temporarymailaddress.com',
  'tempthe.net','tempymail.com','thanksnospam.info','thecloudindex.com',
  'thisisnotmyrealemail.com','throam.com','throwam.com','throwaway.email',
  'throwam.com','tilien.com','tittbit.in','tizi.com','tmailinator.com',
  'toiea.com','tokenmail.de','toomail.biz','topranklist.de','tradermail.info',
  'trash-mail.at','trash-mail.cf','trash-mail.ga','trash-mail.ml',
  'trash-mail.tk','trash2009.com','trash2010.com','trash2011.com',
  'trashdevil.com','trashdevil.de','trashemail.de','trashmail.at',
  'trashmail.com','trashmail.io','trashmail.me','trashmail.net',
  'trashmail.org','trashmail.xyz','trashmailer.com','trashsmail.com',
  'trillianpro.com','trmailbox.com','tropicalbass.info','trtt.us',
  'turual.com','twinmail.de','twoweirdtricks.com','tyldd.com',
  'uggsrock.com','umail.net','upliftnow.com','uplipht.com',
  'uroid.com','username.e4ward.com','vaguescam.com','venompen.com',
  'vermutlich.net','veryrealemail.com','vidchart.com','viditag.com',
  'viewcastmedia.com','viewcastmedia.net','viewcastmedia.org','vomoto.com',
  'vpn.st','vsimcard.com','vubby.com','walala.org','walkmail.net',
  'wallm.com','watchfull.net','webemail.me','webm4il.info','weg-werf-email.de',
  'wegwerf-emails.de','wegwerfadresse.de','wegwerfemail.com',
  'wegwerfemail.de','wegwerfemail.net','wegwerfemail.org','wegwerfmail.de',
  'wegwerfmail.info','wegwerfmail.net','wegwerfmail.org','wegwerfnummer.de',
  'wetrainbayarea.com','wetrainbayarea.org','wh4f.org','whatiaas.com',
  'whatifnot.com','whiffles.com','whyspam.me','willhackforfood.biz',
  'willselfdestruct.com','winemaven.info','wronghead.com','wuzupmail.net',
  'www.e4ward.com','wwwnew.eu','xagloo.co','xagloo.com','xemaps.com',
  'xents.com','xmaily.com','xoxox.cc','xyzfree.net','yapped.net',
  'yeah.net','yesey.net','yogamaven.com','yopmail.com','yopmail.fr',
  'yourdomain.com','ypmail.webarnak.fr.eu.org','yuurok.com','z1p.biz',
  'zehnminutenmail.de','zetmail.com','zippymail.in','zoemail.net',
  'zoemail.org','zomg.info','zxcv.com','zxcvbnm.com','zzz.com',
])

function isDisposableEmail(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase()
  if (!domain) return false
  return DISPOSABLE_DOMAINS.has(domain)
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ''

export default function AuthPage() {
  const { t, theme, isDark, toggleDark } = useLang()
  const a = t.auth
  const c = theme
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [captchaToken, setCaptchaToken] = useState('')
  const [captchaReady, setCaptchaReady] = useState(null) // null=loading, true=rendered, false=blocked by ISP
  const widgetContainerRef = useRef(null)
  const widgetIdRef = useRef(null)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async () => {
    setError(''); setSuccess('')
    if (!email || !password) { setError(a.errFillAll); return }
    if (password.length < 6) { setError(a.errShortPass); return }
    if (mode === 'register' && isDisposableEmail(email)) {
      setError(a.errDisposable)
      return
    }
    if (mode === 'register' && captchaReady === true && !captchaToken) {
      setError(a.errCaptcha)
      return
    }
    setLoading(true)
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) {
          if (error.message.includes('Invalid login')) setError(a.errWrongCreds)
          else if (error.message.includes('Email not confirmed')) setError(a.errConfirmEmail)
          else setError(a.errLoginFail)
        } else { router.push('/dashboard') }
      } else {
        if (captchaToken) {
          try {
            const vr = await fetch('/api/verify-captcha', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: captchaToken }) })
            const vd = await vr.json()
            if (!vd.success) { setError(a.errCaptcha); return }
          } catch { /* verify endpoint unreachable — proceed */ }
        }
        const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } })
        if (error) {
          if (error.message.includes('already registered')) setError(a.errAlreadyReg)
          else setError(a.errRegFail)
        } else { setSuccess(a.successReg) }
      }
    } finally { setLoading(false) }
  }

  const handleGoogle = async () => {
    setError('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/api/auth/callback` }
    })
    if (error) setError(a.errGoogle)
  }

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || mode !== 'register') {
      if (mode !== 'register') { setCaptchaToken(''); setCaptchaReady(null) }
      return
    }
    const doRender = () => {
      if (!widgetContainerRef.current || !window.turnstile) return
      if (widgetIdRef.current) { try { window.turnstile.remove(widgetIdRef.current) } catch {} }
      widgetIdRef.current = window.turnstile.render(widgetContainerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: token => setCaptchaToken(token),
        'error-callback': () => setCaptchaToken(''),
        'expired-callback': () => setCaptchaToken(''),
        theme: isDark ? 'dark' : 'light',
      })
      setCaptchaReady(true)
    }
    if (window.turnstile) { doRender(); return }
    const existing = document.getElementById('cf-turnstile-script')
    if (!existing) {
      const script = document.createElement('script')
      script.id = 'cf-turnstile-script'
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.onload = doRender
      script.onerror = () => setCaptchaReady(false) // ISP blocked — allow form without captcha
      document.head.appendChild(script)
    }
    return () => {
      if (widgetIdRef.current && window.turnstile) {
        try { window.turnstile.remove(widgetIdRef.current) } catch {}
        widgetIdRef.current = null
      }
      setCaptchaToken('')
    }
  }, [mode, isDark])

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '13px 16px', borderRadius: 10, border: `1.5px solid ${c.border}`,
    background: c.inputBg, color: c.text, fontSize: 15, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
    transition: 'border-color 0.15s',
  }
  const labelStyle: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 600, color: c.textMuted, marginBottom: 7 }

  const perkIcons = ['🌍', '📚', '⚡', '📄']
  const perks = (a.leftPerks as string[]).map((text, i) => ({ icon: perkIcons[i], text }))

  return (
    <main style={{ fontFamily: "'Segoe UI', Arial, sans-serif", minHeight: '100vh', display: 'flex', background: c.bg }}>
      <style>{`
        @media (max-width: 860px) { .auth-left { display: none !important; } .auth-right { flex: 1 !important; min-height: 100vh; } }
        @media (max-width: 600px) { .auth-right-inner { padding: 32px 20px !important; } }
        .auth-input:focus { border-color: #2563eb !important; }
        .auth-btn-google:hover { background: #f8fafc !important; }
      `}</style>

      {/* LEFT PANEL — branding */}
      <div className="auth-left" style={{ width: '44%', background: 'linear-gradient(145deg, #0f172a 0%, #1e1b4b 50%, #1d4ed8 100%)', display: 'flex', flexDirection: 'column', padding: '48px 52px', position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ position: 'absolute', top: -100, right: -80, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle,rgba(99,102,241,0.2) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -40, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle,rgba(59,130,246,0.15) 0%,transparent 70%)', pointerEvents: 'none' }} />

        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 'auto' }}>
          <div style={{ width: 36, height: 36, background: 'rgba(255,255,255,0.15)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 18 }}>F</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: '#fff' }}>ForStudents</span>
        </Link>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', zIndex: 1 }}>
          <h2 style={{ fontSize: 'clamp(28px, 3vw, 38px)', fontWeight: 900, color: '#fff', lineHeight: 1.15, letterSpacing: '-1.5px', margin: '0 0 16px' }}>
            {a.leftHero}<br />
            <span style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{a.leftHero2}</span>
          </h2>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.62)', margin: '0 0 40px', lineHeight: 1.7 }}>
            {a.leftDesc}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {perks.map((p, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 36, height: 36, background: 'rgba(255,255,255,0.1)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 17 }}>{p.icon}</div>
                <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.82)', fontWeight: 500 }}>{p.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 12, marginTop: 40, paddingTop: 32, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex' }}>
            {['A','K','M'].map((l, i) => (
              <div key={i} style={{ width: 32, height: 32, borderRadius: '50%', background: ['#3b82f6','#8b5cf6','#f59e0b'][i], border: '2px solid rgba(255,255,255,0.2)', marginLeft: i > 0 ? -8 : 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: '#fff', fontWeight: 700, fontSize: 12 }}>{l}</span>
              </div>
            ))}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{a.socialCount}</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{a.socialLabel}</div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL — form */}
      <div className="auth-right" style={{ flex: 1, display: 'flex', flexDirection: 'column', background: c.bg }}>
        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 32px', borderBottom: `1px solid ${c.border}` }}>
          <Link href="/" className="auth-left" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
            <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontWeight: 900, fontSize: 13 }}>F</span>
            </div>
            <span style={{ fontWeight: 800, fontSize: 15, color: c.text }}>ForStudents</span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginLeft: 'auto' }}>
            <LanguageSwitcher />
            <button onClick={toggleDark} style={{ background: 'none', border: `1px solid ${c.border}`, borderRadius: 8, cursor: 'pointer', fontSize: 14, padding: '6px 10px', color: c.textMuted, fontFamily: 'inherit' }}>
              {isDark ? '☀️' : '🌙'}
            </button>
            <Link href="/pricing" style={{ fontSize: 13, color: c.textMuted, textDecoration: 'none', fontWeight: 500 }}>{a.viewPricing}</Link>
          </div>
        </div>

        {/* Form area */}
        <div className="auth-right-inner" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 48px' }}>
          <div style={{ width: '100%', maxWidth: 400 }}>
            <div style={{ marginBottom: 32 }}>
              <h1 style={{ fontSize: 28, fontWeight: 900, margin: '0 0 8px', color: c.text, letterSpacing: '-0.5px' }}>
                {mode === 'login' ? a.loginTitle : a.registerTitle}
              </h1>
              <p style={{ fontSize: 14, color: c.textMuted, margin: 0 }}>
                {mode === 'login' ? a.loginSubtitle : a.registerSubtitle}
              </p>
            </div>

            {/* Tab toggle */}
            <div style={{ display: 'flex', background: c.toggleBg, borderRadius: 11, padding: 4, marginBottom: 28, gap: 4 }}>
              {(['login', 'register'] as const).map(m => (
                <button key={m} onClick={() => { setMode(m); setError(''); setSuccess('') }} style={{
                  flex: 1, padding: '10px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', transition: 'all 0.15s',
                  background: mode === m ? c.card : 'transparent',
                  color: mode === m ? c.primary : c.textMuted,
                  boxShadow: mode === m ? `0 1px 6px ${c.shadow}` : 'none',
                }}>{m === 'login' ? a.loginTab : a.registerTab}</button>
              ))}
            </div>

            {error && (
              <div style={{ background: c.dangerLight, border: `1px solid ${c.danger}`, borderRadius: 10, padding: '12px 14px', marginBottom: 20, fontSize: 13, color: c.danger, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <span>⚠️</span><span>{error}</span>
              </div>
            )}
            {success && (
              <div style={{ background: c.successLight, border: `1px solid ${c.success}`, borderRadius: 10, padding: '12px 14px', marginBottom: 20, fontSize: 13, color: c.success, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <span>✅</span><span>{success}</span>
              </div>
            )}

            {/* Fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {mode === 'register' && (
                <div>
                  <label style={labelStyle}>{a.nameLabel}</label>
                  <input className="auth-input" type="text" value={name} onChange={e => setName(e.target.value)}
                    placeholder={a.namePlaceholder} onKeyDown={e => e.key === 'Enter' && handleSubmit()} style={inputStyle} />
                </div>
              )}
              <div>
                <label style={labelStyle}>{a.emailLabel}</label>
                <input className="auth-input" type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="student@example.com" onKeyDown={e => e.key === 'Enter' && handleSubmit()} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>{a.passwordLabel}</label>
                <input className="auth-input" type="password" value={password} onChange={e => setPassword(e.target.value)}
                  placeholder={a.passwordPlaceholder} onKeyDown={e => e.key === 'Enter' && handleSubmit()} style={inputStyle} />
              </div>
              {mode === 'register' && TURNSTILE_SITE_KEY && (
                <div>
                  <div ref={widgetContainerRef} style={{ display: captchaReady === true ? 'block' : 'none' }} />
                  {captchaReady === false && (
                    <div style={{ fontSize: 12, color: '#f59e0b', padding: '4px 0' }}>
                      ⚠️ Защита от ботов недоступна в вашей сети — продолжите без неё
                    </div>
                  )}
                </div>
              )}
              <button onClick={handleSubmit} disabled={loading} style={{
                width: '100%', padding: '14px', borderRadius: 11, border: 'none',
                background: loading ? '#93c5fd' : 'linear-gradient(135deg, #2563eb, #7c3aed)',
                color: '#fff', fontWeight: 700, fontSize: 15, cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit', boxShadow: loading ? 'none' : '0 4px 16px rgba(99,102,241,0.3)', transition: 'all 0.2s',
              }}>
                {loading ? a.loading : mode === 'login' ? a.loginBtn : a.registerBtn}
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0' }}>
              <div style={{ flex: 1, height: 1, background: c.border }} />
              <span style={{ fontSize: 12, color: c.textLight, whiteSpace: 'nowrap' }}>{a.orVia}</span>
              <div style={{ flex: 1, height: 1, background: c.border }} />
            </div>

            <button className="auth-btn-google" onClick={handleGoogle} style={{
              width: '100%', padding: '13px', borderRadius: 11, border: `1.5px solid ${c.border}`,
              background: c.card, color: c.text, fontSize: 14, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              fontWeight: 600, fontFamily: 'inherit', transition: 'background 0.15s',
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              {a.googleBtn}
            </button>

            <p style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: c.textLight, lineHeight: 1.6 }}>{a.terms}</p>
          </div>
        </div>
      </div>
    </main>
  )
}
