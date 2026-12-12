import { Armchair } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getLocale } from "@/lib/kino/get-locale";
import { t } from "@/lib/kino/i18n";

export default async function HallNotFound() {
  const locale = await getLocale();

  return (
    <main className="mx-auto grid min-h-[65vh] w-full max-w-[1360px] place-items-center px-5 py-16 text-center">
      <Card className="w-full max-w-lg border border-border py-0 ring-0">
        <CardContent className="flex flex-col items-center gap-4 px-6 py-12">
          <Armchair className="size-8 text-primary" aria-hidden="true" />
          <h1 className="text-4xl leading-tight font-semibold tracking-tight">
            {t(locale, "Зал ёфт нашуд", "Зал не найден", "Hall not found")}
          </h1>
          <Link href="/#zalho" className={buttonVariants({ size: "lg" })}>
            {t(locale, "Ҳамаи залҳо", "Все залы", "All halls")}
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
