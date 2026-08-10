import * as React from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, type HTMLMotionProps } from 'framer-motion'
import { X } from 'lucide-react'
import { Button } from './button'
import { cn } from './utils'

interface DialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  dismissible?: boolean
  children: React.ReactNode
}

const DialogContext = React.createContext<
  (Pick<DialogProps, 'onOpenChange'> & { dismissible: boolean }) | null
>(null)

export function Dialog({ open, onOpenChange, dismissible = true, children }: DialogProps) {
  const overlayRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const focusable = () =>
      Array.from(
        overlayRef.current?.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => !element.hidden)
    const frame = window.requestAnimationFrame(() => {
      const preferred = overlayRef.current?.querySelector<HTMLElement>('[autofocus]')
      const target = preferred ?? focusable()[0]
      target?.focus()
    })
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && dismissible) onOpenChange(false)
      if (event.key !== 'Tab') return
      const items = focusable()
      if (items.length === 0) return
      const first = items[0]
      const last = items.at(-1)
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKey)
      previouslyFocused?.focus()
    }
  }, [dismissible, onOpenChange, open])

  if (typeof document === 'undefined') return null
  return createPortal(
    <AnimatePresence>
      {open && (
        <DialogContext.Provider value={{ onOpenChange, dismissible }}>
          <motion.div
            ref={overlayRef}
            className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={() => dismissible && onOpenChange(false)}
          >
            {children}
          </motion.div>
        </DialogContext.Provider>
      )}
    </AnimatePresence>,
    document.body,
  )
}

type DialogContentProps = Omit<HTMLMotionProps<'div'>, 'children'> & {
  children?: React.ReactNode
  showClose?: boolean
}

export function DialogContent({
  className,
  children,
  showClose = true,
  ...props
}: DialogContentProps) {
  const context = React.useContext(DialogContext)
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      initial={{ opacity: 0, scale: 0.97, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, y: 5 }}
      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
      onMouseDown={(event) => event.stopPropagation()}
      className={cn(
        'relative w-full max-w-lg rounded-2xl border border-white/10 bg-zinc-950 p-5 shadow-2xl',
        className,
      )}
      {...props}
    >
      {children}
      {showClose && context?.dismissible && (
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Close dialog"
          className="absolute right-3 top-3"
          onClick={() => context.onOpenChange(false)}
        >
          <X className="size-4" />
        </Button>
      )}
    </motion.div>
  )
}

export function DialogTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn('pr-8 text-base font-semibold text-zinc-100', className)} {...props} />
}

export function DialogDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('mt-1 text-sm text-zinc-500', className)} {...props} />
}
