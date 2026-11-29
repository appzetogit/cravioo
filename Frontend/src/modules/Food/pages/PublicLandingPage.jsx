import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import {
  Utensils, Truck, Store, Shield, Clock, Heart, Star, Zap, CheckCircle2,
  MapPin, Wallet, ThumbsUp, Award, Smile, Package,
} from "lucide-react"
import { landingPageAPI } from "@food/api"
import { getFirstEnabledModulePath } from "@core/guards/ModuleEnabledRoute"
import { useSettings } from "@core/context/SettingsContext"

const FEATURE_ICONS = {
  Utensils, Truck, Store, Shield, Clock, Heart, Star, Zap, CheckCircle2,
  MapPin, Wallet, ThumbsUp, Award, Smile, Package,
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (delay = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay, ease: "easeOut" } }),
}

const FeatureIcon = ({ name, className }) => {
  const Icon = FEATURE_ICONS[name] || Utensils
  return <Icon className={className} />
}

export default function PublicLandingPage() {
  const navigate = useNavigate()
  const { settings } = useSettings()
  const [page, setPage] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    landingPageAPI
      .getPublic()
      .then((res) => {
        if (cancelled) return
        setPage(res?.data?.data?.landingPage || null)
      })
      .catch(() => {
        if (!cancelled) setPage(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  // Admin hasn't enabled a custom landing page yet — send visitors straight into the app.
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

  return (
    <div className="min-h-screen bg-white overflow-x-hidden" style={{ "--brand-primary": primaryColor, "--brand-secondary": secondaryColor }}>
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {page.brand?.logo?.url ? (
              <img src={page.brand.logo.url} alt={page.brand?.name} className="h-8 w-auto object-contain" />
            ) : (
              <Utensils className="h-7 w-7" style={{ color: primaryColor }} />
            )}
            <span className="font-bold text-lg tracking-tight" style={{ color: secondaryColor }}>
              {page.brand?.name || "Cravioo"}
            </span>
          </div>
          <a
            href={page.loginLinks?.userLoginPath || "/user/auth/login"}
            className="px-4 py-2 rounded-full text-sm font-semibold text-white transition-transform hover:scale-105"
            style={{ backgroundColor: primaryColor }}
          >
            Order Now
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 pb-20 grid md:grid-cols-2 gap-10 items-center">
        <motion.div initial="hidden" animate="show" variants={fadeUp}>
          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1]"
            style={{ color: secondaryColor }}
          >
            {page.hero?.heading || "Delicious food, delivered fast"}
          </h1>
          <p className="mt-5 text-lg text-slate-500 max-w-xl">
            {page.hero?.subheading}
          </p>
          <motion.div
            className="mt-8 flex flex-wrap items-center gap-3"
            initial="hidden"
            animate="show"
            variants={fadeUp}
            custom={0.15}
          >
            <a
              href={page.loginLinks?.userLoginPath || "/user/auth/login"}
              className="px-6 py-3 rounded-full text-base font-bold text-white shadow-lg transition-transform hover:scale-105"
              style={{ backgroundColor: primaryColor, boxShadow: `0 10px 30px -10px ${primaryColor}88` }}
            >
              {page.hero?.primaryCtaLabel || "Order Now"}
            </a>
            <a
              href={page.loginLinks?.restaurantLoginPath || "/food/restaurant/login"}
              className="px-6 py-3 rounded-full text-base font-bold border-2 transition-colors hover:bg-slate-50"
              style={{ borderColor: secondaryColor, color: secondaryColor }}
            >
              Partner with us
            </a>
            <a
              href={page.loginLinks?.deliveryLoginPath || "/food/delivery/login"}
              className="px-6 py-3 rounded-full text-base font-bold border-2 border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Become a rider
            </a>
          </motion.div>

          {(page.appLinks?.playStoreUrl || page.appLinks?.appStoreUrl) && (
            <motion.div
              className="mt-8 flex items-center gap-3"
              initial="hidden"
              animate="show"
              variants={fadeUp}
              custom={0.3}
            >
              {page.appLinks?.playStoreUrl && (
                <a href={page.appLinks.playStoreUrl} target="_blank" rel="noopener noreferrer">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Get it on Google Play" className="h-11" />
                </a>
              )}
              {page.appLinks?.appStoreUrl && (
                <a href={page.appLinks.appStoreUrl} target="_blank" rel="noopener noreferrer">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" alt="Download on the App Store" className="h-11" />
                </a>
              )}
            </motion.div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative"
        >
          {page.hero?.image?.url ? (
            <img src={page.hero.image.url} alt={page.hero?.heading} className="w-full rounded-3xl shadow-2xl object-cover aspect-[4/3]" />
          ) : (
            <div
              className="w-full aspect-[4/3] rounded-3xl flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${primaryColor}22, ${primaryColor}55)` }}
            >
              <Utensils className="w-24 h-24" style={{ color: primaryColor }} />
            </div>
          )}
        </motion.div>
      </section>

      {/* Features */}
      {page.features?.length > 0 && (
        <section className="bg-slate-50 py-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <motion.h2
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
              variants={fadeUp}
              className="text-2xl sm:text-3xl font-black text-center mb-12"
              style={{ color: secondaryColor }}
            >
              Why choose {page.brand?.name || "us"}
            </motion.h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...page.features].sort((a, b) => (a.order || 0) - (b.order || 0)).map((feature, idx) => (
                <motion.div
                  key={idx}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.3 }}
                  variants={fadeUp}
                  custom={idx * 0.1}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: `${primaryColor}1a` }}
                  >
                    <FeatureIcon name={feature.icon} className="w-6 h-6" style={{ color: primaryColor }} />
                  </div>
                  <h3 className="font-bold text-lg mb-1" style={{ color: secondaryColor }}>{feature.title}</h3>
                  <p className="text-sm text-slate-500">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Stats */}
      {page.stats?.length > 0 && (
        <section className="py-16" style={{ backgroundColor: secondaryColor }}>
          <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
            {[...page.stats].sort((a, b) => (a.order || 0) - (b.order || 0)).map((stat, idx) => (
              <motion.div
                key={idx}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.5 }}
                variants={fadeUp}
                custom={idx * 0.1}
              >
                <div className="text-3xl sm:text-4xl font-black text-white">{stat.value}</div>
                <div className="text-sm text-slate-300 mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-10 border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          <span>{page.footer?.copyrightText || `© ${new Date().getFullYear()} ${page.brand?.name || "Cravioo"}. All rights reserved.`}</span>
          <div className="flex items-center gap-5">
            <a href={page.loginLinks?.userLoginPath || "/user/auth/login"} className="hover:text-slate-700">User Login</a>
            <a href={page.loginLinks?.restaurantLoginPath || "/food/restaurant/login"} className="hover:text-slate-700">Restaurant Login</a>
            <a href={page.loginLinks?.deliveryLoginPath || "/food/delivery/login"} className="hover:text-slate-700">Delivery Login</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
