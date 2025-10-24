import { useState, useEffect } from 'react'
import { Wallet, LogOut } from 'lucide-react'
import { toast } from 'sonner'
import { shortenAddress } from '@/lib/utils'

interface PhantomWalletProps {
  onConnect: (address: string) => void
  onDisconnect: () => void
  walletAddress: string | null
}

export function PhantomWallet({ onConnect, onDisconnect, walletAddress }: PhantomWalletProps) {
  const [isPhantomInstalled, setIsPhantomInstalled] = useState(false)

  useEffect(() => {
    // Check if Phantom is installed
    if ('solana' in window) {
      const solanaWindow = window as any
      if (solanaWindow.solana?.isPhantom) {
        setIsPhantomInstalled(true)
      }
    }
  }, [])

  const connectWallet = async () => {
    try {
      if (!isPhantomInstalled) {
        toast.error('Phantom Wallet tidak terdeteksi. Silakan install extension Phantom.')
        window.open('https://phantom.app/', '_blank')
        return
      }

      const solanaWindow = window as any
      const response = await solanaWindow.solana.connect()
      const address = response.publicKey.toString()
      
      onConnect(address)
      toast.success('Wallet berhasil terhubung!')
    } catch (error) {
      console.error('Error connecting wallet:', error)
      toast.error('Gagal menghubungkan wallet')
    }
  }

  const disconnectWallet = async () => {
    try {
      const solanaWindow = window as any
      await solanaWindow.solana.disconnect()
      onDisconnect()
      toast.info('Wallet terputus')
    } catch (error) {
      console.error('Error disconnecting wallet:', error)
    }
  }

  if (walletAddress) {
    return (
      <button
        onClick={disconnectWallet}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
      >
        <Wallet className="w-4 h-4 text-purple-600" />
        <span className="text-sm font-medium">{shortenAddress(walletAddress)}</span>
        <LogOut className="w-4 h-4 text-gray-400" />
      </button>
    )
  }

  return (
    <button
      onClick={connectWallet}
      className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl font-medium"
    >
      <Wallet className="w-5 h-5" />
      Connect Phantom
    </button>
  )
}
