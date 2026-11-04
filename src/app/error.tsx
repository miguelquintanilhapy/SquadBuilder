'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle } from 'lucide-react'
import { BrandMark } from '@/components/ui/BrandMark'
import { PrimaryButton } from '@/components/ui/primitives'

/**
 * Convenção do Next.js: captura qualquer erro de render no cliente (dentro de <main>, não no
 * layout raiz) e mostra isso no lugar da tela branca padrão. Mensagem genérica de propósito —
 * o erro técnico cru não ajuda quem tá usando, só loga no console (aparece nos logs de runtime
 * da Vercel) pra investigar depois.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-paper px-6 text-center">
      <div className="flex items-baseline gap-[11px]">
        <BrandMark className="translate-y-2" />
        <span className="font-display text-[19px] font-extrabold tracking-[-0.03em] text-ink">SquadBuilder</span>
      </div>
      <div className="flex max-w-[420px] flex-col items-center gap-2.5">
        <AlertCircle className="size-6 text-rust" strokeWidth={2} />
        <h1 className="font-display text-[22px] font-bold tracking-[-0.02em] text-ink">Algo deu errado por aqui</h1>
        <p className="text-[14.5px] text-ink-2">
          Não foi possível carregar essa parte da página. Tente de novo — se persistir, volte pro início e comece
          uma nova análise.
        </p>
      </div>
      <div className="flex items-center gap-3.5">
        <PrimaryButton onClick={reset}>Tentar novamente</PrimaryButton>
        <Link
          href="/"
          className="text-[13px] font-medium text-ink-3 underline underline-offset-[3px] hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-petrol focus-visible:outline-offset-2"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  )
}
