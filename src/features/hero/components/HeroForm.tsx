'use client';

import { GlassCard } from '@/components/cards';
import { FormField } from '@/components/forms';
import { Button, Input, Textarea } from '@/components/ui';

export function HeroForm() {
  return (
    <GlassCard title="Hero Section">
      <form className="space-y-6">
        <FormField label="Title">
          <Input type="text" />
        </FormField>

        <FormField label="Subtitle">
          <Input type="text" />
        </FormField>

        <FormField label="Description">
          <Textarea rows={5} />
        </FormField>

        <Button type="submit">Save Hero</Button>
      </form>
    </GlassCard>
  );
}
