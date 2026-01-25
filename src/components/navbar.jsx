import Link from "next/link"
import { cn } from "@/lib/utils"

const items = [
  {
    title: "Home",
    href: "/",
  },
  {
    title: "retraining",
    href: "/retraining",
  },
  {
    title: "statistics",
    href: "/statistics",
  },
  {
    title: "Historique",
    href: "/Historique",
  },
  {
    title: "Women",
    href: "/women",
  },
]

export function MainNav({ className }) {
  return (
    <nav className={cn("flex items-center space-x-6", className)}>
      {items.map((item) => (
        <Link key={item.href} href={item.href} className="text-sm text-gray-400 transition-colors hover:text-white">
          {item.title}
        </Link>
      ))}
    </nav>
  )
}
