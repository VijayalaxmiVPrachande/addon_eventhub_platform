import { Link } from "react-router-dom";
import { Calendar, ChevronDown, Clock, ExternalLink, Globe, Mail, MapPin, Phone, Sparkles, Video } from "lucide-react";
import { formatDate, formatTime, imageUrl } from "../utils/format";

const safeExternalUrl = (url) => {
    if (!url || typeof url !== "string") return null;
    const trimmed = url.trim();
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
    return null;
};

const resolveImg = (url) => {
    if (!url) return null;
    if (url.startsWith("/uploads/")) return imageUrl(url);
    return safeExternalUrl(url);
};

function SectionBlock({ section, primaryColor, isModern }) {
    const { type, title, content = {} } = section;

    return (
        <section
            className={
                isModern
                    ? "bg-white rounded-3xl shadow-xs border border-slate-200/80 p-6 sm:p-8"
                    : "bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 sm:p-7"
            }
        >
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-5 flex items-center gap-3">
                <span className="inline-block w-1.5 h-6 rounded-full shrink-0" style={{ backgroundColor: primaryColor }} />
                {title}
            </h2>

            {type === "ABOUT" && (
                <p className="text-slate-700 leading-relaxed whitespace-pre-line">{content.body}</p>
            )}

            {type === "SCHEDULE" && (
                <div className="relative pl-6 space-y-6 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                    {(content.items || []).map((item, idx) => (
                        <div key={idx} className="relative">
                            <span
                                className="absolute -left-6 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white shadow-2xs"
                                style={{ backgroundColor: primaryColor }}
                            />
                            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                                <span className="text-xs font-bold uppercase tracking-wider shrink-0 w-28" style={{ color: primaryColor }}>
                                    {item.time}
                                </span>
                                <div>
                                    <h3 className="font-semibold text-slate-900">{item.title}</h3>
                                    {item.description && <p className="text-sm text-slate-600 mt-1">{item.description}</p>}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {type === "SPEAKERS" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {(content.items || []).map((sp, idx) => {
                        const photo = resolveImg(sp.photoUrl);
                        return (
                            <div key={idx} className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 flex flex-col gap-3">
                                <div className="flex items-center gap-3.5">
                                    {photo ? (
                                        <img
                                            src={photo}
                                            alt={sp.name}
                                            onError={(e) => { e.currentTarget.style.display = "none"; }}
                                            className="h-14 w-14 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                                        />
                                    ) : (
                                        <div
                                            className="h-14 w-14 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-xs"
                                            style={{ backgroundColor: primaryColor }}
                                        >
                                            {sp.name?.charAt(0)?.toUpperCase() || "S"}
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <h3 className="font-semibold text-slate-900 truncate">{sp.name}</h3>
                                        {sp.role && <p className="text-xs text-slate-500 truncate">{sp.role}</p>}
                                    </div>
                                </div>
                                {sp.bio && <p className="text-sm text-slate-600 leading-relaxed">{sp.bio}</p>}
                            </div>
                        );
                    })}
                </div>
            )}

            {type === "SPONSORS" && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {(content.items || []).map((s, idx) => {
                        const logo = resolveImg(s.logoUrl);
                        const link = safeExternalUrl(s.website);
                        const card = (
                            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 flex flex-col items-center justify-center text-center gap-2.5 h-full hover:border-slate-300 hover:bg-white transition-colors">
                                {logo && (
                                    <img
                                        src={logo}
                                        alt={s.name}
                                        onError={(e) => { e.currentTarget.style.display = "none"; }}
                                        className="h-12 object-contain"
                                    />
                                )}
                                <span className="text-sm font-semibold text-slate-800">{s.name}</span>
                            </div>
                        );
                        return link ? (
                            <a key={idx} href={link} target="_blank" rel="noopener noreferrer">{card}</a>
                        ) : (
                            <div key={idx}>{card}</div>
                        );
                    })}
                </div>
            )}

            {type === "VENUE" && (
                <div className="space-y-3 text-slate-700">
                    <p className="font-semibold text-slate-900 flex items-start gap-2">
                        <MapPin className="h-5 w-5 shrink-0 mt-0.5" style={{ color: primaryColor }} />
                        <span>{content.address}</span>
                    </p>
                    {content.notes && <p className="text-sm text-slate-600 whitespace-pre-line pl-7">{content.notes}</p>}
                    {safeExternalUrl(content.mapLink) && (
                        <div className="pl-7 pt-1">
                            <a
                                href={safeExternalUrl(content.mapLink)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                                style={{ color: primaryColor }}
                            >
                                View on map
                                <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                        </div>
                    )}
                </div>
            )}

            {type === "FAQ" && (
                <div className="divide-y divide-slate-200/80">
                    {(content.items || []).map((faq, idx) => (
                        <details key={idx} className="group py-3.5 first:pt-0 last:pb-0" open={idx === 0}>
                            <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-semibold text-slate-900 hover:text-indigo-700">
                                <span>{faq.question}</span>
                                <ChevronDown className="h-4 w-4 text-slate-400 shrink-0 transition-transform group-open:rotate-180" />
                            </summary>
                            <p className="text-sm text-slate-600 mt-2 whitespace-pre-line leading-relaxed">{faq.answer}</p>
                        </details>
                    ))}
                </div>
            )}

            {type === "CONTACT" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-slate-700">
                    {content.email && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start gap-3">
                            <Mail className="h-4 w-4 shrink-0 mt-0.5" style={{ color: primaryColor }} />
                            <div className="min-w-0">
                                <span className="text-slate-500 block text-xs">Email</span>
                                <a href={`mailto:${content.email}`} className="font-semibold hover:underline break-all" style={{ color: primaryColor }}>
                                    {content.email}
                                </a>
                            </div>
                        </div>
                    )}
                    {content.phone && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start gap-3">
                            <Phone className="h-4 w-4 shrink-0 mt-0.5" style={{ color: primaryColor }} />
                            <div>
                                <span className="text-slate-500 block text-xs">Phone</span>
                                <span className="font-semibold text-slate-900">{content.phone}</span>
                            </div>
                        </div>
                    )}
                    {safeExternalUrl(content.website) && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start gap-3">
                            <Globe className="h-4 w-4 shrink-0 mt-0.5" style={{ color: primaryColor }} />
                            <div className="min-w-0">
                                <span className="text-slate-500 block text-xs">Website</span>
                                <a
                                    href={safeExternalUrl(content.website)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold hover:underline break-all"
                                    style={{ color: primaryColor }}
                                >
                                    {content.website}
                                </a>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default function PublicEventRenderer({ data, registrationSlot, isPreview = false }) {
    const settings = data.pageSettings || {};
    const primaryColor = settings.primaryColor || "#4f46e5";
    const fontFamily = settings.fontFamily || "Inter";
    const isModern = settings.template === "MODERN";
    const banner = imageUrl(settings.bannerUrl);
    const logo = imageUrl(settings.logoUrl);
    const orgLogo = imageUrl(data.organizationLogoUrl);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col" style={{ fontFamily: `"${fontFamily}", system-ui, sans-serif` }}>
            {isPreview && (
                <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs sm:text-sm text-amber-900 font-medium">
                    Preview mode — this is how your event page looks with current saved settings.
                </div>
            )}

            {/* Sticky top bar */}
            <nav className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
                    <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 truncate">
                        <span className="h-7 w-7 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: primaryColor }}>
                            <Sparkles className="h-3.5 w-3.5" />
                        </span>
                        <span className="truncate">{data.name}</span>
                    </Link>
                    <a
                        href="#register"
                        className="rounded-xl px-4 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-2xs hover:opacity-90 transition-opacity shrink-0"
                        style={{ backgroundColor: primaryColor }}
                    >
                        {data.registrationState === "OPEN" ? "Register now" : "Registration"}
                    </a>
                </div>
            </nav>

            <header
                className={isModern ? "text-white relative overflow-hidden" : "bg-white border-b border-slate-200/80"}
                style={isModern ? { backgroundColor: primaryColor } : undefined}
            >
                {banner && (
                    <div className="relative h-56 sm:h-80 w-full bg-slate-900">
                        <img
                            src={banner}
                            alt={data.name}
                            onError={(e) => { e.currentTarget.style.display = "none"; }}
                            className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                    </div>
                )}

                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            {(logo || orgLogo) && (
                                <img
                                    src={logo || orgLogo}
                                    alt={data.organizationName}
                                    className="h-14 w-14 rounded-2xl object-cover bg-white border border-slate-200 shadow-sm shrink-0"
                                />
                            )}
                            <div>
                                <p className={`text-xs font-semibold uppercase tracking-wider ${isModern ? "text-white/80" : "text-slate-500"}`}>
                                    {data.organizationName} · {data.category}
                                </p>
                                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight mt-0.5">
                                    {settings.headline || data.name}
                                </h1>
                            </div>
                        </div>

                        <a
                            href="#register"
                            className={`rounded-xl px-6 py-3 text-sm font-semibold shadow-sm transition ${
                                isModern ? "bg-white text-slate-900 hover:bg-slate-100" : "text-white hover:opacity-90"
                            }`}
                            style={!isModern ? { backgroundColor: primaryColor } : undefined}
                        >
                            {data.registrationState === "OPEN" ? "Register now" : "Registration details"}
                        </a>
                    </div>

                    {settings.tagline && (
                        <p className={`text-base sm:text-lg max-w-3xl leading-relaxed ${isModern ? "text-white/90" : "text-slate-600"}`}>
                            {settings.tagline}
                        </p>
                    )}

                    <div className={`flex flex-wrap gap-x-6 gap-y-2 text-sm ${isModern ? "text-white/90" : "text-slate-600"}`}>
                        <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 opacity-80" />
                            {formatDate(data.eventDate)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-4 w-4 opacity-80" />
                            {formatTime(data.startTime)} – {formatTime(data.endTime)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            {data.mode === "ONLINE" ? <Video className="h-4 w-4 opacity-80" /> : <MapPin className="h-4 w-4 opacity-80" />}
                            {data.mode === "ONLINE" ? "Online Event" : data.venue}
                        </span>
                    </div>

                    {settings.highlights?.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                            {settings.highlights.map((h, idx) => (
                                <span
                                    key={idx}
                                    className={`rounded-full px-3.5 py-1 text-xs font-medium ${
                                        isModern ? "bg-white/20 text-white" : "bg-slate-100 text-slate-800"
                                    }`}
                                >
                                    {h}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </header>

            <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
                {(!data.sections || data.sections.length === 0) && (
                    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 sm:p-7">
                        <h2 className="text-xl font-bold text-slate-900 mb-3">About this event</h2>
                        <p className="text-slate-700 leading-relaxed whitespace-pre-line">{data.description}</p>
                    </section>
                )}

                {data.sections?.map((section) => (
                    <SectionBlock
                        key={section.id}
                        section={section}
                        primaryColor={primaryColor}
                        isModern={isModern}
                    />
                ))}

                <div id="register" className="pt-2 scroll-mt-20">
                    {registrationSlot}
                </div>
            </main>

            <footer className="border-t border-slate-200/80 bg-white mt-12 py-6 text-center text-xs text-slate-500">
                Organized by <span className="font-medium text-slate-700">{data.organizerName}</span> ({data.organizationName}) · {data.contactEmail}
            </footer>
        </div>
    );
}
