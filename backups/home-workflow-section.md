# Archived homepage workflow section

This copy is kept only for restoration. It is not imported by the application and does not appear in the UI.

To restore it, add the `workflow` array to `src/pages/Home.tsx` and reinsert the section JSX before the `Roles` section.

## Data

```tsx
const workflow = [
  { step: 1, title: 'Patient registers', desc: 'Before any emergency, the patient creates a profile with medical information.' },
  { step: 2, title: 'Identity verification', desc: 'The patient completes the prototype verification demonstration.' },
  { step: 3, title: 'Secure storage', desc: 'Information is stored in the LifeLink prototype database.' },
  { step: 4, title: 'Identification', desc: 'In an emergency, staff identify the patient by ID, face, or fingerprint.' },
  { step: 5, title: 'Medical display', desc: 'Permitted medical information is shown with clear confidence statuses.' },
  { step: 6, title: 'Family notified', desc: 'Registered emergency contacts receive a simulated emergency alert.' },
];
```

## Section JSX

```tsx
{/* Workflow */}
<section className="rounded-3xl bg-white px-6 py-12 shadow-card sm:px-12">
  <h2 className="text-center text-2xl font-bold text-navy sm:text-3xl">
    The LifeLink workflow
  </h2>
  <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500">
    From registration to family notification — the complete demonstration path.
  </p>
  <div className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
    {workflow.map((w) => (
      <div key={w.step} className="flex gap-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy text-sm font-bold text-teal">
          {w.step}
        </span>
        <div>
          <h3 className="font-semibold text-navy">{w.title}</h3>
          <p className="mt-0.5 text-sm leading-relaxed text-slate-500">{w.desc}</p>
        </div>
      </div>
    ))}
  </div>
  <div className="mt-10 flex justify-center">
    <Link
      to="/hospital/identify"
      className="inline-flex items-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-bold text-white transition hover:bg-navy/90"
    >
      Try the identification demo <ArrowRight size={16} />
    </Link>
  </div>
</section>
```
