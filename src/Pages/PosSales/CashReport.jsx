import React, { useState } from "react";
import { Banknote, CreditCard, ChevronDown, HelpCircle, Wallet } from "lucide-react";
import { Badge, CARD, FOCUS, FilterBar, Highlights, PageShell, SimpleTable, useFilters, usePosQuery, usePosText } from "./shared";

const FIELDS = [["startDate", "date"], ["endDate", "date"], ["branchId", "branch"], ["cashierId", "cashPoint"]];
// Opening + in - out + transfers in - transfers out + adjustments = net
const MOVEMENTS = [["opening", ""], ["in", "+"], ["out", "−"], ["transfersIn", "+"], ["transfersOut", "−"], ["adjustments", "±"]];

/** The cash movements read top to bottom, like a bank statement */
function Statement({ movements, title }) {
  const { p, money } = usePosText();
  const line = "flex items-center justify-between gap-4 px-4 py-2.5";
  return (
    <section className={`${CARD} overflow-hidden`}>
      <h3 className="border-b border-slate-200 px-4 py-3 text-base font-bold dark:border-slate-700">{title}</h3>
      <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
        {MOVEMENTS.map(([key, sign]) => (
          <div key={key} className={line}>
            <dt className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
              <span aria-hidden="true" className="w-3 text-center font-bold">{sign}</span>
              {p(`move_${key}`)}
            </dt>
            <dd className="font-semibold">{money(movements?.[key])}</dd>
          </div>
        ))}
        <div className={`${line} bg-slate-50 font-bold dark:bg-slate-800`}>
          <dt className="ps-6">{p("move_net")}</dt>
          <dd className="text-base">{money(movements?.net)}</dd>
        </div>
      </dl>
    </section>
  );
}

/** One row per branch; its details open on click */
function Branch({ branch, startOpen }) {
  const { p, label, money } = usePosText();
  const [open, setOpen] = useState(startOpen);

  // the cash drawer of each POS, then its other accounts, then the branch's own accounts
  const accounts = [
    ...(branch.pos || []).flatMap((pos) => [
      { ...pos.cash, id: pos.id, name: pos.cash?.accountName, type: "cash", owner: pos.name },
      ...(pos.otherAccounts || []).map((a) => ({ ...a, id: `${pos.id}-${a.id}`, name: a.name || a.accountName, owner: pos.name })),
    ]),
    ...(branch.branchAccounts || []).map((a) => ({ ...a, owner: p("branchAccount") })),
  ];
  // transfers and adjustments get a column only when some account has them
  const extra = ["transfersIn", "transfersOut", "adjustments"].filter((key) =>
    accounts.some((a) => Number(a.movements?.[key]))
  );

  return (
    <li className={`${CARD} overflow-hidden`}>
      <h3>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
          className={`${FOCUS} flex w-full flex-wrap items-center gap-x-8 gap-y-2 p-4 text-start -outline-offset-2 hover:bg-slate-50 dark:hover:bg-slate-800`}>
          <span className="flex min-w-48 flex-1 items-center gap-3 text-base font-bold">
            <ChevronDown aria-hidden="true" className={`h-5 w-5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
            {branch.name}
          </span>
          {["cash", "nonCash", "total"].map((key) => (
            <span key={key} className="min-w-32">
              <span className="block text-xs text-slate-600 dark:text-slate-400">{p(`balance_${key}`)}</span>
              <span className={`text-sm ${key === "total" ? "font-bold" : "font-semibold"}`}>{money(branch.balances?.[key])}</span>
            </span>
          ))}
        </button>
      </h3>

      {open && (
        <div className="grid items-start gap-4 border-t border-slate-200 bg-slate-50 p-4 xl:grid-cols-[20rem_minmax(0,1fr)] dark:border-slate-700 dark:bg-slate-950">
          <Statement title={p("cashMovements")} movements={branch.cashMovements} />
          <SimpleTable
            title={p("accounts")}
            rows={accounts}
            columns={[
              [p("account"), (r) => (
                <div>
                  <p className="font-semibold">{r.name || "-"} {r.isActive === false && <Badge value="inactive" />}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{[r.owner, r.type && label(r.type)].filter(Boolean).join(" · ")}</p>
                </div>
              )],
              [p("balance"), (r) => <b>{money(r.balance)}</b>],
              ...["opening", "in", "out", ...extra, "net"].map((key) => [p(`move_${key}`), (r) => money(r.movements?.[key])]),
            ]}
          />
          {Number(branch.balances?.unclassified) !== 0 && (
            <p className="text-sm font-semibold xl:col-span-2">
              {p("balance_unclassified")}: {money(branch.balances?.unclassified)}
            </p>
          )}
        </div>
      )}
    </li>
  );
}

export default function CashReport() {
  const { p, money } = usePosText();
  const filters = useFilters();
  const query = usePosQuery("/api/restaurant/report/cash", filters.params);
  const report = query.data?.data;
  const branches = report?.branches || [];

  return (
    <PageShell title={p("cashReport")} icon={Wallet} query={query}>
      <FilterBar fields={FIELDS} filters={filters} onChange={filters.set} />
      {report?.balances && (
        <>
          <Highlights
            items={[
              [p("balance_total"), money(report.balances.total), Wallet],
              [p("balance_cash"), money(report.balances.cash), Banknote],
              [p("balance_nonCash"), money(report.balances.nonCash), CreditCard],
              [p("balance_unclassified"), money(report.balances.unclassified), HelpCircle],
            ]}
          />
          <div className="max-w-md">
            <Statement title={p("cashMovements")} movements={report.cashMovements} />
          </div>
          <h2 className="pt-2 text-lg font-bold">{p("branches")} ({branches.length})</h2>
          <ul className="space-y-3">
            {branches.map((branch) => <Branch key={branch.id} branch={branch} startOpen={branches.length === 1} />)}
          </ul>
        </>
      )}
    </PageShell>
  );
}
