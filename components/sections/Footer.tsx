import { Mail, Phone } from "lucide-react";
import { FaInstagram, FaXTwitter, FaLinkedin, FaGithub } from "react-icons/fa6";
import { SECTION_HEADING_CLASSES } from "@/components/ui";

const socials = [
  {
    name: "Instagram",
    icon: FaInstagram,
    href: "https://www.instagram.com/mr.paul_16",
  },
  {
    name: "Twitter",
    icon: FaXTwitter,
    href: "https://x.com/Paul__here",
  },
  {
    name: "LinkedIn",
    icon: FaLinkedin,
    href: "https://www.linkedin.com/in/joydeep-paul-06b37926a",
  },
  {
    name: "GitHub",
    icon: FaGithub,
    href: "https://github.com/joydeep-07",
  },
  {
    name: "Email",
    icon: Mail,
    href: "mailto:your-email@example.com", // Updated from GitHub URL
  },
];

const buttonClasses =
  "group flex items-center justify-center gap-2 rounded-sm border border-[var(--border-light)] px-3 py-2.5 text-[var(--text-secondary)] transition-all duration-300 hover:border-[var(--accent-primary)]/40 hover:bg-[var(--accent-primary)]/5 hover:text-[var(--accent-primary)]";

const iconClasses =
  "h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5";

const Footer = () => {
  return (
    <footer
      id="footer"
      className="w-full overflow-hidden bg-[var(--bg-main)] text-[var(--text-main)] transition-colors duration-300"
    >
      <div className="mx-auto max-w-8xl px-4 py-6 pb-22 md:px-12 md:pb-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 overflow-hidden">
              <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--text-secondary)] sm:text-xs">
                Get In Touch
              </span>

              <span className="h-px w-10 bg-[var(--accent-primary)] sm:w-12" />
            </div>

            <div className="overflow-hidden">
              <h2 className={`mt-5 ${SECTION_HEADING_CLASSES}`}>
                Let&apos;s build something{" "}
                <span className="text-[var(--accent-primary)]">
                  meaningful.
                </span>
              </h2>
            </div>

            <div className="overflow-hidden">
              <p className="mt-4 max-w-xl text-xs leading-[1.9] text-[var(--text-secondary)] sm:text-sm">
                I&apos;m interested in building modern, scalable, and
                user-focused digital products using clean code, thoughtful UI,
                and reliable technology.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-[var(--border-light)] lg:pl-10">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--text-secondary)] sm:text-xs">
                Connect
              </span>

              <span className="h-px w-8 bg-[var(--accent-primary)]" />
            </div>

            <div>
              <p className="mt-4 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                Follow my work, projects, and development journey across these
                platforms.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {socials.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className={buttonClasses}
                  >
                    <Icon className={iconClasses} />

                    <span className="text-[9px] font-medium uppercase tracking-[0.12em]">
                      {social.name}
                    </span>
                  </a>
                );
              })}

              <a href="/contact" aria-label="Contact" className={buttonClasses}>
                <Phone className={iconClasses} />

                <span className="text-[9px] font-medium uppercase tracking-[0.12em]">
                  Contact
                </span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 overflow-hidden border-t border-[var(--border-light)] pt-4 sm:mt-10 sm:pt-5">
          <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <p className="text-[10px] text-[var(--text-secondary)] sm:text-xs">
              © 2026 Joydeep Paul. All rights reserved.
            </p>

            <p className="hidden text-[9px] uppercase tracking-[0.18em] text-[var(--text-secondary)]/60 sm:text-[10px] md:flex">
              MongoDB · Express.js · React · Node.js
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
