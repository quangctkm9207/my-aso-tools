import type { Metadata } from 'next'
import './globals.css'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'ASO Research Tool',
  description: 'Keyword and app-trend exploration dashboard',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <nav className="border-b bg-white">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link href="/" className="text-xl font-bold text-gray-900">
                ASO Research Tool
              </Link>
              <div className="flex gap-4">
                <Link href="/" className="text-gray-600 hover:text-gray-900">
                  Dashboard
                </Link>
                <Link href="/keyword" className="text-gray-600 hover:text-gray-900">
                  Keyword Explorer
                </Link>
                <Link href="/playstore" className="text-gray-600 hover:text-gray-900">
                  Play Store
                </Link>
                <Link href="/score" className="text-gray-600 hover:text-gray-900">
                  Score
                </Link>
                <Link href="/rising" className="text-gray-600 hover:text-gray-900">
                  Rising Apps
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <main className="container mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  )
}

