'use client'

import { useState, useRef } from 'react'
import QRCode from 'qrcode'

export default function Home() {
  const [url, setUrl] = useState('')
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const generateQRCode = async () => {
    if (!url.trim()) {
      setError('Please enter a website URL')
      return
    }

    // Validate URL format
    let validUrl = url.trim()
    if (!validUrl.startsWith('http://') && !validUrl.startsWith('https://')) {
      validUrl = 'https://' + validUrl
    }

    try {
      new URL(validUrl) // Validate URL
    } catch {
      setError('Please enter a valid website URL')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const dataUrl = await QRCode.toDataURL(validUrl, {
        width: 400,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      })
      setQrCodeDataUrl(dataUrl)
    } catch (err) {
      setError('Failed to generate QR code. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const downloadQRCode = () => {
    if (!qrCodeDataUrl) return

    const link = document.createElement('a')
    link.download = `qr-code-${url.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.png`
    link.href = qrCodeDataUrl
    link.click()
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      generateQRCode()
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 md:p-12">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-2">
            QR Code Generator
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Generate QR codes for your website instantly
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <label
              htmlFor="url-input"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Website URL
            </label>
            <div className="flex gap-2">
              <input
                id="url-input"
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="https://example.com or example.com"
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
              />
              <button
                onClick={generateQRCode}
                disabled={loading}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg disabled:cursor-not-allowed"
              >
                {loading ? 'Generating...' : 'Generate'}
              </button>
            </div>
            {error && (
              <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
          </div>

          {qrCodeDataUrl && (
            <div className="flex flex-col items-center space-y-4 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="bg-white p-4 rounded-lg shadow-md">
                <img
                  src={qrCodeDataUrl}
                  alt="QR Code"
                  className="w-64 h-64 md:w-80 md:h-80"
                />
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Scan this QR code to visit:{' '}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {url.startsWith('http') ? url : `https://${url}`}
                  </span>
                </p>
                <button
                  onClick={downloadQRCode}
                  className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
                >
                  Download QR Code
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>Your QR code will redirect to your website when scanned</p>
        </div>
      </div>
    </main>
  )
}

