import { useState, useEffect, useMemo } from "react"
import { Loader2, Plus, Trash2, ArrowUp, ArrowDown, ExternalLink, Save, ImagePlus, Star } from "lucide-react"
import { toast } from "sonner"
import { landingPageAPI } from "@food/api"
import { useAuth } from "@core/context/AuthContext"
import { getCurrentUser } from "@food/utils/auth"
import { canPerformAdminPermissionAction, extractAdminPermissions, extractAdminRoleId, fetchAdminRolePermissions } from "@food/utils/adminPermissions"

const PERM_KEY = "food::website_landing_page::page"

const FEATURE_ICON_OPTIONS = [
  "Utensils", "Truck", "Store", "Shield", "Clock", "Heart", "Star", "Zap",
  "CheckCircle2", "MapPin", "Wallet", "ThumbsUp", "Award", "Smile", "Package",
]

const STEP_ICON_OPTIONS = ["Search", "ShoppingCart", "ChefHat", "Bike", "PackageCheck", "Smile"]

const EMPTY_PAGE = {
  enabled: false,
  brand: { name: "Cravioo", tagline: "", logo: {}, primaryColor: "#32C45A", secondaryColor: "#0a0a0a" },
  hero: { badge: "", heading: "", subheading: "", image: {}, primaryCtaLabel: "Order Now" },
  features: [],
  stats: [],
  howItWorks: { heading: "How it works", subheading: "", steps: [] },
  gallery: { heading: "Favourites near you", subheading: "", items: [] },
  testimonials: { heading: "What our customers say", items: [] },
  faqs: { heading: "Frequently asked questions", items: [] },
  appDownloadBanner: { heading: "Get the app", subheading: "", image: {} },
  appLinks: { playStoreUrl: "", appStoreUrl: "" },
  loginLinks: { userLoginPath: "/user/auth/login", restaurantLoginPath: "/food/restaurant/login", deliveryLoginPath: "/food/delivery/login" },
  footer: { copyrightText: "" },
}

const deepMerge = (base, override) => {
  if (!override || typeof override !== "object" || Array.isArray(override)) return override ?? base
  const out = { ...base }
  for (const key of Object.keys(base)) {
    out[key] = deepMerge(base[key], override[key])
  }
  for (const key of Object.keys(override)) {
    if (!(key in base)) out[key] = override[key]
  }
  return out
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

const ImageUploadField = ({ label, imageUrl, field, uploadingField, canEdit, onUpload, imgClassName }) => (
  <Field label={label}>
    <div className="flex items-center gap-4">
      {imageUrl && <img src={imageUrl} alt="" className={imgClassName || "h-20 w-32 object-cover rounded-lg border border-slate-200"} />}
      <label className={`px-3 py-2 text-sm rounded-lg border border-slate-300 flex items-center gap-2 ${canEdit ? "cursor-pointer hover:bg-slate-50" : "opacity-50"}`}>
        {uploadingField === field ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
        Upload
        <input type="file" accept="image/*" className="hidden" disabled={!canEdit} onChange={(e) => onUpload(field, e.target.files?.[0])} />
      </label>
    </div>
  </Field>
)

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
        if (fetched) setPage(deepMerge(EMPTY_PAGE, fetched))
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

  const getField = (path) => path.split(".").reduce((obj, key) => obj?.[key], page)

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
        setField(field, field.split(".").reduce((o, k) => o?.[k], updated))
      }
      toast.success("Image uploaded")
    } catch (err) {
      toast.error(err?.response?.data?.message || "Upload failed")
    } finally {
      setUploadingField(null)
    }
  }

  // Generic helpers for list-of-objects sections (features, stats, steps, gallery, testimonials, faqs)
  const addItem = (path, item) => {
    const list = getField(path) || []
    setField(path, [...list, { ...item, order: list.length }])
  }
  const updateItem = (path, idx, key, value) => {
    const list = [...(getField(path) || [])]
    list[idx] = { ...list[idx], [key]: value }
    setField(path, list)
  }
  const removeItem = (path, idx) => {
    setField(path, (getField(path) || []).filter((_, i) => i !== idx))
  }
  const moveItem = (path, idx, dir) => {
    const list = [...(getField(path) || [])]
    const target = idx + dir
    if (target < 0 || target >= list.length) return
    ;[list[idx], list[target]] = [list[target], list[idx]]
    setField(path, list.map((it, i) => ({ ...it, order: i })))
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
        <ImageUploadField label="Logo" imageUrl={page.brand.logo?.url} field="brand.logo" uploadingField={uploadingField} canEdit={canEdit} onUpload={handleImageUpload} imgClassName="h-12 w-auto object-contain rounded border border-slate-200 p-1" />
      </Section>

      <Section title="Hero section" description="The main banner visitors see first.">
        <Field label="Badge text (optional, shown above heading)">
          <input className={inputClass} placeholder="e.g. #1 Food Delivery App" disabled={!canEdit} value={page.hero.badge} onChange={(e) => setField("hero.badge", e.target.value)} />
        </Field>
        <Field label="Heading">
          <input className={inputClass} disabled={!canEdit} value={page.hero.heading} onChange={(e) => setField("hero.heading", e.target.value)} />
        </Field>
        <Field label="Subheading">
          <textarea className={inputClass} rows={3} disabled={!canEdit} value={page.hero.subheading} onChange={(e) => setField("hero.subheading", e.target.value)} />
        </Field>
        <Field label="Primary button label">
          <input className={inputClass} disabled={!canEdit} value={page.hero.primaryCtaLabel} onChange={(e) => setField("hero.primaryCtaLabel", e.target.value)} />
        </Field>
        <ImageUploadField label="Hero image" imageUrl={page.hero.image?.url} field="hero.image" uploadingField={uploadingField} canEdit={canEdit} onUpload={handleImageUpload} />
      </Section>

      <Section title="Why choose us (feature cards)" description="Shown as a 4-column grid below the hero.">
        <div className="space-y-3">
          {page.features.map((feature, idx) => (
            <div key={idx} className="flex items-start gap-2 p-3 rounded-lg border border-slate-200">
              <select className={`${inputClass} w-36`} disabled={!canEdit} value={feature.icon} onChange={(e) => updateItem("features", idx, "icon", e.target.value)}>
                {FEATURE_ICON_OPTIONS.map((icon) => <option key={icon} value={icon}>{icon}</option>)}
              </select>
              <input className={inputClass} placeholder="Title" disabled={!canEdit} value={feature.title} onChange={(e) => updateItem("features", idx, "title", e.target.value)} />
              <input className={inputClass} placeholder="Description" disabled={!canEdit} value={feature.description} onChange={(e) => updateItem("features", idx, "description", e.target.value)} />
              <div className="flex gap-1 shrink-0">
                <button type="button" disabled={!canEdit} onClick={() => moveItem("features", idx, -1)} className="p-2 rounded hover:bg-slate-100 disabled:opacity-30"><ArrowUp className="w-4 h-4" /></button>
                <button type="button" disabled={!canEdit} onClick={() => moveItem("features", idx, 1)} className="p-2 rounded hover:bg-slate-100 disabled:opacity-30"><ArrowDown className="w-4 h-4" /></button>
                <button type="button" disabled={!canEdit} onClick={() => removeItem("features", idx)} className="p-2 rounded hover:bg-red-50 text-red-600 disabled:opacity-30"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
        <button type="button" disabled={!canEdit} onClick={() => addItem("features", { icon: "Utensils", title: "", description: "" })} className="mt-3 px-3 py-2 text-sm rounded-lg border border-dashed border-slate-300 hover:bg-slate-50 flex items-center gap-2 disabled:opacity-50">
          <Plus className="w-4 h-4" /> Add feature
        </button>
      </Section>

      <Section title="How it works" description="A step-by-step strip explaining the ordering process.">
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <Field label="Section heading">
            <input className={inputClass} disabled={!canEdit} value={page.howItWorks.heading} onChange={(e) => setField("howItWorks.heading", e.target.value)} />
          </Field>
          <Field label="Section subheading">
            <input className={inputClass} disabled={!canEdit} value={page.howItWorks.subheading} onChange={(e) => setField("howItWorks.subheading", e.target.value)} />
          </Field>
        </div>
        <div className="space-y-3">
          {page.howItWorks.steps.map((step, idx) => (
            <div key={idx} className="flex items-start gap-2 p-3 rounded-lg border border-slate-200">
              <select className={`${inputClass} w-36`} disabled={!canEdit} value={step.icon} onChange={(e) => updateItem("howItWorks.steps", idx, "icon", e.target.value)}>
                {STEP_ICON_OPTIONS.map((icon) => <option key={icon} value={icon}>{icon}</option>)}
              </select>
              <input className={inputClass} placeholder="Title" disabled={!canEdit} value={step.title} onChange={(e) => updateItem("howItWorks.steps", idx, "title", e.target.value)} />
              <input className={inputClass} placeholder="Description" disabled={!canEdit} value={step.description} onChange={(e) => updateItem("howItWorks.steps", idx, "description", e.target.value)} />
              <div className="flex gap-1 shrink-0">
                <button type="button" disabled={!canEdit} onClick={() => moveItem("howItWorks.steps", idx, -1)} className="p-2 rounded hover:bg-slate-100 disabled:opacity-30"><ArrowUp className="w-4 h-4" /></button>
                <button type="button" disabled={!canEdit} onClick={() => moveItem("howItWorks.steps", idx, 1)} className="p-2 rounded hover:bg-slate-100 disabled:opacity-30"><ArrowDown className="w-4 h-4" /></button>
                <button type="button" disabled={!canEdit} onClick={() => removeItem("howItWorks.steps", idx)} className="p-2 rounded hover:bg-red-50 text-red-600 disabled:opacity-30"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
        <button type="button" disabled={!canEdit} onClick={() => addItem("howItWorks.steps", { icon: "Search", title: "", description: "" })} className="mt-3 px-3 py-2 text-sm rounded-lg border border-dashed border-slate-300 hover:bg-slate-50 flex items-center gap-2 disabled:opacity-50">
          <Plus className="w-4 h-4" /> Add step
        </button>
      </Section>

      <Section title="Food / restaurant gallery" description="A scrollable strip of appetizing photos.">
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <Field label="Section heading">
            <input className={inputClass} disabled={!canEdit} value={page.gallery.heading} onChange={(e) => setField("gallery.heading", e.target.value)} />
          </Field>
          <Field label="Section subheading">
            <input className={inputClass} disabled={!canEdit} value={page.gallery.subheading} onChange={(e) => setField("gallery.subheading", e.target.value)} />
          </Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {page.gallery.items.map((item, idx) => (
            <div key={idx} className="p-3 rounded-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-2">
                {item.image?.url && <img src={item.image.url} alt="" className="h-16 w-16 object-cover rounded-lg border border-slate-200" />}
                <label className={`px-3 py-2 text-sm rounded-lg border border-slate-300 flex items-center gap-2 ${canEdit ? "cursor-pointer hover:bg-slate-50" : "opacity-50"}`}>
                  {uploadingField === `gallery.items.${idx}.image` ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                  Upload
                  <input type="file" accept="image/*" className="hidden" disabled={!canEdit} onChange={(e) => handleImageUpload(`gallery.items.${idx}.image`, e.target.files?.[0])} />
                </label>
                <button type="button" disabled={!canEdit} onClick={() => removeItem("gallery.items", idx)} className="ml-auto p-2 rounded hover:bg-red-50 text-red-600 disabled:opacity-30"><Trash2 className="w-4 h-4" /></button>
              </div>
              <input className={inputClass} placeholder="Caption" disabled={!canEdit} value={item.caption} onChange={(e) => updateItem("gallery.items", idx, "caption", e.target.value)} />
            </div>
          ))}
        </div>
        <button type="button" disabled={!canEdit} onClick={() => addItem("gallery.items", { image: {}, caption: "" })} className="mt-3 px-3 py-2 text-sm rounded-lg border border-dashed border-slate-300 hover:bg-slate-50 flex items-center gap-2 disabled:opacity-50">
          <Plus className="w-4 h-4" /> Add photo
        </button>
      </Section>

      <Section title="Testimonials" description="Customer quotes and star ratings.">
        <Field label="Section heading">
          <input className={inputClass} disabled={!canEdit} value={page.testimonials.heading} onChange={(e) => setField("testimonials.heading", e.target.value)} />
        </Field>
        <div className="space-y-3">
          {page.testimonials.items.map((item, idx) => (
            <div key={idx} className="p-3 rounded-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-2">
                {item.avatar?.url && <img src={item.avatar.url} alt="" className="h-10 w-10 object-cover rounded-full border border-slate-200" />}
                <label className={`px-3 py-2 text-sm rounded-lg border border-slate-300 flex items-center gap-2 ${canEdit ? "cursor-pointer hover:bg-slate-50" : "opacity-50"}`}>
                  {uploadingField === `testimonials.items.${idx}.avatar` ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                  Avatar
                  <input type="file" accept="image/*" className="hidden" disabled={!canEdit} onChange={(e) => handleImageUpload(`testimonials.items.${idx}.avatar`, e.target.files?.[0])} />
                </label>
                <input className={`${inputClass} w-40`} placeholder="Name" disabled={!canEdit} value={item.name} onChange={(e) => updateItem("testimonials.items", idx, "name", e.target.value)} />
                <input className={`${inputClass} w-40`} placeholder="Role (e.g. Regular customer)" disabled={!canEdit} value={item.role} onChange={(e) => updateItem("testimonials.items", idx, "role", e.target.value)} />
                <select className={`${inputClass} w-24`} disabled={!canEdit} value={item.rating} onChange={(e) => updateItem("testimonials.items", idx, "rating", Number(e.target.value))}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} <Star className="inline w-3 h-3" /></option>)}
                </select>
                <button type="button" disabled={!canEdit} onClick={() => removeItem("testimonials.items", idx)} className="ml-auto p-2 rounded hover:bg-red-50 text-red-600 disabled:opacity-30"><Trash2 className="w-4 h-4" /></button>
              </div>
              <textarea className={inputClass} rows={2} placeholder="Quote" disabled={!canEdit} value={item.quote} onChange={(e) => updateItem("testimonials.items", idx, "quote", e.target.value)} />
            </div>
          ))}
        </div>
        <button type="button" disabled={!canEdit} onClick={() => addItem("testimonials.items", { avatar: {}, name: "", role: "", quote: "", rating: 5 })} className="mt-3 px-3 py-2 text-sm rounded-lg border border-dashed border-slate-300 hover:bg-slate-50 flex items-center gap-2 disabled:opacity-50">
          <Plus className="w-4 h-4" /> Add testimonial
        </button>
      </Section>

      <Section title="FAQ" description="Accordion of common questions on the public page.">
        <Field label="Section heading">
          <input className={inputClass} disabled={!canEdit} value={page.faqs.heading} onChange={(e) => setField("faqs.heading", e.target.value)} />
        </Field>
        <div className="space-y-3">
          {page.faqs.items.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2 p-3 rounded-lg border border-slate-200">
              <div className="flex-1 space-y-2">
                <input className={inputClass} placeholder="Question" disabled={!canEdit} value={item.question} onChange={(e) => updateItem("faqs.items", idx, "question", e.target.value)} />
                <textarea className={inputClass} rows={2} placeholder="Answer" disabled={!canEdit} value={item.answer} onChange={(e) => updateItem("faqs.items", idx, "answer", e.target.value)} />
              </div>
              <button type="button" disabled={!canEdit} onClick={() => removeItem("faqs.items", idx)} className="p-2 rounded hover:bg-red-50 text-red-600 disabled:opacity-30 shrink-0"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
        <button type="button" disabled={!canEdit} onClick={() => addItem("faqs.items", { question: "", answer: "" })} className="mt-3 px-3 py-2 text-sm rounded-lg border border-dashed border-slate-300 hover:bg-slate-50 flex items-center gap-2 disabled:opacity-50">
          <Plus className="w-4 h-4" /> Add question
        </button>
      </Section>

      <Section title="App download banner" description="A dedicated full-width call-to-action near the bottom of the page.">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Heading">
            <input className={inputClass} disabled={!canEdit} value={page.appDownloadBanner.heading} onChange={(e) => setField("appDownloadBanner.heading", e.target.value)} />
          </Field>
          <Field label="Subheading">
            <input className={inputClass} disabled={!canEdit} value={page.appDownloadBanner.subheading} onChange={(e) => setField("appDownloadBanner.subheading", e.target.value)} />
          </Field>
        </div>
        <ImageUploadField label="Banner image (phone mockup / app screenshot)" imageUrl={page.appDownloadBanner.image?.url} field="appDownloadBanner.image" uploadingField={uploadingField} canEdit={canEdit} onUpload={handleImageUpload} />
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
