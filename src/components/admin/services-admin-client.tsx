"use client";

import { useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatNPR } from "@/lib/utils";
import type { Salon, SalonService, Service } from "@/lib/types";

export function ServicesAdminClient({
  initialServices,
  initialSalonServices,
  salons,
}: {
  initialServices: Service[];
  initialSalonServices: (SalonService & { salon_name?: string })[];
  salons: Salon[];
}) {
  const [services, setServices] = useState(initialServices);
  const [salonServices, setSalonServices] = useState(initialSalonServices);

  // Add global service form
  const [newName, setNewName] = useState("");
  const [newCat, setNewCat] = useState("Haircuts");
  const [newDur, setNewDur] = useState(30);
  const [savingSvc, setSavingSvc] = useState(false);

  // Assign salon price form
  const [selSalon, setSelSalon] = useState(salons[0]?.id || "");
  const [selService, setSelService] = useState(initialServices[0]?.id || "");
  const [price, setPrice] = useState(500);
  const [dur, setDur] = useState(30);
  const [isSample, setIsSample] = useState(false);
  const [savingPrice, setSavingPrice] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function addService(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setSavingSvc(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          category: newCat,
          default_duration_minutes: newDur,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setServices((prev) => [...prev, data.service]);
        setNewName("");
        setMsg("Service added.");
      } else {
        setMsg(data.error || "Failed to add service.");
      }
    } finally {
      setSavingSvc(false);
    }
  }

  async function saveSalonPrice(e: React.FormEvent) {
    e.preventDefault();
    setSavingPrice(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "salon_price",
          salon_id: selSalon,
          service_id: selService,
          price_npr: Number(price),
          duration_minutes: Number(dur),
          is_price_verified: !isSample,
          is_sample: isSample,
          is_active: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        const salonObj = salons.find((s) => s.id === selSalon);
        const svcObj = services.find((s) => s.id === selService);
        const updated = {
          ...data.salon_service,
          salon_name: salonObj?.name,
          service_name: svcObj?.name,
        };
        setSalonServices((prev) => {
          const exists = prev.findIndex(
            (x) => x.salon_id === selSalon && x.service_id === selService
          );
          if (exists >= 0) {
            const copy = [...prev];
            copy[exists] = updated;
            return copy;
          }
          return [...prev, updated];
        });
        setMsg("Salon service price saved.");
      } else {
        setMsg(data.error || "Failed to save price.");
      }
    } finally {
      setSavingPrice(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#17231E]">
          Services & Pricing
        </h1>
        <p className="text-sm text-[#64736B]">
          Manage the service catalogue and set salon-specific NPR prices and durations.
        </p>
      </div>

      {msg && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          {msg}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-base font-bold text-[#17231E]">
            Add Global Service
          </h2>
          <form onSubmit={addService} className="mt-4 space-y-3">
            <div className="space-y-1">
              <Label>Service Name *</Label>
              <Input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Keratin Treatment"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Category</Label>
                <Input
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Default Duration (min)</Label>
                <Input
                  type="number"
                  value={newDur}
                  onChange={(e) => setNewDur(Number(e.target.value))}
                />
              </div>
            </div>
            <Button type="submit" size="sm" disabled={savingSvc}>
              {savingSvc ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Add Service
            </Button>
          </form>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-bold text-[#17231E]">
            Set Salon-Specific Price
          </h2>
          <form onSubmit={saveSalonPrice} className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Salon</Label>
                <select
                  value={selSalon}
                  onChange={(e) => setSelSalon(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E4E9E6] bg-white px-3 text-sm"
                >
                  {salons.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Service</Label>
                <select
                  value={selService}
                  onChange={(e) => setSelService(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E4E9E6] bg-white px-3 text-sm"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Price (NPR)</Label>
                <Input
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1">
                <Label>Duration (min)</Label>
                <Input
                  type="number"
                  min={5}
                  value={dur}
                  onChange={(e) => setDur(Number(e.target.value))}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#64736B]">
              <input
                type="checkbox"
                checked={isSample}
                onChange={(e) => setIsSample(e.target.checked)}
                className="accent-[#173D32]"
              />
              Mark as estimated price
            </label>
            <Button type="submit" size="sm" disabled={savingPrice}>
              {savingPrice && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Salon Price
            </Button>
          </form>
        </Card>
      </div>

      <Card className="overflow-x-auto p-5">
        <h2 className="mb-4 text-base font-bold text-[#17231E]">
          Assigned Salon Pricing ({salonServices.length})
        </h2>
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-[#E4E9E6] text-xs text-[#64736B]">
            <tr>
              <th className="pb-2.5 font-medium">Salon</th>
              <th className="pb-2.5 font-medium">Service</th>
              <th className="pb-2.5 font-medium">Price</th>
              <th className="pb-2.5 font-medium">Duration</th>
              <th className="pb-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E9E6]">
            {salonServices.map((ss) => (
              <tr key={ss.id}>
                <td className="py-2.5 font-medium text-[#17231E]">
                  {ss.salon_name}
                </td>
                <td className="py-2.5 text-[#64736B]">{ss.service_name}</td>
                <td className="py-2.5 font-semibold text-[#173D32]">
                  {formatNPR(ss.price_npr)}
                </td>
                <td className="py-2.5 text-xs text-[#64736B]">
                  {ss.duration_minutes} min
                </td>
                <td className="py-2.5">
                <Badge variant={ss.is_price_verified ? "verified" : "secondary"}>
                  {ss.is_price_verified ? "Verified" : "Estimate"}
                </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
