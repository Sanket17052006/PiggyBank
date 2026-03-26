import { useEffect, useState } from 'react'
import { useWallet } from '@txnlab/use-wallet-react'
import { AlgorandClient } from '@algorandfoundation/algokit-utils'
import { SaveGoalContractClient } from '../contracts/SaveGoalContract'

// Define what our UI Goal object looks like
interface UIGoal {
  name: string
  target: number
  current: number
  deadline: Date
}

const GoalList = () => {
  const { activeAddress } = useWallet()
  const [goals, setGoals] = useState<UIGoal[]>([])
  const [loading, setLoading] = useState(false)

  // YOUR APP ID
  const APP_ID = 1002n

  const fetchGoals = async () => {
    if (!activeAddress) return;
    setLoading(true)
    try {
      const algorand = AlgorandClient.defaultLocalNet()
      const appClient = new SaveGoalContractClient({
        appId: APP_ID,
        algorand: algorand,
        defaultSender: activeAddress
      })

      // 🚀 The Magic Line: Fetches ALL goals from Box Storage!
      const goalMap = await appClient.state.box.goals.getMap()
      
      const loadedGoals: UIGoal[] = []
      
      // Loop through the map and format the blockchain data for our React UI
      goalMap.forEach((goalData: any, goalName: string) => {
        // We check for both snake_case and camelCase just in case AlgoKit renamed them
        const target = Number(goalData.target_amount || goalData.targetAmount || 0) / 1_000_000
        const current = Number(goalData.current_amount || goalData.currentAmount || 0) / 1_000_000
        const deadlineTime = Number(goalData.deadline) * 1000

        loadedGoals.push({
          name: goalName,
          target: target,
          current: current,
          deadline: new Date(deadlineTime)
        })
      })

      setGoals(loadedGoals)
    } catch (error) {
      console.error("Error fetching goals:", error)
    } finally {
      setLoading(false)
    }
  }

  // Automatically fetch goals when the component loads or wallet connects
  useEffect(() => {
    fetchGoals()
  }, [activeAddress])

  if (!activeAddress) return null

  return (
    <div className="w-full max-w-md mt-8 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">My Active Vaults 🏦</h2>
        <button onClick={fetchGoals} className="btn btn-sm btn-outline text-white border-white hover:bg-white hover:text-teal-500">
          Refresh 🔄
        </button>
      </div>
      
      {loading ? (
        <p className="text-white text-center animate-pulse">Scanning blockchain for goals...</p>
      ) : goals.length === 0 ? (
        <div className="bg-white/20 rounded-lg p-6 text-center text-white">
          <p>No goals found. Create your first vault above!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {goals.map((goal, idx) => (
            <div key={idx} className="bg-white rounded-xl p-5 shadow-lg flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-bold text-gray-800">{goal.name}</h3>
                <span className="text-sm font-bold bg-teal-100 text-teal-800 py-1 px-3 rounded-full">
                  🎯 {goal.target} ALGO
                </span>
              </div>
              
              <p className="text-sm text-gray-500 mb-4">
                🔓 Unlocks: {goal.deadline.toLocaleDateString()} at {goal.deadline.toLocaleTimeString()}
              </p>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-4 mb-2 overflow-hidden">
                <div 
                  className="bg-teal-500 h-4 rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min((goal.current / goal.target) * 100, 100)}%` }}
                ></div>
              </div>
              <p className="text-right text-sm font-bold text-teal-600">
                Saved: {goal.current} ALGO
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default GoalList