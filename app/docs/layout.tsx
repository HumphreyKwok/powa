import { Sidebar } from "@/components/navigation/sidebar"

export default function Documents({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="flex items-start gap-14 container flex-1">
      <Sidebar />
      <div className="min-w-0 flex-1 md:flex-[6]">{children}</div>
    </div>
  )
}
