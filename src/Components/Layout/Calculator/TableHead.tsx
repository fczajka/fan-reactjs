import type { TableHeadProps } from './interface';
import { formatAmount, NUTRIENTS } from '@nutrients';

function TableHead({ grams, amounts }: TableHeadProps) {
  return (
    <dl className='grid grid-cols-2 gap-4'>
      {NUTRIENTS.map(({ key, label, unit }) => (
        <div
          key={key}
          className='flex justify-between text-xs px-2 py-0.5 md:text-sm lg:text-base'
        >
          <dt>{label}</dt>
          <dd>
            {formatAmount(key, amounts[key])} {unit}
          </dd>
        </div>
      ))}
      <div className='col-span-2 flex justify-between text-xs px-2 py-0.5 md:text-sm lg:text-base'>
        <dt>Grams</dt>
        <dd>{grams.toFixed(2)} g</dd>
      </div>
    </dl>
  );
}

export default TableHead;
