import React from 'react';
import { Button } from './ui/Button';
import { shortenAddress } from '../utils/format';

interface Props {
  walletAddress?: string;
  onConnect(addr: string): void;
  onDisconnect(): void;
}

// NOTE: Mock Phantom connection for now.
export default function PhantomWallet({ walletAddress, onConnect, onDisconnect }: Props) {
  const [connecting, setConnecting] = React.useState(false);

  const handleConnect = async () => {
    try {
      setConnecting(true);
      await new Promise((r) => setTimeout(r, 500));
      const addr = 'DemoWallet' + Math.random().toString(36).slice(2, 6) + 'XYZabcd1234';
      onConnect(addr);
    } finally {
      setConnecting(false);
    }
  };

  if (walletAddress) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-300">{shortenAddress(walletAddress, 5)}</span>
        <Button variant="outline" onClick={onDisconnect}>Disconnect</Button>
      </div>
    );
  }

  return (
    <Button onClick={handleConnect} disabled={connecting}>
      {connecting ? 'Connecting…' : 'Connect Phantom'}
    </Button>
  );
}
