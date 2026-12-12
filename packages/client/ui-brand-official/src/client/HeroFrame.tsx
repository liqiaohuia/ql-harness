/** Home frame layer: the static QL mark resting below the home content. */
import type { ReactNode } from 'react'
import type { HeroFrameOwnerProps } from '@deepseek-ai/dsh-client-ui-conversation/client'
import qlMarkUrl from './assets/ql-mark.png'
import css from './HeroFrame.module.css'

/** Frame owner state and the wrapped scroll body. */
export type HeroFrameProps = HeroFrameOwnerProps & { children: ReactNode }

/**
 * Wrap the Conversation scroll body; while the home is shown, rest the static mark
 * below the home content.
 * @param props - the home state and the wrapped scroll body.
 * @returns a layout-neutral frame around the children.
 */
export function QLHeroFrame({ hero, children }: HeroFrameProps) {
  return (
    <div className={css.layer}>
      {hero && <img src={qlMarkUrl} className={css.logo} aria-hidden="true" draggable={false} data-ql-home-mark />}
      {children}
    </div>
  )
}
