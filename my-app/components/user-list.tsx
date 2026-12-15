import { ArrowDown, ArrowUp, ArrowUpDown, PencilLine, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import type { UserAction } from "@/components/user-dialog";
import type { User } from "@/lib/users";

const colors = [
  "bg-rose-100 text-rose-700",
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-amber-100 text-amber-800",
  "bg-teal-100 text-teal-800",
  "bg-pink-100 text-pink-700",
];

function Initials({ user }: { user: User }) {
  const letters = user.name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
  const color = colors[user.id.charCodeAt(0) % colors.length];

  return (
    <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-full text-base font-semibold ${color}`}>
      {letters.toUpperCase()}
    </span>
  );
}

type Props = {
  users: User[];
  grid: boolean;
  onAction: (action: UserAction) => void;
};

function Actions({ user, onAction }: { user: User; onAction: Props["onAction"] }) {
  return (
    <div className="flex items-center justify-end gap-1 sm:gap-2">
      <Button
        variant="ghost"
        title="Таҳрир"
        aria-label={`Таҳрири ${user.name}`}
        onClick={() => onAction({ type: "edit", user })}
        className="h-9 gap-2 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
      >
        <PencilLine />
        <span className="hidden sm:inline">Таҳрир</span>
      </Button>
      <Button
        variant="ghost"
        title="Ҳазф"
        aria-label={`Ҳазфи ${user.name}`}
        onClick={() => onAction({ type: "delete", user })}
        className="h-9 gap-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
      >
        <Trash2 />
        <span className="hidden sm:inline">Ҳазф</span>
      </Button>
    </div>
  );
}

export default function UserList({ users, grid, onAction }: Props) {
  const [order, setOrder] = useState<"none" | "ascending" | "descending">("none");
  const SortIcon = order === "none" ? ArrowUpDown : order === "ascending" ? ArrowUp : ArrowDown;
  const sorted = order === "none" ? users : [...users].sort((first, second) => {
    const result = first.name.localeCompare(second.name, "tg", { sensitivity: "base" });
    return order === "ascending" ? result : -result;
  });

  if (grid) {
    return (
      <ul className="grid gap-4 p-4 pt-0 sm:grid-cols-2 sm:px-6 sm:pb-6 lg:grid-cols-3">
        {sorted.map((user) => (
          <li key={user.id}>
            <Card className="h-full items-center gap-2 p-5 text-center shadow-none ring-slate-200">
              <Initials user={user} />
              <h2 className="w-full text-base font-semibold wrap-anywhere">{user.name}</h2>
              <p className="mb-2 font-mono text-xs text-slate-500 wrap-anywhere">ID: {user.id}</p>
              <div className="mt-auto"><Actions user={user} onAction={onAction} /></div>
            </Card>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <Table className="table-fixed text-slate-800">
      <TableHeader className="border-y border-slate-100 bg-slate-50 [&_th]:text-slate-500 [&_tr]:border-slate-100">
        <TableRow className="hover:bg-transparent">
          <TableHead aria-sort={order} className="h-11 pl-4 sm:w-[40%] sm:pl-6">
            <Button
              variant="ghost"
              className="-ml-2 gap-2 px-2"
              onClick={() => setOrder(order === "none" ? "ascending" : order === "ascending" ? "descending" : "none")}
            >
              Номи корбар <SortIcon className="size-3.5" />
            </Button>
          </TableHead>
          <TableHead className="hidden sm:table-cell">ID</TableHead>
          <TableHead className="w-28 pr-6 text-right sm:w-60 sm:pr-9">Амалҳо</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((user) => (
          <TableRow key={user.id} className="border-slate-100 hover:bg-slate-50/70">
            <TableCell className="py-4 pl-4 whitespace-normal sm:pl-6">
              <div className="flex items-center gap-3">
                <Initials user={user} />
                <div className="min-w-0 wrap-anywhere">
                  <span className="text-[15px] font-semibold">{user.name}</span>
                  <p className="font-mono text-xs text-slate-500 sm:hidden">ID: {user.id}</p>
                </div>
              </div>
            </TableCell>
            <TableCell className="hidden font-mono text-[13px] whitespace-normal text-slate-500 sm:table-cell">
              <span className="rounded-md bg-slate-100 px-2 py-1 break-all">#{user.id}</span>
            </TableCell>
            <TableCell className="pr-3 sm:pr-6"><Actions user={user} onAction={onAction} /></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
