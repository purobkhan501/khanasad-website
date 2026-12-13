import { ArrowUpRight, Facebook, Instagram, Linkedin, Mail, Twitter, Youtube } from "lucide-react";
import { cn } from "@/lib/utils";

export function SocialIcon({ platform, className }: { platform: string; className?: string }) {
  const p = platform.toLowerCase();
  const cls = cn("h-4 w-4", className);
  if (p.includes("facebook")) return <Facebook className={cls} strokeWidth={1.5} />;
  if (p.includes("instagram")) return <Instagram className={cls} strokeWidth={1.5} />;
  if (p.includes("linkedin")) return <Linkedin className={cls} strokeWidth={1.5} />;
  if (p.includes("youtube")) return <Youtube className={cls} strokeWidth={1.5} />;
  if (p === "x" || p.includes("twitter")) return <Twitter className={cls} strokeWidth={1.5} />;
  if (p.includes("mail") || p.includes("email")) return <Mail className={cls} strokeWidth={1.5} />;
  return <ArrowUpRight className={cls} strokeWidth={1.5} />;
}
