"use client";

import { useState } from "react";
import { SectionHeader, Input, Textarea, Button, Card } from "@/components/ui";

export default function Contacts() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-16">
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
              I am open to collaborations, full-time opportunities, or casual chats about technology.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-[var(--text-secondary)]">Email</p>
              <p className="text-[var(--text-main)] font-medium">contact@paulhere.dev</p>
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--text-secondary)]">Location</p>
              <p className="text-[var(--text-main)] font-medium">Remote / Global</p>
            </div>
          </div>
        </div>

        <Card className="p-6">
          {submitted ? (
            <div className="p-8 text-center space-y-3">
              <div className="w-12 h-12 bg-[var(--google-green)]/15 text-[var(--google-green)] rounded-full flex items-center justify-center mx-auto text-xl font-bold">
                ✓
              </div>
              <h3 className="text-xl font-semibold text-[var(--text-main)]">Message Sent!</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Thank you for reaching out. I will get back to you as soon as possible.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Name"
                type="text"
                required
                placeholder="Your Name"
              />

              <Input
                label="Email"
                type="email"
                required
                placeholder="your.email@example.com"
              />

              <Textarea
                label="Message"
                required
                rows={4}
                placeholder="How can I help you?"
              />

              <Button type="submit" variant="primary" className="w-full">
                Send Message
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
