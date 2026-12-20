import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, MapPin } from "lucide-react";

const LINKS = {
  company: [
    { label: "About Us", href: "/about-us" },
    { label: "Contact Us", href: "/contact-us" },
  ],
  legal: [
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Return Policy", href: "/return-policy" },
  ],
};

function InstagramIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

const SOCIALS = [
  { Icon: InstagramIcon, href: "https://www.instagram.com/petal_._pulse/", label: "Instagram" },
  { Icon: FacebookIcon, href: "https://www.facebook.com/share/p/193ovQvWa5/", label: "Facebook" },
];

export default function Footer() {
  return (
    <footer
      style={{ background: "linear-gradient(160deg, #e8c5cf 0%, #d8a0b0 40%, #c98898 100%)" }}
      className="!relative !overflow-hidden !text-white"
    >
      {/* Decorative blobs */}
      <div
        className="!absolute !top-0 !right-0 !w-[500px] !h-[500px] !rounded-full !pointer-events-none !opacity-20"
        style={{ background: "#fff", filter: "blur(100px)", transform: "translate(20%, -40%)" }}
      />
      <div
        className="!absolute !bottom-0 !left-0 !w-[400px] !h-[400px] !rounded-full !pointer-events-none !opacity-15"
        style={{ background: "#fff", filter: "blur(80px)", transform: "translate(-30%, 40%)" }}
      />

      {/* Top accent line */}
      <div className="!h-[3px] !w-full" style={{ background: "linear-gradient(90deg, rgba(255,255,255,0.2), rgba(255,255,255,0.7), rgba(255,255,255,0.2))" }} />

      <div className="!relative !max-w-6xl !mx-auto !px-6 sm:!px-10 !pt-14 !pb-10">
        <div className="!grid !grid-cols-1 sm:!grid-cols-2 lg:!grid-cols-4 !gap-10 max-lg:!gap-4">

          {/* Brand column */}
          <div className="lg:!col-span-1">
            <div className="!mb-5">
              <Image
                src="/logo/4.png"
                width={110}
                height={50}
                alt="PetalPulse"
                className="!bg-white !rounded-2xl !p-3 !object-contain !shadow-md"
              />
            </div>
            <p className="!text-[0.92rem] !leading-relaxed !mb-6 !text-white !font-semibold">
              Fresh blooms delivered with love. Every petal, every moment, crafted just for you.
            </p>

            {/* Social icons */}
            <div className="!flex !gap-3">
              {SOCIALS.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="!w-10 !h-10 !rounded-full !flex !items-center !justify-center !transition-all !duration-200 hover:!scale-110 !shadow-sm !text-white hover:!text-white"
                  style={{ background: "rgba(255,255,255,0.25)", border: "1px solid rgba(255,255,255,0.45)" }}
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>

          {/* Company */}
          <div>
            <p className="!text-[0.72rem] !font-bold !uppercase !tracking-[0.13em] !mb-4 !text-white">
              Company
            </p>
            <div className="!flex !flex-col">
              {LINKS.company.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="!text-[0.92rem] !py-[6px] !no-underline !font-semibold !text-white hover:!text-white !transition-colors !duration-200"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Legal */}
          <div>
            <p className="!text-[0.72rem] !font-bold !uppercase !tracking-[0.13em] !mb-4 !text-white">
              Legal
            </p>
            <div className="!flex !flex-col">
              {LINKS.legal.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="!text-[0.92rem] !py-[6px] !no-underline !font-semibold !text-white hover:!text-white !transition-colors !duration-200"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <p className="!text-[0.72rem] !font-bold !uppercase !tracking-[0.13em] !mb-4 !text-white">
              Get In Touch
            </p>
            <div className="!flex !flex-col !gap-3">
              {[
                { Icon: Mail, href: "mailto:team@petalpulse.in", text: "team@petalpulse.in" },
                { Icon: Phone, href: "tel:+917995627827", text: "+91 7995 627 827" },
                { Icon: MapPin, href: null, text: "Enclave-1, Sheikhpet, Hyderabad - 500008, Telangana, India" },
              ].map(({ Icon, href, text }) =>
                href ? (
                  <a
                    key={text}
                    href={href}
                    className="!flex !items-start !gap-2.5 !text-[0.9rem] !no-underline !font-semibold !text-white hover:!text-white !transition-colors !duration-200"
                  >
                    <Icon size={15} strokeWidth={1.8} className="!shrink-0 !mt-[3px]" />
                    {text}
                  </a>
                ) : (
                  <div key={text} className="!flex !items-start !gap-2.5 !text-[0.9rem] !font-semibold !text-white">
                    <Icon size={15} strokeWidth={1.8} className="!shrink-0 !mt-[3px]" />
                    {text}
                  </div>
                )
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Divider */}
      <div className="!mx-6 sm:!mx-10 !h-[1px]" style={{ background: "rgba(255,255,255,0.3)" }} />

      {/* Bottom */}
      <div className="!relative !px-6 sm:!px-10 !py-5">
        <div className="!max-w-6xl !mx-auto !flex !flex-col sm:!flex-row !items-center !justify-between !gap-2">
          <p className="!text-[0.8rem] !font-semibold !text-white">
            © {new Date().getFullYear()} PetalPulse. All rights reserved.
          </p>
          <p className="!text-[0.8rem] !font-semibold !text-white">
            Made with <span className="!text-white">♥</span> in Hyderabad
          </p>
        </div>
      </div>
    </footer>
  );
}
