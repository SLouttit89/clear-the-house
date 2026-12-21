"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/listings", label: "Listings" },
  { href: "/listings/new", label: "List a property" },
  { href: "/listings/mine", label: "My listings" },
  { href: "/refer", label: "Refer a home" },
  { href: "/partners", label: "Founding Partners" },
  { href: "/partners/portal", label: "Offer portal" },
  { href: "/owner", label: "Owner dashboard" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [alertCount, setAlertCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    function refreshAlerts() {
      fetch("/api/photo-requests")
        .then((response) => (response.ok ? response.json() : { count: 0 }))
        .then((payload: { count?: number }) => {
          if (!cancelled) setAlertCount(Number(payload.count) || 0);
        })
        .catch(() => {
          if (!cancelled) setAlertCount(0);
        });
    }
    refreshAlerts();
    window.addEventListener("photo-requests-changed", refreshAlerts);
    return () => {
      cancelled = true;
      window.removeEventListener("photo-requests-changed", refreshAlerts);
    };
  }, [pathname]);

  return (
    <header className="site-header">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 no-underline">
          <span className="brand-mark text-lg">⌂</span>
          <span>
            <span className="display block text-lg leading-none">Clear the House</span>
            <span className="text-xs text-[var(--muted)]">Michigan estate marketplace</span>
          </span>
        </Link>
        <nav className="desktop-nav items-center gap-4 text-sm font-semibold">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-[var(--forest-dark)] no-underline hover:underline">
              {link.label}
              {link.href === "/listings/mine" && alertCount > 0 ? (
                <span className="alert-badge" aria-label={`${alertCount} close-up photo alerts`}>
                  {alertCount}
                </span>
              ) : null}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="btn btn-ghost menu-toggle"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          Menu
        </button>
      </div>
      {open ? (
        <nav className="mobile-nav grid gap-1 border-t border-[var(--line)] px-4 py-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-xl px-3 py-3 font-semibold no-underline hover:bg-white"
              onClick={() => setOpen(false)}
            >
              {link.label}
              {link.href === "/listings/mine" && alertCount > 0 ? (
                <span className="alert-badge" aria-label={`${alertCount} close-up photo alerts`}>
                  {alertCount}
                </span>
              ) : null}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
