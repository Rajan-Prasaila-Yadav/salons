"use client";

import { useState } from "react";
import { Plus, Pencil, X, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { LALITPUR_AREAS } from "@/lib/constants";
import type { Salon } from "@/lib/types";

export function SalonsAdminClient({ initialSalons }: { initialSalons: Salon[] }) {
  const [salons, setSalons] = useState<Salon[]>(initialSalons);
  const [editing, setEditing] = useState<Partial<Salon> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openNew() {
    setError(null);
    setEditing({
      name: "",
      area: "Jhamsikhel",
      address: "",
      description: "",
      image_url: "/images/salon-clippers.jpg",
      opening_hours: "",
      working_hours_verified: false,
      is_demo: false,
      supports_salon_visit: true,
      supports_home_service: false,
      is_active: true,
      is_featured: true,
    });
  }

  async function saveSalon(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const isEdit = Boolean(editing.id);
      const url = isEdit ? `/api/admin/salons/${editing.id}` : "/api/admin/salons";
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save salon.");
        return;
      }
      if (isEdit) {
        setSalons((prev) =>
          prev.map((s) => (s.id === data.salon.id ? { ...s, ...data.salon } : s))
        );
      } else {
        setSalons((prev) => [...prev, data.salon]);
      }
      setEditing(null);
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(salon: Salon) {
    const res = await fetch(`/api/admin/salons/${salon.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !salon.is_active }),
    });
    if (res.ok) {
      setSalons((prev) =>
        prev.map((s) =>
          s.id === salon.id ? { ...s, is_active: !s.is_active } : s
        )
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#17231E]">
            Salons
          </h1>
          <p className="text-sm text-[#64736B]">
            Add partner salons, replace demo listings, and configure service modes.
          </p>
        </div>
        <Button onClick={openNew} size="sm" className="gap-1.5 w-fit">
          <Plus className="h-4 w-4" />
          Add Salon
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {salons.map((salon) => (
          <Card key={salon.id} className="flex gap-4 p-4">
            <img
              src={salon.image_url}
              alt={salon.name}
              className="h-24 w-28 shrink-0 rounded-xl object-cover bg-[#EEF2EF]"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h2 className="truncate font-bold text-[#17231E]">
                  {salon.name}
                </h2>
                <Badge variant={salon.is_active ? "verified" : "secondary"}>
                  {salon.is_active ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-[#64736B]">
                {salon.area} · {salon.services_count || 0} services
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {salon.is_demo && <Badge variant="sample">Demo</Badge>}
                {salon.supports_salon_visit && (
                  <Badge variant="outline">Salon Visit</Badge>
                )}
                {salon.supports_home_service && (
                  <Badge variant="outline">Home Service</Badge>
                )}
              </div>
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setError(null);
                    setEditing(salon);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => toggleActive(salon)}
                >
                  {salon.is_active ? "Deactivate" : "Activate"}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={saveSalon}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-[#E4E9E6] bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E4E9E6] pb-3">
              <h2 className="text-lg font-bold text-[#17231E]">
                {editing.id ? "Edit Salon" : "Add Salon"}
              </h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <Label>Salon Name *</Label>
              <Input
                required
                value={editing.name || ""}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Area *</Label>
                <select
                  value={editing.area || "Jhamsikhel"}
                  onChange={(e) =>
                    setEditing({ ...editing, area: e.target.value })
                  }
                  className="h-11 w-full rounded-xl border border-[#E4E9E6] bg-white px-3 text-sm"
                >
                  {LALITPUR_AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Opening Hours</Label>
                <Input
                  placeholder="e.g. 10 AM to 7 PM"
                  value={editing.opening_hours || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, opening_hours: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Complete Address *</Label>
              <Input
                required
                value={editing.address || ""}
                onChange={(e) =>
                  setEditing({ ...editing, address: e.target.value })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label>Image URL</Label>
              <Input
                value={editing.image_url || ""}
                onChange={(e) =>
                  setEditing({ ...editing, image_url: e.target.value })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                rows={3}
                value={editing.description || ""}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.supports_salon_visit)}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      supports_salon_visit: e.target.checked,
                    })
                  }
                  className="accent-[#173D32]"
                />
                Salon Visit
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.supports_home_service)}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      supports_home_service: e.target.checked,
                    })
                  }
                  className="accent-[#173D32]"
                />
                Home Service
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_featured)}
                  onChange={(e) =>
                    setEditing({ ...editing, is_featured: e.target.checked })
                  }
                  className="accent-[#173D32]"
                />
                Featured on Home
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_demo)}
                  onChange={(e) =>
                    setEditing({ ...editing, is_demo: e.target.checked })
                  }
                  className="accent-[#173D32]"
                />
                Mark as Demo
              </label>
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Salon
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
