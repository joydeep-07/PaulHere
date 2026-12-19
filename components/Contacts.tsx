"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { FaInstagram, FaLinkedin, FaGithub } from "react-icons/fa";
import { HiOutlineMail } from "react-icons/hi";
import { toast } from "sonner";
import { User, ArrowUpRight, CheckCircle2, AlertCircle } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { supabase } from "./supabaseClient";
import ContactFaq from "./sections/ContactFaq";
import { SECTION_HEADING_CLASSES } from "@/components/ui";

gsap.registerPlugin(ScrollTrigger);

interface FormData {
  name: string;
  email: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

interface OutlinedFieldProps {
  id: string;
  label: string;
  name: keyof FormData;
  type?: string;
  value: string;
  error?: string;
  multiline?: boolean;
  rows?: number;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onFocus: (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
}

function OutlinedField({
  id,
  label,
  name,
  type = "text",
  value,
  error,
  multiline = false,
  rows = 5,
  onChange,
  onFocus,
}: OutlinedFieldProps) {
  const [focused, setFocused] = useState(false);
  const isFloated = focused || value.length > 0;

  return (
    <div className="w-full">
      <div className="relative group">
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-3.5 transition-all duration-200 select-none ${
            isFloated
              ? "-top-2 text-xs px-1 bg-[var(--bg-main)]"
              : multiline
                ? "top-4 text-sm"
                : "top-1/2 -translate-y-1/2 text-sm"
          } ${
            error
              ? "text-red-500"
              : focused
                ? "text-[var(--accent-primary)]"
                : "text-[var(--text-secondary)]"
          }`}
        >
          {label}
        </label>

        {multiline ? (
          <textarea
            id={id}
            name={name}
            rows={rows}
            value={value}
            onChange={onChange}
            onFocus={(e) => {
              setFocused(true);
              onFocus(e);
            }}
            onBlur={() => setFocused(false)}
            className={`w-full rounded-[4px] border bg-transparent px-3.5 py-3.5 text-sm text-[var(--text-main)] outline-none transition-colors duration-200 resize-y ${
              error
                ? "border-red-500"
                : focused
                  ? "border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]"
                  : "border-[var(--border-light)] hover:border-[var(--accent-primary)]"
            }`}
          />
        ) : (
          <input
            id={id}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            onFocus={(e) => {
              setFocused(true);
              onFocus(e);
            }}
            onBlur={() => setFocused(false)}
            className={`w-full rounded-[4px] border bg-transparent px-3.5 py-3.5 text-sm text-[var(--text-main)] outline-none transition-colors duration-200 ${
              error
                ? "border-red-500"
                : focused
                  ? "border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]"
                  : "border-[var(--border-light)] hover:border-[var(--accent-primary)]"
            }`}
          />
        )}
      </div>

      {error && <p className="mt-1 ml-3.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}

const socials = [
  {
    name: "Instagram",
    icon: FaInstagram,
    href: "https://www.instagram.com/mr.paul_16",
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
    icon: HiOutlineMail,
    href: "mailto:joydeeprnp8821@gmail.com",
  },
];

export default function Contacts() {
  const containerRef = useRef<HTMLElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    message: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);

  useGSAP(
    () => {
      gsap.config({ force3D: true });

      gsap.set(".contact-label-wrapper", { y: 20, opacity: 0 });
      gsap.set(".contact-accent-line", {
        scaleX: 0,
        transformOrigin: "left center",
      });

      gsap.set(".slide-text-left", {
        x: -24,
        opacity: 0,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 90%",
          toggleActions: "play none none none",
        },
        defaults: { ease: "expo.out" },
      });

      tl.to(".contact-label-wrapper", {
        y: 0,
        opacity: 1,
        duration: 0.5,
        clearProps: "transform,opacity",
      })
        .to(
          ".contact-accent-line",
          {
            scaleX: 1,
            duration: 0.6,
            ease: "power2.out",
          },
          "-=0.35",
        )
        .to(
          ".slide-text-left",
          {
            x: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          "-=0.4",
        );
    },
    { scope: containerRef },
  );

  const handleFocus = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    if (typeof window === "undefined" || window.innerWidth >= 768) return;

    const target = e.target;
    requestAnimationFrame(() => {
      setTimeout(() => {
        target.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 250);
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email address";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Message must be at least 10 characters";
    }

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setFallbackMailto(null);

    const { name, email, message } = formData;
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    try {
      const { error } = await supabase.from("Contacts").insert({
        name: trimmedName,
        email: trimmedEmail,
        message: trimmedMessage,
      });

      if (error) throw error;

      setSubmitSuccess(true);
      toast.success("Message sent successfully!");

      setFormData({
        name: "",
        email: "",
        message: "",
      });

      setTimeout(() => setSubmitSuccess(false), 5000);
    } catch (err: unknown) {
      console.error(err);
      const rawMessage =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
            ? String((err as { message: unknown }).message)
            : "Failed to send message";

      const isNetworkFailure =
        /failed to fetch|networkerror|enotfound|load failed/i.test(rawMessage);

      const friendlyMessage = isNetworkFailure
        ? "Could not reach the Supabase database configured in .env. Please verify your Supabase project URL/status, or send your message via email below."
        : rawMessage;

      const subject = encodeURIComponent(`Portfolio Inquiry from ${trimmedName}`);
      const body = encodeURIComponent(
        `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\n${trimmedMessage}`,
      );
      setFallbackMailto(
        `mailto:joydeeprnp8821@gmail.com?subject=${subject}&body=${body}`,
      );
      setSubmitError(friendlyMessage);
      toast.error(
        isNetworkFailure
          ? "Database unreachable — check .env Supabase URL"
          : friendlyMessage,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section
        ref={containerRef}
        className="w-full pt-25 text-[var(--text-main)] transition-colors duration-300 overflow-hidden"
      >
        <div className="mx-auto max-w-8xl px-4 pb-12 sm:px-6 sm:pb-16 md:px-12 md:pb-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {/* LEFT SIDE — HEADER + DETAILS COMBINED */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                {/* HEADER SECTION */}
                <div className="inline-flex items-center gap-2.5 overflow-hidden">
                  {/* 4-color Google anchor bar */}
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-1.5 w-8 rounded-full bg-[var(--google-blue)]" />
                    <span className="h-1.5 w-3 rounded-full bg-[var(--google-green)]" />
                    <span className="h-1.5 w-3 rounded-full bg-[var(--google-yellow)]" />
                    <span className="h-1.5 w-3 rounded-full bg-[var(--google-red)]" />
                  </div>

                  <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--text-secondary)] sm:text-xs">
                    Tech Experience
                  </span>
                </div>
                <div className="overflow-hidden mt-5">
                  <h1
                    className={`slide-text-left ${SECTION_HEADING_CLASSES} transform-gpu will-change-[transform,opacity]`}
                  >
                    Let&apos;s start a{" "}
                    <span className="text-[var(--accent-primary)]">
                      conversation.
                    </span>
                  </h1>
                </div>

                <div className="overflow-hidden mt-3">
                  <p className="slide-text-left text-xs leading-[1.9] text-[var(--text-secondary)] sm:text-sm transform-gpu will-change-[transform,opacity]">
                    Have a project in mind, need help with a technical problem,
                    or simply want to connect? Send me a message and I&apos;ll
                    get back to you.
                  </p>
                </div>

                {/* AVAILABILITY */}
                <div className="overflow-hidden mt-8">
                  <div className="slide-text-left flex w-fit items-center gap-2 px-3 py-2 transform-gpu will-change-[transform,opacity]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" />
                    <span className="text-[9px] font-medium uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                      Available to work
                    </span>
                  </div>
                </div>

                {/* PROFILE */}
                <div className="overflow-hidden mt-6">
                  <div className="slide-text-left flex items-center gap-5 transform-gpu will-change-[transform,opacity]">
                    <div className="relative h-20 w-20 shrink-0">
                      {!imageLoaded && (
                        <div className="absolute inset-0 flex items-center justify-center rounded-full border border-[var(--border-light)] bg-[var(--bg-secondary)]">
                          <User
                            size={24}
                            className="text-[var(--text-secondary)]"
                          />
                        </div>
                      )}

                      <Link href="/about">
                        <img
                          src="/images/main3.png"
                          alt="Joydeep Paul"
                          onLoad={() => setImageLoaded(true)}
                          className="relative z-10 h-20 w-20 rounded-full border border-[var(--border-light)] object-cover p-1 transition-opacity duration-500"
                        />
                      </Link>
                    </div>

                    <div>
                      <h2 className="font-instrument-serif text-xl leading-tight tracking-wider text-[var(--text-main)] sm:text-2xl">
                        Joydeep Paul
                      </h2>

                      <p className="mt-1 text-[10px] uppercase tracking-[0.15em] text-[var(--text-secondary)]">
                        Fullstack Developer
                      </p>
                    </div>
                  </div>
                </div>

                {/* DESCRIPTION */}
                <div className="overflow-hidden mt-6">
                  <p className="slide-text-left max-w-md text-xs leading-[1.9] text-[var(--text-secondary)] sm:text-sm transform-gpu will-change-[transform,opacity]">
                    I build responsive and interactive digital products with
                    React, modern UI systems, animation libraries, and scalable
                    backend technologies.
                  </p>
                </div>

                {/* SOCIALS */}
                <div className="mt-7 p-0.5">
                  <div className="slide-text-left grid grid-cols-2 gap-2 sm:grid-cols-4 transform-gpu will-change-[transform,opacity]">
                    {socials.map((social) => {
                      const Icon = social.icon;

                      return (
                        <a
                          key={social.name}
                          href={social.href}
                          target={
                            social.name !== "Email" ? "_blank" : undefined
                          }
                          rel={
                            social.name !== "Email"
                              ? "noopener noreferrer"
                              : undefined
                          }
                          aria-label={social.name}
                          className="group flex items-center justify-center gap-2 border border-[var(--border-light)] rounded-[3px] px-3 py-2.5 text-[var(--text-secondary)] transition-all duration-300 hover:border-[var(--accent-primary)]/40 hover:bg-[var(--accent-primary)]/5 hover:text-[var(--accent-primary)]"
                        >
                          <Icon
                            size={14}
                            className="shrink-0 transition-transform duration-300"
                          />

                          <span className="text-[9px] font-medium uppercase tracking-[0.12em]">
                            {social.name}
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE — FORM */}
            <div className="lg:col-span-7">
              <div className="mb-7 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-semibold uppercase tracking-[0.25em] text-[var(--accent-primary)]">
                    Send a Message
                  </span>

                  <h2 className="heading-font mt-2 text-2xl sm:text-3xl">
                    Tell me about your project.
                  </h2>
                </div>

                <ArrowUpRight
                  size={22}
                  className="hidden text-[var(--text-secondary)]/40 sm:block"
                />
              </div>

              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col gap-5"
              >
                <OutlinedField
                  id="contact-name"
                  label="Name"
                  name="name"
                  value={formData.name}
                  error={errors.name}
                  onChange={handleChange}
                  onFocus={handleFocus}
                />

                <OutlinedField
                  id="contact-email"
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  error={errors.email}
                  onChange={handleChange}
                  onFocus={handleFocus}
                />

                <OutlinedField
                  id="contact-message"
                  label="Message"
                  name="message"
                  multiline
                  rows={5}
                  value={formData.message}
                  error={errors.message}
                  onChange={handleChange}
                  onFocus={handleFocus}
                />

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-1 w-full cursor-pointer rounded-[2px] bg-[var(--accent-primary)] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition-opacity duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[var(--border-light)] disabled:text-[var(--text-secondary)]"
                >
                  {isSubmitting ? "Sending..." : "Send Message"}
                </button>

                {submitSuccess && (
                  <div className="flex items-center gap-2 rounded-[4px] border border-green-500/30 bg-green-500/10 px-4 py-3 text-xs text-green-600 dark:text-green-400">
                    <CheckCircle2 size={16} />
                    <span>Message sent successfully!</span>
                  </div>
                )}

                {submitError && (
                  <div className="flex flex-col gap-2 rounded-[4px] border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-600 dark:text-red-400">
                    <div className="flex items-start gap-2">
                      <AlertCircle size={16} className="shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                    {fallbackMailto && (
                      <a
                        href={fallbackMailto}
                        className="ml-6 w-fit font-semibold uppercase tracking-[0.12em] text-[10px] underline underline-offset-4 hover:opacity-80"
                      >
                        Send directly via Email Client →
                      </a>
                    )}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ AT BOTTOM */}
      <ContactFaq />
    </>
  );
}
