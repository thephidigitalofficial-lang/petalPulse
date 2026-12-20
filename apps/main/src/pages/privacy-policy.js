import Head from "next/head";
import { useRouter } from "next/router";
import Navbar from "@/components/Navbar";
import BottomBar from "@/components/BottomBar";
import { ChevronLeft } from "lucide-react";

const sections = [
  {
    title: "1. Information We Collect",
    body: "We collect information you provide directly to us, including: name, email address, phone number, delivery address, and payment details. We also automatically collect certain technical data such as IP address, browser type, device information, pages visited, and time spent on our platform. This data helps us improve our Services and personalise your experience.",
  },
  {
    title: "2. How We Use Your Information",
    body: "We use the information we collect to: process and fulfil your orders; send order confirmations, tracking updates, and delivery notifications; personalise product recommendations; communicate promotional offers (with your consent); improve and maintain our platform; comply with legal obligations; and prevent fraud or misuse of our Services.",
  },
  {
    title: "3. Sharing of Information",
    body: "We do not sell your personal information to third parties. We may share your data with: (a) delivery partners to fulfil your order; (b) payment processors to complete transactions securely; (c) service providers who assist in operating our platform (e.g., cloud hosting, analytics); and (d) law enforcement or regulatory authorities when required by law.",
  },
  {
    title: "4. Cookies & Tracking Technologies",
    body: "We use cookies and similar tracking technologies to enhance your experience, remember your preferences, and analyse site traffic. You can control cookie settings through your browser preferences. Disabling cookies may limit certain features of our platform.",
  },
  {
    title: "5. Data Retention",
    body: "We retain your personal data for as long as necessary to fulfil the purposes for which it was collected, including for the purposes of satisfying any legal, accounting, or reporting requirements. When your data is no longer required, we securely delete or anonymise it.",
  },
  {
    title: "6. Data Security",
    body: "We implement industry-standard technical and organisational measures to protect your personal information from unauthorised access, disclosure, alteration, or destruction. All payment transactions are encrypted using SSL technology. However, no method of transmission over the internet is 100% secure.",
  },
  {
    title: "7. Your Rights",
    body: "Depending on your location, you may have the right to: access the personal data we hold about you; request correction of inaccurate data; request deletion of your data ('right to be forgotten'); object to or restrict certain processing activities; and withdraw consent where processing is based on consent. To exercise any of these rights, contact us at privacy@petalpulse.in.",
  },
  {
    title: "8. Children's Privacy",
    body: "Our Services are not directed to individuals under the age of 18. We do not knowingly collect personal information from children. If you believe we have inadvertently collected data from a child, please contact us immediately and we will take steps to delete the information.",
  },
  {
    title: "9. Third-Party Links",
    body: "Our platform may contain links to third-party websites or services. We are not responsible for the privacy practices of those sites. We encourage you to review the privacy policies of any third-party services you visit.",
  },
  {
    title: "10. Changes to This Policy",
    body: "We may update this Privacy Policy from time to time. We will notify you of significant changes by posting the new policy on this page and updating the effective date. Your continued use of our Services after any changes indicates your acceptance of the revised policy.",
  },
  {
    title: "11. Contact Us",
    body: "If you have questions or concerns about this Privacy Policy or how we handle your personal data, please contact our Data Protection Officer at privacy@petalpulse.in, or write to us at PetalPulse, [Registered Office Address], Bengaluru, Karnataka, India.",
  },
];

export default function PrivacyPolicyPage() {
  const router = useRouter();

  return (
    <>
      <Head>
        <title>Privacy Policy — PetalPulse</title>
        <meta name="description" content="Learn how PetalPulse collects, uses, and protects your personal information." />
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
                Privacy Policy
              </h1>
              <p className="!text-[0.8rem] !text-[#aaa] !font-medium">
                Effective date: 1 July 2025 &nbsp;·&nbsp; Last updated: 19 July 2026
              </p>
            </div>
          </div>

          {/* Intro */}
          <p className="!text-[0.875rem] !leading-relaxed !text-[#555] !mb-6 !px-1">
            At PetalPulse, your privacy matters deeply to us. This Privacy Policy explains what personal information we collect, how we use it, and the choices you have regarding your data. We are committed to handling your information responsibly and transparently.
          </p>

          {/* Sections */}
          <div className="!flex !flex-col !gap-4">
            {sections.map((s) => (
              <div
                key={s.title}
                className="!bg-white !rounded-2xl !px-6 sm:!px-8 !py-6 !shadow-[0_2px_16px_rgba(0,0,0,0.05)]"
              >
                <h2 className="!text-[0.95rem] !font-extrabold !text-[#1a1a1a] !mb-2">{s.title}</h2>
                <p className="!text-[0.85rem] !leading-relaxed !text-[#555]">{s.body}</p>
              </div>
            ))}
          </div>

        </div>

        <BottomBar />
      </div>
    </>
  );
}
