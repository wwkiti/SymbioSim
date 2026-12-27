// shadcn/ui AlertDialog composition, adapted to use Motion for animation.
import * as React from 'react';
import { AlertDialog as Primitive } from 'radix-ui';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export const AlertDialog = Primitive.Root;
export const AlertDialogTitle = Primitive.Title;
export const AlertDialogDescription = Primitive.Description;
export function AlertDialogContent({ className, children, ...props }: React.ComponentProps<typeof Primitive.Content>) {
  const reduced = useReducedMotion();
  return <Primitive.Portal>
    <Primitive.Overlay asChild><motion.div data-panel-overlay className="fixed inset-0 z-40 bg-black/35" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.16 }} /></Primitive.Overlay>
    <Primitive.Content {...props} asChild>
      <motion.div data-panel-overlay className={cn('fixed left-1/2 top-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border bg-background p-6 text-foreground shadow-lg outline-none', className)}
        initial={{ opacity: 0, scale: reduced ? 1 : 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduced ? 0 : 0.16 }}>
        {children}
      </motion.div>
    </Primitive.Content>
  </Primitive.Portal>;
}
export function AlertDialogCancel(props: React.ComponentProps<typeof Button>) {
  return <Primitive.Cancel asChild><Button variant="outline" {...props} /></Primitive.Cancel>;
}
export function AlertDialogAction(props: React.ComponentProps<typeof Button>) {
  return <Primitive.Action asChild><Button {...props} /></Primitive.Action>;
}
