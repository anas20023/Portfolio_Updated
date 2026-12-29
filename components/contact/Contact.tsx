'use client';
import {track} from '@/lib/analytics';

import { Markdown } from '@/components/shared/Markdown';
import { useState } from 'react';
import { Controller, useForm, type Control } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  Mail,
  MapPin,
  Send,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import {
  Button,
  FieldError,
  Input,
  Label,
  TextArea,
  TextField,
} from '@heroui/react';
import { GithubIcon, LinkedinIcon } from '@/components/shared/BrandIcons';
import type { Profile } from '@/data/types';

const schema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Enter a valid email'),
  subject: z.string().min(3, 'Add a short subject'),
  message: z.string().min(10, 'Tell me a little more'),
});

type FormValues = z.infer<typeof schema>;

function ContactField({
  control,
  name,
  label,
  placeholder,
  type,
  rows,
}: {
  control: Control<FormValues>;
  name: keyof FormValues;
  label: string;
  placeholder: string;
  type?: 'text' | 'email';
  rows?: number;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          name={field.name}
          value={field.value}
          onChange={field.onChange}
          onBlur={field.onBlur}
          isInvalid={fieldState.invalid}
          validationBehavior="aria"
          type={rows ? undefined : type}
          className="flex flex-col gap-1.5"
        >
          <Label className="text-xs font-medium text-foreground">{label}</Label>
          {rows ? (
            <TextArea ref={field.ref} rows={rows} placeholder={placeholder} />
          ) : (
            <Input ref={field.ref} placeholder={placeholder} />
          )}
          <FieldError>{fieldState.error?.message}</FieldError>
        </TextField>
      )}
    />
  );
}

type ContactProps = Pick<Profile, 'email' | 'github' | 'linkedin' | 'location'>;

export function Contact({ email, github, linkedin, location }: ContactProps) {
  const contactItems = [
    {
      label: 'Email',
      value: email,
      href: `mailto:${email}`,
      Icon: Mail,
      hint: 'Preferred for opportunities',
    },
    {
      label: 'GitHub',
      value: github.replace('https://', ''),
      href: github,
      Icon: GithubIcon,
      hint: 'Repositories & code samples',
    },
    {
      label: 'LinkedIn',
      value: linkedin.replace('https://', ''),
      href: linkedin,
      Icon: LinkedinIcon,
      hint: 'Professional network',
    },
    {
      label: 'Location',
      value: location,
      href: undefined,
      Icon: MapPin,
      hint: 'Available remotely or hybrid',
    },
  ];

  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', subject: '', message: '' },
  });

  const onSubmit = async (data: FormValues) => {
    setErrorMsg(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.message || 'Failed to send message');
      }
      setSubmitted(true);
    track('contact_submit');
      reset();
      setTimeout(() => setSubmitted(false), 5000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <section id="contact" className="wrap page">
      <div>
        <div className="mb-9">
          <h1>Contact</h1>
          <p className="mt-3.5 text-base leading-relaxed text-muted">
            Have a role or a project in mind? Send me a message.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          {/* Direct Channels */}
          <div className="flex min-w-0 flex-col divide-y divide-border">
            {contactItems.map(({ label, value, href, Icon, hint }) => {
              const inner = (
                <div className="group flex items-center justify-between py-4 transition-colors hover:text-muted">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-default text-accent transition-colors group-hover:bg-accent/20">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-muted">{label}</p>
                      <p className="truncate text-sm font-semibold text-foreground">
                        {href ? value : <Markdown inline>{value}</Markdown>}
                      </p>
                      <p className="text-[11px] text-muted">{hint}</p>
                    </div>
                  </div>
                  {href && (
                    <ArrowUpRight className="h-4 w-4 text-muted shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                  )}
                </div>
              );
              return href ? (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {inner}
                </a>
              ) : (
                <div key={label}>{inner}</div>
              );
            })}
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="min-w-0 rounded-xl border border-border bg-surface p-5 shadow-xs sm:p-7"
            noValidate
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <ContactField
                control={control}
                name="name"
                label="Your name"
                placeholder="Jane Doe"
              />
              <ContactField
                control={control}
                name="email"
                label="Email address"
                type="email"
                placeholder="jane@example.com"
              />
            </div>
            <div className="mt-4 flex flex-col gap-4">
              <ContactField
                control={control}
                name="subject"
                label="Subject"
                placeholder="Project inquiry"
              />
              <ContactField
                control={control}
                name="message"
                label="Message"
                rows={4}
                placeholder="Tell me about what you have in mind..."
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isDisabled={isSubmitting}
                className="gap-2 bg-accent text-accent-foreground font-semibold px-5 py-2.5 rounded-lg"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                {isSubmitting ? 'Sending...' : 'Send message'}
              </Button>
              {submitted && (
                <motion.p role="status"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Message sent. I will get back to you shortly!
                </motion.p>
              )}
              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-rose-500">{errorMsg}</p>
              )}
            </div>

          </form>
        </div>
      </div>
    </section>
  );
}
