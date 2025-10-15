'use client';
import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';

export function CheckboxSection() {
  const [checked, setChecked] = React.useState<boolean>(true);

  return (
    <section className="bg-background py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col items-center gap-6 text-center">
          <h2 className="text-2xl md:text-3xl font-semibold">Custom Checkbox</h2>
          <p className="text-muted-foreground max-w-2xl">
            This section demonstrates the shadcn-style checkbox component wired up with state.
          </p>
          <div className="flex items-center gap-3">
            <Checkbox checked={checked} onCheckedChange={(v) => setChecked(!!v)} />
            <span className="text-sm">Checked: {checked ? 'true' : 'false'}</span>
          </div>
        </div>
      </div>
    </section>
  );
}




