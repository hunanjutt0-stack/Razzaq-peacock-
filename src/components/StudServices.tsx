import { useState, type FormEvent } from "react";
import { Calendar, CheckCircle2, Loader2, X } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { STUD_PILLARS } from "../data/catalog";
import { buildSiteWhatsAppUrl } from "../lib/applySiteTheme";
import { createBookingInFirestore, formatFirestoreError } from "../lib/firestore";
import { WhatsAppIcon } from "./Icons";

export function StudServices() {
  const { user, siteConfig, playClick, playSuccess } = useApp();
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceType, setServiceType] = useState<"Farm Tour" | "Stud Service">("Farm Tour");
  const [preferredDate, setPreferredDate] = useState("");
  const [slotNotes, setSlotNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const tourUrl = buildSiteWhatsAppUrl(
    siteConfig,
    `Hello ${siteConfig.branding.siteTitle}, I would like to schedule a private farm tour at ${siteConfig.branding.locationText}.`,
  );

  const openModal = () => {
    playClick();
    setCustomerName(user?.name || "");
    setCustomerEmail(user?.email || "");
    setError("");
    setSubmitted(false);
    setIsBookingOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (customerName.trim().length < 2 || phone.trim().length < 7 || !preferredDate) {
      setError("Please enter your name, phone number, and preferred date.");
      return;
    }

    setIsSubmitting(true);
    try {
      await createBookingInFirestore({
        userId: user?.uid,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        phone: phone.trim(),
        serviceType,
        preferredDate,
        slotNotes: slotNotes.trim(),
      });
      playSuccess();
      setSubmitted(true);
    } catch (err) {
      console.error("[StudServices] booking error:", err);
      setError(
        formatFirestoreError(err, "Could not submit your booking request. Please try again."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="stud-services"
      className="py-16 md:py-24 bg-[#F2F1EC] border-y border-neutral-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5" id="farm-tour">
            <p
              className="text-xs font-medium tracking-[0.08em] mb-3"
              style={{ color: "var(--accent)" }}
            >
              {siteConfig.branding.locationText}
            </p>
            <h2
              className="font-serif text-3xl sm:text-4xl font-semibold tracking-[0.02em] leading-tight mb-5"
              style={{ color: "var(--text)" }}
            >
              Heritage Stud Services &amp; Private Tours
            </h2>
            <p className="text-base leading-relaxed mb-8" style={{ color: "var(--text-muted)" }}>
              Every bird at {siteConfig.branding.siteTitle} is raised in spacious, shaded pens under direct
              breeder supervision. Whether expanding a private estate flock or pairing for show
              quality, we guide every step from selection to safe arrival.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openModal}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-white text-sm font-medium hover:opacity-90 transition-opacity whitespace-nowrap min-h-[44px]"
                style={{
                  backgroundColor: "var(--bg-primary)",
                  borderRadius: "var(--btn-radius)",
                }}
              >
                <Calendar className="w-4 h-4" />
                Book Tour / Stud Service
              </button>

              <a
                href={tourUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 border border-neutral-300 bg-white text-[#0D0D0D] text-sm font-medium hover:bg-neutral-50 transition-colors whitespace-nowrap min-h-[44px]"
                style={{ borderRadius: "var(--btn-radius)" }}
              >
                <WhatsAppIcon className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-neutral-300/70 border-t border-b border-neutral-300/70">
            {STUD_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
              >
                <span className="sm:col-span-2 font-serif text-lg font-semibold text-[#8C6D14] tabular-nums">
                  {pillar.index}
                </span>
                <div className="sm:col-span-10">
                  <h3 className="font-serif text-xl font-semibold text-[#0D0D0D] mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-neutral-600 text-sm sm:text-base leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isBookingOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => !isSubmitting && setIsBookingOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="bg-white max-w-md w-full rounded-2xl p-7 shadow-2xl relative animate-[fadeIn_0.18s_ease-out]"
          >
            <button
              type="button"
              onClick={() => setIsBookingOpen(false)}
              aria-label="Close booking dialog"
              className="absolute top-4 right-4 w-9 h-9 rounded-full text-neutral-500 hover:text-black hover:bg-neutral-100 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            {submitted ? (
              <div className="text-center py-5">
                <CheckCircle2 className="w-12 h-12 text-[#1F9D55] mx-auto mb-3" />
                <h3 className="font-serif text-xl font-semibold text-[#0D0D0D] mb-2">
                  Booking Request Received
                </h3>
                <p className="text-sm text-neutral-600 mb-6">
                  Your {serviceType} request for {preferredDate} has been saved. Our team will
                  confirm your slot shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setIsBookingOpen(false)}
                  className="w-full py-2.5 bg-[#0D0D0D] text-white text-sm font-medium rounded-lg"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[#0D0D0D]">
                    Request a Booking
                  </h3>
                  <p className="text-xs text-neutral-500 mt-1">
                    Schedule a private tour or stud pairing consultation.
                  </p>
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-100 rounded-lg">
                  {(["Farm Tour", "Stud Service"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setServiceType(type)}
                      className={`py-2 text-xs font-medium rounded-md transition-colors ${
                        serviceType === type
                          ? "bg-white text-[#0D0D0D] shadow-sm"
                          : "text-neutral-600"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  placeholder="Full Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                />
                <input
                  type="text"
                  placeholder="Phone / WhatsApp (03XX-XXXXXXX)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                />
                <input
                  type="email"
                  placeholder="Email Address (optional)"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                />
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                />
                <textarea
                  rows={2}
                  placeholder="Preferred time slot or bloodline notes..."
                  value={slotNotes}
                  onChange={(e) => setSlotNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D0D0D] resize-none"
                />

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-[#0D0D0D] text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Submit Booking Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
