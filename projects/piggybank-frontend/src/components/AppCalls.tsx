import { useState } from 'react'
import { useSnackbar } from 'notistack'
import { useWallet } from '@txnlab/use-wallet-react'

// FIX 1: Import the new, powerful AlgorandClient wrapper!
import { AlgorandClient } from '@algorandfoundation/algokit-utils' 

// We import the generated client!
import { SaveGoalContractClient } from '../contracts/SaveGoalContract'

interface AppCallsInterface {
  openModal: boolean
  setModalState: (value: boolean) => void
}

const AppCalls = ({ openModal, setModalState }: AppCallsInterface) => {
  const [loading, setLoading] = useState(false)
  const [goalName, setGoalName] = useState("")
  const [targetAmount, setTargetAmount] = useState("")
  const [deadline, setDeadline] = useState("")
  
  const { enqueueSnackbar } = useSnackbar()
  const { transactionSigner, activeAddress } = useWallet() 

  // YOUR SPECIFIC SMART CONTRACT APP ID!
  const APP_ID = 1002n

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeAddress || !transactionSigner) {
      enqueueSnackbar('Please connect wallet first', { variant: 'error' })
      return
    }

    setLoading(true)
    try {
      // FIX 2: Automatically connect to your Docker LocalNet
      const algorand = AlgorandClient.defaultLocalNet()

      // FIX 3: Pass it specifically as 'algorand' (not 'algod')
      const appClient = new SaveGoalContractClient({
        appId: APP_ID,
        algorand: algorand,
        defaultSender: activeAddress,
        defaultSigner: transactionSigner
      })

      // Convert Data for the Blockchain
      const targetNumber = Math.round(parseFloat(targetAmount) * 1_000_000)
      const targetMicroAlgo = BigInt(targetNumber)
      
      const deadlineNumber = Math.floor(new Date(deadline).getTime() / 1000)
      const deadlineTimestamp = BigInt(deadlineNumber)

      // EXECUTE THE SMART CONTRACT FUNCTION!
      await appClient.send.createGoal({
        args: [
          goalName, 
          targetMicroAlgo, 
          deadlineTimestamp
        ]
      })

      enqueueSnackbar(`Success! Goal "${goalName}" is now locked on the blockchain!`, { variant: 'success' })
      setGoalName("")
      setTargetAmount("")
      setDeadline("")
      
    } catch (e: any) {
      console.error(e)
      enqueueSnackbar(`Transaction Failed: ${e.message}`, { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <dialog id="appcalls-modal" className={`modal ${openModal ? 'modal-open' : ''}`}>
      <div className="modal-box bg-white text-gray-800">
        <h3 className="font-bold text-2xl mb-6 text-teal-600">Create a New Vault 🔒</h3>
        
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-2">Goal Name (e.g., MacBook Pro)</label>
            <input 
              type="text" 
              required
              className="input input-bordered w-full bg-gray-50 text-gray-900" 
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-bold mb-2">Target Amount (ALGO)</label>
            <input 
              type="number" 
              step="0.1"
              required
              className="input input-bordered w-full bg-gray-50 text-gray-900" 
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-bold mb-2">Unlock Deadline</label>
            <input 
              type="datetime-local" 
              required
              className="input input-bordered w-full bg-gray-50 text-gray-900" 
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>

          <div className="modal-action mt-6">
            <button 
              type="button" 
              className="btn btn-ghost" 
              onClick={() => setModalState(false)}
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn bg-teal-500 hover:bg-teal-600 text-white border-none"
              disabled={loading}
            >
              {loading ? <span className="loading loading-spinner"></span> : "Lock Goal on Blockchain"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  )
}

export default AppCalls