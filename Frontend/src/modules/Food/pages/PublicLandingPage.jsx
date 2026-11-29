import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion"
import {
  Utensils, Truck, Store, Shield, Clock, Heart, Star, Zap, CheckCircle2,
  MapPin, Wallet, ThumbsUp, Award, Smile, Package,
  Search, ShoppingCart, ChefHat, Bike, PackageCheck,
  ChevronDown, Quote, Phone, Mail, Facebook, Instagram, Twitter, Linkedin, Youtube,
  ArrowRight,
} from "lucide-react"
import { landingPageAPI } from "@food/api"
import { getFirstEnabledModulePath } from "@core/guards/ModuleEnabledRoute"
import { useSettings } from "@core/context/SettingsContext"
import { getAppLogo, getCachedSettings, getCompanyName, subscribeBusinessSettings } from "@common/utils/businessSettings"

const ICONS = {
  Utensils, Truck, Store, Shield, Clock, Heart, Star, Zap, CheckCircle2,
  MapPin, Wallet, ThumbsUp, Award, Smile, Package,
  Search, ShoppingCart, ChefHat, Bike, PackageCheck,
}

const SOCIAL_ICONS = { facebook: Facebook, instagram: Instagram, twitter: Twitter, linkedin: Linkedin, youtube: Youtube }

const Icon = ({ name, className, fallback = Utensils }) => {
  const Cmp = ICONS[name] || fallback
  return <Cmp className={className} />
}

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  show: (delay = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] } }),
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  show: (delay = 0) => ({ opacity: 1, scale: 1, transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] } }),
}

const Reveal = ({ children, variants = fadeUp, delay = 0, once = true, amount = 0.25, className }) => (
  <motion.div initial="hidden" whileInView="show" viewport={{ once, amount }} variants={variants} custom={delay} className={className}>
    {children}
  </motion.div>
)

/** Floating blob: slow, continuous drift + pulse — gives the background life instead of sitting static. */
const FloatingBlob = ({ className, color, size = 450, duration = 12, delay = 0 }) => (
  <motion.div
    className={`absolute rounded-full blur-[110px] pointer-events-none ${className}`}
    style={{ width: size, height: size, backgroundColor: color }}
    animate={{
      x: [0, 40, -20, 0],
      y: [0, -30, 20, 0],
      scale: [1, 1.15, 0.95, 1],
    }}
    transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
  />
)

/** Card that tilts toward the cursor in 3D and lifts on hover — the signature premium-SaaS interaction. */
const TiltCard = ({ children, className, glowColor }) => {
  const ref = useRef(null)
  const rotateX = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 })
  const rotateY = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 })
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false })

  const handleMouseMove = (e) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    rotateY.set((px - 0.5) * 14)
    rotateX.set((0.5 - py) * 14)
    setGlow({ x: px * 100, y: py * 100, active: true })
  }

  const handleMouseLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
    setGlow((g) => ({ ...g, active: false }))
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", transformPerspective: 900 }}
      whileHover={{ y: -10, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className={`relative overflow-hidden ${className}`}
    >
      {glowColor && (
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            opacity: glow.active ? 1 : 0,
            background: `radial-gradient(400px circle at ${glow.x}% ${glow.y}%, ${glowColor}2a, transparent 70%)`,
          }}
        />
      )}
      {children}
    </motion.div>
  )
}

/** Splits a heading into words and reveals them in sequence — reads as motion, not a static block of text. */
const WordReveal = ({ text, className, style, delay = 0 }) => (
  <h1 className={className} style={style}>
    {String(text || "").split(" ").map((word, idx) => (
      <span key={idx} className="inline-block overflow-hidden align-top mr-[0.28em]">
        <motion.span
          className="inline-block"
          initial={{ y: "110%" }}
          animate={{ y: "0%" }}
          transition={{ duration: 0.7, delay: delay + idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          {word}
        </motion.span>
      </span>
    ))}
  </h1>
)

function FaqItem({ item, isOpen, onToggle, secondaryColor }) {
  return (
    <div className="border-b border-slate-100 last:border-0">
      <button type="button" onClick={onToggle} className="w-full py-5 flex items-center justify-between text-left gap-4 group">
        <span className="font-semibold text-base" style={{ color: secondaryColor }}>{item.question}</span>
        <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-slate-50 group-hover:bg-slate-100 transition-colors">
          <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
        </span>
      </button>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="overflow-hidden"
      >
        <p className="pb-5 text-slate-500 leading-relaxed pr-10">{item.answer}</p>
      </motion.div>
    </div>
  )
}

export default function PublicLandingPage() {
  const navigate = useNavigate()
  const { settings } = useSettings()
  const [page, setPage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [openFaq, setOpenFaq] = useState(0)
  const [logoUrl, setLogoUrl] = useState(() => getAppLogo("user") || null)
  const [companyName, setCompanyName] = useState(() => getCompanyName() || "Cravioo")
  const [brandSettings, setBrandSettings] = useState(() => getCachedSettings())
  const { scrollY } = useScroll()
  const heroParallax = useTransform(scrollY, [0, 600], [0, 90])

  useEffect(() => {
    let cancelled = false
    landingPageAPI
      .getPublic()
      .then((res) => { if (!cancelled) setPage(res?.data?.data?.landingPage || null) })
      .catch(() => { if (!cancelled) setPage(null) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    const apply = (s) => {
      const realLogo = getAppLogo("user") || s?.userLogo?.url
      if (realLogo) setLogoUrl(realLogo)
      if (s?.companyName) setCompanyName(s.companyName)
      if (s) setBrandSettings(s)
    }
    apply(getCachedSettings())
    return subscribeBusinessSettings(apply)
  }, [])

  useEffect(() => {
    if (!loading && !page) {
      navigate(getFirstEnabledModulePath(settings), { replace: true })
    }
  }, [loading, page, settings, navigate])

  if (loading || !page) {
    return <div className="min-h-screen bg-white" />
  }

  const primaryColor = page.brand?.primaryColor || "#32C45A"
  const secondaryColor = page.brand?.secondaryColor || "#0a0a0a"
  const displayLogo = page.brand?.logo?.url || logoUrl
  const displayName = page.brand?.name || companyName
  const userLogin = page.loginLinks?.userLoginPath || "/user/auth/login"
  const restaurantLogin = page.loginLinks?.restaurantLoginPath || "/food/restaurant/login"
  const deliveryLogin = page.loginLinks?.deliveryLoginPath || "/food/delivery/login"
  const hasAppLinks = Boolean(page.appLinks?.playStoreUrl || page.appLinks?.appStoreUrl)
  const steps = [...(page.howItWorks?.steps || [])].sort((a, b) => (a.order || 0) - (b.order || 0))
  const features = [...(page.features || [])].sort((a, b) => (a.order || 0) - (b.order || 0))
  const galleryItems = [...(page.gallery?.items || [])].sort((a, b) => (a.order || 0) - (b.order || 0))
  const testimonials = [...(page.testimonials?.items || [])].sort((a, b) => (a.order || 0) - (b.order || 0))
  const stats = [...(page.stats || [])].sort((a, b) => (a.order || 0) - (b.order || 0))
  const faqs = [...(page.faqs?.items || [])].sort((a, b) => (a.order || 0) - (b.order || 0))
  const socialLinks = Object.entries(brandSettings?.socialLinks || {}).filter(([, url]) => url)
  const contactEmail = brandSettings?.email
  const contactPhone = brandSettings?.phone?.number
    ? `${brandSettings.phone.countryCode || ""} ${brandSettings.phone.number}`.trim()
    : ""

  const Logo = ({ className }) => (
    displayLogo
      ? <img src={displayLogo} alt={displayName} className={className} />
      : <Utensils className={className} style={{ color: primaryColor }} />
  )

  return (
    <div className="min-h-screen bg-white overflow-x-hidden antialiased">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Logo className="h-9 w-9 object-contain" />
            <span className="font-extrabold text-xl tracking-tight" style={{ color: secondaryColor }}>{displayName}</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-[15px] font-medium text-slate-500">
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">How it works</a>
            <a href="#features" className="hover:text-slate-900 transition-colors">Why us</a>
            <a href="#faq" className="hover:text-slate-900 transition-colors">FAQ</a>
            <a href={restaurantLogin} className="hover:text-slate-900 transition-colors">Partner with us</a>
          </nav>
          <a
            href={userLogin}
            className="px-5 sm:px-6 py-2.5 rounded-full text-sm font-bold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl active:scale-95"
            style={{ backgroundColor: primaryColor, boxShadow: `0 8px 20px -6px ${primaryColor}80` }}
          >
            Order Now
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-16 sm:pt-24 pb-28 overflow-hidden">
        <FloatingBlob className="top-[-10%] left-[-10%] opacity-[0.18]" color={primaryColor} size={500} duration={14} />
        <FloatingBlob className="bottom-[-20%] right-[-5%] opacity-[0.12]" color={primaryColor} size={400} duration={18} delay={2} />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-16 items-center relative">
          <motion.div initial="hidden" animate="show" variants={fadeUp} className="relative z-10">
            {page.hero?.badge && (
              <motion.span
                initial="hidden" animate="show" variants={fadeUp}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold mb-6 border"
                style={{ backgroundColor: `${primaryColor}12`, color: primaryColor, borderColor: `${primaryColor}30` }}
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: primaryColor }} />
                  <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: primaryColor }} />
                </span>
                {page.hero.badge}
              </motion.span>
            )}
            <WordReveal
              text={page.hero?.heading || "Delicious food, delivered fast"}
              className="text-[2.75rem] sm:text-6xl lg:text-[4rem] font-black tracking-tight leading-[1.04]"
              style={{ color: secondaryColor }}
              delay={0.1}
            />
            <p className="mt-6 text-lg sm:text-xl text-slate-500 max-w-xl leading-relaxed">
              {page.hero?.subheading}
            </p>
            <motion.div className="mt-9 flex flex-wrap items-center gap-4" initial="hidden" animate="show" variants={fadeUp} custom={0.15}>
              <a
                href={userLogin}
                className="group relative overflow-hidden px-8 py-4 rounded-full text-base font-bold text-white shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                style={{ backgroundColor: primaryColor, boxShadow: `0 20px 50px -15px ${primaryColor}99` }}
              >
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                <span className="relative">{page.hero?.primaryCtaLabel || "Order Now"}</span>
                <ArrowRight className="relative w-4 h-4 transition-transform group-hover:translate-x-1" />
              </a>
              <a
                href={restaurantLogin}
                className="px-8 py-4 rounded-full text-base font-bold border-2 transition-all hover:bg-slate-50 hover:scale-105 active:scale-95"
                style={{ borderColor: "#e2e8f0", color: secondaryColor }}
              >
                Partner with us
              </a>
            </motion.div>

            {hasAppLinks && (
              <motion.div className="mt-10 flex items-center gap-3" initial="hidden" animate="show" variants={fadeUp} custom={0.3}>
                {page.appLinks?.playStoreUrl && (
                  <a href={page.appLinks.playStoreUrl} target="_blank" rel="noopener noreferrer" className="transition-transform hover:scale-105">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Get it on Google Play" className="h-12" />
                  </a>
                )}
                {page.appLinks?.appStoreUrl && (
                  <a href={page.appLinks.appStoreUrl} target="_blank" rel="noopener noreferrer" className="transition-transform hover:scale-105">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" alt="Download on the App Store" className="h-12" />
                  </a>
                )}
              </motion.div>
            )}

            {stats.length > 0 && (
              <motion.div className="mt-12 flex flex-wrap items-center gap-8" initial="hidden" animate="show" variants={fadeUp} custom={0.4}>
                {stats.slice(0, 3).map((stat, idx) => (
                  <div key={idx}>
                    <div className="text-2xl sm:text-3xl font-black" style={{ color: secondaryColor }}>{stat.value}</div>
                    <div className="text-xs text-slate-400 font-medium mt-0.5">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            )}
          </motion.div>

          <motion.div
            style={{ y: heroParallax }}
            initial={{ opacity: 0, scale: 0.9, rotate: 3 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10"
          >
            <motion.div
              className="relative"
              animate={{ y: [0, -14, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <motion.div
                className="absolute inset-0 rounded-[2.5rem] opacity-20"
                style={{ background: `linear-gradient(135deg, ${primaryColor}, transparent)` }}
                animate={{ rotate: [3, 6, 3] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              />
              {page.hero?.image?.url ? (
                <img src={page.hero.image.url} alt={page.hero?.heading} className="relative w-full rounded-[2.5rem] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)] object-cover aspect-[4/3]" />
              ) : (
                <div className="relative w-full aspect-[4/3] rounded-[2.5rem] flex items-center justify-center shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)]" style={{ background: `linear-gradient(135deg, ${primaryColor}25, ${primaryColor}70)` }}>
                  <Utensils className="w-28 h-28" style={{ color: primaryColor }} />
                </div>
              )}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: [0, -8, 0], scale: 1 }}
              transition={{
                opacity: { delay: 0.6, duration: 0.6 },
                scale: { delay: 0.6, duration: 0.6 },
                y: { delay: 1.2, duration: 4, repeat: Infinity, ease: "easeInOut" },
              }}
              className="absolute -bottom-7 -left-7 bg-white rounded-2xl shadow-2xl px-5 py-4 flex items-center gap-3 border border-slate-100"
            >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${primaryColor}15` }}>
                <Clock className="w-5 h-5" style={{ color: primaryColor }} />
              </div>
              <div>
                <div className="text-sm font-black" style={{ color: secondaryColor }}>28 min</div>
                <div className="text-xs text-slate-400">avg. delivery time</div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: [0, 8, 0], scale: 1 }}
              transition={{
                opacity: { delay: 0.75, duration: 0.6 },
                scale: { delay: 0.75, duration: 0.6 },
                y: { delay: 1.4, duration: 4.5, repeat: Infinity, ease: "easeInOut" },
              }}
              className="absolute -top-6 -right-6 bg-white rounded-2xl shadow-2xl px-4 py-3 flex items-center gap-2.5 border border-slate-100"
            >
              <div className="flex -space-x-1.5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-6 h-6 rounded-full border-2 border-white" style={{ backgroundColor: `${primaryColor}${90 - i * 20}` }} />
                ))}
              </div>
              <div className="flex items-center gap-1 text-xs font-bold" style={{ color: secondaryColor }}>
                <Star className="w-3.5 h-3.5" fill="#f59e0b" stroke="#f59e0b" /> 4.8
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      {steps.length > 0 && (
        <section id="how-it-works" className="py-24 sm:py-32 bg-slate-50/60">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal className="text-center mb-16 max-w-2xl mx-auto">
              <span className="text-xs font-black tracking-[0.2em] uppercase" style={{ color: primaryColor }}>Simple process</span>
              <h2 className="text-3xl sm:text-5xl font-black mt-3" style={{ color: secondaryColor }}>{page.howItWorks?.heading || "How it works"}</h2>
              {page.howItWorks?.subheading && <p className="text-slate-500 mt-4 text-lg">{page.howItWorks.subheading}</p>}
            </Reveal>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {steps.map((step, idx) => (
                <Reveal key={idx} delay={idx * 0.12}>
                  <div className="relative text-center group">
                    <div className="relative inline-flex mb-6">
                      <div
                        className="w-[72px] h-[72px] rounded-[1.75rem] flex items-center justify-center shadow-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                        style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)` }}
                      >
                        <Icon name={step.icon} className="w-8 h-8 text-white" />
                      </div>
                      <div
                        className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white border-2 border-white"
                        style={{ backgroundColor: secondaryColor }}
                      >
                        {idx + 1}
                      </div>
                    </div>
                    <h3 className="font-bold text-lg mb-2" style={{ color: secondaryColor }}>{step.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{step.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      {features.length > 0 && (
        <section id="features" className="py-24 sm:py-32">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal className="text-center mb-16 max-w-2xl mx-auto">
              <span className="text-xs font-black tracking-[0.2em] uppercase" style={{ color: primaryColor }}>Why choose us</span>
              <h2 className="text-3xl sm:text-5xl font-black mt-3" style={{ color: secondaryColor }}>
                Built for a better experience
              </h2>
            </Reveal>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, idx) => (
                <Reveal key={idx} delay={idx * 0.1}>
                  <TiltCard glowColor={primaryColor} className="h-full bg-white rounded-3xl p-7 border border-slate-100 shadow-[0_2px_20px_-8px_rgba(0,0,0,0.08)] hover:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.2)] transition-shadow duration-400">
                    <motion.div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
                      style={{ backgroundColor: `${primaryColor}15` }}
                      whileHover={{ scale: 1.15, rotate: 8 }}
                      transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    >
                      <Icon name={feature.icon} className="w-7 h-7" style={{ color: primaryColor }} />
                    </motion.div>
                    <h3 className="font-bold text-lg mb-2" style={{ color: secondaryColor }}>{feature.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{feature.description}</p>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Stats banner */}
      {stats.length > 0 && (
        <section className="py-20 relative overflow-hidden" style={{ backgroundColor: secondaryColor }}>
          <FloatingBlob className="top-0 left-1/4 opacity-20" color={primaryColor} size={288} duration={10} />
          <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center relative">
            {stats.map((stat, idx) => (
              <Reveal key={idx} delay={idx * 0.1} amount={0.5}>
                <div className="text-4xl sm:text-5xl font-black text-white">{stat.value}</div>
                <div className="text-sm text-slate-400 mt-2 font-medium">{stat.label}</div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Gallery */}
      {galleryItems.length > 0 && (
        <section className="py-24 sm:py-32 overflow-hidden bg-slate-50/60">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 mb-12">
            <Reveal className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-black tracking-[0.2em] uppercase" style={{ color: primaryColor }}>Taste the menu</span>
              <h2 className="text-3xl sm:text-5xl font-black mt-3" style={{ color: secondaryColor }}>{page.gallery?.heading || "Favourites near you"}</h2>
              {page.gallery?.subheading && <p className="text-slate-500 mt-4 text-lg">{page.gallery.subheading}</p>}
            </Reveal>
          </div>
          <div className="group/marquee relative max-w-7xl mx-auto [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
            <div
              className="flex gap-6 w-max animate-marquee group-hover/marquee:[animation-play-state:paused]"
              style={{ "--marquee-duration": `${Math.max(galleryItems.length * 4, 18)}s` }}
            >
              {[...galleryItems, ...galleryItems].map((item, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ y: -10, scale: 1.04 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="shrink-0 w-60 sm:w-72"
                >
                  <div className="rounded-[1.75rem] overflow-hidden shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] hover:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] transition-shadow duration-400 group cursor-pointer relative">
                    <div className="aspect-[4/5] overflow-hidden">
                      {item.image?.url ? (
                        <img src={item.image.url} alt={item.caption} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${primaryColor}22` }}>
                          <Utensils className="w-12 h-12" style={{ color: primaryColor }} />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent" />
                    </div>
                    {item.caption && (
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <p className="text-sm font-bold text-white">{item.caption}</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="py-24 sm:py-32">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal className="text-center mb-16 max-w-2xl mx-auto">
              <span className="text-xs font-black tracking-[0.2em] uppercase" style={{ color: primaryColor }}>Testimonials</span>
              <h2 className="text-3xl sm:text-5xl font-black mt-3" style={{ color: secondaryColor }}>{page.testimonials?.heading || "What our customers say"}</h2>
            </Reveal>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t, idx) => (
                <Reveal key={idx} delay={idx * 0.1}>
                  <TiltCard glowColor={primaryColor} className="h-full bg-white rounded-3xl p-7 border border-slate-100 shadow-[0_2px_20px_-8px_rgba(0,0,0,0.06)] hover:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.18)] transition-shadow duration-400 flex flex-col">
                    <Quote className="w-9 h-9 mb-4" style={{ color: `${primaryColor}45` }} />
                    <p className="text-slate-600 leading-relaxed flex-1">{t.quote}</p>
                    <div className="flex items-center gap-3 mt-6 pt-6 border-t border-slate-100">
                      {t.avatar?.url ? (
                        <img src={t.avatar.url} alt={t.name} className="w-12 h-12 rounded-full object-cover" />
                      ) : (
                        <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-lg" style={{ backgroundColor: primaryColor }}>
                          {(t.name || "?").charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="font-bold text-sm" style={{ color: secondaryColor }}>{t.name}</div>
                        <div className="text-xs text-slate-400">{t.role}</div>
                      </div>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5" fill={i < (t.rating || 5) ? "#f59e0b" : "none"} stroke={i < (t.rating || 5) ? "#f59e0b" : "#cbd5e1"} />
                        ))}
                      </div>
                    </div>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* App download banner */}
      {(page.appDownloadBanner?.heading || hasAppLinks) && (
        <section className="py-24 sm:py-32 relative overflow-hidden" style={{ backgroundColor: secondaryColor }}>
          <FloatingBlob className="-bottom-40 -right-40 opacity-25" color={primaryColor} size={450} duration={16} />
          <FloatingBlob className="-top-20 -left-20 opacity-10" color={primaryColor} size={288} duration={13} delay={1.5} />
          <div className="max-w-6xl mx-auto px-5 sm:px-8 grid md:grid-cols-2 gap-12 items-center relative z-10">
            <Reveal>
              <span className="text-xs font-black tracking-[0.2em] uppercase" style={{ color: primaryColor }}>Mobile app</span>
              <h2 className="text-3xl sm:text-5xl font-black text-white leading-tight mt-3">{page.appDownloadBanner?.heading || "Get the app"}</h2>
              {page.appDownloadBanner?.subheading && <p className="text-slate-300 mt-5 text-lg max-w-md leading-relaxed">{page.appDownloadBanner.subheading}</p>}
              {hasAppLinks && (
                <div className="mt-9 flex flex-wrap items-center gap-3">
                  {page.appLinks?.playStoreUrl && (
                    <a href={page.appLinks.playStoreUrl} target="_blank" rel="noopener noreferrer" className="transition-transform hover:scale-105">
                      <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Get it on Google Play" className="h-14" />
                    </a>
                  )}
                  {page.appLinks?.appStoreUrl && (
                    <a href={page.appLinks.appStoreUrl} target="_blank" rel="noopener noreferrer" className="transition-transform hover:scale-105">
                      <img src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" alt="Download on the App Store" className="h-14" />
                    </a>
                  )}
                </div>
              )}
            </Reveal>
            {page.appDownloadBanner?.image?.url && (
              <Reveal variants={scaleIn} delay={0.1} className="flex justify-center">
                <img src={page.appDownloadBanner.image.url} alt="App preview" className="w-full max-w-xs rounded-[2rem] shadow-2xl" />
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section id="faq" className="py-24 sm:py-32">
          <div className="max-w-3xl mx-auto px-5 sm:px-8">
            <Reveal className="text-center mb-12">
              <span className="text-xs font-black tracking-[0.2em] uppercase" style={{ color: primaryColor }}>Got questions?</span>
              <h2 className="text-3xl sm:text-5xl font-black mt-3" style={{ color: secondaryColor }}>{page.faqs?.heading || "Frequently asked questions"}</h2>
            </Reveal>
            <Reveal>
              <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_20px_-8px_rgba(0,0,0,0.06)] px-7">
                {faqs.map((item, idx) => (
                  <FaqItem key={idx} item={item} isOpen={openFaq === idx} onToggle={() => setOpenFaq(openFaq === idx ? -1 : idx)} secondaryColor={secondaryColor} />
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Final CTA */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <Reveal>
            <h2 className="text-3xl sm:text-4xl font-black mb-3" style={{ color: secondaryColor }}>Ready to get started?</h2>
            <p className="text-slate-500 text-lg mb-10">Join thousands who order, cook, and deliver with {displayName} every day.</p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a href={userLogin} className="px-8 py-4 rounded-full text-base font-bold text-white shadow-2xl transition-all hover:scale-105" style={{ backgroundColor: primaryColor, boxShadow: `0 20px 50px -15px ${primaryColor}99` }}>
                Order food now
              </a>
              <a href={restaurantLogin} className="px-8 py-4 rounded-full text-base font-bold border-2 transition-all hover:bg-slate-50" style={{ borderColor: "#e2e8f0", color: secondaryColor }}>
                Become a partner
              </a>
              <a href={deliveryLogin} className="px-8 py-4 rounded-full text-base font-bold border-2 border-slate-200 text-slate-600 hover:bg-slate-50 transition-all">
                Become a rider
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ backgroundColor: secondaryColor }} className="pt-16 pb-8">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <Logo className="h-8 w-8 object-contain" />
                <span className="font-extrabold text-lg text-white">{displayName}</span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                {page.brand?.tagline || "Food delivery, done right."}
              </p>
              {socialLinks.length > 0 && (
                <div className="flex items-center gap-3 mt-5">
                  {socialLinks.map(([key, url]) => {
                    const SocialIcon = SOCIAL_ICONS[key]
                    if (!SocialIcon) return null
                    return (
                      <a
                        key={key}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                      >
                        <SocialIcon className="w-4 h-4 text-white" />
                      </a>
                    )
                  })}
                </div>
              )}
            </div>

            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Company</h4>
              <ul className="space-y-3 text-sm text-slate-400">
                <li><a href="#features" className="hover:text-white transition-colors">Why choose us</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How it works</a></li>
                <li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li>
                <li><a href={restaurantLogin} className="hover:text-white transition-colors">Partner with us</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Get started</h4>
              <ul className="space-y-3 text-sm text-slate-400">
                <li><a href={userLogin} className="hover:text-white transition-colors">Order food</a></li>
                <li><a href={restaurantLogin} className="hover:text-white transition-colors">Restaurant login</a></li>
                <li><a href={deliveryLogin} className="hover:text-white transition-colors">Delivery partner login</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Contact</h4>
              <ul className="space-y-3 text-sm text-slate-400">
                {contactPhone && (
                  <li className="flex items-center gap-2"><Phone className="w-4 h-4 shrink-0" /> <a href={`tel:${contactPhone.replace(/\s/g, "")}`} className="hover:text-white transition-colors">{contactPhone}</a></li>
                )}
                {contactEmail && (
                  <li className="flex items-center gap-2"><Mail className="w-4 h-4 shrink-0" /> <a href={`mailto:${contactEmail}`} className="hover:text-white transition-colors break-all">{contactEmail}</a></li>
                )}
                {brandSettings?.address && (
                  <li className="flex items-start gap-2"><MapPin className="w-4 h-4 shrink-0 mt-0.5" /> <span>{brandSettings.address}</span></li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
            <span>{page.footer?.copyrightText || `© ${new Date().getFullYear()} ${displayName}. All rights reserved.`}</span>
            <div className="flex items-center gap-5">
              <a href={userLogin} className="hover:text-slate-300 transition-colors">User Login</a>
              <a href={restaurantLogin} className="hover:text-slate-300 transition-colors">Restaurant Login</a>
              <a href={deliveryLogin} className="hover:text-slate-300 transition-colors">Delivery Login</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
