---
"@nexa-ui/core": minor
"@nexa-ui/react": minor
"@nexa-ui/angular": minor
"@nexa-ui/tokens": minor
---

28 components for apps about money:

- Money: Amount, AmountInput, CurrencyPicker, ExchangeConverter, Flag.
- Accounts: AccountCard, BankCard, MaskedNumber, AccountPicker, DescriptionList.
- Transactions: TransactionList, TransactionDetails, StatementTable.
- Payments: TransferForm, PayeePicker, CardFields, AccountNumberInput.
- Security: PinPad, TransactionApproval, SessionTimeout.
- Compliance: IdentityCheck, TermsAcceptance, ApprovalTrail.
- Insights: SpendingBreakdown, BudgetBar, LoanCalculator, Sparkline, RateTicker.

BankCard has a second colour and an eye that shows the number, short amounts can have K or k, and long currency lists are in groups.

StatementTable has every option of the DataTable, with filters on a period and on amounts.

These are screens only. Your app and your server do the real payments and checks. `@nexa-ui/core` has the parts without a screen too, such
as `formatMoney`, `getIbanProblem` and `calculateLoan`.
