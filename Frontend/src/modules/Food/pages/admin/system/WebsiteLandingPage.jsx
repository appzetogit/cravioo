import { useState, useEffect, useMemo } from "react"
import { Loader2, Plus, Trash2, ArrowUp, ArrowDown, ExternalLink, Save, ImagePlus } from "lucide-react"
import { toast } from "sonner"
import { landingPageAPI } from "@food/api"
import { useAuth } from "@core/context/AuthContext"
import { getCurrentUser } from "@food/utils/auth"
import { canPerformAdminPermissionAction, extractAdminPermissions, extractAdminRoleId, fetchAdminRolePermissions } from "@food/utils/adminPermissions"

const PERM_KEY = "common::website_landing_page::page"

const FEATURE_ICON_OPTIONS = [
  "Utensils", "Truck", "Store", "Shield", "Clock", "Heart", "Star", "Zap",
  "CheckCircle2", "MapPin", "Wallet", "ThumbsUp", "Award", "Smile", "Package",
]

const EMPTY_PAGE = {
  enabled: false,
  brand: { name: "Cravioo", tagline: "", logo: {}, primaryColor: "#32C45A", secondaryColor: "#0a0a0a" },
  hero: { heading: "", subheading: "", image: {}, primaryCtaLabel: "Order Now" },
  features: [],
  stats: [],
  appLinks: { playStoreUrl: "", appStoreUrl: "" },
  loginLinks: { userLoginPath: "/user/auth/login", restaurantLoginPath: "/food/restaurant/login", deliveryLoginPath: "/food/delivery/login" },
  footer: { copyrightText: "" },
}

const Section = ({ title, description, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
    <h2 className="text-lg font-bold text-slate-900">{title}</h2>
    {description && <p className="text-sm text-slate-500 mt-1 mb-4">{description}</p>}
    <div className={description ? "" : "mt-4"}>{children}</div>
  </div>
)

const Field = ({ label, children }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
    {children}
  </div>
)

const inputClass = "w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"

export default function WebsiteLandingPage() {
  const { user: authUser } = useAuth()
  const currentUser = useMemo(() => authUser || getCurrentUser("admin"), [authUser])
  const [resolvedPermissions, setResolvedPermissions] = useState({})
  const [page, setPage] = useState(EMPTY_PAGE)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingField, setUploadingField] = useState(null)

  useEffect(() => {
    let isMounted = true
    const resolve = async () => {
      if (!currentUser || currentUser.role === "ADMIN") {
        if (isMounted) setResolvedPermissions({})
        return
      }
      const existing = extractAdminPermissions(currentUser)
      if (Object.keys(existing).length > 0) {
        if (isMounted) setResolvedPermissions(existing)
        return
      }
      const roleId = extractAdminRoleId(currentUser)
      if (!roleId) return
      try {
        const rolePermissions = await fetchAdminRolePermissions(roleId)
        if (isMounted) setResolvedPermissions(rolePermissions)
      } catch { /* default-deny on failure */ }
    }
    resolve()
    return () => { isMounted = false }
  }, [currentUser])

  const canEdit = useMemo(
    () => canPerformAdminPermissionAction(currentUser, resolvedPermissions, PERM_KEY, "edit"),
    [currentUser, resolvedPermissions]
  )

  useEffect(() => {
    landingPageAPI
      .getAdmin()
      .then((res) => {
        const fetched = res?.data?.data?.landingPage
        if (fetched) {
          setPage({
            ...EMPTY_PAGE,
            ...fetched,
            brand: { ...EMPTY_PAGE.brand, ...fetched.brand },
            hero: { ...EMPTY_PAGE.hero, ...fetched.hero },
            appLinks: { ...EMPTY_PAGE.appLinks, ...fetched.appLinks },
            loginLinks: { ...EMPTY_PAGE.loginLinks, ...fetched.loginLinks },
            footer: { ...EMPTY_PAGE.footer, ...fetched.footer },
          })
        }
      })
      .catch(() => toast.error("Failed to load landing page"))
      .finally(() => setLoading(false))
  }, [])

  const setField = (path, value) => {
    setPage((prev) => {
      const next = structuredClone(prev)
      const keys = path.split(".")
      let obj = next
      for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]]
      obj[keys[keys.length - 1]] = value
      return next
    })
  }

  const handleSave = async () => {
    if (!canEdit) return toast.error("Permission denied")
    setSaving(true)
    try {
      await landingPageAPI.update(page)
      toast.success("Landing page saved")
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save")
    } finally {
      setSaving(false)
    }
  }

  const handleImageUpload = async (field, file) => {
    if (!file) return
    setUploadingField(field)
    try {
      const res = await landingPageAPI.uploadImage(field, file)
      const updated = res?.data?.data?.landingPage
      if (updated) {
        setPage((prev) => {
          const next = structuredClone(prev)
          const keys = field.split(".")
          let obj = next
          for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]]
          obj[keys[keys.length - 1]] = field.split(".").reduce((o, k) => o?.[k], updated)
          return next
        })
      }
      toast.success("Image uploaded")
    } catch (err) {
      toast.error(err?.response?.data?.message || "Upload failed")
    } finally {
      setUploadingField(null)
    }
  }

  const addFeature = () => {
    setField("features", [...page.features, { icon: "Utensils", title: "", description: "", order: page.features.length }])
  }
  const updateFeature = (idx, key, value) => {
    const next = [...page.features]
    next[idx] = { ...next[idx], [key]: value }
    setField("features", next)
  }
  const removeFeature = (idx) => {
    setField("features", page.features.filter((_, i) => i !== idx))
  }
  const moveFeature = (idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= page.features.length) return
    const next = [...page.features]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    setField("features", next.map((f, i) => ({ ...f, order: i })))
  }

  const addStat = () => {
    setField("stats", [...page.stats, { label: "", value: "", order: page.stats.length }])
  }
  const updateStat = (idx, key, value) => {
    const next = [...page.stats]
    next[idx] = { ...next[idx], [key]: value }
    setField("stats", next)
  }
  const removeStat = (idx) => {
    setField("stats", page.stats.filter((_, i) => i !== idx))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-24">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Website Landing Page</h1>
          <p className="text-sm text-slate-500 mt-1">
            Controls the public marketing page shown at cravioo.in (the root domain).
          </p>
        </div>
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-blue-600 hover:underline">
          View live page <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <Section title="Visibility">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={page.enabled}
            disabled={!canEdit}
            onChange={(e) => setField("enabled", e.target.checked)}
            className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm text-slate-700">
            Show this landing page at cravioo.in. When off, visitors are sent straight into the app instead.
          </span>
        </label>
      </Section>

      <Section title="Brand">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Brand name">
            <input className={inputClass} disabled={!canEdit} value={page.brand.name} onChange={(e) => setField("brand.name", e.target.value)} />
          </Field>
          <Field label="Tagline">
            <input className={inputClass} disabled={!canEdit} value={page.brand.tagline} onChange={(e) => setField("brand.tagline", e.target.value)} />
          </Field>
          <Field label="Primary color">
            <div className="flex items-center gap-2">
              <input type="color" disabled={!canEdit} value={page.brand.primaryColor} onChange={(e) => setField("brand.primaryColor", e.target.value)} className="w-10 h-10 rounded border border-slate-300" />
              <input className={inputClass} disabled={!canEdit} value={page.brand.primaryColor} onChange={(e) => setField("brand.primaryColor", e.target.value)} />
            </div>
          </Field>
          <Field label="Secondary color (text/footer)">
            <div className="flex items-center gap-2">
              <input type="color" disabled={!canEdit} value={page.brand.secondaryColor} onChange={(e) => setField("brand.secondaryColor", e.target.value)} className="w-10 h-10 rounded border border-slate-300" />
              <input className={inputClass} disabled={!canEdit} value={page.brand.secondaryColor} onChange={(e) => setField("brand.secondaryColor", e.target.value)} />
            </div>
          </Field>
        </div>
        <Field label="Logo">
          <div className="flex items-center gap-4">
            {page.brand.logo?.url && <img src={page.brand.logo.url} alt="logo" className="h-12 w-auto object-contain rounded border border-slate-200 p-1" />}
            <label className={`px-3 py-2 text-sm rounded-lg border border-slate-300 flex items-center gap-2 ${canEdit ? "cursor-pointer hover:bg-slate-50" : "opacity-50"}`}>
              {uploadingField === "brand.logo" ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
              Upload logo
              <input type="file" accept="image/*" className="hidden" disabled={!canEdit} onChange={(e) => handleImageUpload("brand.logo", e.target.files?.[0])} />
            </label>
          </div>
        </Field>
      </Section>

      <Section title="Hero section" description="The main banner visitors see first.">
        <Field label="Heading">
          <input className={inputClass} disabled={!canEdit} value={page.hero.heading} onChange={(e) => setField("hero.heading", e.target.value)} />
        </Field>
        <Field label="Subheading">
          <textarea className={inputClass} rows={3} disabled={!canEdit} value={page.hero.subheading} onChange={(e) => setField("hero.subheading", e.target.value)} />
        </Field>
        <Field label="Primary button label">
          <input className={inputClass} disabled={!canEdit} value={page.hero.primaryCtaLabel} onChange={(e) => setField("hero.primaryCtaLabel", e.target.value)} />
        </Field>
        <Field label="Hero image">
          <div className="flex items-center gap-4">
            {page.hero.image?.url && <img src={page.hero.image.url} alt="hero" className="h-20 w-32 object-cover rounded-lg border border-slate-200" />}
            <label className={`px-3 py-2 text-sm rounded-lg border border-slate-300 flex items-center gap-2 ${canEdit ? "cursor-pointer hover:bg-slate-50" : "opacity-50"}`}>
              {uploadingField === "hero.image" ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
              Upload image
              <input type="file" accept="image/*" className="hidden" disabled={!canEdit} onChange={(e) => handleImageUpload("hero.image", e.target.files?.[0])} />
            </label>
          </div>
        </Field>
      </Section>

      <Section title="Why choose us (feature cards)" description="Shown as a 4-column grid below the hero.">
        <div className="space-y-3">
          {page.features.map((feature, idx) => (
            <div key={idx} className="flex items-start gap-2 p-3 rounded-lg border border-slate-200">
              <select
                className={`${inputClass} w-36`}
                disabled={!canEdit}
                value={feature.icon}
                onChange={(e) => updateFeature(idx, "icon", e.target.value)}
              >
                {FEATURE_ICON_OPTIONS.map((icon) => <option key={icon} value={icon}>{icon}</option>)}
              </select>
              <input className={inputClass} placeholder="Title" disabled={!canEdit} value={feature.title} onChange={(e) => updateFeature(idx, "title", e.target.value)} />
              <input className={inputClass} placeholder="Description" disabled={!canEdit} value={feature.description} onChange={(e) => updateFeature(idx, "description", e.target.value)} />
              <div className="flex gap-1 shrink-0">
                <button type="button" disabled={!canEdit} onClick={() => moveFeature(idx, -1)} className="p-2 rounded hover:bg-slate-100 disabled:opacity-30"><ArrowUp className="w-4 h-4" /></button>
                <button type="button" disabled={!canEdit} onClick={() => moveFeature(idx, 1)} className="p-2 rounded hover:bg-slate-100 disabled:opacity-30"><ArrowDown className="w-4 h-4" /></button>
                <button type="button" disabled={!canEdit} onClick={() => removeFeature(idx)} className="p-2 rounded hover:bg-red-50 text-red-600 disabled:opacity-30"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          disabled={!canEdit}
          onClick={addFeature}
          className="mt-3 px-3 py-2 text-sm rounded-lg border border-dashed border-slate-300 hover:bg-slate-50 flex items-center gap-2 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> Add feature
        </button>
      </Section>

      <Section title="Stats strip" description="E.g. '50,000+ Orders Delivered'. Shown above the footer.">
        <div className="space-y-3">
          {page.stats.map((stat, idx) => (
            <div key={idx} className="flex items-center gap-2 p-3 rounded-lg border border-slate-200">
              <input className={inputClass} placeholder="Value (e.g. 50,000+)" disabled={!canEdit} value={stat.value} onChange={(e) => updateStat(idx, "value", e.target.value)} />
              <input className={inputClass} placeholder="Label (e.g. Orders Delivered)" disabled={!canEdit} value={stat.label} onChange={(e) => updateStat(idx, "label", e.target.value)} />
              <button type="button" disabled={!canEdit} onClick={() => removeStat(idx)} className="p-2 rounded hover:bg-red-50 text-red-600 disabled:opacity-30 shrink-0"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
        <button
          type="button"
          disabled={!canEdit}
          onClick={addStat}
          className="mt-3 px-3 py-2 text-sm rounded-lg border border-dashed border-slate-300 hover:bg-slate-50 flex items-center gap-2 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> Add stat
        </button>
      </Section>

      <Section title="App download links">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Google Play Store URL">
            <input className={inputClass} placeholder="https://play.google.com/store/apps/details?id=..." disabled={!canEdit} value={page.appLinks.playStoreUrl} onChange={(e) => setField("appLinks.playStoreUrl", e.target.value)} />
          </Field>
          <Field label="Apple App Store URL">
            <input className={inputClass} placeholder="https://apps.apple.com/app/..." disabled={!canEdit} value={page.appLinks.appStoreUrl} onChange={(e) => setField("appLinks.appStoreUrl", e.target.value)} />
          </Field>
        </div>
      </Section>

      <Section title="Login links" description="Where each CTA button on the landing page sends visitors.">
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="User login">
            <input className={inputClass} disabled={!canEdit} value={page.loginLinks.userLoginPath} onChange={(e) => setField("loginLinks.userLoginPath", e.target.value)} />
          </Field>
          <Field label="Restaurant login">
            <input className={inputClass} disabled={!canEdit} value={page.loginLinks.restaurantLoginPath} onChange={(e) => setField("loginLinks.restaurantLoginPath", e.target.value)} />
          </Field>
          <Field label="Delivery partner login">
            <input className={inputClass} disabled={!canEdit} value={page.loginLinks.deliveryLoginPath} onChange={(e) => setField("loginLinks.deliveryLoginPath", e.target.value)} />
          </Field>
        </div>
      </Section>

      <Section title="Footer">
        <Field label="Copyright text">
          <input className={inputClass} placeholder={`© ${new Date().getFullYear()} ${page.brand.name}. All rights reserved.`} disabled={!canEdit} value={page.footer.copyrightText} onChange={(e) => setField("footer.copyrightText", e.target.value)} />
        </Field>
      </Section>

      {canEdit && (
        <div className="fixed bottom-0 left-0 right-0 sm:left-64 bg-white border-t border-slate-200 p-4 flex justify-end z-30">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-2 disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save changes
          </button>
        </div>
      )}
    </div>
  )
}
