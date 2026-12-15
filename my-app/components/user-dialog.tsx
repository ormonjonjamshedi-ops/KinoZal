"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { LoaderCircle, PencilLine, Trash2, UserRoundPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addUser, deleteUser, updateUser, usersKey, type User } from "@/lib/users";

export type UserAction =
  | { type: "add" }
  | { type: "edit" | "delete"; user: User };

const actions = {
  add: { title: "Корбари нав", submit: "Илова кардан", icon: UserRoundPlus },
  edit: { title: "Таҳрири корбар", submit: "Сабт кардан", icon: PencilLine },
  delete: { title: "Ҳазфи корбар", submit: "Ҳазф кардан", icon: Trash2 },
};

type Props = {
  action: UserAction;
  onClose: () => void;
  onSaved: () => void;
};

export default function UserDialog({ action, onClose, onSaved }: Props) {
  const client = useQueryClient();
  const [name, setName] = useState(action.type === "edit" ? action.user.name : "");
  const { title, submit, icon: Icon } = actions[action.type];
  const deleting = action.type === "delete";

  const mutation = useMutation({
    mutationFn: async () => {
      if (action.type === "add") {
        await addUser(name.trim());
      } else if (action.type === "edit") {
        await updateUser({ id: action.user.id, name: name.trim() });
      } else {
        await deleteUser(action.user.id);
      }
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: usersKey });
      onSaved();
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 404) {
        return client.invalidateQueries({ queryKey: usersKey });
      }
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending || (!deleting && !name.trim())) return;
    mutation.mutate();
  }

  const missing = isAxiosError(mutation.error) && mutation.error.response?.status === 404;

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !mutation.isPending) onClose(); }}>
      <DialogContent className="gap-5 rounded-2xl p-6 sm:max-w-md" showCloseButton={!mutation.isPending}>
        <DialogHeader>
          <div className={`mb-2 w-fit rounded-xl p-3 ${deleting ? "bg-rose-50 text-rose-600" : "bg-indigo-50 text-indigo-600"}`}>
            <Icon className="size-5" />
          </div>
          <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
          {action.type === "delete" && (
            <DialogDescription className="break-words text-base [overflow-wrap:anywhere]">
              Корбари «{action.user.name}»-ро ҳазф мекунед? Ин амалро баргардонда намешавад.
            </DialogDescription>
          )}
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-5">
          {!deleting && (
            <div className="grid gap-2">
              <Label htmlFor="user-name">Номи корбар</Label>
              <Input
                id="user-name"
                autoFocus
                autoComplete="off"
                required
                placeholder="Масалан, Али"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={mutation.isPending}
                className="h-11"
              />
            </div>
          )}
          {mutation.isError && (
            <Alert variant="destructive">
              {missing ? "Ин корбар дигар дар рӯйхат нест." : "Амал иҷро нашуд. Пайвастшавиро санҷед ва дубора кӯшиш кунед."}
            </Alert>
          )}
          <DialogFooter className="m-0 justify-end border-0 bg-transparent p-0 min-[360px]:flex-row">
            <Button type="button" variant="outline" size="lg" onClick={onClose} disabled={mutation.isPending}>
              Бекор кардан
            </Button>
            <Button
              type="submit"
              size="lg"
              className={deleting ? "bg-rose-600 hover:bg-rose-700" : "bg-indigo-600 hover:bg-indigo-700"}
              disabled={mutation.isPending || missing || (!deleting && !name.trim())}
            >
              {mutation.isPending && <LoaderCircle className="animate-spin" />}
              {submit}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
