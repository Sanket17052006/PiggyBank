import { useState } from 'react'
import { useWallet } from '@txnlab/use-wallet-react'
import ConnectWallet from './components/ConnectWallet'
import AppCalls from './components/AppCalls'
import GoalList from './components/GoalList' // <--- 1. IMPORT OUR NEW COMPONENT

const Home = () => {
  const [openWalletModal, setOpenWalletModal] = useState<boolean>(false)
  const [openAppCallsModal, setOpenAppCallsModal] = useState<boolean>(false)
  
  const { activeAddress } = useWallet()

  return (
    // Changed justify-center to py-12 so the page can scroll if you have lots of goals!
    <div className="min-h-screen bg-teal-500 flex flex-col items-center py-12 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full text-center">
        <h1 className="text-4xl font-bold mb-4 text-gray-800">SaveGoal 💰</h1>
        <p className="text-gray-600 mb-8">Lock your savings on the blockchain. Hit your goals, unlock your funds.</p>

        {activeAddress ? (
          <div className="space-y-4">
            <p className="text-sm text-green-700 font-semibold border border-green-200 bg-green-50 p-2 rounded">
              ✅ Wallet Connected: <br/> 
              <span className="font-mono">{activeAddress.substring(0, 10)}...{activeAddress.substring(activeAddress.length - 4)}</span>
            </p>
            <button
              className="btn btn-primary w-full"
              onClick={() => setOpenAppCallsModal(true)}
            >
              + Create New Vault
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-red-500 font-semibold">Please connect a wallet to view your goals.</p>
            <button
              className="btn btn-primary w-full"
              onClick={() => setOpenWalletModal(true)}
            >
              Connect Wallet
            </button>
          </div>
        )}
      </div>

      {/* 2. DROP THE DASHBOARD HERE! It only shows if a wallet is connected */}
      {activeAddress && <GoalList />}

      {/* Hidden Modals */}
      <ConnectWallet openModal={openWalletModal} closeModal={() => setOpenWalletModal(false)} />
      <AppCalls openModal={openAppCallsModal} setModalState={setOpenAppCallsModal} />
    </div>
  )
}

export default Home