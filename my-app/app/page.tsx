"use client";

import { useQuery } from "@tanstack/react-query";
import {
  BookUser, LayoutGrid, List, LoaderCircle, Plus, RefreshCw, Search,
  SearchX, ServerOff, UsersRound,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import UserDialog, { type UserAction } from "@/components/user-dialog";
import UserList from "@/components/user-list";
import { getUsers, usersKey } from "@/lib/users";

export default function Home() {
  const [search, setSearch] = useState("");
  const [grid, setGrid] = useState(false);
  const [action, setAction] = useState<UserAction | null>(null);

  const { data: users = [], isPending, isFetching, isError, refetch } = useQuery({
    queryKey: usersKey,
    queryFn: getUsers,
    retry: 1,
  });

  const keyword = search.trim().toLowerCase();
  const results = users.filter((user) =>
    user.name.toLowerCase().includes(keyword) || user.id.toLowerCase().includes(keyword)
  );

  return (
    <>
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex h-17 max-w-6xl items-center justify-between px-4 sm:px-8 lg:px-12">
          <div className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
            <div className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-white">
              <BookUser className="size-5.5" />
            </div>
            Феҳрист
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <div role="status" className="flex items-center gap-2 text-xs font-medium text-slate-600 sm:text-sm">
              <span className={`size-2 rounded-full ${isPending ? "bg-amber-400" : isError ? "bg-rose-500" : "bg-emerald-500"}`} />
              <span className="max-[360px]:sr-only">
                {isPending ? "Пайвастшавӣ…" : isError ? "Сервер дастнорас" : "Сервер фаъол"}
              </span>
            </div>
            <Button
              variant="outline"
              size="icon-lg"
              aria-label="Нав кардани рӯйхат"
              title="Нав кардани рӯйхат"
              onClick={() => refetch()}
              disabled={isFetching}
              className="rounded-xl border-slate-200 text-slate-600"
            >
              <RefreshCw className={isFetching ? "animate-spin" : ""} />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-9 lg:px-12">
        <section className="relative isolate overflow-hidden rounded-2xl bg-[#eeecff] px-5 py-7 sm:rounded-3xl sm:px-10 sm:py-9">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[url(/pamir.svg)] bg-size-[auto_100%] bg-right bg-no-repeat max-sm:bg-position-[right_-80px_center] sm:max-lg:bg-position-[right_-100px_center]" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-[#eeecff] from-15% to-transparent to-75% sm:from-25% sm:to-55%" />
          <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-[#201e42] sm:text-[2.5rem] sm:leading-tight">
            Корбарон
            {!isPending && !isError && (
              <Badge className="h-7 min-w-7 justify-center bg-white/80 px-2 text-sm font-semibold text-indigo-700">
                {users.length}
              </Badge>
            )}
          </h1>
          <Button
            onClick={() => setAction({ type: "add" })}
            disabled={isPending || isError}
            className="mt-5 h-11 gap-2 rounded-xl bg-indigo-600 px-4 text-[15px] font-semibold shadow-sm hover:bg-indigo-700"
          >
            <Plus className="size-5" />
            Корбари нав
          </Button>
        </section>

        <Card className="mt-6 gap-0 rounded-2xl py-0 shadow-sm ring-slate-200/90">
          <div className="flex items-center justify-between gap-3 p-4 sm:px-6 sm:py-5">
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-slate-400" />
              <Input
                type="search"
                aria-label="Ҷустуҷӯ аз рӯйи ном ё ID"
                placeholder="Ҷустуҷӯ…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-10 rounded-xl border-slate-200 pl-10 text-sm placeholder:text-slate-500 focus-visible:border-indigo-400 focus-visible:ring-indigo-100"
              />
            </div>
            <div role="group" aria-label="Намуди рӯйхат" className="flex gap-0.5 rounded-xl bg-slate-100 p-1">
              {[
                { label: "Рӯйхат", icon: List, value: false },
                { label: "Кортҳо", icon: LayoutGrid, value: true },
              ].map(({ label, icon: Icon, value }) => (
                <Button
                  key={label}
                  size="icon"
                  variant="ghost"
                  title={label}
                  aria-label={label}
                  aria-pressed={grid === value}
                  onClick={() => setGrid(value)}
                  className="w-9 text-slate-500 aria-pressed:bg-white aria-pressed:text-indigo-600 aria-pressed:shadow-sm"
                >
                  <Icon className="size-4.5" />
                </Button>
              ))}
            </div>
          </div>

          {isPending || isError || !results.length ? (
            <div className="flex min-h-60 flex-col items-center justify-center gap-3 border-t px-4 text-center" role="status">
              {isPending ? (
                <><LoaderCircle className="animate-spin text-indigo-600" /> Рӯйхат бор мешавад…</>
              ) : isError ? (
                <>
                  <ServerOff className="text-rose-500" />
                  <p>Рӯйхат бор нашуд. Санҷед, ки сервери Express фаъол аст.</p>
                  <Button variant="outline" disabled={isFetching} onClick={() => refetch()}>Дубора кӯшиш кардан</Button>
                </>
              ) : keyword ? (
                <>
                  <SearchX className="text-slate-400" />
                  <p>Ягон корбар ёфт нашуд.</p>
                  <Button variant="outline" onClick={() => setSearch("")}>Тоза кардани ҷустуҷӯ</Button>
                </>
              ) : (
                <><UsersRound className="text-slate-400" /> Ҳоло корбаре нест.</>
              )}
            </div>
          ) : (
            <UserList users={results} grid={grid} onAction={setAction} />
          )}
        </Card>
      </main>

      {action && (
        <UserDialog
          action={action}
          onClose={() => setAction(null)}
          onSaved={() => {
            if (action.type !== "delete") setSearch("");
            setAction(null);
          }}
        />
      )}
    </>
  );
}
