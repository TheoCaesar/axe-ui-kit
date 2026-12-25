import {
  LOAN_LABELS,
  LOAN_LIMITS,
  LOAN_TYPES,
  LOAN_VALUE,
  calculateLoan,
  cx,
  formatMoney,
  formatRate,
  formatTerm,
  getFinanceBoxClassName,
  getLoanColumns,
  getLoanYears,
  type FinanceBoxOptions,
  type Loan,
  type LoanLabels,
  type LoanLimits,
  type LoanRow,
  type LoanType,
  type LoanValue,
} from "@nexa-ui/core";
import { useMemo, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { ColumnChart } from "../chart/charts";
import { Collapsible } from "../collapsible/collapsible";
import { DataTable } from "../data-table/data-table";
import { Slider } from "../slider/slider";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group/toggle-group";
import { useControllableState } from "../utils/use-controllable-state";
import { Amount } from "./amount";

export interface LoanCalculatorProps
  extends FinanceBoxOptions, Omit<HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  currency: string;
  /** Controlled value. */
  value?: LoanValue;
  defaultValue?: LoanValue;
  /** Also gives the calculated loan. */
  onValueChange?: (value: LoanValue, loan: Loan) => void;
  /** What people can choose. */
  limits?: Partial<LoanLimits>;
  /** The rate is yours to decide, not theirs: it is only shown. */
  fixedRate?: boolean;
  /** No choice between the two ways to repay. */
  hideType?: boolean;
  hideChart?: boolean;
  hideSchedule?: boolean;
  /** Such as a button to ask for this loan. */
  children?: ReactNode;
  locale?: string;
  labels?: Partial<LoanLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * What a loan costs, with a table of all repayments.
 *
 *   <LoanCalculator currency="EUR" />
 */
export function LoanCalculator({
  currency,
  value: valueProp,
  defaultValue = LOAN_VALUE,
  onValueChange,
  limits,
  fixedRate,
  hideType,
  hideChart,
  hideSchedule,
  locale,
  labels,
  variant,
  bordered,
  className,
  children,
  ...rest
}: LoanCalculatorProps) {
  const texts = { ...LOAN_LABELS, ...labels };
  const range = { ...LOAN_LIMITS, ...limits };
  const [value, setValue] = useControllableState<LoanValue>({
    value: valueProp,
    defaultValue,
    onChange: (next) => onValueChange?.(next, calculateLoan({ ...next, currency })),
  });
  const { amount, rate, months, type } = value;
  const loan = useMemo(
    () => calculateLoan({ amount, rate, months, type, currency }),
    [amount, rate, months, type, currency],
  );
  const years = useMemo(() => getLoanYears(loan, currency), [loan, currency]);
  const [per, setPer] = useState<"year" | "month">("year");
  const columns = useMemo(
    () => getLoanColumns(per, currency, locale, labels),
    [per, currency, locale, labels],
  );
  const money = (one: number) => formatMoney(one, { currency, locale, decimals: "auto" });
  const change = (next: Partial<LoanValue>) => setValue({ ...value, ...next });
  return (
    <div
      role="group"
      aria-label={texts.title}
      {...rest}
      className={cx(getFinanceBoxClassName("loan", { variant, bordered }), className)}
    >
      <div className="nexa-loan__top">
        <div className="nexa-loan__fields">
          <Slider
            label={texts.amount}
            showValue
            formatValue={money}
            min={range.minAmount}
            max={range.maxAmount}
            step={range.amountStep}
            value={amount}
            onValueChange={(next) => change({ amount: next })}
          />
          <Slider
            label={texts.term}
            showValue
            formatValue={(next) => formatTerm(next, locale)}
            min={range.minMonths}
            max={range.maxMonths}
            step={range.monthStep}
            value={months}
            onValueChange={(next) => change({ months: next })}
          />
          {fixedRate ? (
            <div className="nexa-loan__rate">
              <span>{texts.rate}</span>
              <strong>{formatRate(rate, locale)}</strong>
            </div>
          ) : (
            <Slider
              label={texts.rate}
              showValue
              formatValue={(next) => formatRate(next, locale)}
              min={range.minRate}
              max={range.maxRate}
              step={range.rateStep}
              value={rate}
              onValueChange={(next) => change({ rate: next })}
            />
          )}
          {!hideType && (
            <ToggleGroup
              aria-label={texts.type}
              selection="single"
              allowEmpty={false}
              size="sm"
              value={[type]}
              onValueChange={([next]) => next && change({ type: next as LoanType })}
            >
              {LOAN_TYPES.map((one) => (
                <ToggleGroupItem key={one} value={one}>
                  {texts.types[one]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
        </div>
        <div className="nexa-loan__result" role="status">
          <span className="nexa-loan__caption">{type === "linear" ? texts.firstPayment : texts.payment}</span>
          <Amount value={loan.payment} currency={currency} locale={locale} size="xl" smallCents />
          <dl className="nexa-loan__sums">
            <div>
              <dt>{texts.interest}</dt>
              <dd>
                <Amount value={loan.interest} currency={currency} locale={locale} />
              </dd>
            </div>
            <div>
              <dt>{texts.total}</dt>
              <dd>
                <Amount value={loan.total} currency={currency} locale={locale} />
              </dd>
            </div>
          </dl>
          {children}
        </div>
      </div>
      {!hideChart && (
        <ColumnChart
          label={texts.chart}
          showLabel
          locale={locale}
          height={220}
          data={years.map((row) => ({ ...row, period: String(row.period) }))}
          x="period"
          stack="stacked"
          series={[
            { key: "principal", label: texts.principal, color: 1 },
            { key: "interest", label: texts.interestPart, color: 2 },
          ]}
          format={{ style: "currency", currency, maximumFractionDigits: 0 }}
        />
      )}
      {!hideSchedule && (
        <Collapsible variant="plain" label={texts.showSchedule} openLabel={texts.hideSchedule}>
          <div className="nexa-loan__schedule">
            <ToggleGroup
              aria-label={texts.schedule}
              selection="single"
              allowEmpty={false}
              size="sm"
              value={[per]}
              onValueChange={([next]) => next && setPer(next as "year" | "month")}
            >
              <ToggleGroupItem value="year">{texts.perYear}</ToggleGroupItem>
              <ToggleGroupItem value="month">{texts.perMonth}</ToggleGroupItem>
            </ToggleGroup>
            <DataTable<LoanRow>
              key={per}
              size="sm"
              aria-label={texts.schedule}
              locale={locale}
              data={per === "year" ? years : loan.rows}
              columns={columns}
              getRowId={(row) => String(row.period)}
              sortable={false}
              pagination={per === "month"}
              defaultState={{ pageSize: 10 }}
              columnMenu={false}
              showExport
              exportName="repayments.csv"
            />
          </div>
        </Collapsible>
      )}
      <p className="nexa-loan__note">{texts.note}</p>
    </div>
  );
}
