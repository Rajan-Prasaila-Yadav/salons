export interface ParsedDeviceInfo {
  ip_address: string;
  device_type: "Mobile" | "Tablet" | "Desktop";
  device_name: string;
  browser: string;
  os: string;
  user_agent: string;
  city: string | null;
  country: string | null;
}

export function extractClientIp(headers: Headers): string {
  const candidates = [
    headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
    headers.get("x-real-ip")?.trim(),
    headers.get("cf-connecting-ip")?.trim(),
    headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim(),
  ];

  for (const ip of candidates) {
    if (ip && ip.length > 0) {
      // Strip IPv6-mapped IPv4 prefix if present
      return ip.replace(/^::ffff:/, "");
    }
  }
  return "Unknown";
}

function detectBrowser(ua: string): string {
  if (/EdgA?\/([\d.]+)/i.test(ua)) {
    const v = ua.match(/EdgA?\/(\d+)/i)?.[1];
    return v ? `Edge ${v}` : "Edge";
  }
  if (/OPR\/([\d.]+)/i.test(ua) || /Opera/i.test(ua)) {
    const v = ua.match(/OPR\/(\d+)/i)?.[1];
    return v ? `Opera ${v}` : "Opera";
  }
  if (/SamsungBrowser\/([\d.]+)/i.test(ua)) {
    const v = ua.match(/SamsungBrowser\/(\d+)/i)?.[1];
    return v ? `Samsung Internet ${v}` : "Samsung Internet";
  }
  if (/CriOS\/([\d.]+)/i.test(ua)) {
    const v = ua.match(/CriOS\/(\d+)/i)?.[1];
    return v ? `Chrome ${v}` : "Chrome";
  }
  if (/Chrome\/([\d.]+)/i.test(ua) && !/Chromium/i.test(ua)) {
    const v = ua.match(/Chrome\/(\d+)/i)?.[1];
    return v ? `Chrome ${v}` : "Chrome";
  }
  if (/Firefox\/([\d.]+)/i.test(ua) || /FxiOS\/([\d.]+)/i.test(ua)) {
    const v = ua.match(/(?:Firefox|FxiOS)\/(\d+)/i)?.[1];
    return v ? `Firefox ${v}` : "Firefox";
  }
  if (/Version\/([\d.]+).*Safari/i.test(ua)) {
    const v = ua.match(/Version\/(\d+)/i)?.[1];
    return v ? `Safari ${v}` : "Safari";
  }
  if (/Safari/i.test(ua)) return "Safari";
  return "Unknown Browser";
}

function detectOS(ua: string): string {
  if (/Windows NT 10\.0/i.test(ua)) return "Windows 10/11";
  if (/Windows NT 6\.3/i.test(ua)) return "Windows 8.1";
  if (/Windows NT 6\.1/i.test(ua)) return "Windows 7";
  if (/Windows/i.test(ua)) return "Windows";
  if (/iPhone OS ([\d_]+)/i.test(ua)) {
    const v = ua.match(/iPhone OS (\d+(?:_\d+)?)/i)?.[1]?.replace(/_/g, ".");
    return v ? `iOS ${v}` : "iOS";
  }
  if (/iPad.*OS ([\d_]+)/i.test(ua)) {
    const v = ua.match(/OS (\d+(?:_\d+)?)/i)?.[1]?.replace(/_/g, ".");
    return v ? `iPadOS ${v}` : "iPadOS";
  }
  if (/Android ([\d.]+)/i.test(ua)) {
    const v = ua.match(/Android (\d+(?:\.\d+)?)/i)?.[1];
    return v ? `Android ${v}` : "Android";
  }
  if (/Android/i.test(ua)) return "Android";
  if (/Mac OS X ([\d_]+)/i.test(ua)) {
    const v = ua.match(/Mac OS X (\d+(?:_\d+)?)/i)?.[1]?.replace(/_/g, ".");
    return v ? `macOS ${v}` : "macOS";
  }
  if (/CrOS/i.test(ua)) return "ChromeOS";
  if (/Linux/i.test(ua)) return "Linux";
  return "Unknown OS";
}

function detectDevice(
  ua: string,
  headers: Headers
): { type: "Mobile" | "Tablet" | "Desktop"; name: string } {
  const secMobile = headers.get("sec-ch-ua-mobile");
  const modelHint = headers.get("sec-ch-ua-model")?.replace(/^"|"$/g, "").trim();

  // Tablets
  if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && /Mobile/i.test(ua))) {
    return { type: "Tablet", name: "Apple iPad" };
  }
  if (/Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
    const androidTab = modelHint || "Android Tablet";
    return { type: "Tablet", name: androidTab };
  }

  // Mobile phones
  if (/iPhone/i.test(ua)) {
    return { type: "Mobile", name: "Apple iPhone" };
  }
  if (/Android/i.test(ua) || secMobile === "?1") {
    if (modelHint) return { type: "Mobile", name: modelHint };
    // Extract common Android device token from UA e.g. "(Linux; Android 14; SM-S918B)"
    const match = ua.match(/Android\s[\d.]+;\s*([^;)]+)\)?/i);
    const token = match?.[1]?.replace(/\s*Build\/.*/i, "").trim();
    if (token && token.length > 1 && token.toLowerCase() !== "k") {
      return { type: "Mobile", name: token };
    }
    return { type: "Mobile", name: "Android Phone" };
  }
  if (/Mobile|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    return { type: "Mobile", name: "Mobile Phone" };
  }

  // Desktops / Laptops
  if (/Macintosh|Mac OS X/i.test(ua)) {
    return { type: "Desktop", name: "Mac / MacBook" };
  }
  if (/Windows/i.test(ua)) {
    return { type: "Desktop", name: "Windows PC / Laptop" };
  }
  if (/CrOS/i.test(ua)) {
    return { type: "Desktop", name: "Chromebook" };
  }
  if (/Linux/i.test(ua)) {
    return { type: "Desktop", name: "Linux PC / Laptop" };
  }
  return { type: "Desktop", name: "Desktop Computer" };
}

export function parseVisitorRequest(headers: Headers): ParsedDeviceInfo {
  const ua = headers.get("user-agent") || "";
  const { type, name } = detectDevice(ua, headers);
  const rawCity = headers.get("x-vercel-ip-city");
  const city = rawCity ? decodeURIComponent(rawCity) : null;
  const country = headers.get("x-vercel-ip-country") || null;

  return {
    ip_address: extractClientIp(headers),
    device_type: type,
    device_name: name,
    browser: detectBrowser(ua),
    os: detectOS(ua),
    user_agent: ua.slice(0, 500),
    city,
    country,
  };
}
