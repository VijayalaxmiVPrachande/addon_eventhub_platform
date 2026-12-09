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
        <section className={isModern ? "bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8" : "bg-white rounded-2xl border border-gray-200 p-6"}>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2.5">
                <span className="inline-block w-1.5 h-6 rounded-full" style={{ backgroundColor: primaryColor }} />
                {title}
            </h2>

            {type === "ABOUT" && (
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{content.body}</p>
            )}

            {type === "SCHEDULE" && (
                <div className="space-y-4">
                    {(content.items || []).map((item, idx) => (
                        <div key={idx} className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-5 border-l-2 pl-4" style={{ borderColor: primaryColor }}>
                            <span className="text-sm font-semibold shrink-0 w-28" style={{ color: primaryColor }}>
                                {item.time}
                            </span>
                            <div>
                                <h3 className="font-semibold text-gray-900">{item.title}</h3>
                                {item.description && <p className="text-sm text-gray-600 mt-0.5">{item.description}</p>}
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
                            <div key={idx} className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 flex flex-col items-start gap-3">
                                <div className="flex items-center gap-3">
                                    {photo ? (
                                        <img src={photo} alt={sp.name} className="h-14 w-14 rounded-full object-cover border" />
                                    ) : (
                                        <div
                                            className="h-14 w-14 rounded-full flex items-center justify-center text-white font-bold text-lg"
                                            style={{ backgroundColor: primaryColor }}
                                        >
                                            {sp.name?.charAt(0)?.toUpperCase() || "S"}
                                        </div>
                                    )}
                                    <div>
                                        <h3 className="font-semibold text-gray-900">{sp.name}</h3>
                                        {sp.role && <p className="text-xs text-gray-500">{sp.role}</p>}
                                    </div>
                                </div>
                                {sp.bio && <p className="text-sm text-gray-600">{sp.bio}</p>}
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
                            <div className="rounded-xl border border-gray-200 p-4 flex flex-col items-center justify-center text-center gap-2 h-full hover:border-gray-300 transition">
                                {logo && <img src={logo} alt={s.name} className="h-12 object-contain" />}
                                <span className="text-sm font-medium text-gray-800">{s.name}</span>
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
                <div className="space-y-2 text-gray-700">
                    <p className="font-medium">{content.address}</p>
                    {content.notes && <p className="text-sm text-gray-600 whitespace-pre-line">{content.notes}</p>}
                    {safeExternalUrl(content.mapLink) && (
                        <a
                            href={safeExternalUrl(content.mapLink)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block text-sm font-medium hover:underline pt-1"
                            style={{ color: primaryColor }}
                        >
                            View on map ↗
                        </a>
                    )}
                </div>
            )}

            {type === "FAQ" && (
                <div className="divide-y">
                    {(content.items || []).map((faq, idx) => (
                        <div key={idx} className="py-3 first:pt-0 last:pb-0">
                            <h3 className="font-semibold text-gray-900">{faq.question}</h3>
                            <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">{faq.answer}</p>
                        </div>
                    ))}
                </div>
            )}

            {type === "CONTACT" && (
                <div className="flex flex-wrap gap-6 text-sm text-gray-700">
                    {content.email && (
                        <div>
                            <span className="text-gray-500 block text-xs">Email</span>
                            <a href={`mailto:${content.email}`} className="font-medium hover:underline" style={{ color: primaryColor }}>
                                {content.email}
                            </a>
                        </div>
                    )}
                    {content.phone && (
                        <div>
                            <span className="text-gray-500 block text-xs">Phone</span>
                            <span className="font-medium">{content.phone}</span>
                        </div>
                    )}
                    {safeExternalUrl(content.website) && (
                        <div>
                            <span className="text-gray-500 block text-xs">Website</span>
                            <a
                                href={safeExternalUrl(content.website)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium hover:underline"
                                style={{ color: primaryColor }}
                            >
                                {content.website} ↗
                            </a>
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
        <div className="min-h-screen bg-gray-50 text-gray-900" style={{ fontFamily: `"${fontFamily}", system-ui, sans-serif` }}>
            {isPreview && (
                <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs sm:text-sm text-amber-900 font-medium">
                    Preview mode — this is how your event page looks with current saved settings.
                </div>
            )}

            <header
                className={isModern ? "text-white relative overflow-hidden" : "bg-white border-b"}
                style={isModern ? { backgroundColor: primaryColor } : undefined}
            >
                {banner && (
                    <div className={isModern ? "h-56 sm:h-72 w-full relative" : "h-52 sm:h-72 w-full bg-gray-100"}>
                        <img src={banner} alt={data.name} className="h-full w-full object-cover" />
                        {isModern && <div className="absolute inset-0 bg-black/40" />}
                    </div>
                )}

                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            {(logo || orgLogo) && (
                                <img
                                    src={logo || orgLogo}
                                    alt={data.organizationName}
                                    className="h-12 w-12 rounded-xl object-cover bg-white border shadow-sm"
                                />
                            )}
                            <div>
                                <p className={`text-xs font-medium uppercase tracking-wider ${isModern ? "text-white/80" : "text-gray-500"}`}>
                                    {data.organizationName} · {data.category}
                                </p>
                                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
                                    {settings.headline || data.name}
                                </h1>
                            </div>
                        </div>

                        <a
                            href="#register"
                            className={`rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm transition ${
                                isModern ? "bg-white text-gray-900 hover:bg-gray-100" : "text-white hover:opacity-90"
                            }`}
                            style={!isModern ? { backgroundColor: primaryColor } : undefined}
                        >
                            {data.registrationState === "OPEN" ? "Register now" : "Registration details"}
                        </a>
                    </div>

                    {settings.tagline && (
                        <p className={`text-base sm:text-lg max-w-3xl ${isModern ? "text-white/90" : "text-gray-600"}`}>
                            {settings.tagline}
                        </p>
                    )}

                    <div className={`flex flex-wrap gap-x-6 gap-y-2 text-sm ${isModern ? "text-white/90" : "text-gray-600"}`}>
                        <span>Date: {formatDate(data.eventDate)}</span>
                        <span>Time: {formatTime(data.startTime)} – {formatTime(data.endTime)}</span>
                        <span>{data.mode === "ONLINE" ? "Online Event" : `Venue: ${data.venue}`}</span>
                    </div>

                    {settings.highlights?.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                            {settings.highlights.map((h, idx) => (
                                <span
                                    key={idx}
                                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                                        isModern ? "bg-white/20 text-white" : "bg-gray-100 text-gray-800"
                                    }`}
                                >
                                    {h}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
                {(!data.sections || data.sections.length === 0) && (
                    <section className="bg-white rounded-2xl border border-gray-200 p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-3">About this event</h2>
                        <p className="text-gray-700 leading-relaxed whitespace-pre-line">{data.description}</p>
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

                <div id="register" className="pt-2">
                    {registrationSlot}
                </div>
            </main>

            <footer className="border-t bg-white mt-12 py-6 text-center text-xs text-gray-500">
                Organized by {data.organizerName} ({data.organizationName}) · {data.contactEmail}
            </footer>
        </div>
    );
}
