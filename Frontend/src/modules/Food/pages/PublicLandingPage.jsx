import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion, useScroll, useTransform } from "framer-motion"
import {
  Utensils, Truck, Store, Shield, Clock, Heart, Star, Zap, CheckCircle2,
  MapPin, Wallet, ThumbsUp, Award, Smile, Package,
  Search, ShoppingCart, ChefHat, Bike, PackageCheck,
  ChevronDown, Quote,
} from "lucide-react"
import { landingPageAPI } from "@food/api"
import { getFirstEnabledModulePath } from "@core/guards/ModuleEnabledRoute"
import { useSettings } from "@core/context/SettingsContext"

const ICONS = {
  Utensils, Truck, Store, Shield, Clock, Heart, Star, Zap, CheckCircle2,
  MapPin, Wallet, ThumbsUp, Award, Smile, Package,
  Search, ShoppingCart, ChefHat, Bike, PackageCheck,
}

const Icon = ({ name, className, fallback = Utensils }) => {
  const Cmp = ICONS[name] || fallback
  return <Cmp className={className} />
}

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (delay = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] } }),
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  show: (delay = 0) => ({ opacity: 1, scale: 1, transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] } }),
}

const Reveal = ({ children, variants = fadeUp, delay = 0, once = true, amount = 0.3, className }) => (
  <motion.div
    initial="hidden"
    whileInView="show"
    viewport={{ once, amount }}
    variants={variants}
    custom={delay}
    className={className}
  >
    {children}
  </motion.div>
)

function FaqItem({ item, isOpen, onToggle, secondaryColor }) {
  return (
    <div className="border-b border-slate-100 last:border-0">
      <button
        type="button"
        onClick={onToggle}
        className="w-full py-5 flex items-center justify-between text-left gap-4 group"
      >
        <span className="font-semibold text-base" style={{ color: secondaryColor }}>{item.question}</span>
        <ChevronDown className={`w-5 h-5 shrink-0 text-slate-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
      </button>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="overflow-hidden"
      >
        <p className="pb-5 text-slate-500 leading-relaxed">{item.answer}</p>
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
  const { scrollY } = useScroll()
  const heroParallax = useTransform(scrollY, [0, 600], [0, 80])

  useEffect(() => {
    let cancelled = false
    landingPageAPI
      .getPublic()
      .then((res) => {
        if (!cancelled) setPage(res?.data?.data?.landingPage || null)
      })
      .catch(() => { if (!cancelled) setPage(null) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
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

  return (
    <div className="min-h-screen bg-white overflow-x-hidden" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {page.brand?.logo?.url ? (
              <img src={page.brand.logo.url} alt={page.brand?.name} className="h-8 w-auto object-contain" />
            ) : (
              <Utensils className="h-7 w-7" style={{ color: primaryColor }} />
            )}
            <span className="font-extrabold text-lg tracking-tight" style={{ color: secondaryColor }}>
              {page.brand?.name || "Cravioo"}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-7 text-sm font-medium text-slate-500">
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">How it works</a>
            <a href="#features" className="hover:text-slate-900 transition-colors">Why us</a>
            <a href={restaurantLogin} className="hover:text-slate-900 transition-colors">Partner with us</a>
            <a href={deliveryLogin} className="hover:text-slate-900 transition-colors">Ride with us</a>
          </div>
          <a
            href={userLogin}
            className="px-5 py-2.5 rounded-full text-sm font-bold text-white shadow-md transition-transform hover:scale-105 active:scale-95"
            style={{ backgroundColor: primaryColor }}
          >
            Order Now
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-24 grid md:grid-cols-2 gap-12 items-center">
        <div
          className="absolute -top-20 -left-32 w-96 h-96 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: primaryColor }}
        />
        <motion.div initial="hidden" animate="show" variants={fadeUp} className="relative z-10">
          {page.hero?.badge && (
            <motion.span
              initial="hidden" animate="show" variants={fadeUp}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold mb-5"
              style={{ backgroundColor: `${primaryColor}1a`, color: primaryColor }}
            >
              <Zap className="w-3.5 h-3.5" /> {page.hero.badge}
            </motion.span>
          )}
          <h1
            className="text-4xl sm:text-5xl lg:text-[3.5rem] font-black tracking-tight leading-[1.08]"
            style={{ color: secondaryColor }}
          >
            {page.hero?.heading || "Delicious food, delivered fast"}
          </h1>
          <p className="mt-5 text-lg text-slate-500 max-w-lg leading-relaxed">
            {page.hero?.subheading}
          </p>
          <motion.div className="mt-8 flex flex-wrap items-center gap-3" initial="hidden" animate="show" variants={fadeUp} custom={0.15}>
            <a
              href={userLogin}
              className="px-7 py-3.5 rounded-full text-base font-bold text-white shadow-xl transition-transform hover:scale-105 active:scale-95"
              style={{ backgroundColor: primaryColor, boxShadow: `0 16px 40px -12px ${primaryColor}99` }}
            >
              {page.hero?.primaryCtaLabel || "Order Now"}
            </a>
            <a
              href={restaurantLogin}
              className="px-7 py-3.5 rounded-full text-base font-bold border-2 transition-colors hover:bg-slate-50"
              style={{ borderColor: secondaryColor, color: secondaryColor }}
            >
              Partner with us
            </a>
          </motion.div>

          {hasAppLinks && (
            <motion.div className="mt-9 flex items-center gap-3" initial="hidden" animate="show" variants={fadeUp} custom={0.3}>
              {page.appLinks?.playStoreUrl && (
                <a href={page.appLinks.playStoreUrl} target="_blank" rel="noopener noreferrer" className="transition-transform hover:scale-105">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Get it on Google Play" className="h-11" />
                </a>
              )}
              {page.appLinks?.appStoreUrl && (
                <a href={page.appLinks.appStoreUrl} target="_blank" rel="noopener noreferrer" className="transition-transform hover:scale-105">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" alt="Download on the App Store" className="h-11" />
                </a>
              )}
            </motion.div>
          )}
        </motion.div>

        <motion.div
          style={{ y: heroParallax }}
          initial={{ opacity: 0, scale: 0.92, rotate: 2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10"
        >
          {page.hero?.image?.url ? (
            <img src={page.hero.image.url} alt={page.hero?.heading} className="w-full rounded-[2rem] shadow-2xl object-cover aspect-[4/3]" />
          ) : (
            <div
              className="w-full aspect-[4/3] rounded-[2rem] flex items-center justify-center shadow-2xl"
              style={{ background: `linear-gradient(135deg, ${primaryColor}22, ${primaryColor}66)` }}
            >
              <Utensils className="w-28 h-28" style={{ color: primaryColor }} />
            </div>
          )}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl px-5 py-3.5 flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${primaryColor}1a` }}>
              <Clock className="w-5 h-5" style={{ color: primaryColor }} />
            </div>
            <div>
              <div className="text-sm font-black" style={{ color: secondaryColor }}>30 min</div>
              <div className="text-xs text-slate-400">avg. delivery</div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats strip */}
      {stats.length > 0 && (
        <section className="py-14" style={{ backgroundColor: secondaryColor }}>
          <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
            {stats.map((stat, idx) => (
              <Reveal key={idx} variants={fadeUp} delay={idx * 0.1} amount={0.5}>
                <div className="text-3xl sm:text-4xl font-black text-white">{stat.value}</div>
                <div className="text-sm text-slate-300 mt-1">{stat.label}</div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* How it works */}
      {steps.length > 0 && (
        <section id="how-it-works" className="py-20 sm:py-28">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal className="text-center mb-14">
              <h2 className="text-2xl sm:text-4xl font-black" style={{ color: secondaryColor }}>{page.howItWorks?.heading || "How it works"}</h2>
              {page.howItWorks?.subheading && <p className="text-slate-500 mt-3 max-w-xl mx-auto">{page.howItWorks.subheading}</p>}
            </Reveal>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
              {steps.map((step, idx) => (
                <Reveal key={idx} delay={idx * 0.12} className="relative">
                  <div className="text-center">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <Icon name={step.icon} className="w-8 h-8 text-white" />
                    </div>
                    <div className="text-xs font-black tracking-widest text-slate-300 mb-1.5">STEP {idx + 1}</div>
                    <h3 className="font-bold text-lg mb-1.5" style={{ color: secondaryColor }}>{step.title}</h3>
                    <p className="text-sm text-slate-500">{step.description}</p>
                  </div>
                  {idx < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-8 left-[calc(50%+2.5rem)] w-[calc(100%-5rem)] h-px bg-slate-200" />
                  )}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      {features.length > 0 && (
        <section id="features" className="bg-slate-50 py-20 sm:py-28">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal className="text-center mb-14">
              <h2 className="text-2xl sm:text-4xl font-black" style={{ color: secondaryColor }}>
                Why choose {page.brand?.name || "us"}
              </h2>
            </Reveal>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, idx) => (
                <Reveal key={idx} delay={idx * 0.1}>
                  <div className="h-full bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: `${primaryColor}1a` }}>
                      <Icon name={feature.icon} className="w-6 h-6" style={{ color: primaryColor }} />
                    </div>
                    <h3 className="font-bold text-lg mb-1.5" style={{ color: secondaryColor }}>{feature.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{feature.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gallery */}
      {galleryItems.length > 0 && (
        <section className="py-20 sm:py-28 overflow-hidden">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 mb-10">
            <Reveal className="text-center">
              <h2 className="text-2xl sm:text-4xl font-black" style={{ color: secondaryColor }}>{page.gallery?.heading || "Favourites near you"}</h2>
              {page.gallery?.subheading && <p className="text-slate-500 mt-3 max-w-xl mx-auto">{page.gallery.subheading}</p>}
            </Reveal>
          </div>
          <div className="flex gap-5 px-5 sm:px-8 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide max-w-7xl mx-auto">
            {galleryItems.map((item, idx) => (
              <Reveal key={idx} variants={scaleIn} delay={idx * 0.08} className="shrink-0 snap-start w-64 sm:w-72">
                <div className="rounded-2xl overflow-hidden shadow-lg group cursor-pointer">
                  <div className="aspect-[4/5] overflow-hidden">
                    {item.image?.url ? (
                      <img src={item.image.url} alt={item.caption} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${primaryColor}22` }}>
                        <Utensils className="w-12 h-12" style={{ color: primaryColor }} />
                      </div>
                    )}
                  </div>
                  {item.caption && (
                    <div className="p-3 bg-white">
                      <p className="text-sm font-semibold truncate" style={{ color: secondaryColor }}>{item.caption}</p>
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="bg-slate-50 py-20 sm:py-28">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal className="text-center mb-14">
              <h2 className="text-2xl sm:text-4xl font-black" style={{ color: secondaryColor }}>{page.testimonials?.heading || "What our customers say"}</h2>
            </Reveal>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t, idx) => (
                <Reveal key={idx} delay={idx * 0.1}>
                  <div className="h-full bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col">
                    <Quote className="w-8 h-8 mb-3" style={{ color: `${primaryColor}55` }} />
                    <p className="text-slate-600 text-sm leading-relaxed flex-1">{t.quote}</p>
                    <div className="flex items-center gap-3 mt-5 pt-5 border-t border-slate-100">
                      {t.avatar?.url ? (
                        <img src={t.avatar.url} alt={t.name} className="w-11 h-11 rounded-full object-cover" />
                      ) : (
                        <div className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-white" style={{ backgroundColor: primaryColor }}>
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
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* App download banner */}
      {(page.appDownloadBanner?.heading || hasAppLinks) && (
        <section className="py-20 sm:py-28 relative overflow-hidden" style={{ backgroundColor: secondaryColor }}>
          <div
            className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-25 pointer-events-none"
            style={{ backgroundColor: primaryColor }}
          />
          <div className="max-w-6xl mx-auto px-5 sm:px-8 grid md:grid-cols-2 gap-10 items-center relative z-10">
            <Reveal>
              <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
                {page.appDownloadBanner?.heading || "Get the app"}
              </h2>
              {page.appDownloadBanner?.subheading && (
                <p className="text-slate-300 mt-4 text-lg max-w-md">{page.appDownloadBanner.subheading}</p>
              )}
              {hasAppLinks && (
                <div className="mt-8 flex flex-wrap items-center gap-3">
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
                </div>
              )}
            </Reveal>
            {page.appDownloadBanner?.image?.url && (
              <Reveal variants={scaleIn} delay={0.1} className="flex justify-center">
                <img src={page.appDownloadBanner.image.url} alt="App preview" className="w-full max-w-xs rounded-3xl shadow-2xl" />
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="py-20 sm:py-28">
          <div className="max-w-3xl mx-auto px-5 sm:px-8">
            <Reveal className="text-center mb-10">
              <h2 className="text-2xl sm:text-4xl font-black" style={{ color: secondaryColor }}>{page.faqs?.heading || "Frequently asked questions"}</h2>
            </Reveal>
            <Reveal>
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-6">
                {faqs.map((item, idx) => (
                  <FaqItem
                    key={idx}
                    item={item}
                    isOpen={openFaq === idx}
                    onToggle={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    secondaryColor={secondaryColor}
                  />
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Final CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <Reveal>
            <h2 className="text-2xl sm:text-3xl font-black mb-8" style={{ color: secondaryColor }}>
              Ready to get started?
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a href={userLogin} className="px-7 py-3.5 rounded-full text-base font-bold text-white shadow-lg transition-transform hover:scale-105" style={{ backgroundColor: primaryColor }}>
                Order food now
              </a>
              <a href={restaurantLogin} className="px-7 py-3.5 rounded-full text-base font-bold border-2 transition-colors hover:bg-slate-50" style={{ borderColor: secondaryColor, color: secondaryColor }}>
                Become a partner
              </a>
              <a href={deliveryLogin} className="px-7 py-3.5 rounded-full text-base font-bold border-2 border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors">
                Become a rider
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          <span>{page.footer?.copyrightText || `© ${new Date().getFullYear()} ${page.brand?.name || "Cravioo"}. All rights reserved.`}</span>
          <div className="flex items-center gap-5">
            <a href={userLogin} className="hover:text-slate-700">User Login</a>
            <a href={restaurantLogin} className="hover:text-slate-700">Restaurant Login</a>
            <a href={deliveryLogin} className="hover:text-slate-700">Delivery Login</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
