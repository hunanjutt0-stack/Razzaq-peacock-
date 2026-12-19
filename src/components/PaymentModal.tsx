import { useState, type ChangeEvent, type FormEvent } from "react";
import { CheckCircle2, Loader2, Upload, X } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { buildWhatsAppUrl } from "../data/catalog";
import { compressImageToDataUrl, formatFirestoreError, formatPKR } from "../lib/firestore";
import { WhatsAppIcon } from "./Icons";

export function PaymentModal() {
  const {
    user,
    farmSettings,
    isPaymentModalOpen,
    selectedPlan,
    orderDraft,
    closePaymentModal,
    submitOrder,
    setAuthModalOpen,
    playClick,
    playSuccess,
  } = useApp();

  const [phone, setPhone] = useState("");
  const [trxId, setTrxId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [fileName, setFileName] = useState("");
  const [proofDataUrl, setProofDataUrl] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState<string | null>(null);

  if (!isPaymentModalOpen) return null;

  const activeItemName = orderDraft?.itemName || selectedPlan;
  const activeItemType = orderDraft?.itemType || "membership";
  const unitPrice =
    orderDraft?.unitPricePKR ??
    (selectedPlan === "VIP Yearly" ? farmSettings.vipYearlyPKR : farmSettings.vipMonthlyPKR);
  const activeQty = activeItemType === "bird" ? Math.max(1, quantity) : 1;
  const totalPKR = unitPrice * activeQty;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const compressed = await compressImageToDataUrl(file, 760, 0.58);
      setProofDataUrl(compressed);
      setFileName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process screenshot image.");
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setError("");
    setReceiptNumber(null);
    setPhone("");
    setTrxId("");
    setQuantity(1);
    setFileName("");
    setProofDataUrl("");
    closePaymentModal();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!user) {
      closePaymentModal();
      setAuthModalOpen(true);
      return;
    }

    if (!phone.trim() || !trxId.trim() || !proofDataUrl) {
      setError("Please fill all fields and attach your EasyPaisa payment screenshot.");
      return;
    }

    setIsSubmitting(true);
    try {
      const record = await submitOrder({
        phone: phone.trim(),
        easypaisaTrxId: trxId.trim(),
        quantity: activeQty,
        proofImageUrl: proofDataUrl,
        itemName: activeItemName,
        itemType: activeItemType,
        totalPKR,
      });
      playSuccess();
      setReceiptNumber(record.orderNumber);
    } catch (err) {
      console.error("[PaymentModal] Firestore order submission failed:", err);
      setError(
        formatFirestoreError(
          err,
          "Could not submit your verification to Firestore. Please try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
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
        className="bg-white max-w-md w-full rounded-2xl p-7 sm:p-8 shadow-2xl relative animate-[fadeIn_0.18s_ease-out] max-h-[92vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={() => {
            playClick();
            handleClose();
          }}
          disabled={isSubmitting}
          aria-label="Close payment modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-full text-neutral-500 hover:text-black hover:bg-neutral-100 flex items-center justify-center transition-colors disabled:opacity-40"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-6">
          <h2 id="payment-modal-title" className="font-serif text-2xl font-semibold text-[#0D0D0D]">
            {activeItemType === "bird" ? "EasyPaisa Order Verification" : `Upgrade to ${activeItemName}`}
          </h2>
          <p className="text-sm text-neutral-600 mt-1.5">
            {activeItemName} ·{" "}
            <strong className="text-[#0D0D0D] tabular-nums">{formatPKR(totalPKR)}</strong>
          </p>
          <div className="mt-4 p-3.5 rounded-xl bg-[#F9F9F7] border border-neutral-200/80">
            <p className="text-xs text-neutral-500">Send exact amount via EasyPaisa</p>
            <p className="mt-1 text-lg font-bold text-[#0D0D0D] tabular-nums">
              {farmSettings.easypaisaNumber}
            </p>
            <p className="text-xs text-neutral-600">
              Account Title: {farmSettings.easypaisaAccountTitle}
            </p>
          </div>
          {farmSettings.easypaisaInstructions && (
            <p className="text-xs text-neutral-500 mt-3 leading-relaxed">
              {farmSettings.easypaisaInstructions}
            </p>
          )}
        </div>

        {receiptNumber ? (
          <div className="text-center py-4">
            <CheckCircle2 className="w-12 h-12 text-[#1F9D55] mx-auto mb-3" />
            <h3 className="font-serif text-xl font-semibold text-[#0D0D0D] mb-2">
              Order Submitted for Verification
            </h3>
            <p className="text-sm text-neutral-600 mb-2">
              Order <span className="font-semibold tabular-nums">{receiptNumber}</span> is saved and
              marked Pending Verification.
            </p>
            <p className="text-xs text-neutral-500 mb-6">
              For fastest confirmation, share your order reference on WhatsApp.
            </p>
            <div className="space-y-3">
              <a
                href={buildWhatsAppUrl(
                  `Hello ${farmSettings.brandName}, I submitted EasyPaisa payment for ${activeItemName} (Order: ${receiptNumber}, TID: ${trxId}, Total: ${formatPKR(totalPKR)}).`,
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
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium leading-relaxed"
              >
                {error}
              </div>
            )}

            {activeItemType === "bird" && (
              <div>
                <label
                  htmlFor="ep-qty"
                  className="block text-xs font-medium text-neutral-700 mb-1.5"
                >
                  Quantity
                </label>
                <input
                  id="ep-qty"
                  type="number"
                  min={1}
                  max={50}
                  value={activeQty}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D0D0D]"
                />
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
                  <div className="flex flex-col items-center gap-2">
                    {proofDataUrl && (
                      <img
                        src={proofDataUrl}
                        alt="Payment proof preview"
                        className="h-24 w-auto rounded border border-neutral-200 object-cover"
                      />
                    )}
                    <div className="flex items-center gap-2 text-xs text-[#1F9D55] font-medium">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span className="truncate max-w-[240px]">{fileName}</span>
                    </div>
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
              disabled={isSubmitting}
              className="w-full py-3 bg-[#0D0D0D] text-white text-sm font-semibold rounded-lg hover:bg-neutral-800 transition-colors min-h-[44px] inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSubmitting ? "Submitting..." : "Submit Verification"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
