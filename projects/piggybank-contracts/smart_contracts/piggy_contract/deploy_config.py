import logging
import algokit_utils

logger = logging.getLogger(__name__)

# define deployment behaviour based on supplied app spec
def deploy() -> None:
    # 1. Import the newly generated factory for our SaveGoalContract
    from smart_contracts.artifacts.piggy_contract.save_goal_contract_client import (
        SaveGoalContractFactory,
    )

    algorand = algokit_utils.AlgorandClient.from_environment()
    deployer_ = algorand.account.from_environment("DEPLOYER")

    # 2. Tell AlgoKit to use our new contract factory
    factory = algorand.client.get_typed_app_factory(
        SaveGoalContractFactory, default_sender=deployer_.address
    )

    app_client, result = factory.deploy(
        on_update=algokit_utils.OnUpdate.AppendApp,
        on_schema_break=algokit_utils.OnSchemaBreak.AppendApp,
    )

    # 3. This automatically funds your Smart Contract with 1 test ALGO 
    # so it has enough minimum balance to store user Box data!
    if result.operation_performed in [
        algokit_utils.OperationPerformed.Create,
        algokit_utils.OperationPerformed.Replace,
    ]:
        algorand.send.payment(
            algokit_utils.PaymentParams(
                amount=algokit_utils.AlgoAmount(algo=1),
                sender=deployer_.address,
                receiver=app_client.app_address,
            )
        )

    # 4. Print our success message (No more "Hello World"!)
    logger.info(
        f"🚀 SaveGoal Deployed! App ID: {app_client.app_id} | Escrow Address: {app_client.app_address}"
    )