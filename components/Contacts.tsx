"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { SectionHeader, Input, Textarea, Button, Card } from "@/components/ui";
import { supabase } from "./supabaseClient";
import ContactFaq from "./sections/ContactFaq";

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export default function Contacts() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!name.trim()) {
      nextErrors.name = "Name is required";
    }
    if (!email.trim()) {
      nextErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Invalid email address";
    }
    if (!message.trim()) {
      nextErrors.message = "Message is required";
    } else if (message.trim().length < 10) {
      nextErrors.message = "Message must be at least 10 characters";
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("Contacts").insert({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
      });

      if (error) throw error;

      setSubmitted(true);
      toast.success("Message sent successfully!");
      setName("");
      setEmail("");
      setMessage("");
      setErrors({});
    } catch (err) {
      console.error(err);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-16 pt-24">
      <SectionHeader
        title="Contact Me"
        badge="Connect"
        description="Have a question or want to work together? Leave a message or connect through social links."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-[var(--text-main)]">
              Get in Touch
            </h2>
            <p className="text-[var(--text-secondary)]">
              I am open to collaborations, full-time opportunities, or casual
              chats about technology.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-[var(--text-secondary)]">
                Email
              </p>
              <p className="text-[var(--text-main)] font-medium">
                contact@paulhere.dev
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--text-secondary)]">
                Location
              </p>
              <p className="text-[var(--text-main)] font-medium">
                Remote / Global
              </p>
            </div>
          </div>
        </div>

        <Card className="p-6">
          {submitted ? (
            <div className="p-8 text-center space-y-4">
              <div className="w-12 h-12 bg-[var(--google-green)]/15 text-[var(--google-green)] rounded-full flex items-center justify-center mx-auto text-xl font-bold">
                ✓
              </div>
              <h3 className="text-xl font-semibold text-[var(--text-main)]">
                Message Sent!
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Thank you for reaching out. I will get back to you as soon as
                possible.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSubmitted(false)}
              >
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <Input
                label="Name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
                }}
                error={errors.name}
                placeholder="Your Name"
              />

              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email)
                    setErrors((prev) => ({ ...prev, email: "" }));
                }}
                error={errors.email}
                placeholder="your.email@example.com"
              />

              <Textarea
                label="Message"
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message)
                    setErrors((prev) => ({ ...prev, message: "" }));
                }}
                error={errors.message}
                placeholder="How can I help you?"
              />

              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                className="w-full text-white"
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </Button>
            </form>
          )}
        </Card>
      </div>

      <ContactFaq />
    </div>
  );
}
