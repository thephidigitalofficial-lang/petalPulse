import Head from "next/head";
import { useRouter } from "next/router";
import Navbar from "@/components/Navbar";
import BottomBar from "@/components/BottomBar";
import { ChevronLeft } from "lucide-react";

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: "By accessing or using the PetalPulse website, mobile application, or any related services (collectively, \"Services\"), you agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our Services.",
  },
  {
    title: "2. Eligibility",
    body: "You must be at least 18 years of age to place an order on PetalPulse. By using our Services, you represent and warrant that you meet this requirement. We reserve the right to refuse service to anyone at any time.",
  },
  {
    title: "3. Account Registration",
    body: "To access certain features, you may need to create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. Notify us immediately at support@petalpulse.in if you suspect any unauthorised use.",
  },
  {
    title: "4. Orders & Pricing",
    body: "All prices displayed on our platform are inclusive of applicable taxes unless stated otherwise. We reserve the right to modify prices at any time without prior notice. An order is confirmed only after you receive a confirmation email or notification from us. We may cancel or refuse any order at our sole discretion.",
  },
  {
    title: "5. Delivery",
    body: "PetalPulse strives to deliver your order within the chosen delivery slot. Delivery timelines are estimates and may vary due to factors beyond our control including traffic, weather, or force majeure events. We are not liable for delays caused by incorrect delivery addresses provided by the customer.",
  },
  {
    title: "6. Product Quality",
    body: "Flowers and perishable products are subject to natural variation in colour, size, and availability. We reserve the right to substitute items of equal or greater value if the ordered item is unavailable, while maintaining the overall aesthetic of your arrangement.",
  },
  {
    title: "7. Intellectual Property",
    body: "All content on our platform, including but not limited to logos, images, text, and design, is the property of PetalPulse or its licensors and is protected under applicable intellectual property laws. You may not reproduce, distribute, or create derivative works without our prior written consent.",
  },
  {
    title: "8. Prohibited Conduct",
    body: "You agree not to: (a) use our Services for any unlawful purpose; (b) impersonate any person or entity; (c) interfere with or disrupt the integrity of our platform; (d) attempt to gain unauthorised access to any system or network; or (e) engage in any conduct that is harmful to PetalPulse or its users.",
  },
  {
    title: "9. Limitation of Liability",
    body: "To the maximum extent permitted by law, PetalPulse and its affiliates, officers, employees, and partners shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of, or inability to use, our Services.",
  },
  {
    title: "10. Governing Law",
    body: "These Terms and Conditions are governed by and construed in accordance with the laws of India. Any disputes arising out of or related to these terms shall be subject to the exclusive jurisdiction of courts located in Bengaluru, Karnataka.",
  },
  {
    title: "11. Changes to Terms",
    body: "We reserve the right to update these Terms and Conditions at any time. Changes will be posted on this page with an updated effective date. Continued use of our Services after any changes constitutes your acceptance of the revised terms.",
  },
  {
    title: "12. Contact Us",
    body: "If you have any questions about these Terms and Conditions, please contact us at support@petalpulse.in or write to us at our registered office address.",
  },
];

export default function TermsPage() {
  const router = useRouter();

  return (
    <>
      <Head>
        <title>Terms &amp; Conditions — PetalPulse</title>
        <meta name="description" content="Read the Terms and Conditions governing your use of PetalPulse services." />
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
                Terms &amp; Conditions
              </h1>
              <p className="!text-[0.8rem] !text-[#aaa] !font-medium">
                Effective date: 1 July 2025 &nbsp;·&nbsp; Last updated: 19 July 2026
              </p>
            </div>
          </div>

          {/* Intro */}
          <p className="!text-[0.875rem] !leading-relaxed !text-[#555] !mb-6 !px-1">
            Please read these Terms and Conditions carefully before using PetalPulse. These terms govern your access to and use of our website, app, and services. By placing an order or creating an account, you acknowledge that you have read, understood, and agree to be bound by these terms.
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
