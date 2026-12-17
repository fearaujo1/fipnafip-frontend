"use client";

import Link from "next/link";
import { Heart, MessageCircle, RotateCcw, X } from "lucide-react";

import { isMatch, type Decision } from "@/components/matches/matches-data";
import { Button } from "@/components/ui/button";
import type { MockOpportunity } from "@/lib/mock/opportunities";
import { cn } from "@/lib/utils";

type InterestActionsProps = {
  opportunity: MockOpportunity;
  decision: Decision | undefined;
  onDecide: (decision: Decision | null) => void;
  /** Texto explicando a situação, acima dos botões. */
  showMessage?: boolean;
  className?: string;
};

export function getInterestMessage(opportunity: MockOpportunity, decision: Decision | undefined) {
  if (isMatch(opportunity, decision)) return "É um match! Vocês dois têm interesse e a conversa foi liberada.";
  if (decision === "interessado") return "Interesse enviado. Avisaremos quando a outra pessoa responder.";
  if (decision === "recusado") return "Você recusou esta troca. Ela não aparece mais no seu painel.";
  if (opportunity.status === "interesse_recebido") return "Esta pessoa já demonstrou interesse no seu veículo.";
  return "Demonstre interesse para avisar a outra pessoa. A conversa é liberada quando o interesse for dos dois lados.";
}

export function InterestActions({
  opportunity,
  decision,
  onDecide,
  showMessage = false,
  className,
}: InterestActionsProps) {
  const name = `${opportunity.vehicle.marca} ${opportunity.vehicle.modelo}`;
  const match = isMatch(opportunity, decision);

  return (
    <div className={cn("grid gap-3", className)}>
      {showMessage && (
        <p className="text-sm text-muted-foreground" role="status">
          {getInterestMessage(opportunity, decision)}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {!decision && (
          <>
            <Button onClick={() => onDecide("interessado")} aria-label={`Tenho interesse no ${name}`}>
              <Heart aria-hidden="true" />
              Tenho interesse
            </Button>
            <Button
              variant="outline"
              onClick={() => onDecide("recusado")}
              aria-label={`Recusar troca com o ${name}`}
            >
              <X aria-hidden="true" />
              Recusar
            </Button>
          </>
        )}

        {match && (
          <Button asChild>
            <Link href={`/mensagens/${opportunity.id}`}>
              <MessageCircle aria-hidden="true" />
              Conversar
            </Link>
          </Button>
        )}

        {decision === "interessado" && (
          <Button
            variant="ghost"
            onClick={() => onDecide(null)}
            aria-label={`Cancelar interesse no ${name}`}
          >
            <RotateCcw aria-hidden="true" />
            Cancelar interesse
          </Button>
        )}

        {decision === "recusado" && (
          <Button
            variant="outline"
            onClick={() => onDecide(null)}
            aria-label={`Desfazer recusa do ${name}`}
          >
            <RotateCcw aria-hidden="true" />
            Desfazer
          </Button>
        )}
      </div>
    </div>
  );
}
