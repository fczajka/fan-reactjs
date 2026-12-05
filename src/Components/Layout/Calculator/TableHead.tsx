import type { TableHeadProps } from './interface';
import { formatAmount, NUTRIENTS } from '@nutrients';
import { EnergySplit } from '@ui';

function TableHead({ grams, amounts }: TableHeadProps) {
  return (
    <div>
      <dl className='grid grid-cols-2 gap-x-4 gap-y-1'>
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
          <dt>Total weight</dt>
          <dd>{Math.round(grams)} g</dd>
        </div>
      </dl>
      <EnergySplit amounts={amounts} />
    </div>
  );
}

export default TableHead;
