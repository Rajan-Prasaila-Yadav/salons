"use client";

import { useState } from "react";
import { MapPin, Mail, Phone, MessageCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check your details and try again.");
      } else {
        setSent(true);
        setName("");
        setEmail("");
        setPhone("");
        setMessage("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <Card className="p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#246B53]" />
        <h2 className="mt-3 text-lg font-bold text-[#17231E]">
          Message received
        </h2>
        <p className="mt-2 text-sm text-[#64736B]">
          Thank you for reaching out. Your message has been received and our team will get back to you soon.
        </p>
        <Button onClick={() => setSent(false)} variant="outline" className="mt-5">
          Send another message
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="c-name">Full Name *</Label>
          <Input
            id="c-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="c-email">Email Address *</Label>
            <Input
              id="c-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-phone">Phone (optional)</Label>
            <Input
              id="c-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+977 98..."
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-message">Message *</Label>
          <Textarea
            id="c-message"
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can we help?"
          />
        </div>
        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </p>
        )}
        <Button type="submit" disabled={loading} className="w-full sm:w-auto">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Send Message
        </Button>
      </form>
    </Card>
  );
}

export function ContactInfoSidebar({
  address,
  phone,
  email,
}: {
  address: string;
  phone: string;
  email: string;
}) {
  return (
    <Card className="p-6 space-y-5 h-fit">
      <div>
        <h2 className="text-base font-bold text-[#17231E]">Contact Details</h2>
        <p className="mt-1 text-xs text-[#64736B]">
          Reach out to us for support in Lalitpur, Nepal.
        </p>
      </div>
      <div className="space-y-4 text-sm text-[#64736B]">
        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#246B53]" />
          <span>{address}</span>
        </div>
        <div className="flex items-center gap-3">
          <Phone className="h-4 w-4 shrink-0 text-[#246B53]" />
          <a
            href={`tel:${phone.replace(/\s+/g, "")}`}
            className="hover:text-[#173D32]"
          >
            {phone}
          </a>
        </div>
        <div className="flex items-center gap-3">
          <MessageCircle className="h-4 w-4 shrink-0 text-[#246B53]" />
          <a
            href="https://wa.me/9779825713535"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#173D32]"
          >
            WhatsApp: +977 9825713535
          </a>
        </div>
        <div className="flex items-center gap-3">
          <Mail className="h-4 w-4 shrink-0 text-[#246B53]" />
          <a href={`mailto:${email}`} className="hover:text-[#173D32]">
            {email}
          </a>
        </div>
      </div>
    </Card>
  );
}
