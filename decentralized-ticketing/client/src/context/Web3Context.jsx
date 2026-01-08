import { createContext, useEffect, useState, useCallback } from 'react';

export const Web3Context = createContext({
  currentAccount: null,
  connectWallet: async () => {},
});

export const Web3Provider = ({ children }) => {
  const [currentAccount, setCurrentAccount] = useState(null);

  const getEthereum = () => {
    if (typeof window !== 'undefined') {
      return window.ethereum;
    }
    return null;
  };

  const checkIfWalletIsConnected = useCallback(async () => {
    try {
      const ethereum = getEthereum();
      if (!ethereum) return;
      const accounts = await ethereum.request({ method: 'eth_accounts' });
      if (accounts && accounts.length > 0) {
        setCurrentAccount(accounts[0]);
      }
    } catch (err) {
      console.error('Failed to check wallet connection', err);
    }
  }, []);

  const connectWallet = useCallback(async () => {
    try {
      const ethereum = getEthereum();
      if (!ethereum) {
        alert('MetaMask not found. Please install it to continue.');
        return;
      }
      const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts && accounts.length > 0) {
        setCurrentAccount(accounts[0]);
      }
    } catch (err) {
      console.error('Failed to connect wallet', err);
    }
  }, []);

  useEffect(() => {
    checkIfWalletIsConnected();
  }, [checkIfWalletIsConnected]);

  // Listen for account changes
  useEffect(() => {
    const ethereum = getEthereum();
    if (!ethereum) return;
    const handler = (accounts) => setCurrentAccount(accounts[0] || null);
    ethereum.on?.('accountsChanged', handler);
    return () => {
      ethereum.removeListener?.('accountsChanged', handler);
    };
  }, []);

  return (
    <Web3Context.Provider value={{ currentAccount, connectWallet }}>
      {children}
    </Web3Context.Provider>
  );
};
