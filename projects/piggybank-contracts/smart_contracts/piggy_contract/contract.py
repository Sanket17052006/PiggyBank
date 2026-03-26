import algopy
from algopy import ARC4Contract, Global, Txn, UInt64, String, gtxn

# Define the structure of a Savings Goal
class Goal(algopy.Struct):
    target_amount: UInt64
    deadline: UInt64
    current_amount: UInt64

class SaveGoalContract(ARC4Contract):
    def __init__(self) -> None:
        # Requirement: Store goals using Box Storage
        # We use a BoxMap where the Key is the Goal Name, and Value is the Goal Struct
        self.goals = algopy.BoxMap(String, Goal)

    @algopy.arc4.abimethod
    def create_goal(self, goal_name: String, target: UInt64, deadline: UInt64) -> None:
        """Requirement: Create multiple goals (target + deadline)"""
        assert goal_name not in self.goals, "Goal name already exists!"
        assert deadline > Global.latest_timestamp, "Deadline must be in the future"

        # Initialize the goal with 0 balance
        self.goals[goal_name] = Goal(
            target_amount=target,
            deadline=deadline,
            current_amount=UInt64(0)
        )

    @algopy.arc4.abimethod
    def deposit(self, ptxn: gtxn.PaymentTransaction, goal_name: String) -> None:
        """Requirement: Deposit ALGO into goal-specific vaults (Grouped Transaction)"""
        assert ptxn.receiver == Global.current_application_address, "Payment must be sent to the contract escrow"
        assert ptxn.amount > 0, "Deposit must be greater than 0"
        assert goal_name in self.goals, "Goal does not exist"

        # FIX: Explicitly copy the struct out of the box into a local variable
        goal = self.goals[goal_name].copy()
        
        # Update the balance
        goal.current_amount += ptxn.amount
        
        # FIX: Explicitly copy it back into the state
        self.goals[goal_name] = goal.copy()

    @algopy.arc4.abimethod
    def withdraw(self, goal_name: String) -> None:
        """Requirement: Allow withdrawals only when conditions are met"""
        assert goal_name in self.goals, "Goal does not exist"
        
        # FIX: Explicitly copy the struct out of the box
        goal = self.goals[goal_name].copy()

        # THE LOCKING LOGIC: Target reached OR Deadline passed
        target_met = goal.current_amount >= goal.target_amount
        deadline_passed = Global.latest_timestamp >= goal.deadline

        assert target_met or deadline_passed, "Patience! Your goal is not met and the deadline hasn't passed."

        # The contract sends the saved ALGO back to the user
        algopy.itxn.Payment(
            receiver=Txn.sender,
            amount=goal.current_amount
        ).submit()

        # Delete the box to free up storage space
        del self.goals[goal_name]