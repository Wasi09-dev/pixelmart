// Site footer. Dark background, same columns as the design.
import Link from "next/link";
import Logo from "./Logo";

const marketplaceLinks = [
  { label: "Explore Products", href: "/explore" },
  { label: "Featured Creators", href: "/#creators" },
  { label: "Become a Seller", href: "/become-a-seller" },
  { label: "Dashboard", href: "/dashboard/buyer" },
];

const companyLinks = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
];

export default function Footer() {
  return (
    <footer className="bg-hero pb-[34px] pt-16 text-[#aeb3cb]">
      <div className="mx-auto w-[min(1240px,100%-40px)]">
        <div className="mb-11 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <div className="text-white">
              <Logo darkText />
            </div>
            <p className="mt-4 max-w-[320px]">
              The marketplace for digital products — templates, UI kits, graphics, e-books and source code from
              independent creators.
            </p>
          </div>

          <div>
            <h4 className="mb-[15px] text-base text-white">Marketplace</h4>
            <div className="flex flex-col">
              {marketplaceLinks.map((link) => (
                <Link key={link.label} href={link.href} className="py-1.5 font-semibold hover:text-white">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-[15px] text-base text-white">Company</h4>
            <div className="flex flex-col">
              {companyLinks.map((link) => (
                <Link key={link.label} href={link.href} className="py-1.5 font-semibold hover:text-white">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-[15px] text-base text-white">Contact</h4>
            <div className="flex flex-col">
              <a href="mailto:support@pixelmart.example" className="py-1.5 font-semibold hover:text-white">
                support@pixelmart.example
              </a>
              <span className="py-1.5 font-semibold">Dhaka, Bangladesh</span>
              <span className="py-1.5 font-semibold">X (Twitter)</span>
              <span className="py-1.5 font-semibold">Facebook</span>
              <span className="py-1.5 font-semibold">YouTube</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-4 border-t border-white/10 pt-6 text-sm">
          <span>© 2026 PixelMart. All rights reserved.</span>
          <span>Templates · UI Kits · Graphics · E-books · Source Code</span>
        </div>
      </div>
    </footer>
  );
}
