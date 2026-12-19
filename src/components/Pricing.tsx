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
    <section id="pricing" className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0D0D0D] tracking-[0.02em]">
            VIP Memberships
          </h2>
          <p className="text-neutral-600 text-base mt-3 leading-relaxed">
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
                className={`rounded-2xl p-8 sm:p-10 flex flex-col border transition-shadow duration-200 ${
                  plan.featured
                    ? "bg-[#0D0D0D] text-white border-[#C9A434]"
                    : "bg-[#F9F9F7] text-[#0D0D0D] border-neutral-200 hover:shadow-md"
                }`}
              >
                <div className="mb-7">
                  {plan.kicker ? (
                    <p className="text-xs font-semibold text-[#E5C96E] tracking-[0.08em] mb-2">
                      {plan.kicker}
                    </p>
                  ) : (
                    <p className="text-xs font-medium text-neutral-500 tracking-[0.08em] mb-2">
                      Flexible Plan
                    </p>
                  )}

                  <h3
                    className={`font-serif text-2xl font-semibold ${
                      plan.featured ? "text-[#E5C96E]" : "text-[#0D0D0D]"
                    }`}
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
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        plan.featured ? "text-[#D4AF37]" : "text-[#1F9D55]"
                      }`}
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan.id)}
                  className={`w-full py-3 px-5 rounded-lg text-sm font-semibold tracking-wide transition-colors min-h-[44px] whitespace-nowrap ${
                    plan.featured
                      ? "bg-[#D4AF37] text-[#0D0D0D] hover:bg-[#c59f2a]"
                      : "bg-[#0D0D0D] text-white hover:bg-neutral-800"
                  }`}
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
