import Head from "next/head";
import { useState } from "react";
import { useRouter } from "next/router";
import Navbar from "@/components/Navbar";
import BottomBar from "@/components/BottomBar";
import { ChevronLeft, Mail, Phone, MapPin, Send, CheckCircle } from "lucide-react";

function InstagramIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

const CONTACT_ITEMS = [
  {
    Icon: Mail,
    color: "#92A31F",
    bg: "#92A31F1a",
    label: "Email Us",
    value: "team@petalpulse.in",
    href: "mailto:team@petalpulse.in",
  },
  {
    Icon: Phone,
    color: "#D39DAB",
    bg: "#D39DAB1a",
    label: "Call Us",
    value: "+91 7995 627 827",
    href: "tel:+917995627827",
  },
  {
    Icon: MapPin,
    color: "#e8533a",
    bg: "#e8533a1a",
    label: "Visit Us",
    value: "Enclave-1, Sheikhpet, Hyderabad - 500008, Telangana, India",
    href: null,
  },
];

const SOCIALS = [
  { Icon: InstagramIcon, href: "https://www.instagram.com/petal_._pulse/", label: "Instagram", color: "#e1306c" },
  { Icon: FacebookIcon, href: "https://www.facebook.com/share/p/193ovQvWa5/", label: "Facebook", color: "#1877f2" },
];

function InputField({ label, id, type = "text", value, onChange, placeholder }) {
  return (
    <div className="!flex !flex-col !gap-1.5">
      <label htmlFor={id} className="!text-[0.72rem] !font-bold !uppercase !tracking-wider !text-neutral-500">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="!w-full !rounded-xl !bg-[#f5f3f0] !border !border-neutral-200 !px-4 !py-3 !text-[0.875rem] !text-[#1a1a1a] !outline-none focus:!border-[#92A31F] focus:!ring-2 focus:!ring-[#92A31F]/20 !transition-all !duration-200 !placeholder-neutral-400"
      />
    </div>
  );
}

export default function ContactUsPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setLoading(true);
    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.sanoraplus.com/flowers/api';
      const res = await fetch(`${API_BASE}/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to send message');
      setSubmitted(true);
    } catch {
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Contact Us — PetalPulse</title>
        <meta name="description" content="Get in touch with PetalPulse. We'd love to hear from you." />
      </Head>

      <div className="!min-h-screen !bg-[#f5f3f0] !font-[Manrope,sans-serif]">
        <Navbar />

        <div className="!max-w-[860px] !mx-auto !px-4 sm:!px-6 !pt-5 sm:!pt-8 !pb-32">

          {/* Back */}
          <button
            onClick={() => router.back()}
            className="!flex !items-center !gap-1.5 !text-[#999] !text-[0.78rem] !font-semibold !mb-6 !bg-transparent !border-none !cursor-pointer !p-0 hover:!text-[#555] !transition-colors"
          >
            <ChevronLeft size={15} strokeWidth={2.5} />
            Back
          </button>

          {/* Header card */}
          <div className="!bg-white !rounded-2xl !overflow-hidden !shadow-[0_2px_24px_rgba(0,0,0,0.07)] !mb-6">
            <div className="!h-2 !w-full !bg-[#92A31F]" />
            <div className="!px-7 sm:!px-10 !py-8">
              <p className="!text-[0.65rem] !font-bold !uppercase !tracking-widest !text-[#92A31F] !mb-1">Reach Out</p>
              <h1
                className="!text-[2rem] sm:!text-[2.6rem] !leading-tight !text-[#1a1a1a] !mb-2"

              >
                Let&apos;s Talk Flowers
              </h1>
              <p className="!text-[0.85rem] !text-[#888]">
                We&apos;re here to help. Drop us a message and we&apos;ll get back to you within 24 hours.
              </p>
            </div>
          </div>

          <div className="!grid !grid-cols-1 lg:!grid-cols-5 !gap-5">

            {/* Contact info column */}
            <div className="lg:!col-span-2 !flex !flex-col !gap-4">

              {/* Contact items */}
              {CONTACT_ITEMS.map(({ Icon, color, bg, label, value, href }) => (
                <div
                  key={label}
                  className="!bg-white !rounded-2xl !px-5 !py-5 !shadow-[0_2px_16px_rgba(0,0,0,0.05)] !flex !items-start !gap-4"
                >
                  <div
                    className="!shrink-0 !w-10 !h-10 !rounded-xl !flex !items-center !justify-center"
                    style={{ background: bg }}
                  >
                    <Icon size={17} strokeWidth={1.8} style={{ color }} />
                  </div>
                  <div>
                    <p className="!text-[0.65rem] !font-bold !uppercase !tracking-wider !text-neutral-400 !mb-0.5">{label}</p>
                    {href ? (
                      <a
                        href={href}
                        className="!text-[0.85rem] !font-semibold !text-[#1a1a1a] hover:!text-[#92A31F] !transition-colors !no-underline"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="!text-[0.85rem] !font-semibold !text-[#1a1a1a]">{value}</p>
                    )}
                  </div>
                </div>
              ))}

              {/* Social */}
              <div className="!bg-white !rounded-2xl !px-5 !py-5 !shadow-[0_2px_16px_rgba(0,0,0,0.05)]">
                <p className="!text-[0.65rem] !font-bold !uppercase !tracking-wider !text-neutral-400 !mb-4">Follow Us</p>
                <div className="!flex !gap-3">
                  {SOCIALS.map(({ Icon, href, label, color }) => (
                    <a
                      key={label}
                      href={href}
                      aria-label={label}
                      className="!w-10 !h-10 !rounded-xl !bg-[#f5f3f0] !flex !items-center !justify-center !transition-all !duration-200 hover:!scale-105"
                      style={{ color }}
                    >
                      <Icon size={17} strokeWidth={1.8} />
                    </a>
                  ))}
                </div>
              </div>

              {/* Hours */}
              <div className="!bg-white !rounded-2xl !px-5 !py-5 !shadow-[0_2px_16px_rgba(0,0,0,0.05)]">
                <p className="!text-[0.65rem] !font-bold !uppercase !tracking-wider !text-neutral-400 !mb-3">Business Hours</p>
                <div className="!flex !flex-col !gap-1.5 !text-[0.82rem]">
                  <div className="!flex !justify-between">
                    <span className="!text-neutral-600">Mon – Sat</span>
                    <span className="!font-semibold !text-[#1a1a1a]">9 AM – 8 PM</span>
                  </div>
                  <div className="!flex !justify-between">
                    <span className="!text-neutral-600">Sunday</span>
                    <span className="!font-semibold !text-[#1a1a1a]">10 AM – 6 PM</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Form column */}
            <div className="lg:!col-span-3">
              <div className="!bg-white !rounded-2xl !shadow-[0_2px_24px_rgba(0,0,0,0.06)] !overflow-hidden">
                <div className="!px-7 sm:!px-8 !py-8">
                  {submitted ? (
                    <div className="!flex !flex-col !items-center !justify-center !py-10 !text-center">
                      <div className="!w-14 !h-14 !rounded-full !bg-[#92A31F]/10 !flex !items-center !justify-center !mb-4">
                        <CheckCircle size={26} strokeWidth={1.8} className="!text-[#92A31F]" />
                      </div>
                      <h3
                        className="!text-[1.5rem] !text-[#1a1a1a] !mb-2"

                      >
                        Message Sent!
                      </h3>
                      <p className="!text-[0.85rem] !text-neutral-500 !max-w-[300px]">
                        Thank you for reaching out. We&apos;ll get back to you within 24 hours.
                      </p>
                      <button
                        onClick={() => { setSubmitted(false); setForm({ name: "", email: "", subject: "", message: "" }); }}
                        className="!mt-6 !text-[0.8rem] !font-bold !text-[#92A31F] !bg-transparent !border-none !cursor-pointer hover:!underline"
                      >
                        Send another message
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="!flex !flex-col !gap-5">
                      <p className="!text-[0.95rem] !font-extrabold !text-[#1a1a1a]">Send a Message</p>

                      <div className="!grid !grid-cols-1 sm:!grid-cols-2 !gap-4">
                        <InputField
                          label="Full Name"
                          id="name"
                          value={form.name}
                          onChange={handleChange("name")}
                          placeholder="Your name"
                        />
                        <InputField
                          label="Email"
                          id="email"
                          type="email"
                          value={form.email}
                          onChange={handleChange("email")}
                          placeholder="you@email.com"
                        />
                      </div>

                      <InputField
                        label="Subject"
                        id="subject"
                        value={form.subject}
                        onChange={handleChange("subject")}
                        placeholder="What's this about?"
                      />

                      <div className="!flex !flex-col !gap-1.5">
                        <label htmlFor="message" className="!text-[0.72rem] !font-bold !uppercase !tracking-wider !text-neutral-500">
                          Message
                        </label>
                        <textarea
                          id="message"
                          value={form.message}
                          onChange={handleChange("message")}
                          placeholder="Tell us how we can help you..."
                          rows={5}
                          className="!w-full !rounded-xl !bg-[#f5f3f0] !border !border-neutral-200 !px-4 !py-3 !text-[0.875rem] !text-[#1a1a1a] !outline-none focus:!border-[#92A31F] focus:!ring-2 focus:!ring-[#92A31F]/20 !transition-all !duration-200 !placeholder-neutral-400 !resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={loading || !form.name || !form.email || !form.message}
                        className="!flex !items-center !justify-center !gap-2 !w-full !bg-[#92A31F] disabled:!bg-neutral-300 !text-white !text-[0.875rem] !font-bold !py-3.5 !rounded-xl !border-none !cursor-pointer hover:!bg-[#7a8a18] disabled:!cursor-not-allowed !transition-colors !duration-200"
                      >
                        {loading ? (
                          <svg className="!w-4 !h-4 !animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                          </svg>
                        ) : (
                          <Send size={15} strokeWidth={2} />
                        )}
                        {loading ? "Sending…" : "Send Message"}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>

        <BottomBar />
      </div>
    </>
  );
}
