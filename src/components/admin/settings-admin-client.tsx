"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Settings } from "@/lib/types";

export function SettingsAdminClient({
  initialSettings,
}: {
  initialSettings: Settings;
}) {
  const [form, setForm] = useState<Settings>(initialSettings);
  const [areasText, setAreasText] = useState(
    initialSettings.allowed_areas.join(", ")
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const allowed_areas = areasText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site_name: form.site_name,
          tagline: form.tagline,
          contact_email: form.contact_email,
          contact_phone: form.contact_phone,
          contact_address: form.contact_address,
          home_service_travel_fee_npr: Number(form.home_service_travel_fee_npr),
          allowed_areas,
          booking_interval_minutes: Number(form.booking_interval_minutes),
          max_advance_days: Number(form.max_advance_days),
          working_hours_start: form.working_hours_start,
          working_hours_end: form.working_hours_end,
          hero_heading: form.hero_heading,
          hero_subheading: form.hero_subheading,
          terms_content: form.terms_content,
          privacy_content: form.privacy_content,
          demo_mode: Boolean(form.demo_mode),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Unable to save settings.");
      } else {
        setForm(data.settings);
        setFeedback("Settings saved successfully.");
      }
    } catch {
      setFeedback("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSave} className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#17231E]">
            Settings
          </h1>
          <p className="text-sm text-[#64736B]">
            Configure branding, travel fee, service areas, booking rules, and legal content.
          </p>
        </div>
        <Button type="submit" disabled={saving} className="w-full sm:w-auto gap-2">
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Settings
        </Button>
      </div>

      {feedback && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          {feedback}
        </p>
      )}

      <Card className="p-6 space-y-4">
        <h2 className="text-base font-bold text-[#17231E]">
          Branding & Contact
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Website Name</Label>
            <Input
              value={form.site_name}
              onChange={(e) => setForm({ ...form, site_name: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tagline</Label>
            <Input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Email</Label>
            <Input
              type="email"
              value={form.contact_email}
              onChange={(e) =>
                setForm({ ...form, contact_email: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Phone</Label>
            <Input
              value={form.contact_phone}
              onChange={(e) =>
                setForm({ ...form, contact_phone: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Contact Address</Label>
            <Input
              value={form.contact_address}
              onChange={(e) =>
                setForm({ ...form, contact_address: e.target.value })
              }
            />
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="text-base font-bold text-[#17231E]">
          Booking Rules & Travel Fee
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Home Service Travel Fee (NPR)</Label>
            <Input
              type="number"
              min={0}
              value={form.home_service_travel_fee_npr}
              onChange={(e) =>
                setForm({
                  ...form,
                  home_service_travel_fee_npr: Number(e.target.value),
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Slot Interval (minutes)</Label>
            <select
              value={form.booking_interval_minutes}
              onChange={(e) =>
                setForm({
                  ...form,
                  booking_interval_minutes: Number(e.target.value),
                })
              }
              className="h-11 w-full rounded-xl border border-[#E4E9E6] bg-white px-3 text-sm"
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Max Advance Days</Label>
            <Input
              type="number"
              min={1}
              max={60}
              value={form.max_advance_days}
              onChange={(e) =>
                setForm({ ...form, max_advance_days: Number(e.target.value) })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Working Hours Start</Label>
            <Input
              type="time"
              value={form.working_hours_start}
              onChange={(e) =>
                setForm({ ...form, working_hours_start: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Working Hours End</Label>
            <Input
              type="time"
              value={form.working_hours_end}
              onChange={(e) =>
                setForm({ ...form, working_hours_end: e.target.value })
              }
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Allowed Service Areas (comma-separated)</Label>
          <Input
            value={areasText}
            onChange={(e) => setAreasText(e.target.value)}
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm font-medium text-[#17231E]">
          <input
            type="checkbox"
            checked={Boolean(form.demo_mode)}
            onChange={(e) => setForm({ ...form, demo_mode: e.target.checked })}
            className="h-4 w-4 accent-[#173D32]"
          />
          Demonstration Mode Enabled (displays demo notice banners across site)
        </label>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="text-base font-bold text-[#17231E]">
          Homepage & Legal Copy
        </h2>
        <div className="space-y-1.5">
          <Label>Hero Heading</Label>
          <Input
            value={form.hero_heading}
            onChange={(e) => setForm({ ...form, hero_heading: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Hero Subheading</Label>
          <Textarea
            rows={2}
            value={form.hero_subheading}
            onChange={(e) =>
              setForm({ ...form, hero_subheading: e.target.value })
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label>Terms and Conditions</Label>
          <Textarea
            rows={4}
            value={form.terms_content}
            onChange={(e) =>
              setForm({ ...form, terms_content: e.target.value })
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label>Privacy Policy</Label>
          <Textarea
            rows={4}
            value={form.privacy_content}
            onChange={(e) =>
              setForm({ ...form, privacy_content: e.target.value })
            }
          />
        </div>
      </Card>
    </form>
  );
}
