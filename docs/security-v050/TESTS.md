# Offline test evidence

Final clean Forge runs on chain 31337. Each fuzz row ran 1,000 inputs per seed. The stateful test used 256 sequences of 64 calls per seed with handler reverts treated as failures. Expected negative calls were caught inside tests. No failing input required shrinking.

## START results

| Contract | Test | 0x5944 | 0x0500 |
|---|---|---|---|
| OpeningTest | testFirstEligibleBlockCompetition | Pass | Pass |
| OpeningTest | testFuzzCleanupRace | Pass | Pass |
| OpeningTest | testOnlyExpiredKeyCleared | Pass | Pass |
| OpeningTest | testPublicOpeningAndSameBlockRejected | Pass | Pass |
| OwnershipTest | testCallbackRollbackAndOnward | Pass | Pass |
| OwnershipTest | testPaymentRaceCustodyAndMultisig | Pass | Pass |
| OwnershipTest | testRecordsAndArt | Pass | Pass |
| OwnershipTest | testTransferAndReacquisition | Pass | Pass |
| OwnershipTest | testTransferCallback | Pass | Pass |
| OwnershipTest | testTreasuryIsolation | Pass | Pass |
| PolicyTest | testAbsentTokenNoRepricingOrStandardDependency | Pass | Pass |
| PolicyTest | testDeploymentGuardsAndPolicy | Pass | Pass |
| PolicyTest | testFuzzRecordAndMetadataIsolation | Pass | Pass |
| PolicyTest | testPayerThresholdGiftAndNoContinuedOwnership | Pass | Pass |
| PropertyTest | testFuzzAlphabet | Pass | Pass |
| PropertyTest | testFuzzCapAndPayment | Pass | Pass |
| PropertyTest | testFuzzFeeAndIdentity | Pass | Pass |
| PropertyTest | testFuzzThreshold | Pass | Pass |
| PropertyTest | testNeverRegisterWithheldOrUnknown | Pass | Pass |
| PropertyTest | testStalePaymentAndUnrecoverableReceiver | Pass | Pass |
| PropertyTest | testStoredCommitDeadlineInclusiveAndExpiryExclusive | Pass | Pass |
| PropertyTest | testThresholdOnlyAtReveal | Pass | Pass |
| RecoveryTest | testLayoutAndInitialization | Pass | Pass |
| RegistrationTest | testBindingAndCopy | Pass | Pass |
| RegistrationTest | testCanonicalAndCatalog | Pass | Pass |
| RegistrationTest | testCompetingReveals | Pass | Pass |
| RegistrationTest | testDiscountFailureRetryAndRepeat | Pass | Pass |
| RegistrationTest | testExpiredRecommit | Pass | Pass |
| RegistrationTest | testForeignRegistrarAndDeadline | Pass | Pass |
| RegistrationTest | testNoStandardTokenRead | Pass | Pass |
| RegistrationTest | testRates | Pass | Pass |
| ScaleTest | testAbandonedCommitments | Pass | Pass |
| ScaleTest | testDiscountedResaleAndCustodyDuringOutage | Pass | Pass |
| ScaleTest | testDistinctSameHeightReverseOrder | Pass | Pass |
| ScaleTest | testEarlierCommitWinsIfFirstReveal | Pass | Pass |
| ScaleTest | testIndependentSalePrice | Pass | Pass |
| ScaleTest | testLaterCommitWinsIfFirstReveal | Pass | Pass |
| ScaleTest | testPreActivationDigestRejected | Pass | Pass |
| ScaleTest | testScaleHundred | Pass | Pass |
| ScaleTest | testScaleOne | Pass | Pass |
| ScaleTest | testScaleThousand | Pass | Pass |
| StatefulTest | invariantOwnershipRecordsAndLedger | Pass | Pass |
| VariantTest | testReadersAndDuplicateMigrationRisk | Pass | Pass |

| Lifecycle action | 0x5944 calls | 0x0500 calls |
|---|---:|---:|
| maintain | 2709 | 2734 |
| move | 2765 | 2746 |
| register | 2676 | 2753 |
| unauthorized | 2735 | 2661 |
| withdraw | 2704 | 2791 |
| write | 2795 | 2699 |

All six actions ran on each seed. Zero handler reverts and zero discards. The aggregate invariant checks modeled ownership, approvals, epoch, publication status, payer NFT count, treasury payout, contract balance, accrued fees and independent pending timestamp. See [Lifecycle and StatefulTest](../../protocol/test/Qualification.t.sol).

## END results
