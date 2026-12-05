import { energySplit, type NutrientAmounts } from '@nutrients';

const PARTS = [
  { key: 'protein', label: 'Protein', color: 'bg-sky-bright' },
  { key: 'carbohydrate', label: 'Carbs', color: 'bg-sunshine-bright' },
  { key: 'fat', label: 'Fat', color: 'bg-lavender-bright' },
] as const;

/** Bar showing how much of the energy comes from protein, carbs and fat. */
function EnergySplit({ amounts }: { amounts: NutrientAmounts }) {
  const split = energySplit(amounts);
  if (!split) return null;

  const parts = PARTS.map((part) => ({
    ...part,
    percent: Math.round(split[part.key] * 100),
  }));
  const summary = parts.map((p) => `${p.label} ${p.percent}%`).join(', ');

  return (
    <figure className='my-3'>
      <div
        role='img'
        aria-label={`Energy from ${summary}`}
        className='flex h-3 w-full overflow-hidden rounded-full bg-slate-200'
      >
        {parts.map(({ key, color, percent }) => (
          <div key={key} className={color} style={{ width: `${percent}%` }} />
        ))}
      </div>
      <figcaption
        aria-hidden='true'
        className='mt-1 flex justify-between text-xs sm:text-sm'
      >
        {parts.map(({ key, label, color, percent }) => (
          <span key={key} className='flex items-center gap-1'>
            <span className={`inline-block w-2 h-2 rounded-full ${color}`} />
            {label} {percent}%
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

export default EnergySplit;
