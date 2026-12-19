import { useState, type ChangeEvent, type FormEvent } from "react";
import { CheckCircle2, Upload, X } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { buildWhatsAppUrl, FARM_INFO } from "../data/catalog";
import { WhatsAppIcon } from "./Icons";

export function PaymentModal() {
  const {
    user,
    isPaymentModalOpen,
    selectedPlan,
    closePaymentModal,
    submitPayment,
    playClick,
    playSuccess,
  } = useApp();

  const [phone, setPhone] = useState("");
  const [trxId, setTrxId] = useState("");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [receiptId, setReceiptId] = useState<string | null>(null);

  if (!isPaymentModalOpen) return null;

  const amount = selectedPlan === "VIP Yearly" ? "2,499 PKR" : "299 PKR";

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setError("");
    }
  };

  const handleClose = () => {
    setError("");
    setReceiptId(null);
    setPhone("");
    setTrxId("");
    setFileName("");
    closePaymentModal();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!phone.trim() || !trxId.trim() || !fileName) {
      setError("Please fill all fields and attach your payment screenshot.");
      return;
    }

    const record = submitPayment({
      userEmail: user?.email || "member",
      phoneNumber: phone.trim(),
      transactionId: trxId.trim(),
      planType: selectedPlan,
    });

    playSuccess();
    setReceiptId(record.id);
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-white max-w-md w-full rounded-2xl p-7 sm:p-8 shadow-2xl relative animate-[fadeIn_0.18s_ease-out]"
      >
        <button
          type="button"
          onClick={() => {
            playClick();
            handleClose();
          }}
          aria-label="Close payment modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-full text-neutral-500 hover:text-black hover:bg-neutral-100 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-6">
          <h2 id="payment-modal-title" className="font-serif text-2xl font-semibold text-[#0D0D0D]">
            Upgrade to {selectedPlan}
          </h2>
          <p className="text-sm text-neutral-600 mt-2 leading-relaxed">
            Send <strong className="text-[#0D0D0D] tabular-nums">{amount}</strong> via EasyPaisa:
          </p>
          <p className="mt-1.5 text-lg font-bold text-[#0D0D0D] tabular-nums">
            {FARM_INFO.easypaisaNumber}
          </p>
          <p className="text-xs text-neutral-500">Account Name: {FARM_INFO.easypaisaAccount}</p>
        </div>

        {receiptId ? (
          <div className="text-center py-4">
            <CheckCircle2 className="w-12 h-12 text-[#1F9D55] mx-auto mb-3" />
            <h3 className="font-serif text-xl font-semibold text-[#0D0D0D] mb-2">
              Verification Submitted
            </h3>
            <p className="text-sm text-neutral-600 mb-2">
              Reference <span className="font-semibold tabular-nums">{receiptId}</span> is pending
              review.
            </p>
            <p className="text-xs text-neutral-500 mb-6">
              For fastest activation, share your screenshot on WhatsApp as well.
            </p>
            <div className="space-y-3">
              <a
                href={buildWhatsAppUrl(
                  `Hello ${FARM_INFO.brandName}, I submitted EasyPaisa payment for ${selectedPlan} (Ref: ${receiptId}, TID: ${trxId}).`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className="w-full py-3 bg-[#1F9D55] text-white text-sm font-medium rounded-lg hover:bg-[#198246] transition-colors inline-flex items-center justify-center gap-2"
              >
                <WhatsAppIcon className="w-4 h-4" />
                Confirm on WhatsApp
              </a>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 text-sm text-neutral-600 hover:text-black transition-colors"
              >
                Close Window
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="ep-phone"
                className="block text-xs font-medium text-neutral-700 mb-1.5"
              >
                EasyPaisa Phone Number
              </label>
              <input
                id="ep-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03XX-XXXXXXX"
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
              />
            </div>

            <div>
              <label
                htmlFor="ep-tid"
                className="block text-xs font-medium text-neutral-700 mb-1.5"
              >
                Transaction ID (TID)
              </label>
              <input
                id="ep-tid"
                type="text"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder="Enter TID from SMS"
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                Payment Screenshot
              </label>
              <label className="flex flex-col items-center justify-center border border-dashed border-neutral-300 rounded-lg p-5 hover:bg-neutral-50 transition-colors cursor-pointer text-center">
                <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
                {fileName ? (
                  <div className="flex items-center gap-2 text-sm text-[#1F9D55] font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span className="truncate max-w-[260px]">{fileName}</span>
                  </div>
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-neutral-400 mb-2" />
                    <span className="text-xs text-neutral-600">
                      Click to upload payment confirmation screenshot
                    </span>
                  </>
                )}
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#0D0D0D] text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 transition-colors min-h-[44px]"
            >
              Submit Verification
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
