import { CheckCircle2 } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { MEMBERSHIP_PLANS } from "../data/catalog";

export function Pricing() {
  const { user, farmSettings, playClick, setAuthModalOpen, openPaymentModal } = useApp();

  const handleSelectPlan = (planId: "VIP Monthly" | "VIP Yearly") => {
    playClick();
    if (!user) {
      setAuthModalOpen(true);
    } else {
      openPaymentModal(planId);
    }
  };

  return (
    <section id="pricing" className="py-16 md:py-24 bg-white" style={{ color: "var(--text)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-[0.02em]">
            VIP Memberships
          </h2>
          <p className="text-base mt-3 leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Upgrade to our membership plans for an ad-free browsing experience, member recognition,
            and early access to seasonal hatchlings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
          {MEMBERSHIP_PLANS.map((plan) => {
            const livePrice = (
              plan.id === "VIP Yearly" ? farmSettings.vipYearlyPKR : farmSettings.vipMonthlyPKR
            ).toLocaleString("en-PK");

            return (
              <div
                key={plan.id}
                className={`p-8 sm:p-10 flex flex-col border transition-shadow duration-200 ${
                  plan.featured ? "text-white" : "border-neutral-200 hover:shadow-md"
                }`}
                style={{
                  borderRadius: "var(--radius)",
                  ...(plan.featured
                    ? { backgroundColor: "var(--bg-primary)", borderColor: "var(--accent)" }
                    : { backgroundColor: "var(--surface)", color: "var(--text)" }),
                }}
              >
                <div className="mb-7">
                  {plan.kicker ? (
                    <p
                      className="text-xs font-semibold tracking-[0.08em] mb-2"
                      style={{ color: "var(--accent)" }}
                    >
                      {plan.kicker}
                    </p>
                  ) : (
                    <p className="text-xs font-medium tracking-[0.08em] mb-2" style={{ color: "var(--text-muted)" }}>
                      Flexible Plan
                    </p>
                  )}

                  <h3
                    className="font-serif text-2xl font-semibold"
                    style={{ color: plan.featured ? "var(--accent)" : "var(--text)" }}
                  >
                    {plan.name}
                  </h3>

                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="text-4xl font-bold tracking-tight tabular-nums">
                      {livePrice}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        plan.featured ? "text-neutral-400" : "text-neutral-500"
                      }`}
                    >
                      {plan.unit}
                    </span>
                  </div>
                </div>

                <ul className="space-y-3.5 mb-9 flex-1">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className={`flex items-start gap-3 text-sm leading-relaxed ${
                        plan.featured ? "text-neutral-200" : "text-neutral-700"
                      }`}
                    >
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: plan.featured ? "var(--accent)" : "var(--bg-secondary)" }}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan.id)}
                  className="w-full py-3 px-5 text-sm font-semibold tracking-wide hover:opacity-90 transition-opacity min-h-[44px] whitespace-nowrap"
                  style={{
                    borderRadius: "var(--btn-radius)",
                    backgroundColor: plan.featured ? "var(--accent)" : "var(--bg-primary)",
                    color: plan.featured ? "#0D0D0D" : "#FFFFFF",
                  }}
                >
                  Upgrade Now
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
