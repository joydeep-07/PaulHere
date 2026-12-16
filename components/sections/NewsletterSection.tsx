"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { MailCheck } from "lucide-react";
import { supabase } from "../supabaseClient";
import { Card, Input, Button, Badge } from "@/components/ui";

const NewsletterSection: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.from("newsletter_subscribers").insert([
        {
          name: name.trim(),
          email: email.trim(),
        },
      ]);

      if (error) {
        if (error.code === "23505") {
          toast.error("Email already subscribed");
        } else {
          toast.error(error.message);
        }
      } else {
        toast.success("Successfully subscribed");
        setName("");
        setEmail("");
      }
    } catch {
      toast.error("Unable to subscribe right now. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="w-full bg-[var(--bg-main)] py-12 transition-colors duration-300 sm:py-16 md:py-20">
      <div className="max-w-8xl mx-auto px-4 md:px-12">
        <Card className="p-6 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-center">
            {/* Left Intro */}
            <div className="lg:col-span-5 space-y-4">
              <Badge variant="green">Newsletter</Badge>

              <h2 className="font-instrument-serif text-3xl sm:text-4xl text-[var(--text-main)] leading-tight">
                Stay in the{" "}
                <span className="text-[var(--accent-primary)]">loop</span>.
              </h2>

              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                Receive occasional notes on full-stack architecture, UI
                engineering, AI workflows, and new project breakdowns.
              </p>
            </div>

            {/* Right Form */}
            <div className="lg:col-span-7">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Name"
                    type="text"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <Input
                    label="Email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={loading}
                  className="w-full gap-2 text-white"
                >
                  <MailCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{loading ? "Subscribing..." : "Subscribe"}</span>
                </Button>
              </form>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
};

export default NewsletterSection;
