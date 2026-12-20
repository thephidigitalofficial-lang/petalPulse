import Head from "next/head";
import { useRouter } from "next/router";
import Navbar from "@/components/Navbar";
import BottomBar from "@/components/BottomBar";
import { ChevronLeft, RefreshCcw, AlertCircle, CheckCircle2, XCircle } from "lucide-react";

const eligible = [
  "Wrong item delivered (different from what was ordered)",
  "Significantly wilted or damaged flowers upon delivery",
  "Missing items from your order",
  "Delivery not received within 24 hours of the scheduled slot",
];

const notEligible = [
  "Change of mind after the order has been dispatched",
  "Slight natural variation in colour, size, or arrangement",
  "Damage caused after delivery due to improper care",
  "Orders for which the issue was not reported within 24 hours of delivery",
  "Custom or personalised arrangements that were delivered as described",
];

const steps = [
  {
    step: "01",
    title: "Report within 24 hours",
    body: "Contact us within 24 hours of delivery via the app, email, or phone with your order ID and a clear photo of the issue.",
  },
  {
    step: "02",
    title: "Review",
    body: "Our team will review your request and the submitted photos, and respond within 1 business day with a resolution.",
  },
  {
    step: "03",
    title: "Resolution",
    body: "We'll offer a replacement delivery, store credit, or a refund to your original payment method — whichever you prefer.",
  },
];

export default function ReturnPolicyPage() {
  const router = useRouter();

  return (
    <>
      <Head>
        <title>Return &amp; Refund Policy — PetalPulse</title>
        <meta name="description" content="Understand PetalPulse's return, replacement, and refund policy for flower orders." />
      </Head>

      <div className="!min-h-screen !bg-[#f5f3f0] !font-[Manrope,sans-serif]">
        <Navbar />

        <div className="!max-w-[780px] !mx-auto !px-4 sm:!px-6 !pt-5 sm:!pt-8 !pb-24">

          <button
            onClick={() => router.back()}
            className="!flex !items-center !gap-1.5 !text-[#999] !text-[0.78rem] !font-semibold !mb-6 !bg-transparent !border-none !cursor-pointer !p-0 hover:!text-[#555] !transition-colors"
          >
            <ChevronLeft size={15} strokeWidth={2.5} />
            Back
          </button>

          {/* Header card */}
          <div className="!bg-white !rounded-2xl !overflow-hidden !shadow-[0_2px_24px_rgba(0,0,0,0.07)] !mb-5">
            <div className="!h-2 !w-full !bg-[#92A31F]" />
            <div className="!px-6 sm:!px-8 !py-7">
              <p className="!text-[0.7rem] !font-bold !uppercase !tracking-widest !text-[#92A31F] !mb-1">Legal</p>
              <h1
                className="!text-[2rem] sm:!text-[2.4rem] !leading-tight !text-[#1a1a1a] !mb-3"

              >
                Return &amp; Refund Policy
              </h1>
              <p className="!text-[0.8rem] !text-[#aaa] !font-medium">
                Effective date: 1 July 2025 &nbsp;·&nbsp; Last updated: 19 July 2026
              </p>
            </div>
          </div>

          {/* Intro */}
          <p className="!text-[0.875rem] !leading-relaxed !text-[#555] !mb-5 !px-1">
            Because flowers are perishable, we handle returns and refunds differently from typical retail. Our priority is your happiness — if something went wrong with your order, we'll make it right. Please read the guidelines below so you know exactly what to expect.
          </p>

          {/* Note card */}
          <div className="!bg-[#fffbea] !border !border-[#f0e090] !rounded-2xl !px-6 !py-5 !mb-5 !flex !gap-3 !items-start">
            <AlertCircle size={18} className="!shrink-0 !mt-0.5" color="#b07800" />
            <p className="!text-[0.82rem] !leading-relaxed !text-[#7a5500]">
              <strong>Important:</strong> Flowers are perishable goods. All concerns must be reported within <strong>24 hours</strong> of delivery, along with a photo, to be eligible for a resolution.
            </p>
          </div>

          {/* Eligibility */}
          <div className="!bg-white !rounded-2xl !px-6 sm:!px-8 !py-6 !shadow-[0_2px_16px_rgba(0,0,0,0.05)] !mb-4">
            <div className="!flex !items-center !gap-2 !mb-4">
              <CheckCircle2 size={18} color="#1a8a3a" />
              <h2 className="!text-[0.95rem] !font-extrabold !text-[#1a1a1a]">Eligible for Return / Refund</h2>
            </div>
            <ul className="!flex !flex-col !gap-2.5">
              {eligible.map((item) => (
                <li key={item} className="!flex !gap-2.5 !items-start">
                  <span className="!mt-1.5 !w-1.5 !h-1.5 !rounded-full !bg-[#92A31F] !shrink-0" />
                  <span className="!text-[0.85rem] !leading-relaxed !text-[#444]">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Not eligible */}
          <div className="!bg-white !rounded-2xl !px-6 sm:!px-8 !py-6 !shadow-[0_2px_16px_rgba(0,0,0,0.05)] !mb-5">
            <div className="!flex !items-center !gap-2 !mb-4">
              <XCircle size={18} color="#c43a3a" />
              <h2 className="!text-[0.95rem] !font-extrabold !text-[#1a1a1a]">Not Eligible for Return / Refund</h2>
            </div>
            <ul className="!flex !flex-col !gap-2.5">
              {notEligible.map((item) => (
                <li key={item} className="!flex !gap-2.5 !items-start">
                  <span className="!mt-1.5 !w-1.5 !h-1.5 !rounded-full !bg-[#e8533a] !shrink-0" />
                  <span className="!text-[0.85rem] !leading-relaxed !text-[#444]">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Process */}
          <div className="!bg-white !rounded-2xl !px-6 sm:!px-8 !py-6 !shadow-[0_2px_16px_rgba(0,0,0,0.05)] !mb-4">
            <div className="!flex !items-center !gap-2 !mb-5">
              <RefreshCcw size={18} color="#92A31F" />
              <h2 className="!text-[0.95rem] !font-extrabold !text-[#1a1a1a]">How to Request a Return or Refund</h2>
            </div>
            <div className="!flex !flex-col sm:!flex-row !gap-4">
              {steps.map((s) => (
                <div
                  key={s.step}
                  className="!flex-1 !bg-[#f8f9f3] !rounded-xl !px-5 !py-4 !border !border-[rgba(146,163,31,0.15)]"
                >
                  <p className="!text-[1.5rem] !font-extrabold !text-[#92A31F] !leading-none !mb-2" >
                    {s.step}
                  </p>
                  <p className="!text-[0.85rem] !font-extrabold !text-[#1a1a1a] !mb-1">{s.title}</p>
                  <p className="!text-[0.8rem] !leading-relaxed !text-[#666]">{s.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Refund timelines */}
          <div className="!bg-white !rounded-2xl !px-6 sm:!px-8 !py-6 !shadow-[0_2px_16px_rgba(0,0,0,0.05)] !mb-4">
            <h2 className="!text-[0.95rem] !font-extrabold !text-[#1a1a1a] !mb-4">Refund Timelines</h2>
            <div className="!flex !flex-col !gap-3">
              {[
                { method: "Credit / Debit Card", timeline: "5–7 business days" },
                { method: "UPI / Net Banking", timeline: "2–3 business days" },
                { method: "PetalPulse Store Credit", timeline: "Instant" },
              ].map((r) => (
                <div key={r.method} className="!flex !justify-between !items-center !border-b !border-[rgba(0,0,0,0.06)] !pb-3 last:!border-0 last:!pb-0">
                  <span className="!text-[0.83rem] !text-[#555] !font-medium">{r.method}</span>
                  <span className="!text-[0.83rem] !font-bold !text-[#1a1a1a]">{r.timeline}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Cancellations */}
          <div className="!bg-white !rounded-2xl !px-6 sm:!px-8 !py-6 !shadow-[0_2px_16px_rgba(0,0,0,0.05)] !mb-4">
            <h2 className="!text-[0.95rem] !font-extrabold !text-[#1a1a1a] !mb-2">Order Cancellations</h2>
            <p className="!text-[0.85rem] !leading-relaxed !text-[#555]">
              Orders can be cancelled free of charge up to <strong>2 hours</strong> before the scheduled delivery slot. Cancellations requested after this window may not be accepted as the arrangement will already be in preparation. To cancel, please contact us through the app or at support@petalpulse.in.
            </p>
          </div>

          {/* Contact */}
          <div className="!bg-[#f8f9f3] !border !border-[rgba(146,163,31,0.2)] !rounded-2xl !px-6 sm:!px-8 !py-6">
            <h2 className="!text-[0.95rem] !font-extrabold !text-[#1a1a1a] !mb-2">Need Help?</h2>
            <p className="!text-[0.85rem] !leading-relaxed !text-[#555]">
              Our customer support team is here to help. Reach us at{" "}
              <a href="mailto:support@petalpulse.in" className="!text-[#92A31F] !font-semibold hover:!underline">
                support@petalpulse.in
              </a>{" "}
              or call us at{" "}
              <a href="tel:+918000000000" className="!text-[#92A31F] !font-semibold hover:!underline">
                +91 80000 00000
              </a>
              . We typically respond within a few hours on business days.
            </p>
          </div>

        </div>

        <BottomBar />
      </div>
    </>
  );
}
